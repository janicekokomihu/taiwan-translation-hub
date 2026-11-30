"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import Image from "next/image";
import T from "@/components/T";
import { createClient } from "@/lib/supabase/client";
import { POST_BUCKET, POST_IMAGE_MAX_SIDE } from "@/lib/media";
import { MAX_INPUT_BYTES, extFor, processImage } from "@/lib/image-process";
import { normalizeTags } from "@/lib/tags";
import type { Category } from "@/lib/forum";
import { createArticle, type ArticleResult } from "../articles/actions";

const MAX_PHOTOS = 6;

type Photo = { id: string; file: File; preview: string; alt: string };
type Problem = ArticleResult | { ok: false; reason: "photo-type" | "photo-size" | "photo-decode" | "upload" | "too-many" };

/** 像在 IG／FB 發文一樣寫文章：先放照片、再寫內容，最後按「發表」 */
export default function ArticleComposer({ userId, categories, wish }: { userId: string; categories: Category[]; wish?: { id: number; question: string } | null }) {
  const fileId = useId();
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState(wish?.question ?? ""); // 回答願望時，先用願望的問題當標題
  const [body, setBody] = useState("");
  const [stance, setStance] = useState("");
  const [sourceDraft, setSourceDraft] = useState("");
  const [sources, setSources] = useState<string[]>([]);
  const [tags, setTags] = useState("");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [step, setStep] = useState<"idle" | "photos" | "saving">("idle");
  const [progress, setProgress] = useState(0);
  const [pending, startTransition] = useTransition();
  const busy = pending || step !== "idle";

  // 離開頁面時釋放所有本機預覽圖的記憶體
  const photosRef = useRef(photos);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  // 內文輸入框跟著內容自動長高（像社群 App 的輸入框）
  function autoGrow() {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  // 有寫東西但還沒發表時，關掉分頁會先跳提醒
  const dirty = !!(title || body || stance || photos.length || sources.length);
  useEffect(() => {
    if (!dirty || step === "saving") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, step]);

  // ─────────── 照片 ───────────
  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list);
    if (photos.length + incoming.length > MAX_PHOTOS) setProblem({ ok: false, reason: "too-many" });
    const room = incoming.slice(0, MAX_PHOTOS - photos.length);
    const ok: Photo[] = [];
    for (const f of room) {
      if (!f.type.startsWith("image/")) { setProblem({ ok: false, reason: "photo-type" }); continue; }
      if (f.size > MAX_INPUT_BYTES) { setProblem({ ok: false, reason: "photo-size" }); continue; }
      ok.push({ id: crypto.randomUUID(), file: f, preview: URL.createObjectURL(f), alt: "" });
    }
    setPhotos((p) => [...p, ...ok]);
  }

  function movePhoto(i: number, dir: -1 | 1) {
    setPhotos((p) => {
      const next = [...p];
      const j = i + dir;
      if (j < 0 || j >= next.length) return p;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function removePhoto(id: string) {
    setPhotos((p) => {
      const gone = p.find((x) => x.id === id);
      if (gone) URL.revokeObjectURL(gone.preview);
      return p.filter((x) => x.id !== id);
    });
  }

  // ─────────── 出處 ───────────
  function addSource() {
    const s = sourceDraft.trim();
    if (!s || sources.length >= 10 || sources.includes(s)) return;
    setSources((x) => [...x, s]);
    setSourceDraft("");
  }

  // ─────────── 發表 ───────────
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setProblem(null);
    if (photos.some((p) => !p.alt.trim())) return setProblem({ ok: false, field: "images", reason: "invalid" });
    if (sources.length === 0) return setProblem({ ok: false, field: "sources", reason: "invalid" });

    // 1. 照片：逐張在瀏覽器處理（縮小、去 EXIF），再上傳
    const uploaded: { path: string; alt: string }[] = [];
    if (photos.length) {
      setStep("photos");
      const supabase = createClient();
      for (const [i, p] of photos.entries()) {
        setProgress(i + 1);
        let blob: Blob;
        try {
          blob = await processImage(p.file, { mode: "fit", maxSide: POST_IMAGE_MAX_SIDE });
        } catch {
          await supabase.storage.from(POST_BUCKET).remove(uploaded.map((u) => u.path));
          setStep("idle");
          return setProblem({ ok: false, reason: "photo-decode" });
        }
        const path = `${userId}/article-${Date.now()}-${i}.${extFor(blob)}`;
        const { error } = await supabase.storage.from(POST_BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (error) {
          console.error("upload:", error.message);
          await supabase.storage.from(POST_BUCKET).remove(uploaded.map((u) => u.path)); // 已上傳的先清掉
          setStep("idle");
          return setProblem({ ok: false, reason: /bucket not found|row-level security/i.test(error.message) ? "needs-migration" : "upload" });
        }
        uploaded.push({ path, alt: p.alt });
      }
    }

    // 2. 存文章。成功的話伺服器會直接帶你到新文章的頁面
    setStep("saving");
    startTransition(async () => {
      const result = await createArticle({ category, title, stance, body, tags, sources, images: uploaded, wishId: wish?.id ?? null });
      if (result && !result.ok) {
        setProblem(result);
        setStep("idle");
      }
    });
  }

  const fieldError = (f: string) => !!problem && "field" in problem && problem.field === f;
  const tagPreview = normalizeTags(tags);

  return (
    <form className="composer" onSubmit={onSubmit} noValidate>
      {wish && (
        <div className="wish-banner">
          <span aria-hidden="true">💡</span>
          <span><T en="You’re answering a wish:" zh="你正在回答一個願望：" /> <b>{wish.question}</b></span>
        </div>
      )}
      {/* ① 照片：最先、最大 —— 像 IG 一樣先選圖 */}
      <section className="composer-photos" aria-label="Photos">
        {photos.length === 0 ? (
          <div className="photo-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
            <span className="photo-drop-icon" aria-hidden="true">🖼</span>
            <b><T en="Add photos" zh="加入照片" /></b>
            <span className="fine"><T en="Up to 6 · drag them here or choose · location data is removed" zh="最多 6 張・拖進來或點選・會自動移除位置資訊" /></span>
            <input id={fileId} className="sr-only file-input" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <label htmlFor={fileId} className="pill dark"><T en="Choose photos" zh="選擇照片" /></label>
          </div>
        ) : (
          <>
            <ol className="photo-strip">
              {photos.map((p, i) => (
                <li key={p.id} className="photo-item">
                  <div className="photo-thumb">
                    <Image src={p.preview} alt="" fill unoptimized sizes="240px" />
                    {i === 0 && <span className="photo-cover-tag"><T en="Cover" zh="封面" /></span>}
                  </div>
                  <label className="sr-only" htmlFor={`alt-${p.id}`}><T en={`Describe photo ${i + 1}`} zh={`描述第 ${i + 1} 張照片`} /></label>
                  <input id={`alt-${p.id}`} className="photo-alt" value={p.alt} maxLength={200}
                    placeholder={`Describe photo ${i + 1} · 描述照片`}
                    aria-invalid={fieldError("images") && !p.alt.trim()}
                    onChange={(e) => setPhotos((all) => all.map((x) => (x.id === p.id ? { ...x, alt: e.target.value } : x)))} />
                  <div className="photo-tools">
                    <button type="button" onClick={() => movePhoto(i, -1)} disabled={i === 0 || busy}>
                      <span aria-hidden="true">←</span><span className="sr-only"><T en="Move earlier" zh="往前移" /></span>
                    </button>
                    <button type="button" onClick={() => movePhoto(i, 1)} disabled={i === photos.length - 1 || busy}>
                      <span aria-hidden="true">→</span><span className="sr-only"><T en="Move later" zh="往後移" /></span>
                    </button>
                    <button type="button" onClick={() => removePhoto(p.id)} disabled={busy}>
                      <span aria-hidden="true">✕</span><span className="sr-only"><T en="Remove photo" zh="移除照片" /></span>
                    </button>
                  </div>
                </li>
              ))}
              {photos.length < MAX_PHOTOS && (
                <li className="photo-add">
                  <input id={fileId} className="sr-only file-input" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                  <label htmlFor={fileId}><span aria-hidden="true">＋</span><T en="Add more" zh="再加一張" /></label>
                </li>
              )}
            </ol>
            {fieldError("images") && (
              <p className="field-error" role="alert"><T en="Please describe every photo (it’s read aloud to people who can’t see it)." zh="請為每張照片寫描述（會念給看不到圖的人聽）。" /></p>
            )}
          </>
        )}
      </section>

      {/* ② 文字內容 */}
      <section className="composer-text">
        <label htmlFor="a-title" className="sr-only"><T en="Title" zh="標題" /></label>
        <input id="a-title" className="composer-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160}
          placeholder="Title · 標題" aria-invalid={fieldError("title")} />
        {fieldError("title") && <p className="field-error" role="alert"><T en="Title: 5–160 characters." zh="標題：5～160 字。" /></p>}

        <label htmlFor="a-body" className="sr-only"><T en="Your article" zh="文章內容" /></label>
        <textarea id="a-body" ref={bodyRef} className="composer-body" value={body} rows={6} maxLength={20000}
          onChange={(e) => { setBody(e.target.value); autoGrow(); }}
          placeholder="What does Taiwan mean to you? Tell the story… · 臺灣對你意味著什麼？說說你的故事……" aria-invalid={fieldError("body")} />
        <div className="composer-meta"><span className="count">{body.length.toLocaleString()}/20,000</span></div>
        {fieldError("body") && <p className="field-error" role="alert"><T en="Please write your article." zh="請寫下文章內容。" /></p>}
      </section>

      {/* ③ 立場、出處、類別、標籤：像社群 App 的「新增地點／標記朋友」列 */}
      <section className="composer-rows">
        <div className="composer-row">
          <span className="row-icon" aria-hidden="true">🧭</span>
          <div className="row-main">
            <label htmlFor="a-stance"><T en="Your stance" zh="你的立場" /> <span className="req">*</span></label>
            <input id="a-stance" value={stance} onChange={(e) => setStance(e.target.value)} maxLength={280}
              placeholder="One line: where do you stand? · 一句話說明你的立場" aria-invalid={fieldError("stance")} />
            {fieldError("stance") && <p className="field-error" role="alert"><T en="State your position in 5–280 characters." zh="請用 5～280 字說明立場。" /></p>}
          </div>
        </div>

        <div className="composer-row">
          <span className="row-icon" aria-hidden="true">🔗</span>
          <div className="row-main">
            <label htmlFor="a-source"><T en="Sources" zh="出處" /> <span className="req">*</span> <span className="fine"><T en="(at least one)" zh="（至少一個）" /></span></label>
            <div className="field-row">
              <input id="a-source" value={sourceDraft} onChange={(e) => setSourceDraft(e.target.value)} inputMode="url" placeholder="https://"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSource(); } }} aria-invalid={fieldError("sources")} />
              <button type="button" className="pill line" onClick={addSource}><T en="Add" zh="加入" /></button>
            </div>
            {sources.length > 0 && (
              <ul className="source-chips">
                {sources.map((s) => (
                  <li key={s}>
                    <span>{s.replace(/^https?:\/\//, "")}</span>
                    <button type="button" onClick={() => setSources((x) => x.filter((y) => y !== s))}>
                      <span aria-hidden="true">✕</span><span className="sr-only"><T en="Remove source" zh="移除出處" /></span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {fieldError("sources") && <p className="field-error" role="alert"><T en="Add at least one valid web link." zh="請至少加入一個正確的網址。" /></p>}
          </div>
        </div>

        <fieldset className="composer-row">
          <span className="row-icon" aria-hidden="true">🗂</span>
          <div className="row-main">
            <legend className="field-legend"><T en="Category" zh="類別" /> <span className="req">*</span></legend>
            <div className="chip-picker">
              {categories.map((c) => (
                <label key={c.slug} className="seg-option">
                  <input type="radio" name="a-category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} />
                  <span><span aria-hidden="true">{c.emoji}</span>&nbsp;<T en={c.en} zh={c.zh} /></span>
                </label>
              ))}
            </div>
            {fieldError("category") && <p className="field-error" role="alert"><T en="Pick a category." zh="請選擇類別。" /></p>}
          </div>
        </fieldset>

        <div className="composer-row">
          <span className="row-icon" aria-hidden="true">#</span>
          <div className="row-main">
            <label htmlFor="a-tags"><T en="Tags (optional)" zh="標籤（選填）" /></label>
            <input id="a-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="#歷史 #台南 #記憶" />
            {tagPreview.length > 0 && <ul className="tag-list">{tagPreview.map((t) => <li key={t}><span>#{t}</span></li>)}</ul>}
          </div>
        </div>
      </section>

      {/* ④ 發表列：固定在底部，像 App 的「分享」按鈕 */}
      <div className="composer-bar">
        <span className="fine"><T en="Signed with your name · CC BY-SA 4.0" zh="以你的名字署名・CC BY-SA 4.0 授權" /></span>
        <button className="pill dark composer-post" type="submit" disabled={busy}>
          {step === "photos" ? <T en={`Uploading ${progress}/${photos.length}…`} zh={`上傳照片 ${progress}/${photos.length}…`} />
            : step === "saving" ? <T en="Publishing…" zh="發表中…" />
            : <T en="Publish" zh="發表" />}
        </button>
      </div>

      {problem && !("field" in problem && problem.field) && (
        <p className="status err" role="alert">
          {problem.reason === "too-many" && <T en="Up to 6 photos per article." zh="每篇最多 6 張照片。" />}
          {problem.reason === "photo-type" && <T en="Only image files can be added." zh="只能加入圖片檔。" />}
          {problem.reason === "photo-size" && <T en="One photo is over 15 MB and was skipped." zh="有照片超過 15 MB，已略過。" />}
          {problem.reason === "photo-decode" && <T en="Couldn’t read one of the photos. Try JPG or PNG." zh="有照片讀不了，請改用 JPG 或 PNG。" />}
          {problem.reason === "upload" && <T en="Photo upload failed. Please try again." zh="照片上傳失敗，請再試一次。" />}
          {problem.reason === "needs-migration" && <T en="The articles database isn’t set up yet (migration 5)." zh="文章資料庫尚未設定（Migration 5）。" />}
          {problem.reason === "forbidden" && <T en="Only lead authors can publish articles." zh="只有主筆可以發表文章。" />}
          {problem.reason === "failed" && <T en="Couldn’t publish. Please try again." zh="發表失敗，請再試一次。" />}
          {problem.reason === "invalid" && <T en="Please check the form." zh="請檢查表單內容。" />}
        </p>
      )}
    </form>
  );
}
