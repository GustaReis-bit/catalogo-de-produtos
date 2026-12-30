# Plano de versões

Projeto de portfólio: precisa chamar a atenção à primeira vista e funcionar de verdade, com front e back próprios.

Cada versão entrega algo que dá para usar e testar. A ordem pode mudar conforme o projeto anda.

```text
v0.1 Back  →  v0.2 Novo front  →  v0.3 Testes no PR  →  v0.4 Imagens  →  v0.5 Login  →  v0.6 Busca  →  v1.0 No ar  →  v1.1 Conta  →  v1.2 Pedido  →  v1.3 Avaliações
```

## v0.1: Back próprio

- [x] API em Spring Boot: listar, buscar, criar, editar e excluir
- [x] PostgreSQL com a tabela `products` criada pelo Flyway
- [x] Front usando a API em desenvolvimento

**Pronto quando:** o PR do back estiver na `main`.

## v0.2: Novo front

Refazer todas as telas, com muito mais detalhe e animação, sempre usando os dados da API.

**Direção visual**
- Mesmas cores: tons de tinta (`ink`), creme (`cream`, `parchment`) e âmbar nos destaques.
- Conceito **Vitrine**: o site é uma loja, com porta que sobe, toldo, prateleiras e luzes.
- Letra nova: Big Shoulders Display nos títulos e Barlow nos textos.
- Animações com propósito: chamam a atenção na entrada e ajudam a navegar, sem deixar o site lento.

**Etapas, um PR para cada**
- [x] **Base visual:** fontes, botões, campos, menu e rodapé novos
- [x] **Página inicial:** porta da loja que sobe, luzes que acendem sobre os produtos em destaque nas prateleiras e seções que aparecem ao rolar
- [x] **Catálogo:** cartões com efeito ao passar o mouse e filtros que reorganizam a lista com movimento
- [x] **Página do produto:** a imagem do cartão se expande até virar a página, com produtos relacionados
- [x] **Cadastro e edição:** formulário com prévia do cartão ao vivo e avisos de sucesso e erro
- [x] **Acabamento:** telas de carregamento, lista vazia, erro e página 404
- [x] Produtos de exemplo, com boas fotos, para a demonstração

**Cuidados em todas as etapas**
- Funcionar bem no celular.
- Respeitar quem desativa animações no sistema (`prefers-reduced-motion`).
- Dar para usar pelo teclado e manter bom contraste.

**Pronto quando:** todas as telas estiverem no visual novo, e cadastrar, editar, excluir e filtrar funcionarem com a API.
**Conceito novo:** animação em React e sistema de design.

## v0.3: Testes automáticos em cada PR

- [x] GitHub Actions rodando lint e build do front e testes do back

**Pronto quando:** todo PR mostrar no GitHub se passou ou quebrou.
**Conceito novo:** integração contínua (CI).

## v0.4: Upload de imagens

- [x] Endpoint que recebe a foto, com limite de tamanho e de tipo
- [x] Formulário enviando o arquivo de verdade
- [x] Fotos guardadas no PostgreSQL: hospedagens gratuitas costumam apagar arquivos em disco a cada reinício

**Pronto quando:** a foto enviada do computador continuar aparecendo depois de recarregar a página.
**Conceito novo:** upload de arquivos (`MultipartFile`).

## v0.5: Login

- [x] Tabela de usuários, com senha protegida por hash
- [x] Só quem está logado cadastra, edita e exclui; ver o catálogo continua livre
- [x] Tela de login no novo visual

**Pronto quando:** a API recusar alterações de quem não fez login.
**Conceito novo:** Spring Security.

## v0.6: Busca e paginação no servidor

- [x] Busca, filtro por categoria e faixa de preço feitos no banco
- [x] Paginação e ordenação

**Pronto quando:** o front carregar só uma página de produtos por vez.
**Conceito novo:** consultas e `Pageable` no Spring Data.

## v1.0: No ar

- [x] Escolher a hospedagem da API e do PostgreSQL: Vercel e Neon
- [x] Senhas e endereços em variáveis de ambiente
- [x] Encaminhar `/api` da Vercel para a API, para o cookie de login funcionar, e marcar o cookie como `Secure`
- [x] Limitar tentativas de login
- [x] Remover a MockAPI do código
- [x] Criar o banco e publicar, seguindo o `HOSPEDAGEM.md`

**Pronto quando:** o site publicado usar a API própria.
**Depende de:** v0.4 e v0.5, porque sem login qualquer pessoa poderia apagar produtos.

## v1.1: Conta

- [x] Trocar a senha pelo site, encerrando as sessões dos outros aparelhos

**Pronto quando:** a senha antiga deixar de valer em todo lugar.

## v1.2: Pedido por WhatsApp

- [x] Carrinho guardado no navegador, com preço e estoque sempre vindos da API
- [x] Pedido enviado como mensagem pronta no WhatsApp, sem pagamento no site

**Pronto quando:** um visitante conseguir montar e enviar um pedido.
**Conceito novo:** estado compartilhado fora do React (`useSyncExternalStore`).

## v1.3: Avaliações

- [x] Nota de 1 a 5 dada por visitantes, sem login, com a média feita no banco
- [x] Um voto por rede em cada produto; votar de novo troca a nota
- [x] O IP de quem votou é apagado depois de 30 dias

**Pronto quando:** nenhuma nota da loja for inventada.
**Conceito novo:** campo calculado no banco (`@Formula`) e gravação que insere ou atualiza (`ON CONFLICT`).

## Como trabalhamos

1. Cada alteração nasce em uma branch própria: `feat/...`, `fix/...`, `docs/...`.
2. A alteração sobe para o GitHub em um PR, explicando o que muda e como foi testada.
3. Depois da revisão, o PR entra na `main`. A Vercel publica o front a cada merge.
4. Ao terminar uma versão, marcamos os itens aqui e criamos a tag (por exemplo, `v0.1.0`).
