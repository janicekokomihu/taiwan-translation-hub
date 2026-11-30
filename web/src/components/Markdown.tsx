import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks"; // 按一次 Enter 就換行（符合一般人打字的習慣）

// 把 Markdown 文字轉成排版好的內容（伺服器、瀏覽器都能用）
//
// 安全性：
// - react-markdown 預設「不執行」文字裡夾帶的 HTML（skipHtml），避免有人藏惡意程式碼（XSS 攻擊）
// - 也會自動擋掉 javascript: 這類危險連結
// - 外部連結加上 nofollow ugc noopener：告訴搜尋引擎這是使用者內容，並防止新分頁控制本頁
// - 外部圖片不直接顯示（避免被追蹤），改成一個連結；要放圖請用上傳功能

const external = (href?: string) => !!href && /^https?:\/\//i.test(href);

const components: Components = {
  // 頁面本身已有大標題，內文的 # 降一級，避免搶走標題的位置
  h1: ({ children }) => <h2>{children}</h2>,
  h2: ({ children }) => <h3>{children}</h3>,
  h3: ({ children }) => <h4>{children}</h4>,
  h4: ({ children }) => <h5>{children}</h5>,
  h5: ({ children }) => <h6>{children}</h6>,
  h6: ({ children }) => <h6>{children}</h6>,
  a: ({ href, children }) =>
    external(href) ? (
      <a href={href} target="_blank" rel="nofollow ugc noopener noreferrer">{children}</a>
    ) : (
      <a href={href}>{children}</a>
    ),
  img: ({ src, alt }) =>
    typeof src === "string" && src ? (
      <a href={src} target="_blank" rel="nofollow ugc noopener noreferrer" className="md-img-link">
        🖼 {alt || src}
      </a>
    ) : null,
};

export default function Markdown({ children, compact = false }: { children: string; compact?: boolean }) {
  return (
    <div className={`md${compact ? " md-compact" : ""}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components} skipHtml>
        {children}
      </ReactMarkdown>
    </div>
  );
}
