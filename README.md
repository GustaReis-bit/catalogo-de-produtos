# Catálogo de Produtos

Uma aplicação web de catálogo de produtos desenvolvida com React, TypeScript e Vite. O projeto oferece um fluxo completo para exibir produtos, filtrá-los, navegar pelos detalhes e cadastrar novos itens.

---

## 🚀 Visão geral

- Interface responsiva e moderna com Tailwind CSS
- Busca por produtos e filtro por categorias
- Página de detalhes com informações, estoque e ação de exclusão
- Formulário de cadastro validado para novos produtos
- Integração com API REST em Spring Boot usando Axios
- Layout adaptado para desktop e mobile

---

## 📦 Tecnologias

- React 19
- TypeScript 6
- Vite
- React Router DOM
- Axios
- Tailwind CSS
- ESLint
- Java 21 + Spring Boot (API em `backend/`)
- PostgreSQL + Flyway

---

## ⚙️ Instalação

**Backend** (precisa do JDK 21 ou superior e do Docker rodando). O PostgreSQL sobe sozinho junto com a API:

```bash
cd backend
./mvnw spring-boot:run
```

Para cadastrar produtos, entre em `http://localhost:5173/entrar` com o usuário de desenvolvimento, que está em `backend/src/main/resources/application-dev.properties`.

Para encher a loja com produtos de exemplo, com a API rodando:

```bash
docker compose exec -T postgres psql -U catalogo < exemplos.sql
```

Se a compilação falhar por falta de compilador, o `java` padrão é só um JRE. Aponte para o JDK antes de rodar, por exemplo: `export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64`.

**Frontend**, em outro terminal:

```bash
npm install
npm run dev
```

Abra `http://localhost:5173` no navegador.

---

## 🧪 Scripts úteis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a build de produção |
| `npm run preview` | Pré-visualiza a build de produção |
| `npm run lint` | Executa o ESLint no projeto |
| `./mvnw test` (em `backend/`) | Testa a API com um PostgreSQL temporário |

---

## 📁 Estrutura do projeto

```text
.
├─ backend/          # API Spring Boot + PostgreSQL
├─ public/
├─ src/
│  ├─ api/
│  │  └─ products.ts
│  ├─ assets/
│  ├─ components/
│  │  ├─ ui/
│  │  │  └─ SkeletonCard.tsx
│  │  ├─ Navbar.tsx
│  │  ├─ ProductCard.tsx
│  │  ├─ ProductDetail.tsx
│  │  ├─ ProductForm.tsx
│  │  └─ ProductList.tsx
│  ├─ hooks/
│  │  └─ useProducts.ts
│  ├─ pages/
│  │  ├─ EditProductPage.tsx
│  │  ├─ CatalogPage.tsx
│  │  ├─ HomePage.tsx
│  │  ├─ NewProductPage.tsx
│  │  ├─ ProductDetailPage.tsx
│  │  └─ NotFoundPage.tsx
│  ├─ types/
│  │  └─ index.ts
│  ├─ App.css
│  ├─ App.tsx
│  ├─ index.css
│  └─ main.tsx
├─ eslint.config.js
├─ index.html
├─ package.json
├─ postcss.config.js
├─ tailwind.config.js
├─ tsconfig.json
├─ tsconfig.app.json
├─ tsconfig.node.json
├─ vite.config.ts
└─ README.md
```

---

## 🔧 Arquivos principais

- `src/App.tsx` — rota principal e estrutura de navegação
- `src/api/products.ts` — chamadas para API de produtos
- `src/hooks/useProducts.ts` — hook de carregamento e estado de produtos
- `src/components/ProductList.tsx` — lista produtos e aplica filtros
- `src/components/ProductForm.tsx` — formulário de cadastro de produto
- `src/components/ProductDetail.tsx` — exibe informações detalhadas do produto
- `src/types/index.ts` — definições de tipos TypeScript compartilhadas

---

## 🌐 Rotas da aplicação

- `/` — página inicial com a vitrine
- `/catalogo` — catálogo de produtos (aceita `?categoria=`)
- `/entrar` — login da equipe
- `/new` — página de criação de novo produto (exige login)
- `/edit/:id` — edição do produto (exige login)
- `/product/:id` — detalhe do produto
- `*` — página 404

---

## ℹ️ Observações

- Em desenvolvimento, o front usa a API de `backend/` (`.env.development` + proxy do Vite).
- Em produção, usa a MockAPI enquanto a variável `VITE_API_URL` não for definida na hospedagem.
- As fotos enviadas são reduzidas no navegador e guardadas no PostgreSQL. As que nenhum produto usa são apagadas depois de uma hora, no envio seguinte.

---

## 💡 Melhorias futuras

- Paginação e ordenação
- Filtro avançado por faixa de preço e estoque
- Hospedagem do backend

