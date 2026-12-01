import { json, randomHex, sha256, cookie, requireSession } from "./_utils.js";

export async function onRequestGet({request,env}) {
  try {
    const session=await requireSession(request,env);
    if(!session) return json({status:"not_started"});
    return json({
      status:session.status,
      verified:session.status==="verified",
      expiresAt:session.expires_at,
      sessionHint:session.id_hash.slice(0,8)
    });
  } catch(e) { return json({error:e.message},503); }
}

export async function onRequestPost({request,env}) {
  try {
    if(!env.DB) return json({error:"Banco D1 não configurado."},503);
    const raw=randomHex(32), hash=await sha256(raw), now=Math.floor(Date.now()/1000);
    await env.DB.prepare("INSERT INTO sessions (id_hash,status,created_at,expires_at) VALUES (?, 'pending', ?, ?)")
      .bind(hash,now,now+30*60).run();
    return json({status:"pending",sessionHint:hash.slice(0,8)},201,{"Set-Cookie":cookie(raw)});
  } catch(e) { return json({error:"Não foi possível criar a sessão."},503); }
}
