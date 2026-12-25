// The file's own first bytes, not the name or type the browser claims.
export function imageType(bytes: Uint8Array): { ext: string; mime: string } | null {
  const at = (offset: number, text: string) => [...text].every((c, i) => bytes[offset + i] === c.charCodeAt(0));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (bytes[0] === 0x89 && at(1, "PNG\r\n\x1a\n")) return { ext: "png", mime: "image/png" };
  if (at(0, "GIF87a") || at(0, "GIF89a")) return { ext: "gif", mime: "image/gif" };
  if (at(0, "RIFF") && at(8, "WEBP")) return { ext: "webp", mime: "image/webp" };
  return null;
}
