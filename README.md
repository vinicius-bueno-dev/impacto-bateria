# Impacto Baterias — Site Institucional & Delivery

Site oficial da **Impacto Baterias**, projetado com foco **mobile-first**, design flat limpo (regra 60-30-10), acessibilidade para qualquer público e conversão direta via **WhatsApp** e **ligação telefônica**.

## Dados da Empresa
- **Nome:** Impacto Baterias
- **Telefone / WhatsApp:** (11) 98425-1713
- **Endereço:** Rua Joaquim Marra, 2094 — Vila Matilde / Vila Talarico, São Paulo - SP, CEP 03514-002
- **CNPJ:** 67.953.038/0001-50

## Rodar Localmente
```bash
npm start
```
Acesse `http://localhost:3000`.

## Deploy

### 1. GitHub Pages (Ativo automaticamente)
- Publicado automaticamente a cada push na branch `main` via `.github/workflows/deploy-pages.yml`.
- URL padrão: `https://vinicius-bueno-dev.github.io/impacto-bateria/`

### 2. Firebase Hosting (Google — Já preparado)
O arquivo `firebase.json` já está configurado apontando para a pasta `public/`, com cabeçalhos de segurança e cache otimizado. Para publicar no Firebase:
```bash
npx -y firebase-tools@latest login
npx -y firebase-tools@latest use --add   # selecione ou crie o projeto no Firebase Console
npx -y firebase-tools@latest deploy --only hosting
```

### 3. Railway (Opcional — Também pronto)
Já inclui `server.js`, `package.json` e `railway.json` com healthcheck `/health`.

## Quando definir o domínio próprio
Atualize a URL final em `public/sitemap.xml`, `public/robots.txt` e adicione `<link rel="canonical" href="https://seudominio.com.br/" />` em `public/index.html`.
