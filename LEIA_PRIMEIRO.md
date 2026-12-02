# Gestão de Solicitações — Cloudflare Workers + Supabase

## O que foi alterado

A versão para Netlify foi adaptada para Cloudflare Workers: `src/index.js` recebe as requisições `/api/*` e chama `src/legacy-api.js`, uma adaptação da API Node já existente. O `public/index.html` mantém o visual mais recente (com o campo de PDF oculto). Banco de dados, tabelas, usuários e registros existentes **não são alterados**.

## Colocar no GitHub (raiz do repositório)

Atualize/adicone **`public/index.html`, `src/index.js`, `src/legacy-api.js`, `wrangler.jsonc`, `package.json`, `.gitignore`**. A Cloudflare deve reconhecer automaticamente o arquivo `wrangler.jsonc`. Você pode manter a pasta `netlify/` e `netlify.toml` para preservar a versão antiga; elas não são usadas pelo Worker.

## Configurar na Cloudflare

Workers & Pages → gestao-de-solicitacoes → Settings → Variables and Secrets:

- `DATABASE_URL`: Secret, conexão PostgreSQL do **Transaction pooler** do Supabase (porta 6543).
- `SUPABASE_URL`: Texto, URL do projeto sem `/rest/v1`.
- `SUPABASE_SERVICE_ROLE_KEY`: Secret, chave privada de servidor do Supabase.

Não coloque essas três variáveis em arquivos enviados ao GitHub. Se inserir/alterar segredos após o deploy, publique uma nova versão.

## Deploy

No Cloudflare, deploy pelo GitHub. Build command: vazio. Deploy command: `npx wrangler deploy`. O `wrangler.jsonc` define a entrada `src/index.js`, assets `public/` e roteamento `/api/*`.

## Testes na ordem

1. Abra a URL do Worker: a tela de login deve aparecer.
2. Abra `<URL>/api/auth/me` **sem estar logado**: deve aparecer JSON com código 401 (e NÃO HTML nem erro 1101). Isso comprova o roteamento da API.
3. Faça login com a conta existente no Supabase. Verifique os registros de acordo com seu perfil.
4. Teste mudar senha; somente depois testar cadastro e importação CSV com prévia.
5. Se surgir erro 500, verifique os logs do Worker e a conectividade PostgreSQL. **Não apague o Netlify até validar todos os testes.**

## Limitações e pontos de atenção

- O código foi checado estaticamente, mas não testado com as credenciais/conta Cloudflare do usuário. A comunicação TCP do pacote `pg` deve ser verificada online; a Cloudflare recomenda Hyperdrive em cenários de produção.
- O Worker conserva o mecanismo de autenticação e permissão da API original, inclusive o filtro de vereador no SQL.
- Nada será consumido do Netlify depois que você abrir a URL Cloudflare, mas a integração e as cotas do Supabase continuam válidas.
- Como o repositório GitHub está público, revise também o histórico do Git. Nunca publique arquivos contendo segredos, bancos de dados de produção ou senhas provisórias.
