import Image from "next/image";
import T from "./T";
import { ROLE_LABELS, type Role } from "@/lib/roles";

export type ProfileCardData = {
  displayName: string | null;
  role: Role;
  bio: string | null;
  affiliation: string | null;
  website: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
};

/** 頭像：有上傳照片就顯示照片，沒有就用名字的第一個字 */
export function Avatar({ name, url, size = 72 }: { name: string | null; url?: string | null; size?: number }) {
  if (url) {
    return (
      <span className="avatar-initial has-photo" style={{ width: size, height: size }}>
        <Image src={url} alt="" width={size} height={size} unoptimized={url.startsWith("blob:")} />
      </span>
    );
  }
  const initial = name?.trim() ? Array.from(name.trim())[0].toUpperCase() : "?";
  return (
    <span className="avatar-initial" style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {initial}
    </span>
  );
}

/** 只顯示網址的「網域」部分，例如 https://example.com/me → example.com */
function prettyUrl(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * 公開個人檔案卡：設定頁的「即時預覽」與 /people/[id] 公開頁共用。
 * 這個元件沒有用到瀏覽器專屬功能，所以伺服器端、瀏覽器端都能使用。
 */
export default function ProfileCard({ profile, large = false }: { profile: ProfileCardData; large?: boolean }) {
  const [roleEn, roleZh] = ROLE_LABELS[profile.role];

  return (
    <div className={`profile-card${large ? " large" : ""}`}>
      {/* 封面：有圖片就滿版顯示，沒有就是一塊漸層底 */}
      <div className="profile-cover">
        {profile.coverUrl && (
          <Image
            src={profile.coverUrl}
            alt=""
            fill
            sizes={large ? "(max-width: 820px) 100vw, 1150px" : "420px"}
            unoptimized={profile.coverUrl.startsWith("blob:")}
            priority={large}
          />
        )}
      </div>
      <div className="profile-card-body">
        <Avatar name={profile.displayName} url={profile.avatarUrl} size={large ? 112 : 72} />
        <h3>{profile.displayName || <span className="muted"><T en="Unnamed member" zh="未命名成員" /></span>}</h3>
        <p className="profile-meta">
          <span className="role-chip"><T en={roleEn} zh={roleZh} /></span>
          {profile.affiliation && <span>{profile.affiliation}</span>}
        </p>
        {profile.bio ? (
          <p className="profile-bio">{profile.bio}</p>
        ) : (
          <p className="profile-bio muted"><T en="No bio yet." zh="還沒有自我介紹。" /></p>
        )}
        {profile.website && (
          // 使用者提供的連結：nofollow ugc 告訴搜尋引擎「這是使用者內容」，noopener 防止新分頁控制本頁
          <a className="text-link" href={profile.website} rel="nofollow ugc noopener noreferrer" target="_blank">
            {prettyUrl(profile.website)} ↗
          </a>
        )}
      </div>
    </div>
  );
}
