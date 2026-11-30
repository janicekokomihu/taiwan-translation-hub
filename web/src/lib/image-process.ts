// 在瀏覽器裡處理圖片（只能在 Client Component 使用：需要 canvas）
//
// 1. 依手機拍照的方向轉正
// 2. crop 模式：從中間裁成固定比例（頭像、封面）；fit 模式：保留原比例，只縮小（貼文配圖）
// 3. 重新畫一次再存檔 → 照片裡隱藏的 EXIF 資料（可能包含拍照的 GPS 位置）會全部消失
// 4. 優先存成 WebP（檔案最小），舊瀏覽器不支援時改存 JPEG

export type ProcessOptions =
  | { mode: "crop"; width: number; height: number; quality?: number }
  | { mode: "fit"; maxSide: number; quality?: number }; // quality：0～1，越高越清楚、檔案越大

export const MAX_INPUT_BYTES = 15 * 1024 * 1024; // 原始檔最大 15 MB（處理後會小很多）

export async function processImage(file: File, opts: ProcessOptions): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

  let sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height, outW: number, outH: number;

  if (opts.mode === "crop") {
    // 放大到填滿目標比例，再從中間裁掉多的部分
    const scale = Math.max(opts.width / bitmap.width, opts.height / bitmap.height);
    sw = opts.width / scale;
    sh = opts.height / scale;
    sx = (bitmap.width - sw) / 2;
    sy = (bitmap.height - sh) / 2;
    const factor = Math.min(scale, 1); // 原圖比目標小時不硬放大（放大只會變糊）
    outW = Math.round(sw * factor);
    outH = Math.round(sh * factor);
  } else {
    const factor = Math.min(1, opts.maxSide / Math.max(bitmap.width, bitmap.height));
    outW = Math.round(bitmap.width * factor);
    outH = Math.round(bitmap.height * factor);
  }

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  canvas.getContext("2d")!.drawImage(bitmap, sx, sy, sw, sh, 0, 0, outW, outH);
  bitmap.close();

  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  const webp = await toBlob("image/webp", opts.quality ?? 0.85);
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await toBlob("image/jpeg", Math.min(1, (opts.quality ?? 0.85) + 0.03));
  if (!jpeg) throw new Error("encode failed");
  return jpeg;
}

/** 依處理後的格式決定副檔名 */
export function extFor(blob: Blob) {
  return blob.type === "image/webp" ? "webp" : "jpg";
}
