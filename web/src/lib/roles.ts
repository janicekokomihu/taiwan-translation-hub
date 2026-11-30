// 角色與權限：全站「誰可以做什麼」都從這裡查。
// 注意：這裡只用來決定「畫面上顯示哪些按鈕」。真正的把關在資料庫的 RLS 規則裡。

// 順序就是階梯，必須跟資料庫的 enum 一致：reader < editor < author < reviewer < advisor
export const ROLES = ["reader", "editor", "author", "reviewer", "advisor"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, [en: string, zh: string]> = {
  reader: ["Reader", "讀者"],
  editor: ["Editor", "編者"],
  author: ["Lead Author", "主筆"],
  reviewer: ["Reviewer", "審閱者"],
  advisor: ["Subject Advisor", "領域顧問"],
};

// 每個動作「最低」需要哪個角色
export const PERMISSIONS = {
  postFunFact: "reader",
  editCard: "editor",
  writeArticle: "author",
  review: "reviewer",
  manageCategories: "reviewer",
  assignRoles: "advisor",
} as const satisfies Record<string, Role>;

export type Action = keyof typeof PERMISSIONS;

export const ACTION_LABELS: Record<Action, [en: string, zh: string]> = {
  postFunFact: ["Post fun facts and reply in the forum", "發表 Fun Fact、在論壇回覆"],
  editCard: ["Edit knowledge cards", "編輯知識卡"],
  writeArticle: ["Write signed articles", "撰寫署名專題"],
  review: ["Review, publish, and promote fun facts to cards", "審閱、刊出，並把 Fun Fact 升級為知識卡"],
  manageCategories: ["Manage forum categories", "管理論壇類別"],
  assignRoles: ["Assign roles to other members", "指派其他成員的角色"],
};

/** 這個角色能不能做這件事？角色在階梯上「不低於」要求就可以 */
export function can(role: Role, action: Action): boolean {
  return ROLES.indexOf(role) >= ROLES.indexOf(PERMISSIONS[action]);
}
