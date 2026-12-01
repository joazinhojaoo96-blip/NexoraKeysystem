# NexoraKeysystem

Projeto inicial para Cloudflare Pages + Pages Functions + D1. A integração Linkvertise fica intencionalmente desativada até recebermos o link e confirmarmos o fluxo oficial de validação. **Não existe liberação de key por simples visita à rota de verificação.**

## O que já está incluído

- Interface responsiva NexoraKeysystem (tema escuro, brilho, animações leves, ícones SVG e emojis).
- Rotas: `/`, `/keygeneratorvericationbypass`, `/how-it-works`, `/status`, `/privacy`.
- Criação de sessão aleatória no servidor e cookie `HttpOnly`.
- Banco D1 para sessões e keys.
- Emissão de uma única key por sessão verificada.
- Validade da key de 24 horas a partir da emissão.
- Hash SHA-256 das keys no banco (a key em texto puro só é mostrada no momento da emissão).
- Endpoint de status e endpoints com validação no servidor.
- Integração externa em modo **pendente / fail-closed**: não emite keys enquanto a validação do provedor não estiver implementada.

## Deploy no Cloudflare

> Como o projeto usa `functions/`, publique conectando um repositório Git ao Cloudflare Pages ou usando Wrangler. O upload direto de arquivos pelo painel não executa Pages Functions.

1. Crie um projeto Cloudflare Pages e conecte este projeto via Git, ou use Wrangler.
2. Crie um banco D1 chamado `nexora-keys`.
3. Execute a migration:
   ```bash
   npx wrangler d1 create nexora-keys
   npx wrangler d1 execute nexora-keys --remote --file=migrations/0001_init.sql
   ```
4. Copie o `database_id` retornado pelo Cloudflare para `wrangler.toml`.
5. Configure o binding D1 com o nome `DB` nas configurações do projeto Pages (Settings → Functions → D1 database bindings), ou ajuste o `wrangler.toml`.
6. Publique novamente o projeto.

### Desenvolvimento local
```bash
npm install
npx wrangler pages dev public
```
Ajuste o binding D1 local conforme a documentação do Wrangler. Para um teste local sem D1, a API responde com erro de configuração em vez de emitir keys.

## Integração Linkvertise

No arquivo `public/config.js`, `LINKVERTISE_URL` está vazio de propósito. Quando você enviar o link, podemos configurar o redirecionamento.

**Importante:** voltar do Linkvertise, abrir `/keygeneratorvericationbypass` ou chamar `/api/issue-key` não prova que a etapa foi concluída. O provedor precisa oferecer um mecanismo oficial de confirmação (por exemplo, callback/API validável). O endpoint de confirmação está bloqueado até essa integração ser implementada com a documentação correta. Não coloque segredo de API no JavaScript, HTML ou repositório público.

## Rotas de API

- `POST /api/session` — cria sessão de verificação e cookie HttpOnly.
- `GET /api/session` — consulta o estado da sessão.
- `POST /api/issue-key` — emite key uma única vez, somente para sessão verificada.
- `POST /api/provider/callback` — atualmente retorna `503` até a integração oficial ser configurada.

## Segurança / produção

Antes de liberar para usuários reais, finalize a validação do provedor, configure rate limiting no Cloudflare, revise políticas de privacidade e teste os fluxos em ambiente de preview. A expiração de 24h é validada no servidor. A interface não é uma barreira de segurança: as regras importantes ficam nas Pages Functions e no D1.
