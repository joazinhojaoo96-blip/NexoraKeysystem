export const json = (data, status=200, extra={}) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", ...extra }
});
export function getCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const part = raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="));
  return part ? decodeURIComponent(part.slice(name.length+1)) : null;
}
export async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
export function randomHex(bytes=32) {
  const data = new Uint8Array(bytes); crypto.getRandomValues(data);
  return [...data].map(b=>b.toString(16).padStart(2,"0")).join("");
}
export function cookie(value, maxAge=1800) {
  return `nexora_session=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}
export async function requireSession(request, env) {
  if(!env.DB) throw new Error("Banco D1 não configurado.");
  const raw=getCookie(request,"nexora_session");
  if(!raw) return null;
  const hash=await sha256(raw);
  const row=await env.DB.prepare("SELECT id_hash,status,created_at,expires_at,verified_at FROM sessions WHERE id_hash=?")
    .bind(hash).first();
  if(!row || row.expires_at <= Math.floor(Date.now()/1000)) return null;
  return row;
}
