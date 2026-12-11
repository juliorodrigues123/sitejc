# Segurança, Backup e Estabilidade — Rotina do site

Checklist operacional do site da JC Soluções Financeiras (e base para novos clientes).
Custo de tudo aqui: **R$ 0**.

---

## 1. Restringir a chave do Firebase ao domínio (segurança)

A chave da API (`AIzaSy...`) é pública por natureza em sites Firebase — o que a
protege é a **restrição de uso**. Sem restrição, qualquer pessoa pode usar sua
chave para consumir sua cota (ou tentar acessar dados).

**Como fazer (uma vez só, ~5 min):**

1. Abra <https://console.cloud.google.com/apis/credentials>
   (use a mesma conta Google do projeto `gen-lang-client-0669202716`)
2. Na lista, clique na chave **API key** do projeto
3. Em **Restrições de aplicativo** → marque **Websites**
4. Adicione os referrers permitidos:
   ```
   https://jcsolucoes.netlify.app/*
   ```
   (adicionar também o domínio próprio quando existir, ex.:
   `https://www.jcsolucoesfinanceiras.com.br/*`)
5. Salvar

**⚠️ Testar imediatamente depois (aba anônima):**
- [ ] Site abre e carrega serviços/blog/depoimentos
- [ ] Login do admin (`/admin`) funciona
- [ ] Formulário de contato envia e aparece em **Contatos**
- [ ] Painel salva alterações

Se algo falhar: volte em *Restrições de aplicativo* → **Websites** → ajuste o
referrer (erro mais comum: esquecer a barra `/*` ou escrever sem `https://`).

**O que NÃO mudar:** a chave em si continua a mesma — só o "onde pode ser usada"
que muda. As regras de dados continuam valendo (`firestore.rules`).

---

## 2. Backup dos dados dos leads (LGPD + segurança)

Os leads são **dados pessoais**. O banco (Firestore) no plano grátis **não tem
backup automático** — por isso a rotina mensal.

### Backup rápido (2 minutos) — fazer todo dia 1º do mês

1. Painel → `/admin` → aba **Contatos**
2. Clique em **Exportar CSV** (ícone de seta para baixo)
3. Salve a planilha numa pasta `backups/` com o nome `contatos-AAAA-MM.csv`
   (ex.: `contatos-2026-12.csv`)

O CSV contém: protocolo, nome, telefone, e-mail, CPF/CNPJ, empresa, solução,
valor, horário, origem, status, data e consentimento LGPD.

### Backup completo (10 minutos) — trimestral

1. <https://console.firebase.google.com> → projeto → **Firestore**
2. Menu lateral → **Import/Export** → **Export** (exportação para Google Storage)
3. Escolha um bucket e exporte — gera cópia de **todas** as coleções
   (leads, services, blogPosts, testimonials, settings, institutional, admins)

### Rotina de retenção (LGPD)

- [ ] Todo mês: exportar CSV
- [ ] A cada 6 meses: revisar e **apagar** leads antigos (aba Contatos → excluir)
      ou combinar com o cliente a retenção adequada
- [ ] Nunca compartilhar o CSV por e-mail sem necessidade — preferir pasta
      protegida/com senha

---

## 3. Monitor de uptime (avisar se o site cair)

### UptimeRobot (grátis, 50 monitores)

1. Cadastro em <https://uptimerobot.com> (e-mail + senha)
2. **Add New Monitor**
   - Monitor Type: **HTTP(s)**
   - Friendly Name: `JC Soluções - Site`
   - URL: `https://jcsolucoes.netlify.app`
   - Interval: **5 minutes**
3. Em **Alert Contacts** adicione seu e-mail (e WhatsApp/e-mail do cliente se for
   site de cliente)
4. Salvar — se o site não responder, você recebe aviso em minutos

Sugestão de monitores:
- [ ] `https://jcsolucoes.netlify.app` (site)
- [ ] `https://jcsolucoes.netlify.app/admin` (painel)

---

## 4. Contas e acesso (checklist)

- [ ] **2FA (verificação em 2 etapas)** ativada no Google (conta admin)
- [ ] **2FA** no GitHub e no Netlify
- [ ] Senhas únicas por serviço (gerenciador de senhas recomendado)
- [ ] Conta admin do site = `juliorodrigues250706@gmail.com` (único admin inicial)
- [ ] Para adicionar outro admin: painel → *Comercial, SEO e Equipe* →
      Administradores (não editar regras à mão)
- [ ] Domínio do Firebase autorizado (Authentication → Authorized domains)

---

## 5. Estabilidade — rotina de publicação

- [ ] **Agrupar alterações**: 1 deploy por rodada (economiza créditos Netlify)
- [ ] Antes de publicar: `npm run lint` + `npm run build` locais
- [ ] Conferir a página no ar depois do deploy (home, /simule, /admin)
- [ ] Acompanhar créditos: Netlify → *Usage & billing*
- [ ] Quando os créditos/banda apertarem: **migrar para Cloudflare Pages**
      (ilimitado) — ver `PLANO-REVENDA.md`

---

## 6. Se algo falhar — primeiro socorro

| Sintoma | Causa provável | Ação |
| --- | --- | --- |
| Site abre em branco | build com erro | Netlify → Deploys → ver log; reverter para deploy anterior |
| Login do admin: `auth/unauthorized-domain` | domínio novo não autorizado | Firebase → Authentication → Authorized domains |
| Login entra mas nada carrega/salva | regra desatualizada | Firestore → Segurança → publicar as `firestore.rules` do repo |
| Site mostra textos padrão (genéricos) | cota do Firestore ou rede | normal: conteúdo padrão de segurança; verificar quotas |
| Formulário não aparece no painel | regras/permissão | conferir `firestore.rules` publicadas |
| Créditos Netlify zerados | limite do plano free | esperar ciclo mensal, agrupar deploys ou migrar p/ Cloudflare |
