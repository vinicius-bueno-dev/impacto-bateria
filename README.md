# Impacto Baterias — Site Institucional & Delivery

Site oficial da **Impacto Baterias**, projetado com foco **mobile-first**, navegação fluida baseada em scroll e conversão imediata via **WhatsApp** e **ligação telefônica**.

## Dados da Empresa
- **Nome:** Impacto Baterias
- **Telefone / WhatsApp:** (11) 98425-1713
- **Endereço:** Rua Joaquim Marra, 2094 — Vila Talarico, São Paulo - SP, CEP 03514-002
- **CNPJ:** 67.953.038/0001-50

## Estrutura do Projeto
- `server.js` — Servidor HTTP Node.js pronto para produção (zero dependências externas, compressão Gzip, cabeçalhos de segurança, cache otimizado e endpoint `/health` para Railway).
- `railway.json` — Configuração de build (Nixpacks), start command e healthcheck na Railway.
- `public/index.html` — Estrutura semântica HTML5 com SEO completo e JSON-LD (`AutoPartsStore` + `FAQPage`).
- `public/css/tokens.css` — Design System (paleta azul e amarelo inspirada no segmento de baterias, tipografia, espaçamentos e animações).
- `public/css/styles.css` — Estilos responsivos mobile-first, barra fixa de conversão mobile e micro-interações.
- `public/js/app.js` — Cotador rápido integrado ao WhatsApp, accordion de FAQ, barra de progresso e animações de scroll.
- `public/assets/logo.svg`, `favicon.svg`, `hero-battery.svg` — Identidade visual vetorial ultraleve.
- `public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest` — SEO técnico e manifesto web.

## Rodar Localmente
```bash
npm start
```
Acesse `http://localhost:3000`.

## Subir na Railway
O projeto já está configurado com `package.json`, `server.js` (lendo `process.env.PORT`) e `railway.json`.

### Opção 1 — Via GitHub (Recomendado)
1. Crie um repositório no GitHub e faça push deste diretório.
2. No painel da [Railway](https://railway.com/), clique em **New Project → Deploy from GitHub Repo** e selecione o repositório.
3. A Railway detectará automaticamente `railway.json` e `npm start`.
4. Em **Settings → Networking**, clique em **Generate Domain** para gerar a URL pública (depois você poderá vincular seu domínio próprio ali mesmo).

### Opção 2 — Via Railway CLI
```bash
npm i -g @railway/cli
railway login
railway init
railway up
```

## Quando definir o domínio próprio
Após configurar o domínio na Railway, atualize a URL base em:
- `public/sitemap.xml` (`<loc>https://seudominio.com.br/</loc>`)
- `public/robots.txt` (`Sitemap: https://seudominio.com.br/sitemap.xml`)
- `public/index.html` (adicione `<link rel="canonical" href="https://seudominio.com.br/" />` e URLs absolutas em `og:url` / `og:image`).
