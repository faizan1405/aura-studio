/** Short hash of the content. The build writes it to version.json, so the admin panel can tell when a publish is live. */
export function fingerprint(value: unknown) {
  const text = JSON.stringify(value);
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = (Math.imul(b, 33) + c) | 0;
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
