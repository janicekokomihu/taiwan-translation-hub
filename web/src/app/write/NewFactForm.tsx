"use client";

import { t } from "@/i18n/dict";
import { useLang } from "@/i18n/useLang";
import { useEffect, useId, useState, useTransition } from "react";
import Image from "next/image";
import T from "@/components/T";
import MarkdownEditor from "@/components/MarkdownEditor";
import { createClient } from "@/lib/supabase/client";
import { POST_BUCKET, POST_IMAGE_MAX_SIDE } from "@/lib/media";
import { MAX_INPUT_BYTES, extFor, processImage } from "@/lib/image-process";
import { normalizeTags } from "@/lib/tags";
import type { Category } from "@/lib/forum";
import { createFact, type NewFactResult } from "../fun-facts/actions";

type Problem = NewFactResult | { ok: false; reason: "image-type" | "image-size" | "image-decode" | "upload" };

export default function NewFactForm({ userId, categories, initialTags = "" }: { userId: string; categories: Category[]; initialTags?: string }) {
  const lang = useLang();
  const fileId = useId();
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState(initialTags); // 從地圖點「分享」進來時，會預先帶入地名標籤
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null); // 本機預覽：還沒上傳
  const [imageAlt, setImageAlt] = useState("");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [step, setStep] = useState<"idle" | "image" | "saving">("idle");
  const [pending, startTransition] = useTransition();

  // 換圖或離開頁面時，釋放本機預覽佔用的記憶體
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const tagPreview = normalizeTags(tags);
  const busy = pending || step !== "idle";

  function pickFile(f: File | undefined) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setProblem({ ok: false, reason: "image-type" });
    if (f.size > MAX_INPUT_BYTES) return setProblem({ ok: false, reason: "image-size" });
    setProblem(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function clearFile() {
    setFile(null);
    setPreview(null);
    setImageAlt("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setProblem(null);

    // 1. 有選圖片的話：先在瀏覽器處理（縮小、去 EXIF），再上傳
    let imagePath: string | null = null;
    if (file) {
      if (!imageAlt.trim()) return setProblem({ ok: false, field: "image_alt", reason: "invalid" });
      setStep("image");
      let blob: Blob;
      try {
        blob = await processImage(file, { mode: "fit", maxSide: POST_IMAGE_MAX_SIDE });
      } catch {
        setStep("idle");
        return setProblem({ ok: false, reason: "image-decode" });
      }
      imagePath = `${userId}/post-${Date.now()}.${extFor(blob)}`;
      const { error } = await createClient().storage
        .from(POST_BUCKET)
        .upload(imagePath, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
      if (error) {
        console.error("upload:", error.message);
        setStep("idle");
        const missing = /bucket not found|row-level security/i.test(error.message);
        return setProblem({ ok: false, reason: missing ? "needs-migration" : "upload" });
      }
    }

    // 2. 存貼文。成功的話伺服器會直接把你帶到新貼文的頁面
    setStep("saving");
    startTransition(async () => {
      const result = await createFact({ category, title, body, tags, imagePath, imageAlt });
      if (result && !result.ok) {
        setProblem(result);
        setStep("idle");
      }
    });
  }

  const fieldError = (f: string) => problem && "field" in problem && problem.field === f;

  return (
    <form className="tile new-fact" onSubmit={onSubmit} noValidate>
      {/* 類別：一排可點選的膠囊（真正的 radio，鍵盤可用方向鍵切換） */}
      <fieldset className="field">
        <legend className="field-legend"><T en="Category" zh="類別" /></legend>
        <div className="chip-picker">
          {categories.map((c) => (
            <label key={c.slug} className="seg-option">
              <input type="radio" name="category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} required />
              <span><span aria-hidden="true">{c.emoji}</span>&nbsp;<T en={c.en} zh={c.zh} /></span>
            </label>
          ))}
        </div>
        {fieldError("category") && <p className="field-error" role="alert"><T en="Pick a category." zh="請選擇一個類別。" /></p>}
      </fieldset>

      <div className="field">
        <div className="field-top">
          <label htmlFor="title"><T en="Headline" zh="標題" /></label>
          <span className="count" aria-hidden="true">{title.length}/120</span>
        </div>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required
          placeholder={t(lang, "e.g. Taiwan has over 200 mountains above 3,000 m", "例：臺灣有超過 200 座 3,000 公尺以上的高山")} aria-invalid={!!fieldError("title")} />
        {fieldError("title") && <p className="field-error" role="alert"><T en="3–120 characters." zh="3～120 個字。" /></p>}
      </div>

      <div className="field">
        <div className="field-top">
          <label htmlFor="body"><T en="Tell us more" zh="說說看" /></label>
          <span className="count" aria-hidden="true">{body.length}/2000</span>
        </div>
        <MarkdownEditor id="body" rows={6} value={body} onChange={setBody} maxLength={2000} invalid={!!fieldError("body")} />
        {fieldError("body") && <p className="field-error" role="alert"><T en="Please write something (up to 2,000 characters)." zh="請寫點內容（最多 2,000 字）。" /></p>}
      </div>

      {/* 配圖（選填） */}
      <div className="field">
        <span className="field-legend"><T en="Photo (optional)" zh="照片（選填）" /></span>
        {preview ? (
          <div className="post-preview">
            <div className="post-preview-img">
              <Image src={preview} alt="" fill unoptimized sizes="600px" />
            </div>
            <div className="field">
              <div className="field-top">
                <label htmlFor="image_alt"><T en="Describe the photo" zh="描述這張照片" /></label>
                <span className="count" aria-hidden="true">{imageAlt.length}/200</span>
              </div>
              <input id="image_alt" value={imageAlt} onChange={(e) => setImageAlt(e.target.value)} maxLength={200}
                aria-invalid={!!fieldError("image_alt")} aria-describedby="alt-hint" />
              <p id="alt-hint" className="fine">
                <T en="Read aloud to people who can’t see the image, e.g. “A night market stall selling oyster omelettes.”" zh="會念給看不到圖片的人聽，例如：「夜市裡賣蚵仔煎的攤位。」" />
              </p>
              {fieldError("image_alt") && <p className="field-error" role="alert"><T en="Please describe the photo." zh="請描述這張照片。" /></p>}
              <div className="actions">
                <button type="button" className="pill quiet" onClick={clearFile} disabled={busy}><T en="Remove photo" zh="移除照片" /></button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }}
          >
            <input id={fileId} className="sr-only file-input" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }} />
            <label htmlFor={fileId} className="pill line"><T en="Add a photo" zh="加入照片" /></label>
            <span className="fine"><T en="or drag one here · location data is removed" zh="或拖曳到這裡・會自動移除位置資訊" /></span>
          </div>
        )}
      </div>

      <div className="field">
        <label htmlFor="tags"><T en="Tags (optional, up to 5)" zh="標籤（選填，最多 5 個）" /></label>
        <input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="#夜市 #台南 #颱風假" />
        {tagPreview.length > 0 && (
          <ul className="tag-list" aria-label="Tag preview">
            {tagPreview.map((t) => <li key={t}><span>#{t}</span></li>)}
          </ul>
        )}
      </div>

      <div className="settings-actions">
        <button className="pill dark" type="submit" disabled={busy}>
          {step === "image" ? <T en="Uploading photo…" zh="上傳照片中…" /> : step === "saving" ? <T en="Posting…" zh="發表中…" /> : <T en="Post fun fact" zh="發表" />}
        </button>
        <span className="badge"><T en="Will be labeled unverified" zh="將標示為未查證" /></span>
      </div>

      {problem && !("field" in problem && problem.field) && (
        <p className="status err" role="alert">
          {problem.reason === "image-type" && <T en="Please choose an image file." zh="請選擇圖片檔。" />}
          {problem.reason === "image-size" && <T en="That photo is over 15 MB." zh="照片超過 15 MB。" />}
          {problem.reason === "image-decode" && <T en="Couldn’t read that photo. Try a JPG or PNG." zh="讀不了這張照片，請改用 JPG 或 PNG。" />}
          {problem.reason === "upload" && <T en="Photo upload failed. Please try again." zh="照片上傳失敗，請再試一次。" />}
          {problem.reason === "needs-migration" && <T en="The forum database isn’t set up yet (migration 2)." zh="論壇資料庫尚未設定（Migration 2）。" />}
          {problem.reason === "failed" && <T en="Couldn’t post. Please try again." zh="發表失敗，請再試一次。" />}
          {problem.reason === "invalid" && <T en="Please check the form." zh="請檢查表單內容。" />}
        </p>
      )}
    </form>
  );
}
