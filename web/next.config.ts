import type { NextConfig } from "next";

// 只允許「我們自己的 Supabase 儲存空間」裡的公開圖片被 <Image> 最佳化，其他網站的圖片一律擋掉
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: supabaseUrl ? [new URL(`${supabaseUrl}/storage/v1/object/public/**`)] : [],
  },
};

export default nextConfig;
