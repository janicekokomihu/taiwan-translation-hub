"use client";

import { useRef, useState } from "react";
import T from "./T";
import Markdown from "./Markdown";

// 工具列按鈕：wrap＝把選取的文字包起來（粗體、連結…）；line＝在每一行前面加符號（標題、清單…）
type Tool = { label: string; title: [en: string, zh: string]; kind: "wrap" | "line"; args: [before: string, after: string, sample: string] };

/**
 * Markdown 編輯器：上方工具列（選取文字後按一下就加上語法）、「撰寫／預覽」切換、語法小抄。
 * 底層仍是一般的 <textarea>，所以鍵盤、複製貼上、輸入法都照常運作。
 */
export default function MarkdownEditor({
  id, value, onChange, rows = 6, maxLength, placeholder, invalid, className = "", autoGrow = false,
}: {
  id: string; value: string; onChange: (v: string) => void; rows?: number; maxLength?: number;
  placeholder?: string; invalid?: boolean; className?: string; autoGrow?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");

  function grow() {
    const el = ref.current;
    if (!autoGrow || !el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  /** 把語法套用到目前選取的文字（沒選取就插入範例文字並選起來，方便直接改） */
  function apply(kind: "wrap" | "line", before: string, after = "", sample = "") {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const selected = value.slice(s, e) || sample;
    let next: string;
    let selStart: number;
    let selEnd: number;
    if (kind === "wrap") {
      next = value.slice(0, s) + before + selected + after + value.slice(e);
      selStart = s + before.length;
      selEnd = selStart + selected.length;
    } else {
      // 每一行前面加符號（標題、引用、清單）
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const block = (value.slice(lineStart, e) || sample).split("\n").map((l, i) => before.replace("1.", `${i + 1}.`) + l).join("\n");
      next = value.slice(0, lineStart) + block + value.slice(Math.max(e, lineStart));
      selStart = lineStart;
      selEnd = lineStart + block.length;
    }
    if (maxLength && next.length > maxLength) return;
    onChange(next);
    // 等 React 更新完畫面，再把游標放回去
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(selStart, selEnd);
      grow();
    });
  }

  const tools: Tool[] = [
    { label: "B", title: ["Bold", "粗體"], kind: "wrap", args: ["**", "**", "粗體文字"] },
    { label: "I", title: ["Italic", "斜體"], kind: "wrap", args: ["*", "*", "斜體文字"] },
    { label: "H", title: ["Heading", "標題"], kind: "line", args: ["## ", "", "小標題"] },
    { label: "🔗", title: ["Link", "連結"], kind: "wrap", args: ["[", "](https://)", "連結文字"] },
    { label: "❝", title: ["Quote", "引用"], kind: "line", args: ["> ", "", "引用的文字"] },
    { label: "•", title: ["Bulleted list", "項目清單"], kind: "line", args: ["- ", "", "項目"] },
    { label: "1.", title: ["Numbered list", "編號清單"], kind: "line", args: ["1. ", "", "第一點"] },
    { label: "</>", title: ["Code", "程式碼"], kind: "wrap", args: ["`", "`", "code"] },
  ];

  return (
    <div className={`md-editor${invalid ? " invalid" : ""}`}>
      <div className="md-bar">
        <div className="md-tabs" role="tablist" aria-label="Editor mode">
          <button type="button" role="tab" aria-selected={tab === "write"} onClick={() => setTab("write")}><T en="Write" zh="撰寫" /></button>
          <button type="button" role="tab" aria-selected={tab === "preview"} onClick={() => setTab("preview")}><T en="Preview" zh="預覽" /></button>
        </div>
        {tab === "write" && (
          <div className="md-tools" role="toolbar" aria-label="Formatting">
            {tools.map((t) => (
              <button key={t.label} type="button" title={`${t.title[0]} · ${t.title[1]}`} aria-label={`${t.title[0]} · ${t.title[1]}`}
                onClick={() => apply(t.kind, ...t.args)}>
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "write" ? (
        <textarea
          id={id}
          ref={ref}
          className={className}
          value={value}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={invalid}
          onChange={(e) => { onChange(e.target.value); grow(); }}
        />
      ) : (
        <div className="md-preview" aria-live="polite">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="muted"><T en="Nothing to preview yet." zh="還沒有內容可以預覽。" /></p>}
        </div>
      )}

      <details className="md-help">
        <summary><T en="Markdown supported · cheat sheet" zh="支援 Markdown・語法小抄" /></summary>
        <table>
          <tbody>
            <tr><td><code>**粗體**</code></td><td><b>粗體</b></td></tr>
            <tr><td><code>*斜體*</code></td><td><i>斜體</i></td></tr>
            <tr><td><code>## 小標題</code></td><td><T en="Section heading" zh="段落標題" /></td></tr>
            <tr><td><code>[文字](https://…)</code></td><td><T en="Link" zh="連結" /></td></tr>
            <tr><td><code>&gt; 引用</code></td><td><T en="Quote" zh="引用" /></td></tr>
            <tr><td><code>- 項目</code></td><td><T en="List" zh="清單" /></td></tr>
            <tr><td><code>| 欄 | 欄 |</code></td><td><T en="Table" zh="表格" /></td></tr>
          </tbody>
        </table>
      </details>
    </div>
  );
}
