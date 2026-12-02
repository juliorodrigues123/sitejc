# Especificação de Segurança Firestore — JC Soluções Financeiras

## 1. Invariantes de Dados
1. Todo documento de `/leads/{leadId}` contém dados pessoais (PII) e só pode ser criado com consentimento explícito (`lgpdConsent == true`), `status == 'novo'`, `internalNotes == ''` e timestamps idênticos a `request.time`.
2. Nenhum visitante ou usuário comum pode ler, listar, atualizar ou excluir registros em `/leads`. Apenas administradores autenticados com `email_verified == true` possuem acesso.
3. Os catálogos públicos (`/services`, `/blog_posts`, `/testimonials`, `/site_config`) permitem leitura pública exclusivamente de registros publicados/ativos e bloqueiam qualquer escrita por usuários não administradores.
4. O controle de acesso administrativo usa exclusivamente e-mail verificado (`juliorodrigues250706@gmail.com` como administrador inicial) ou registro confiável em `/admins/{uid}`, proibindo auto-elevação de privilégio.

## 2. Payloads Adversariais ("Dirty Dozen")
1. **PII Leak (Read)**: Visitante não autenticado ou usuário comum tenta `get` ou `list` em `/leads`. -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Lead**: Visitante envia `leads/{id}` com campo extra `isApproved: true`. -> `PERMISSION_DENIED` (`hasOnly`).
3. **Pre-set Internal Notes / Status Spoofing on Lead**: Visitante cria lead já com `status: 'concluido'` ou `internalNotes: 'ok'`. -> `PERMISSION_DENIED`.
4. **Fake Timestamp on Lead**: Visitante envia `createdAt` manipulado no passado/futuro diferente de `request.time`. -> `PERMISSION_DENIED`.
5. **Missing LGPD Consent**: Visitante envia lead com `lgpdConsent: false`. -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Atacante tenta criar `/leads/` com ID de 500 caracteres ou caracteres especiais (`../../admin`). -> `PERMISSION_DENIED` (`isValidId`).
7. **Unverified Admin Email Spoof**: Usuário com `email == 'juliorodrigues250706@gmail.com'` mas `email_verified == false` tenta ler `/leads`. -> `PERMISSION_DENIED`.
8. **Self-Assigned Admin Privilege**: Usuário autenticado comum tenta escrever em `/admins/{uid}` para virar admin. -> `PERMISSION_DENIED`.
9. **Unauthorized Blog Publish**: Usuário comum tenta criar ou editar `/blog_posts/{id}`. -> `PERMISSION_DENIED`.
10. **Draft Post Leak**: Visitante tenta ler artigo em `/blog_posts/{id}` onde `published == false`. -> `PERMISSION_DENIED`.
11. **Oversized String DoS ("Denial of Wallet")**: Atacante envia `message` com 50.000 caracteres em `/leads`. -> `PERMISSION_DENIED`.
12. **Site Settings Tampering**: Usuário não-admin tenta alterar `/site_config/settings` para redirecionar WhatsApp ou GA4. -> `PERMISSION_DENIED`.
