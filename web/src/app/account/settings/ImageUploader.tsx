"use client"; // 讀取檔案、用 canvas 處理圖片、上傳，都在瀏覽器進行

import { useId, useState } from "react";
import Image from "next/image";
import T from "@/components/T";
import { createClient } from "@/lib/supabase/client";
import { IMAGE_SPECS, PROFILE_BUCKET, type ImageKind } from "@/lib/media";
import { setProfileImage } from "../actions";

const MAX_INPUT_BYTES = 15 * 1024 * 1024; // 原始檔最大 15 MB（處理後會小很多）

type Status =
  | { kind: "idle" }
  | { kind: "working"; step: "processing" | "uploading" }
  | { kind: "error"; reason: "type" | "size" | "decode" | "upload" | "needs-migration" };

/**
 * 在瀏覽器裡處理圖片：
 * 1. 依手機拍照的方向轉正  2. 從中間裁成需要的比例  3. 縮小到需要的尺寸
 * 4. 重新畫一次再存檔 → 照片裡隱藏的 EXIF 資料（可能包含拍照的 GPS 位置）會全部消失
 */
async function processImage(file: File, kind: ImageKind): Promise<Blob> {
  const { width, height } = IMAGE_SPECS[kind];
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

  // 「cover」裁切：放大到填滿目標比例，再從中間裁掉多的部分
  const scale = Math.max(width / bitmap.width, height / bitmap.height);
  const sw = width / scale;
  const sh = height / scale;
  const sx = (bitmap.width - sw) / 2;
  const sy = (bitmap.height - sh) / 2;
  // 原圖比目標小時不硬放大（放大只會變糊）
  const factor = Math.min(scale, 1);
  const outW = Math.round(sw * factor);
  const outH = Math.round(sh * factor);

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  canvas.getContext("2d")!.drawImage(bitmap, sx, sy, sw, sh, 0, 0, outW, outH);
  bitmap.close();

  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  // 優先存成 WebP（檔案最小）；舊版瀏覽器不支援時改存 JPEG
  const webp = await toBlob("image/webp", 0.85);
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await toBlob("image/jpeg", 0.88);
  if (!jpeg) throw new Error("encode failed");
  return jpeg;
}

export default function ImageUploader({
  kind,
  userId,
  currentUrl,
}: {
  kind: ImageKind;
  userId: string;
  currentUrl: string | null;
}) {
  const inputId = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [localUrl, setLocalUrl] = useState<string | null>(null); // 上傳後立刻顯示，不用等頁面重新整理
  const [removed, setRemoved] = useState(false);
  const [dragging, setDragging] = useState(false);

  const shownUrl = removed ? null : localUrl ?? currentUrl;
  const busy = status.kind === "working";

  async function handleFile(file: File | undefined) {
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) return setStatus({ kind: "error", reason: "type" });
    if (file.size > MAX_INPUT_BYTES) return setStatus({ kind: "error", reason: "size" });

    setStatus({ kind: "working", step: "processing" });
    let blob: Blob;
    try {
      blob = await processImage(file, kind);
    } catch {
      return setStatus({ kind: "error", reason: "decode" }); // 例如瀏覽器讀不了的 HEIC 格式
    }

    setStatus({ kind: "working", step: "uploading" });
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/${kind}-${Date.now()}.${ext}`; // 每次用新檔名，避免瀏覽器快取到舊圖

    const supabase = createClient();
    const { error } = await supabase.storage
      .from(PROFILE_BUCKET)
      .upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
    if (error) {
      console.error("upload failed:", error.message);
      const missing = /bucket not found|row-level security/i.test(error.message);
      return setStatus({ kind: "error", reason: missing ? "needs-migration" : "upload" });
    }

    const result = await setProfileImage(kind, path);
    if (!result.ok) {
      await supabase.storage.from(PROFILE_BUCKET).remove([path]); // 存不進資料庫就把剛上傳的檔案清掉
      return setStatus({ kind: "error", reason: result.reason === "needs-migration" ? "needs-migration" : "upload" });
    }

    if (localUrl) URL.revokeObjectURL(localUrl); // 釋放上一張預覽圖佔用的記憶體
    setLocalUrl(URL.createObjectURL(blob));
    setRemoved(false);
    setStatus({ kind: "idle" });
  }

  async function handleRemove() {
    setStatus({ kind: "working", step: "uploading" });
    const result = await setProfileImage(kind, null);
    if (!result.ok) return setStatus({ kind: "error", reason: result.reason === "needs-migration" ? "needs-migration" : "upload" });
    setRemoved(true);
    setStatus({ kind: "idle" });
  }

  const isAvatar = kind === "avatar";

  return (
    <div
      className={`uploader ${kind}${dragging ? " dragging" : ""}`}
      // 拖放：把圖片檔拖進這個區塊也能上傳
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
    >
      <div className="uploader-frame" aria-busy={busy}>
        {shownUrl ? (
          <Image
            src={shownUrl}
            alt=""
            fill
            sizes={isAvatar ? "160px" : "(max-width: 820px) 100vw, 1150px"}
            unoptimized={shownUrl.startsWith("blob:")} // 本機預覽圖不需要再經過伺服器最佳化
          />
        ) : (
          <span className="uploader-empty" aria-hidden="true">{isAvatar ? "＋" : "＋"}</span>
        )}
        {busy && (
          <span className="uploader-busy">
            {status.step === "processing" ? <T en="Processing…" zh="處理中…" /> : <T en="Saving…" zh="儲存中…" />}
          </span>
        )}
      </div>

      <div className="uploader-controls">
        <div>
          <b>{isAvatar ? <T en="Profile picture" zh="大頭貼" /> : <T en="Cover image" zh="封面圖片" />}</b>
          <p className="fine">
            {isAvatar ? (
              <T en="Square, shown as a circle. Drag a photo here or choose one." zh="正方形，以圓形顯示。把照片拖進來或點選檔案。" />
            ) : (
              <T en="Wide 3:1 banner at the top of your profile." zh="3:1 橫幅，顯示在個人頁最上方。" />
            )}
          </p>
        </div>
        <div className="actions">
          {/* 真正的檔案選擇器在視覺上隱藏，用 label 畫成按鈕；鍵盤仍可聚焦與操作 */}
          <input
            id={inputId}
            className="sr-only file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            disabled={busy}
            onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ""; }}
          />
          <label htmlFor={inputId} className={`pill line${busy ? " is-disabled" : ""}`}>
            {shownUrl ? <T en="Change" zh="更換" /> : <T en="Upload" zh="上傳" />}
          </label>
          {shownUrl && (
            <button type="button" className="pill quiet" onClick={handleRemove} disabled={busy}>
              <T en="Remove" zh="移除" />
            </button>
          )}
        </div>
        <p className="fine"><T en="Location data in photos is removed before upload." zh="上傳前會自動移除照片裡的位置資訊。" /></p>
        {status.kind === "error" && (
          <p className="field-error" role="alert">
            {status.reason === "type" && <T en="Please choose an image file." zh="請選擇圖片檔。" />}
            {status.reason === "size" && <T en="That file is over 15 MB." zh="檔案超過 15 MB。" />}
            {status.reason === "decode" && <T en="Couldn’t read that image. Try a JPG or PNG." zh="讀不了這張圖，請改用 JPG 或 PNG。" />}
            {status.reason === "upload" && <T en="Upload failed. Please try again." zh="上傳失敗，請再試一次。" />}
            {status.reason === "needs-migration" && <T en="Image storage isn’t set up yet (migration 4)." zh="圖片儲存空間尚未設定（Migration 4）。" />}
          </p>
        )}
      </div>
    </div>
  );
}
