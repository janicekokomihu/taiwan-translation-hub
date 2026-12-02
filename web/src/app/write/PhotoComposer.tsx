"use client";

import { t } from "@/i18n/dict";
import { useLang } from "@/i18n/useLang";
import { useEffect, useId, useState, useTransition } from "react";
import Image from "next/image";
import T from "@/components/T";
import { createClient } from "@/lib/supabase/client";
import { ALBUM_BUCKET, ALBUM_MAX_SIDE, ALBUM_QUALITY } from "@/lib/media";
import { MAX_INPUT_BYTES, extFor, processImage } from "@/lib/image-process";
import { PLACES, REGION_LABELS, REGION_ORDER, shortEn } from "@/content/places";
import { createPhoto, type PhotoResult } from "../album/actions";

type Problem = PhotoResult | { ok: false; reason: "no-photo" | "photo-type" | "photo-size" | "photo-decode" | "upload" };

/** 分享一張臺灣風景照：照片最大、最先，再補上標題、地點與故事 */
export default function PhotoComposer({ userId, initialPlace = "" }: { userId: string; initialPlace?: string }) {
  const lang = useLang();
  const fileId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [alt, setAlt] = useState("");
  const [place, setPlace] = useState(initialPlace);
  const [takenOn, setTakenOn] = useState("");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [step, setStep] = useState<"idle" | "photo" | "saving">("idle");
  const [pending, startTransition] = useTransition();
  const busy = pending || step !== "idle";

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setProblem({ ok: false, reason: "photo-type" });
    if (f.size > MAX_INPUT_BYTES) return setProblem({ ok: false, reason: "photo-size" });
    setProblem(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setProblem(null);
    if (!file) return setProblem({ ok: false, reason: "no-photo" });
    if (!title.trim()) return setProblem({ ok: false, field: "title", reason: "invalid" });
    if (!place) return setProblem({ ok: false, field: "place", reason: "invalid" });
    if (!alt.trim()) return setProblem({ ok: false, field: "alt", reason: "invalid" });

    // 1. 在瀏覽器處理：保留原比例、最長邊 2400px、高畫質；同時移除 EXIF（含 GPS 位置）
    setStep("photo");
    let blob: Blob;
    let width: number;
    let height: number;
    try {
      blob = await processImage(file, { mode: "fit", maxSide: ALBUM_MAX_SIDE, quality: ALBUM_QUALITY });
      const bmp = await createImageBitmap(blob); // 讀出處理後的實際尺寸，排版時才不會跳動
      width = bmp.width;
      height = bmp.height;
      bmp.close();
    } catch {
      setStep("idle");
      return setProblem({ ok: false, reason: "photo-decode" });
    }

    const path = `${userId}/photo-${Date.now()}.${extFor(blob)}`;
    const { error } = await createClient().storage.from(ALBUM_BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
    if (error) {
      console.error("upload:", error.message);
      setStep("idle");
      return setProblem({ ok: false, reason: /bucket not found|row-level security/i.test(error.message) ? "needs-migration" : "upload" });
    }

    // 2. 存資料。成功的話伺服器會帶你到這張照片的頁面
    setStep("saving");
    startTransition(async () => {
      const result = await createPhoto({ path, width, height, title, caption, alt, place, takenOn });
      if (result && !result.ok) {
        setProblem(result);
        setStep("idle");
      }
    });
  }

  const fieldError = (f: string) => !!problem && "field" in problem && problem.field === f;

  return (
    <form className="composer photo-composer" onSubmit={onSubmit} noValidate>
      {/* ① 照片 */}
      {preview ? (
        <figure className="photo-stage">
          <Image src={preview} alt="" fill unoptimized sizes="720px" />
          <button type="button" className="pill line photo-change" onClick={() => { setFile(null); setPreview(null); }} disabled={busy}>
            <T en="Choose another" zh="換一張" />
          </button>
        </figure>
      ) : (
        <div className="photo-drop tall" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
          <span className="photo-drop-icon" aria-hidden="true">📷</span>
          <b><T en="Share a view of Taiwan" zh="分享一張臺灣風景" /></b>
          <span className="fine"><T en="Your own photo · drag it here or choose · kept large and sharp" zh="請分享自己拍的照片・拖進來或點選・會保留大尺寸與畫質" /></span>
          <input id={fileId} className="sr-only file-input" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
          <label htmlFor={fileId} className="pill dark"><T en="Choose a photo" zh="選擇照片" /></label>
        </div>
      )}

      {/* ② 標題與故事 */}
      <section className="composer-text">
        <label htmlFor="p-title" className="sr-only"><T en="Title" zh="標題" /></label>
        <input id="p-title" className="composer-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80}
          placeholder={t(lang, "Title (e.g. Guishan Island at dawn)", "標題（例：清晨的龜山島）")} aria-invalid={fieldError("title")} />
        {fieldError("title") && <p className="field-error" role="alert"><T en="Give your photo a title." zh="請幫照片取個標題。" /></p>}
        <label htmlFor="p-caption" className="sr-only"><T en="Story" zh="故事" /></label>
        <textarea id="p-caption" className="composer-body short" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={600} rows={3}
          placeholder={t(lang, "The story behind it (optional)", "這張照片背後的故事（選填）")} />
      </section>

      {/* ③ 地點、描述、日期 */}
      <section className="composer-rows">
        <fieldset className="composer-row">
          <span className="row-icon" aria-hidden="true">📍</span>
          <div className="row-main">
            <legend className="field-legend"><T en="Where was it taken?" zh="在哪裡拍的？" /> <span className="req">*</span></legend>
            <div className="place-picker">
              {REGION_ORDER.map((r) => (
                <div key={r} className="place-group">
                  <span className="label"><T en={REGION_LABELS[r][0]} zh={REGION_LABELS[r][1]} /></span>
                  <div className="chip-picker">
                    {PLACES.filter((p) => p.region === r).map((p) => (
                      <label key={p.slug} className="seg-option small">
                        <input type="radio" name="p-place" value={p.slug} checked={place === p.slug} onChange={() => setPlace(p.slug)} />
                        <span><T en={shortEn(p)} zh={p.zh} /></span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {fieldError("place") && <p className="field-error" role="alert"><T en="Pick where it was taken." zh="請選擇拍攝地點。" /></p>}
          </div>
        </fieldset>

        <div className="composer-row">
          <span className="row-icon" aria-hidden="true">👁</span>
          <div className="row-main">
            <label htmlFor="p-alt"><T en="Describe the photo" zh="描述這張照片" /> <span className="req">*</span></label>
            <input id="p-alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} aria-invalid={fieldError("alt")}
              placeholder={t(lang, "e.g. Fishing boats at dawn with Guishan Island behind", "例：清晨的漁船，背後是龜山島")} />
            <p className="fine"><T en="Read aloud to people who can’t see the image." zh="會念給看不到圖片的人聽。" /></p>
            {fieldError("alt") && <p className="field-error" role="alert"><T en="Please describe the photo." zh="請描述這張照片。" /></p>}
          </div>
        </div>

        <div className="composer-row">
          <span className="row-icon" aria-hidden="true">🗓</span>
          <div className="row-main">
            <label htmlFor="p-date"><T en="Date taken (optional)" zh="拍攝日期（選填）" /></label>
            <input id="p-date" type="date" value={takenOn} onChange={(e) => setTakenOn(e.target.value)} max={new Date().toISOString().slice(0, 10)} aria-invalid={fieldError("takenOn")} />
            {fieldError("takenOn") && <p className="field-error" role="alert"><T en="The date can’t be in the future." zh="日期不能是未來。" /></p>}
          </div>
        </div>
      </section>

      <div className="composer-bar">
        <span className="fine"><T en="Credited to you · shared under CC BY-SA 4.0 · only share photos you took" zh="署名為你・以 CC BY-SA 4.0 分享・請只分享自己拍的照片" /></span>
        <button className="pill dark composer-post" type="submit" disabled={busy}>
          {step === "photo" ? <T en="Uploading…" zh="上傳中…" /> : step === "saving" ? <T en="Publishing…" zh="發表中…" /> : <T en="Add to album" zh="加入相簿" />}
        </button>
      </div>

      {problem && !("field" in problem && problem.field) && (
        <p className="status err" role="alert">
          {problem.reason === "no-photo" && <T en="Choose a photo first." zh="請先選擇照片。" />}
          {problem.reason === "photo-type" && <T en="Please choose an image file." zh="請選擇圖片檔。" />}
          {problem.reason === "photo-size" && <T en="That photo is over 15 MB." zh="照片超過 15 MB。" />}
          {problem.reason === "photo-decode" && <T en="Couldn’t read that photo. Try JPG or PNG." zh="讀不了這張照片，請改用 JPG 或 PNG。" />}
          {problem.reason === "upload" && <T en="Upload failed. Please try again." zh="上傳失敗，請再試一次。" />}
          {problem.reason === "needs-migration" && <T en="The album isn’t set up yet (migration 7)." zh="相簿尚未設定（Migration 7）。" />}
          {problem.reason === "failed" && <T en="Couldn’t save. Please try again." zh="儲存失敗，請再試一次。" />}
          {problem.reason === "invalid" && <T en="Please check the form." zh="請檢查表單內容。" />}
        </p>
      )}
    </form>
  );
}
