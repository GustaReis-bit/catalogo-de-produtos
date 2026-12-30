# Palladium: catálogo de produtos

[![CI](https://github.com/GustaReis-bit/catalogo-de-produtos/actions/workflows/ci.yml/badge.svg)](https://github.com/GustaReis-bit/catalogo-de-produtos/actions/workflows/ci.yml)

Uma loja virtual com cara de loja de rua: a porta sobe, as luzes acendem e os produtos aparecem nas prateleiras. O site é feito em React, com uma API própria em Spring Boot e banco PostgreSQL.

**[Abrir o site](https://catalogo-de-produtos-zeta.vercel.app)**. A API dorme quando não há visitas, então a primeira abertura pode levar cerca de 10 segundos.

![A porta da loja sobe, as luzes acendem sobre os produtos e a foto de um deles se expande até virar a página do produto](docs/abertura.gif)

## O que dá para fazer

**Quem visita**
- Buscar sem se preocupar com acentos: "cafe" encontra "Café especial em grãos".
- Filtrar por categoria e preço, ordenar e mudar de página. Os filtros ficam no endereço, então o link pode ser compartilhado.
- Abrir um produto e ver a foto do cartão crescer até virar a página.
- Dar uma nota de 1 a 5 aos produtos, sem precisar de conta.
- Montar um carrinho e enviar o pedido pelo WhatsApp, com a mensagem pronta.

**Quem cuida da loja**
- Cadastrar, editar e excluir produtos, com prévia do cartão enquanto escreve.
- Enviar fotos do computador, reduzidas no navegador antes do envio.
- Trocar a senha, o que desconecta os outros aparelhos.

## Telas

| Catálogo | Produto |
|---|---|
| ![Catálogo com busca, filtros por categoria e preço e cartões de produtos](docs/catalogo.jpg) | ![Página de um fone de ouvido, com foto grande, preço e estoque](docs/produto.jpg) |

![Edição de um produto, com a prévia do cartão ao lado do formulário](docs/edicao.jpg)

![Página inicial, catálogo e produto no celular](docs/celular.jpg)

## Tecnologias

| Parte | Ferramentas |
|---|---|
| Site | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| API | Java 21, Spring Boot 4, Spring Data JPA, Spring Security, Spring Session |
| Banco | PostgreSQL 18, com a estrutura versionada pelo Flyway |
| Testes | JUnit e Testcontainers, com um PostgreSQL de verdade; GitHub Actions em cada PR |
| Hospedagem | Vercel (site e API em contêiner) e Neon (banco) |

## Como as partes se ligam

```mermaid
flowchart LR
  N[Navegador] --> V[Vercel]
  V -->|páginas| S[Site em React]
  V -->|/api| A[API Spring Boot]
  A --> B[(PostgreSQL no Neon)]
```

Site e API ficam no mesmo endereço. Assim o cookie de login funciona sem liberar acesso a outros domínios.

## Decisões do projeto

- **Animação sem biblioteca.** Os movimentos usam CSS e recursos do próprio navegador, e respeitam quem desativa animações no sistema.
- **Busca no banco.** O site carrega só uma página de produtos por vez, em vez de baixar o catálogo inteiro.
- **Login por cookie de sessão.** O JavaScript da página não consegue ler o cookie, e a API exige um token contra pedidos forjados por outros sites.
- **Sessões no banco.** O login continua valendo quando a API dorme ou roda em mais de uma cópia.
- **Senhas protegidas.** O banco guarda só o hash, e cada IP tem 5 tentativas a cada 15 minutos.
- **Avaliações sem conta e sem texto.** Cada rede tem um voto por produto, e o IP é apagado depois de 30 dias. Sem comentários, ninguém publica ofensas na loja.
- **Fotos no PostgreSQL.** O contêiner da API não guarda arquivos entre reinícios. As fotos que nenhum produto usa são apagadas depois de uma hora, no envio seguinte.

O [plano de versões](ROADMAP.md) mostra o que entrou em cada etapa e as ideias em aberto.

## Rodar no seu computador

Você precisa do Node 24, do JDK 21 ou superior e do Docker ligado.

**1. API.** O PostgreSQL sobe junto:

```bash
cd backend
./mvnw spring-boot:run
```

**2. Site**, em outro terminal, na raiz do projeto:

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`.

**3. Produtos de exemplo** (opcional), com a API rodando:

```bash
cd backend
docker compose exec -T postgres psql -U catalogo < exemplos.sql
```

Para cadastrar produtos, entre em `http://localhost:5173/entrar` com o usuário de desenvolvimento, que está em `backend/src/main/resources/application-dev.properties`.

Se a compilação falhar por falta de compilador, o `java` padrão é só um JRE. Aponte para o JDK antes de rodar, por exemplo: `export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64`.

### Comandos úteis

| Comando | O que faz |
|---|---|
| `npm run lint` | Confere o código do site |
| `npm run build` | Gera o site para publicação |
| `./mvnw test` (em `backend/`) | Testa a API com um PostgreSQL temporário |

Para publicar a sua cópia, siga o [HOSPEDAGEM.md](HOSPEDAGEM.md).

## Créditos

Os produtos e preços são fictícios. As fotos são do [Unsplash](https://unsplash.com/license).
