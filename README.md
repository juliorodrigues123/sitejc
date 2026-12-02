# JC Soluções Financeiras — Site Institucional

Site institucional completo da **JC Soluções Financeiras**: páginas institucionais,
catálogo de soluções, blog, formulários de captação de leads e painel administrativo
protegido.

> **Não há uso de API do Gemini nem backend próprio.** O site é um aplicativo
> **estático (SPA)** publicado como `dist`, que conversa direto com **Firebase
> (Authentication + Firestore)** usando as regras de segurança publicadas em
> `firestore.rules`.

---

## Requisitos

- Node.js 20+ (usa-se Node 22 no build do Netlify)
- `npm` (o Netlify roda `npm run build`)

## Comandos

| Comando           | O que faz                                                     |
| ----------------- | ------------------------------------------------------------- |
| `npm install`     | Instala as dependências                                        |
| `npm run dev`     | Sobe o ambiente local em `http://localhost:3000`               |
| `npm run build`   | Gera a versão de produção em `dist/`                           |
| `npm run preview` | Serve o `dist/` localmente (equivalente ao que vai ao ar)      |
| `npm run lint`    | Verificação de tipos (`tsc --noEmit`) — deve passar sem erros  |
| `npm run clean`   | Remove a pasta `dist/`                                         |

## Estrutura

```
src/
  components/    Layout (menu fixo, rodapé, WhatsApp, LGPD), LeadForm,
                 Reveal (animações), SeoHead (SEO/GA), EditorialImage
  pages/         Home, Quem Somos, Soluções, Para Você, Para Empresas,
                 Simule, Blog (+ post), Contato, Termos/Privacidade, Admin
  context/       SiteContext — carrega conteúdo público com fallback seguro
  lib/           defaultData (conteúdo editável padrão), firestoreApi,
                 firebase, validation
  shared/        types + categorias de serviços, blog e depoimentos
  assets/images/  imagens editoriais do site
public/          robots.txt, sitemap.xml, _redirects
firestore.rules  Regras de segurança (leitura pública de conteúdo publicado,
                 leads criáveis apenas com aceite de LGPD, admin autenticado)
```

## Rotas

`/` · `/quem-somos` · `/solucoes` · `/para-voce` · `/para-empresas` ·
`/simule` · `/blog` · `/blog/:slug` · `/contato` · `/privacidade` ·
`/termos` · `/admin`

## Painel administrativo

Acesse `/admin` e entre com a conta Google autorizada (`BOOTSTRAPPED_ADMIN_EMAIL`
em `src/lib/firebase.ts`). É possível gerenciar: contatos recebidos, serviços,
artigos do blog, depoimentos autorizados, textos institucionais e dados
comerciais (WhatsApp, telefone, horários, redes sociais, GA4 e token do Search
Console).

Os dados de clientes **nunca são expostos publicamente**: a coleção `leads` só
é legível por administradores autenticados.

## Configuração

1. `firebase-applet-config.json` — credenciais do projeto Firebase.
2. `.env` (opcional) — `VITE_SITE_URL` = URL publicada do site, usada por
   `public/robots.txt` e `public/sitemap.xml`.
3. Painel → *Dados comerciais*: preencher telefone/WhatsApp reais e confirmar o
   endereço antes de liberar o mapa.
4. **Google Analytics**: informe o ID `G-XXXXXXXXXX` no painel; o script é
   injetado automaticamente.
5. **Google Search Console**: informe a meta tag de verificação no painel.

## Segurança

- Formulários com honeypot + limite mínimo de tempo de preenchimento.
- Validação de CPF/CNPJ (dígitos verificadores), telefone e e-mail.
- Consentimento LGPD obrigatório antes de qualquer envio.
- Acesso administrativo exclusivamente via Firebase Auth (e-mail verificado).
- Regras de Firestore descritas em `firestore.rules` e especificadas em
  `security_spec.md`.

## Publicação (Netlify)

`netlify.toml` já configura build (`npm run build`), publicação em `dist/`,
fallback SPA (`/* -> /index.html`), cabeçalhos de segurança e cache imutável de
`/assets/*`.
