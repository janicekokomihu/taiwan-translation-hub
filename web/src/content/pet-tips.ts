// ═══════════════════════════════════════════════════════════
// 網站小寵物「小福 Formo」（臺灣黑熊寶寶）在每一頁說的話
// 想改台詞、加提示，只要改這個檔案，不用動程式。
//
// 每一頁一組 guide：
//   match  → 哪些網址用這組（完全相同，或以 prefix 開頭的子頁）
//   tips   → 依序顯示的小提示；按「下一則」會輪流播放
//   href / cta → （可選）提示下方的按鈕，帶使用者去做那件事
// 由上往下找，第一個符合的就用；都不符合就用最後的 DEFAULT。
// ═══════════════════════════════════════════════════════════

export type PetTip = {
  en: string;
  zh: string;
  href?: string;
  cta?: [en: string, zh: string];
};

export type PetGuide = {
  /** 完全相符的網址，例如 "/album" */
  exact?: string;
  /** 以這個開頭的子頁，例如 "/album/" 代表每一張照片的頁面 */
  prefix?: string;
  tips: PetTip[];
};

export const PET_NAME: [en: string, zh: string] = ["Formo", "小福"];

export const PET_GUIDES: PetGuide[] = [
  {
    exact: "/",
    tips: [
      {
        en: "Welcome to Taiwan! I’m Formo, a Formosan black bear cub. Pick a lane: “New here” if you’re visiting, “Local” if Taiwan is home.",
        zh: "歡迎來到臺灣！我是小福，一隻臺灣黑熊寶寶。先選一條通道吧：第一次來選「初來乍到」，住在臺灣選「在地人」。",
      },
      {
        en: "Not sure where to start? The map is a fun first stop. Tap any county to learn what makes it special.",
        zh: "不知道從哪開始？先去地圖逛逛吧，點任何一個縣市，看看它有什麼特色。",
        href: "/explore",
        cta: ["Open the map", "打開地圖"],
      },
      {
        en: "You can switch languages anytime with the 🌐 menu at the top, and flip light/dark mode right beside it.",
        zh: "隨時可以用上方的 🌐 選單切換語言，旁邊的按鈕可以切換淺色／深色模式。",
      },
    ],
  },
  {
    exact: "/for-you",
    tips: [
      {
        en: "This feed is made for you. Follow topics and writers, and posts you care about rise to the top.",
        zh: "這裡是專屬你的動態。追蹤主題和作者，你在意的內容就會排在前面。",
      },
      {
        en: "Swipe or scroll through the cards. Tap a topic chip to follow it in one click.",
        zh: "上下滑動瀏覽卡片，點主題標籤就能一鍵追蹤。",
      },
      {
        en: "Want only the people and topics you follow? Check the Following page.",
        zh: "只想看自己追蹤的人和主題？去「追蹤中」頁面看看。",
        href: "/following",
        cta: ["See Following", "看追蹤中"],
      },
    ],
  },
  {
    exact: "/following",
    tips: [
      {
        en: "Everything here comes from writers and topics you follow, newest first.",
        zh: "這裡只有你追蹤的作者和主題的內容，最新的在最上面。",
      },
      {
        en: "Empty? Tap “Follow” on any writer’s profile or topic to fill it up.",
        zh: "空空的？到作者頁面或主題按「追蹤」，這裡就會熱鬧起來。",
        href: "/for-you",
        cta: ["Find things to follow", "找東西追蹤"],
      },
    ],
  },
  {
    exact: "/explore",
    tips: [
      {
        en: "Tap any county or city on the map to see its type, highlights and photos.",
        zh: "點地圖上任何一個縣市，就能看到它的類型、特色和照片。",
      },
      {
        en: "Each color is a region: North, Central, South, East, and Kinmen & Matsu. The list at the top uses the same colors.",
        zh: "每種顏色代表一個區域：北部、中部、南部、東部、金馬。最上方的清單也用同樣的顏色。",
      },
      {
        en: "Kinmen and Matsu are in the small boxes in the corner. They’re far out at sea, but they’re part of the story too!",
        zh: "金門和馬祖在角落的小框裡，它們離本島很遠，但也是故事的一部分喔！",
      },
    ],
  },
  {
    exact: "/album",
    tips: [
      {
        en: "Photos of Taiwan, shared by the people who took them. Tap one to view it full size.",
        zh: "這裡是大家拍的臺灣。點一張照片就能放大欣賞。",
      },
      {
        en: "Filter by place with the chips at the top to see one county at a time.",
        zh: "用上方的地點標籤篩選，一次只看一個縣市的照片。",
      },
      {
        en: "Took a photo you love? Share it, and it will be credited to you. Location data is removed automatically.",
        zh: "有喜歡的照片嗎？分享上來會標註你的名字，照片裡的定位資訊會自動移除。",
        href: "/write?type=photo",
        cta: ["Share a photo", "分享照片"],
      },
    ],
  },
  {
    prefix: "/album/",
    tips: [
      {
        en: "Use ← and → on your keyboard to flip through photos, and Esc to go back to the album.",
        zh: "用鍵盤的 ← → 翻照片，按 Esc 回到相簿。",
      },
      {
        en: "Tap the photographer’s name to see more of their work.",
        zh: "點攝影者的名字，可以看他們的更多作品。",
      },
    ],
  },
  {
    exact: "/articles",
    tips: [
      {
        en: "Articles are the deepest layer: signed, sourced pieces written by lead authors.",
        zh: "專題文章是最深的一層：由主筆署名撰寫、附上資料來源。",
      },
      {
        en: "Wondering about something nobody has written yet? Ask it in “I’d like to know”.",
        zh: "有好奇但還沒人寫的題目嗎？到「我想知道」提問吧。",
        href: "/wishes",
        cta: ["Make a wish", "去許願"],
      },
    ],
  },
  {
    prefix: "/articles/",
    tips: [
      {
        en: "Every article shows its author and stance. Check the sources at the end to dig deeper.",
        zh: "每篇文章都會標出作者和立場，文末的資料來源可以帶你挖得更深。",
      },
      {
        en: "Like it? Tap ♥, leave a comment, or follow the author to get their next piece.",
        zh: "喜歡嗎？按 ♥、留言，或追蹤作者，下一篇就不會錯過。",
      },
    ],
  },
  {
    exact: "/wishes",
    tips: [
      {
        en: "Ask anything you’ve wondered about Taiwan. Short questions work best!",
        zh: "問任何你對臺灣好奇的事，簡短的問題最好！",
      },
      {
        en: "Tap “Me too” on questions you want answered. The most-wanted ones rise in 🔥 Hot.",
        zh: "想知道答案就按「我也想知道」，最多人想知道的會升上 🔥 熱門。",
      },
      {
        en: "Are you a lead author who knows the answer? Tap “I’ll write this” to claim it.",
        zh: "你是懂這題的主筆嗎？按「我來寫」認領它。",
      },
    ],
  },
  {
    exact: "/cards",
    tips: [
      {
        en: "Knowledge cards are short, shared explanations that anyone with editor access can improve.",
        zh: "知識卡是大家一起編輯的簡短解釋，有編輯權限的人都能幫忙改得更好。",
      },
      {
        en: "Every edit is versioned, so nothing is ever lost.",
        zh: "每一次修改都有紀錄，什麼都不會不見。",
      },
    ],
  },
  {
    exact: "/fun-facts",
    tips: [
      {
        en: "Fun facts are the curiosity layer: surprising bits people have heard, not yet fact-checked.",
        zh: "趣聞是好奇心的一層：大家聽來的有趣小事，還沒經過查證喔。",
      },
      {
        en: "Use the category chips to filter, or tap a #tag to see related posts.",
        zh: "用類別標籤篩選，或點 #標籤 看相關貼文。",
      },
      {
        en: "Heard something surprising? Post it, and add a photo if you have one!",
        zh: "聽到什麼有趣的事？發上來吧，有照片更好！",
        href: "/write?type=fact",
        cta: ["Post a fun fact", "發一則趣聞"],
      },
    ],
  },
  {
    prefix: "/fun-facts/",
    tips: [
      {
        en: "Reply if you know more, or share a source. Good fun facts can be promoted into knowledge cards!",
        zh: "知道更多就回覆，或附上來源。好的趣聞可以升級成知識卡喔！",
      },
    ],
  },
  {
    exact: "/write",
    tips: [
      {
        en: "Pick what to post with the tabs at the top: an article, a fun fact or a photo.",
        zh: "用上方的分頁選擇要發什麼：專題文章、趣聞或照片。",
      },
      {
        en: "Markdown works here! **bold**, *italic*, # headings and - lists. Check the preview before you post.",
        zh: "這裡支援 Markdown！**粗體**、*斜體*、# 標題、- 清單，發文前可以先看預覽。",
      },
      {
        en: "Images are resized and their location data is removed before upload, to keep you safe.",
        zh: "圖片上傳前會自動縮小並移除定位資訊，保護你的隱私。",
      },
    ],
  },
  {
    exact: "/travel",
    tips: [
      {
        en: "Your Taiwan travel kit: emergency numbers, transport and handy apps.",
        zh: "你的臺灣旅行工具箱：緊急電話、交通和好用的 App。",
      },
      {
        en: "Filter by city to see only local resources. On a phone, tap a number to call it.",
        zh: "依城市篩選只看當地資源；用手機的話，點電話號碼就能直接撥打。",
      },
    ],
  },
  {
    exact: "/about",
    tips: [
      {
        en: "This is the story of the project: why we translate Taiwan, and how knowledge is built in layers.",
        zh: "這裡是專案的故事：為什麼要「轉譯」臺灣，以及知識如何一層層建構。",
      },
      {
        en: "Want to help? The Contribute page explains every role.",
        zh: "想幫忙嗎？「參與貢獻」頁面介紹了每一種角色。",
        href: "/contribute",
        cta: ["How to contribute", "如何參與"],
      },
    ],
  },
  {
    exact: "/contribute",
    tips: [
      {
        en: "Everyone starts as a reader. Post fun facts, and you can grow into editor, author and beyond.",
        zh: "每個人都從讀者開始。多發趣聞，就能成長為編輯、主筆，甚至更多。",
      },
    ],
  },
  {
    exact: "/login",
    tips: [
      {
        en: "No password needed! Enter your email and I’ll send you a magic link. Just tap it to log in.",
        zh: "不用密碼！輸入 Email，我們會寄一封「魔法連結」給你，點一下就登入了。",
      },
      {
        en: "Can’t find the email? Check your spam folder.",
        zh: "找不到信？看看垃圾郵件匣。",
      },
    ],
  },
  {
    prefix: "/account",
    tips: [
      {
        en: "This is your space. Add an avatar, a cover photo and a short bio so people know who you are.",
        zh: "這是你的空間。加上大頭貼、封面和簡短自介，讓大家認識你。",
        href: "/account/settings",
        cta: ["Edit profile", "編輯個人檔案"],
      },
    ],
  },
  {
    prefix: "/people/",
    tips: [
      {
        en: "Like what this person writes? Tap “Follow” to see their posts in your feed.",
        zh: "喜歡這個人寫的東西？按「追蹤」，他們的貼文就會出現在你的動態裡。",
      },
    ],
  },
];

/** 沒有專屬提示的頁面就說這些 */
export const DEFAULT_TIPS: PetTip[] = [
  {
    en: "Hi! I’m Formo. Use the menu at the top to explore Taiwan through maps, photos, articles and fun facts.",
    zh: "嗨！我是小福。用上方選單，透過地圖、照片、文章和趣聞探索臺灣吧。",
  },
];

/** 依網址找出這一頁的提示 */
export function tipsFor(pathname: string): PetTip[] {
  for (const g of PET_GUIDES) {
    if (g.exact && pathname === g.exact) return g.tips;
    if (g.prefix && pathname.startsWith(g.prefix)) return g.tips;
  }
  return DEFAULT_TIPS;
}
