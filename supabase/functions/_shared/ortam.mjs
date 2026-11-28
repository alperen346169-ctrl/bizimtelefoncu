// Ortam değişkenlerini hangi platformda olursa olsun okur (Supabase/Deno, Netlify, Node)
export function env(k) {
  try {
    const v = globalThis.Deno?.env?.get(k) ?? globalThis.Netlify?.env?.get(k) ?? globalThis.process?.env?.[k];
    return (v ?? "").trim();
  } catch { return ""; }
}
