import { json, requireSession, randomHex, sha256 } from "./_utils.js";

export async function onRequestPost({request,env}) {
  try {
    const session=await requireSession(request,env);
    if(!session) return json({error:"Sessão ausente ou expirada. Inicie uma nova verificação."},401);
    if(session.status!=="verified" || !session.verified_at)
      return json({error:"Verificação ainda não confirmada pelo provedor. Nenhuma key foi emitida."},403);

    const raw=randomHex(16).toUpperCase().match(/.{1,4}/g).join("-");
    const hash=await sha256(raw);
    const now=Math.floor(Date.now()/1000), expires=now+24*60*60;
    // UNIQUE(session_id_hash) garante uma única emissão mesmo em chamadas simultâneas.
    const result=await env.DB.prepare(
      "INSERT INTO keys (key_hash,key_hint,session_id_hash,created_at,expires_at) " +
      "SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM keys WHERE session_id_hash=?)"
    ).bind(hash,raw.slice(-4),session.id_hash,now,expires,session.id_hash).run();

    if(!result.meta || result.meta.changes!==1)
      return json({error:"Esta sessão já recebeu sua key. Inicie uma nova verificação após a validade."},409);

    return json({key:raw,expiresAt:expires,validForHours:24});
  } catch(e) { return json({error:"Falha ao emitir key. Confira a configuração do banco."},503); }
}
