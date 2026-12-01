const $ = (s) => document.querySelector(s);
function toast(message){const el=$("#toast");if(!el)return;el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3200)}
async function api(path, options={}) {
  const response = await fetch(path, {credentials:"same-origin", ...options, headers:{"Content-Type":"application/json", ...(options.headers||{})}});
  const data = await response.json().catch(()=>({error:"Resposta inválida do servidor"}));
  if(!response.ok) throw new Error(data.error || "Não foi possível concluir a solicitação.");
  return data;
}
const start = $("#startVerification");
if(start){
  start.addEventListener("click", async ()=>{
    start.disabled=true; start.textContent="Criando sessão…";
    try{
      const data=await api("/api/session",{method:"POST",body:"{}"});
      $("#sessionStatus").textContent="PENDING · "+data.sessionHint;
      $("#verificationMessage").textContent="Sessão criada. A integração com o provedor ainda está pendente; nenhuma key será emitida até que a conclusão seja confirmada oficialmente.";
      const target=window.NEXORA_CONFIG?.LINKVERTISE_URL;
      if(target){ $("#verificationMessage").textContent="Sessão criada. Abrindo a etapa externa…"; window.location.assign(target); }
      else { toast("Sessão criada. Link externo ainda não configurado."); }
    }catch(err){toast(err.message);$("#verificationMessage").textContent=err.message;}
    finally{start.disabled=false;start.innerHTML='Iniciar verificação <span>→</span>';}
  });
}
async function refreshStatus(){
  const out=$("#statusOutput"); if(!out)return;
  try{const data=await api("/api/session",{method:"GET"});out.textContent=JSON.stringify(data,null,2);}
  catch(err){out.textContent="Sessão não iniciada ou API ainda não configurada.\n"+err.message;}
}
$("#refreshStatus")?.addEventListener("click",refreshStatus);
if($("#statusOutput")) refreshStatus();
