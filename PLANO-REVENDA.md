# Plano de Revenda — Como criar um novo site para um cliente

Roteiro completo para reutilizar esta base em outros clientes (revenda de sites
institucionais). O site da **JC Soluções Financeiras** é o caso de demonstração.

---

## 1. Princípios

- **1 cliente = 1 ambiente isolado** (repo, Netlify, Firebase, domínio).
  Nunca compartilhar banco de dados entre clientes.
- **Nada de dado inventado**: textos, taxas, certificações e parcerias só com
  informação confirmada pelo cliente; pendências marcadas como provisórias.
- **LGPD em todo site**: política de privacidade, consentimento no formulário,
  honeypot + validação de tempo, leads legíveis apenas pelo admin autenticado.
- O **cliente é dono** do domínio, do conteúdo e dos leads gerados no site dele.

---

## 2. Contas necessárias por cliente

| Serviço | O que criar | Custo |
| --- | --- | --- |
| GitHub | repositório do cliente (ou organização) | grátis |
| Netlify | novo **site** (mesma conta ou conta por cliente) | grátis* |
| Firebase | novo **projeto** (Auth + Firestore) | grátis (Spark) |
| Registro.br | domínio `.com.br` do cliente | ~R$ 40/ano |
| Google Analytics | propriedade nova | grátis |
| Search Console | propriedade nova | grátis |

\* Créditos Netlify são da **conta**, não do site: 300 créditos/mês, 15 por
deploy de produção. Com vários sites ativos, usar uma conta por cliente ou
upgrade para Personal (1.000 créditos).

---

## 3. Checklist do zero ao ar (novo cliente)

### 3.1 Clonar o código
```bash
git clone https://github.com/juliorodrigues123/sitejc.git nome-do-cliente
cd nome-do-cliente
# trocar o remote para o novo repositório do cliente
git remote set-url origin https://github.com/SEU-USUARIO/nome-do-cliente.git
```

### 3.2 Trocar a marca (busca no código)
O nome antigo aparece em **41 pontos** — procurar e substituir:
- `JC Soluções Financeiras` → nome do cliente (`src/` inteiro)
- `jcsolucoesfinanceiras.com.br` → domínio do cliente (`index.html`,
  `public/robots.txt`, `public/sitemap.xml`)
- `src/lib/defaultData.ts` → `companyName`, mensagem padrão do WhatsApp,
  textos institucionais padrão, FAQ, depoimentos provisórios
- `src/lib/firebase.ts` → `BOOTSTRAPPED_ADMIN_EMAIL` (admin do cliente)
- Cores: `#071B33`, `#123B63`, `#D6AD60` (navy/azul/ouro) — trocar por
  `src/index.css` + classes Tailwind usadas nas páginas
- Logo/marca no `src/components/Layout.tsx` (cabeçalho/rodapé)

### 3.3 Firebase do cliente
1. Criar projeto novo no console Firebase
2. Ativar **Authentication → Google** (habilitado) e criar admin inicial
3. Criar **Firestore** e publicar as `firestore.rules` deste projeto
   (trocando o e-mail de `isBootstrappedAdmin`)
4. Copiar as credenciais para `firebase-applet-config.json`
   (`projectId`, `appId`, `apiKey`, `authDomain`, `firestoreDatabaseId`)
5. **Authentication → Settings → Authorized domains**: adicionar o domínio
   do cliente (ex.: `meucliente.netlify.app` e o domínio próprio)

### 3.4 Netlify
1. *Add new site → Import from Git* → repositório do cliente
2. Build `npm run build`, publicação `dist` (o `netlify.toml` já faz isso)
3. **Make public** (projetos novos nascem privados → dão 401)
4. Definir nome do projeto (subdomínio) em *Project configuration → Name*

### 3.5 Domínio do cliente
1. Comprar no Registro.br (ou onde o cliente preferir)
2. Apontar para o Netlify:
   - **Mais simples:** trocar os nameservers do domínio pelos do Netlify, ou
   - Manter o registrador e criar registro **CNAME** `www` → `nome.netlify.app`
     e **A** `@` → o IP de produção do Netlify
3. HTTPS automático (certificado Let's Encrypt)
4. Ajustar `siteDomain` no painel, `robots.txt` e `sitemap.xml`
5. Redirecionar `*.netlify.app` → domínio próprio (Netlify faz isso)

### 3.6 Painel do cliente
- Entrar com a conta admin criada e preencher: telefone/WhatsApp reais,
  endereço, redes sociais, GA4, Search Console
- O cliente gerencia sozinho: serviços, blog, depoimentos, textos

---

## 4. Antes de entregar (validação)

- [ ] `npm run lint` e `npm run build` passando
- [ ] Testar as rotas: `/`, `/quem-somos`, `/solucoes`, `/para-voce`,
      `/para-empresas`, `/simule`, `/blog`, `/contato`, `/privacidade`,
      `/termos`, `/admin`
- [ ] Formulário enviando e aparecendo em **Contatos** no painel
- [ ] Botão de WhatsApp do cliente configurado (número real)
- [ ] Login do admin funcionando no domínio novo (domínio autorizado)
- [ ] `robots.txt`/`sitemap.xml` com o domínio correto
- [ ] GA4 recebendo eventos (após colocar o ID)
- [ ] Textos provisórios revisados pelo cliente
- [ ] Política de Privacidade e Termos revisados (razão social, contato, país)

---

## 5. Modelo de negócio sugerido

| Item | Observação |
| --- | --- |
| Site institucional (setup único) | valor único, inclui domínio 1º ano se desejar |
| Manutenção mensal | conteúdo, blog, ajustes, suporte — receita recorrente |
| Domínio e hospedagem | domínio ~R$ 40/ano; hospedagem Netlify grátis |
| Extras | e-mail profissional no domínio, páginas novas, integrações |

Regras do projeto: não prometer aprovação de crédito, taxas fixas ou
resultados; não inventar certificações, parcerias ou tempo de mercado.

---

## 6. Riscos e cuidados

- **Dados de leads são pessoais** — nunca misturar clientes; ao encerrar
  contrato, apagar os leads do projeto do cliente.
- **Conta do cliente**: preferir que ele tenha (ou venha a ter) acesso às
  contas do domínio/Netlify/Firebase — combinado por escrito.
- **Não revender a conta pessoal** GitHub/Google: criar contas novas por projeto.
- **Créditos Netlify**: acompanhar o consumo antes de publicar em série.

---

## 7. Billing, contas e hospedagem (Netlify × Cloudflare)

### O que é "billing"
Sistema de cobrança/limite de cada ferramenta. **Nenhuma exige cartão no plano
gratuito** — o limite é de uso, não financeiro.

| Ferramenta | Modelo grátis | Limite prático |
| --- | --- | --- |
| Netlify | 300 créditos/mês · 15 por deploy · 20 por GB de tráfego | acaba → publicações pausam (site atual fica no ar) |
| Firebase (Spark) | ~50 mil leituras/dia, ~20 mil escritas/dia por projeto | estourou → site mostra conteúdo padrão (não trava) |
| Google Cloud billing | só necessário para criar vários projetos Firebase e cotas maiores | ter billing ≠ gastar (cobra só o excedente) |
| Registro.br | ~R$ 40/ano por domínio `.com.br` | anual |

### Estratégia de contas por cliente

| Estratégia | E-mails | Quando usar |
| --- | --- | --- |
| 1 conta Netlify, vários sites | 1 | até ~2 sites (créditos divididos) |
| 1 conta, vários **teams** | 1 | isolar créditos por cliente |
| Contas separadas por cliente | alias: `voce+cliente@gmail.com` | volume maior, isolamento total |
| Upgrade (Personal) | 1 | quando a publicação em série justificar |

Recomendado: começar com **1 conta + times**; separar contas só se a gestão
compensar. Nunca vender/repassar a conta pessoal.

### Cloudflare Pages — alternativa quando os créditos apertarem

| | Netlify Free (atual) | Cloudflare Pages Free |
| --- | --- | --- |
| Sites | vários | ilimitados |
| Tráfego | ~15 GB/mês (créditos) | **ilimitado** |
| Builds | 15 créditos cada (500/mês no total de créditos) | **500/mês grátis** |
| DDoS/CDN | sim | sim (rede maior) |
| Interface | PT/EN | inglês |
| Migração do nosso projeto | — | trocar `netlify.toml` por `public/_headers`; `_redirects` já é compatível |

**Regra prática:** fica no Netlify enquanto os créditos durarem; migra para
Cloudflare Pages quando (a) publicações em série ou (b) tráfego alto. Migração
≈ meio dia, sem queda do site.

### Outras alternativas
- **Vercel** (grátis, hobby) — ótimo, exige ajustar configuração
- **GitHub Pages** — simples, sem redirects avançados
- **Hospedagem tradicional** (Locaweb/Hostinger) — **não serve** para React +
  Firebase (exige build); só para domínio/e-mail
