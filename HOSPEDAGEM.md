# Hospedagem

O site e a API ficam no mesmo projeto da Vercel, no mesmo endereço. O banco fica no Neon.

| Parte | Onde | Limite gratuito (dezembro de 2026) |
|---|---|---|
| Site (React) | Vercel | uso pessoal, não comercial |
| API (`backend/Dockerfile`) | Vercel, em contêiner (beta) | dorme após 5 minutos sem visitas; envios de até 4,5 MB |
| PostgreSQL | Neon | 1 GB e 100 horas de processamento por mês |

## Primeira publicação

Faça nesta ordem, **antes** do merge que troca a MockAPI pela API:

1. No projeto da Vercel, abra **Storage**, crie um banco **Neon** no plano gratuito, na região **Washington, D.C. (iad1)**, a mesma em que a API roda. Conecte ao projeto nos ambientes **Production** e **Preview**.
2. Se a integração oferecer um banco separado para cada Preview, ative. Sem isso, um PR em teste altera os dados do site publicado.
3. Em **Settings > Environment Variables**, crie `CATALOGO_ADMIN_USERNAME` e `CATALOGO_ADMIN_PASSWORD`, com uma senha longa que você não use em outro lugar. Elas valem só para criar o primeiro usuário: mudar depois não troca a senha; para isso, entre no site e use **Trocar senha**.
4. Em **Deployments**, refaça o deploy do PR (**Redeploy**) e abra o endereço de Preview: a loja deve abrir vazia e `/entrar` deve aceitar o usuário.
5. Faça o merge. A Vercel publica sozinha, e as tabelas são criadas quando a API inicia.
6. Para encher a loja, cole o conteúdo de `backend/exemplos.sql` no editor SQL do Neon, no banco de produção.

## Receber os pedidos no seu WhatsApp

Em **Settings > Environment Variables**, crie `VITE_WHATSAPP` com o número só em dígitos, com 55 e DDD, e refaça o deploy. O número fica visível para quem abrir o site. Sem a variável, quem faz o pedido escolhe para qual contato enviar.

## Se algo falhar

- **A API não inicia:** veja os logs do deploy na Vercel. `UnknownHostException: ${PGHOST_UNPOOLED}` indica que o banco não foi conectado ao projeto.
- **Voltar atrás:** em **Deployments**, escolha o deploy anterior e use **Instant Rollback**.
- **Trocar de hospedagem:** o `Dockerfile` não depende da Vercel. No Render, por exemplo, basta definir as mesmas variáveis e apontar `/api` do `vercel.json` para lá.
