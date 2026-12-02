// 角色與權限：全站「誰可以做什麼」都從這裡查。
// 注意：這裡只用來決定「畫面上顯示哪些按鈕」。真正的把關在資料庫的 RLS 規則裡。

// 順序就是階梯，必須跟資料庫的 enum 一致：reader < editor < author < reviewer < advisor < admin
export const ROLES = ["reader", "editor", "author", "reviewer", "advisor", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, [en: string, zh: string]> = {
  reader: ["Reader", "讀者"],
  editor: ["Editor", "編者"],
  author: ["Lead Author", "主筆"],
  reviewer: ["Reviewer", "審閱者"],
  advisor: ["Subject Advisor", "領域顧問"],
  admin: ["Administrator", "管理員"],
};

/** 每個角色的簡短說明（貢獻頁的角色階梯使用） */
export const ROLE_DESCRIPTIONS: Record<Role, [en: string, zh: string]> = {
  reader: ["Everyone who logs in. Share fun facts, reply, vote on wishes, and apply to write.", "所有登入的人。分享 Fun Fact、回覆、為願望投票，也可以申請成為主筆。"],
  editor: ["Improves knowledge cards: fixes facts, adds sources, keeps entries neutral.", "改進知識卡：修正事實、補上出處、維持條目中立。"],
  author: ["Writes signed articles with a clear stance and sources, and answers wishes.", "撰寫有署名、立場清楚、附出處的專題，並回答大家的願望。"],
  reviewer: ["Checks sources, verifies fun facts, and promotes them to knowledge cards.", "查核出處、驗證 Fun Fact，並把它升級為知識卡。"],
  advisor: ["A subject expert who approves new writers and assigns roles up to reviewer.", "領域專家：審核新主筆，並指派審閱者以下的角色。"],
  admin: ["Runs the site: assigns any role, including advisors and administrators.", "網站營運者：可以指派任何角色，包括領域顧問與管理員。"],
};

// 每個動作「最低」需要哪個角色
export const PERMISSIONS = {
  postFunFact: "reader",
  editCard: "editor",
  writeArticle: "author",
  review: "reviewer",
  manageCategories: "reviewer",
  approveWriters: "advisor",
  assignRoles: "advisor",
  manageAdmins: "admin",
} as const satisfies Record<string, Role>;

export type Action = keyof typeof PERMISSIONS;

export const ACTION_LABELS: Record<Action, [en: string, zh: string]> = {
  postFunFact: ["Post fun facts and reply in the forum", "發表 Fun Fact、在論壇回覆"],
  editCard: ["Edit knowledge cards", "編輯知識卡"],
  writeArticle: ["Write signed articles", "撰寫署名專題"],
  review: ["Review, publish, and promote fun facts to cards", "審閱、刊出，並把 Fun Fact 升級為知識卡"],
  manageCategories: ["Manage forum categories", "管理論壇類別"],
  approveWriters: ["Approve writer applications", "審核主筆申請"],
  assignRoles: ["Assign roles up to reviewer", "指派審閱者以下的角色"],
  manageAdmins: ["Assign any role, including advisors and administrators", "指派任何角色，包括領域顧問與管理員"],
};

/** 這個角色能不能做這件事？角色在階梯上「不低於」要求就可以 */
export function can(role: Role, action: Action): boolean {
  return ROLES.indexOf(role) >= ROLES.indexOf(PERMISSIONS[action]);
}
