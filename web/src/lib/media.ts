// 圖片相關的共用設定與工具（伺服器、瀏覽器都能用）

export const PROFILE_BUCKET = "profile-media";

export type ImageKind = "avatar" | "cover";

// 每種圖片的輸出尺寸：頭像正方形、封面 3:1 橫幅
export const IMAGE_SPECS: Record<ImageKind, { width: number; height: number }> = {
  avatar: { width: 512, height: 512 },
  cover: { width: 1500, height: 500 },
};

/** 由儲存路徑組出公開網址，例如 <id>/avatar-123.webp → https://xxx.supabase.co/storage/v1/object/public/... */
export function publicImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PROFILE_BUCKET}/${path}`;
}

/** 檢查路徑格式：必須在「自己的資料夾」裡（跟資料庫的檢查規則一致） */
export function isOwnImagePath(path: string, userId: string): boolean {
  return /^[0-9a-f-]{36}\/[a-z0-9._-]{1,80}$/.test(path) && path.startsWith(`${userId}/`);
}
