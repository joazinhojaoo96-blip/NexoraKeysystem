import { json } from "../_utils.js";

// FAIL-CLOSED: não marcar sessão como verificada por query string, URL de retorno,
// parâmetro enviado pelo navegador ou simples visita à página.
// A integração real deve ser implementada somente após confirmar o método oficial
// de callback/API e a validação criptográfica oferecida pelo provedor.
export async function onRequestPost() {
  return json({
    error:"Integração do provedor ainda não configurada.",
    detail:"A confirmação externa precisa ser validada no servidor antes de liberar uma key."
  },503);
}
