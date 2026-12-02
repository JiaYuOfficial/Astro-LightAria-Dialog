import { emitImageMetadata } from 'astro/assets/utils/node';
import { join, posix } from 'node:path';

// 为 public 下的图片预留真实比例，远程图片仍交给浏览器加载。
export async function localImageSize(src: string) {
  if (!src.startsWith('/') || src.startsWith('//')) return;
  try {
    const pathname = posix.resolve('/', decodeURIComponent(src.split(/[?#]/, 1)[0]));
    return await emitImageMetadata(join(process.cwd(), 'public', pathname));
  } catch {
    // 图片格式未知时仍保留原 URL。
    return undefined;
  }
}
