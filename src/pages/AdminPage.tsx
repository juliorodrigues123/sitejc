import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookText,
  Briefcase,
  Building2,
  Download,
  FileEdit,
  Inbox,
  LogOut,
  MessageCircle,
  MessageSquareQuote,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { AdminAuthGate } from '../components/admin/AdminAuthGate.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase.ts';
import {
  adminAddAdmin,
  adminDeleteAdmin,
  adminDeleteBlogPost,
  adminDeleteLead,
  adminDeleteService,
  adminDeleteTestimonial,
  adminListAdmins,
  adminListBlogPosts,
  adminListLeads,
  adminListServices,
  adminListTestimonials,
  adminSaveBlogPost,
  adminSaveInstitutional,
  adminSaveService,
  adminSaveSettings,
  adminSaveTestimonial,
  adminUpdateLead,
} from '../lib/firestoreApi.ts';
import { buildWhatsappLink } from '../lib/validation.ts';
import {
  BLOG_CATEGORIES,
  SERVICE_CATEGORIES,
  type AdminUserPublic,
  type BlogCategory,
  type BlogPost,
  type InstitutionalContent,
  type LeadItem,
  type LeadSource,
  type LeadStatus,
  type ServiceCategory,
  type ServiceItem,
  type SiteSettings,
  type Testimonial,
} from '../shared/types.ts';

type AdminTab = 'leads' | 'blog' | 'testimonials' | 'services' | 'institutional' | 'settings';

const COVER_PRESETS = [
  {
    label: 'Blog e Novidades',
    url: '/src/assets/images/blog_editorial_finance_1796166565354.jpg',
  },
  {
    label: 'Consultoria Institucional',
    url: '/src/assets/images/about_institutional_office_1796166564549.jpg',
  },
  {
    label: 'Planejamento Pessoal',
    url: '/src/assets/images/personal_finance_planning_1796166564557.jpg',
  },
  {
    label: 'Estratégia Empresarial',
    url: '/src/assets/images/corporate_strategy_meeting_1796166565481.jpg',
  },
];

const STATUS_LABELS: Record<LeadStatus, string> = {
  novo: 'Novo',
  em_atendimento: 'Em atendimento',
  concluido: 'Concluído',
  arquivado: 'Arquivado',
};

const SOURCE_LABELS: Record<LeadSource, string> = {
  simulacao: 'Simulação',
  empresas: 'Empresas (PJ)',
  contato: 'Contato Geral',
};

function formatErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.toLowerCase().includes('permission')) {
          return 'Permissão insuficiente no Firestore para esta operação.';
        }
        return parsed.error;
      }
    } catch {
      return err.message || fallback;
    }
  }
  return fallback;
}

export function AdminPage() {
  const {
    isAuthorizedAdmin,
    adminUser,
    logoutAdmin,
    refreshPublicData,
    settings,
    institutional,
  } = useSite();

  const [activeTab, setActiveTab] = useState<AdminTab>('leads');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Admin datasets
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserPublic[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  // Leads filters & selection
  const [leadStatusFilter, setLeadStatusFilter] = useState<'todos' | LeadStatus>('todos');
  const [leadSourceFilter, setLeadSourceFilter] = useState<'todas' | LeadSource>('todas');
  const [leadSearch, setLeadSearch] = useState('');
  const [selectedLead, setSelectedLead] = useState<LeadItem | null>(null);
  const [leadStatusDraft, setLeadStatusDraft] = useState<LeadStatus>('novo');

  // Link direto do WhatsApp para acionar o cliente a partir do contato selecionado.
  const buildLeadWhatsappUrl = useCallback((lead: LeadItem): string | null => {
    const firstName = lead.fullName.trim().split(/\s+/)[0] || 'tudo bem';
    return buildWhatsappLink(
      lead.phone,
      `Olá, ${firstName}! Aqui é a equipe da Hamburgueria do Zé. Recebemos o seu pedido ${lead.protocol} aqui pelo site. Como podemos ajudar?`,
    );
  }, []);

  const leadWhatsappUrl = useMemo(
    () => (selectedLead ? buildLeadWhatsappUrl(selectedLead) : null),
    [selectedLead, buildLeadWhatsappUrl],
  );
  const [leadNotesDraft, setLeadNotesDraft] = useState('');

  // Blog CRUD form state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingPostCreatedAt, setEditingPostCreatedAt] = useState<string | undefined>(undefined);
  const [postForm, setPostForm] = useState({
    title: '',
    slug: '',
    category: BLOG_CATEGORIES[0] as BlogCategory,
    summary: '',
    content: '',
    coverImage: COVER_PRESETS[0].url,
    readingTime: '4 min de leitura',
    authorName: 'Equipe Editorial da Hamburgueria do Zé',
    published: true,
  });

  // Testimonials CRUD form state
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [editingTestimonialCreatedAt, setEditingTestimonialCreatedAt] = useState<string | undefined>(
    undefined,
  );
  const [testimonialForm, setTestimonialForm] = useState({
    authorName: '',
    authorRole: '',
    companyOrContext: '',
    quote: '',
    isProvisional: false,
    published: true,
    sortOrder: 0,
  });

  // Services CRUD form state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState({
    title: '',
    category: SERVICE_CATEGORIES[0] as ServiceCategory,
    price: '',
    description: '',
    featuresText: '',
    targetProfile: '',
    availabilityNote: 'Preços e disponibilidade sujeitos a alteração sem aviso prévio.',
    isActive: true,
    sortOrder: 0,
  });

  // Institutional & Settings forms
  const [instForm, setInstForm] = useState<InstitutionalContent | null>(institutional);
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(settings);

  // New authorized admin (UID + name + email)
  const [newAdmin, setNewAdmin] = useState({ uid: '', name: '', email: '' });

  const isBootstrappedAdmin =
    adminUser?.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (institutional) setInstForm(institutional);
  }, [institutional]);

  useEffect(() => {
    if (settings) setSettingsForm(settings);
  }, [settings]);

  const showMsg = useCallback((type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 5000);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingAdminData(true);
    try {
      const [leadsRes, blogRes, testRes, servRes, usersRes] = await Promise.allSettled([
        adminListLeads(),
        adminListBlogPosts(),
        adminListTestimonials(),
        adminListServices(),
        adminListAdmins(),
      ]);

      if (leadsRes.status === 'fulfilled') setLeads(leadsRes.value);
      if (blogRes.status === 'fulfilled') setBlogPosts(blogRes.value);
      if (testRes.status === 'fulfilled') setTestimonials(testRes.value);
      if (servRes.status === 'fulfilled') setServices(servRes.value);
      if (usersRes.status === 'fulfilled') setAdminUsers(usersRes.value);
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao carregar dados administrativos.'));
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAuthorizedAdmin, showMsg]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return leads.filter((l) => {
      const sOk = leadStatusFilter === 'todos' || l.status === leadStatusFilter;
      const srcOk = leadSourceFilter === 'todas' || l.source === leadSourceFilter;
      const qOk =
        !q ||
        l.fullName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.protocol.toLowerCase().includes(q) ||
        l.solutionType.toLowerCase().includes(q);
      return sOk && srcOk && qOk;
    });
  }, [leads, leadStatusFilter, leadSourceFilter, leadSearch]);

  if (!isAuthorizedAdmin || !adminUser) {
    return (
      <>
        <SeoHead
          title="Área Administrativa"
          description="Painel administrativo protegido por Firebase Authentication da Hamburgueria do Zé."
        />
        <AdminAuthGate />
      </>
    );
  }

  // ---- LEADS HANDLERS ----
  const handleSelectLead = (lead: LeadItem) => {
    setSelectedLead(lead);
    setLeadStatusDraft(lead.status);
    setLeadNotesDraft(lead.internalNotes);
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    try {
      await adminUpdateLead(selectedLead.id, leadStatusDraft, leadNotesDraft);
      const updatedLead: LeadItem = {
        ...selectedLead,
        status: leadStatusDraft,
        internalNotes: leadNotesDraft.trim().slice(0, 2000),
        updatedAt: new Date().toISOString(),
      };
      setLeads((prev) => prev.map((l) => (l.id === updatedLead.id ? updatedLead : l)));
      setSelectedLead(updatedLead);
      showMsg('ok', 'Pedido atualizado com sucesso.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao atualizar contato.'));
    }
  };

  const handleDeleteLead = async (id: string) => {
    try {
      await adminDeleteLead(id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
      if (selectedLead?.id === id) setSelectedLead(null);
      showMsg('ok', 'Pedido removido.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Não foi possível excluir o pedido.'));
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Protocolo',
      'Origem',
      'Status',
      'Nome',
      'Telefone',
      'Email',
      'CPF/CNPJ',
      'Empresa',
      'Solução',
      'Valor Aproximado',
      'Entrega',
      'Endereço',
      'Data',
    ];
    const rows = filteredLeads.map((l) =>
      [
        l.protocol,
        SOURCE_LABELS[l.source],
        STATUS_LABELS[l.status],
        l.fullName,
        l.phone,
        l.email,
        l.cpfCnpj,
        l.companyName,
        l.solutionType,
        l.approximateValue,
        l.deliveryType === 'entrega'
          ? 'Entrega'
          : l.deliveryType === 'retirada'
            ? 'Retirada'
            : '',
        l.address,
        new Date(l.createdAt).toLocaleString('pt-BR'),
      ]
        .map((v) => `"${String(v || '').replace(/"/g, '""')}"`)
        .join(','),
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jc-solucoes-contatos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---- BLOG HANDLERS ----
  const resetPostForm = () => {
    setEditingPostId(null);
    setEditingPostCreatedAt(undefined);
    setPostForm({
      title: '',
      slug: '',
      category: BLOG_CATEGORIES[0],
      summary: '',
      content: '',
      coverImage: COVER_PRESETS[0].url,
      readingTime: '4 min de leitura',
      authorName: 'Equipe Editorial da Hamburgueria do Zé',
      published: true,
    });
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const computedSlug =
      (postForm.slug.trim() || postForm.title)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    if (computedSlug.length < 3) {
      showMsg('err', 'Informe um título ou slug válido com pelo menos 3 caracteres.');
      return;
    }
    if (postForm.summary.trim().length < 10) {
      showMsg('err', 'O resumo deve ter pelo menos 10 caracteres.');
      return;
    }
    if (postForm.content.trim().length < 20) {
      showMsg('err', 'O conteúdo completo deve ter pelo menos 20 caracteres.');
      return;
    }

    try {
      const saved = await adminSaveBlogPost(editingPostId, {
        ...postForm,
        slug: computedSlug,
        existingCreatedAt: editingPostCreatedAt,
      });

      if (editingPostId) {
        setBlogPosts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      } else {
        setBlogPosts((prev) => [saved, ...prev]);
      }
      resetPostForm();
      await refreshPublicData();
      showMsg('ok', 'Artigo salvo com sucesso.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao salvar artigo.'));
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await adminDeleteBlogPost(id);
      setBlogPosts((prev) => prev.filter((p) => p.id !== id));
      if (editingPostId === id) resetPostForm();
      await refreshPublicData();
      showMsg('ok', 'Artigo excluído.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao excluir artigo.'));
    }
  };

  // ---- TESTIMONIALS HANDLERS ----
  const resetTestimonialForm = () => {
    setEditingTestimonialId(null);
    setEditingTestimonialCreatedAt(undefined);
    setTestimonialForm({
      authorName: '',
      authorRole: '',
      companyOrContext: '',
      quote: '',
      isProvisional: false,
      published: true,
      sortOrder: 0,
    });
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (testimonialForm.authorName.trim().length < 2) {
      showMsg('err', 'Informe o nome do cliente (mínimo 2 caracteres).');
      return;
    }
    if (testimonialForm.quote.trim().length < 10) {
      showMsg('err', 'O depoimento deve ter pelo menos 10 caracteres.');
      return;
    }

    try {
      const saved = await adminSaveTestimonial(editingTestimonialId, {
        ...testimonialForm,
        existingCreatedAt: editingTestimonialCreatedAt,
      });

      if (editingTestimonialId) {
        setTestimonials((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
      } else {
        setTestimonials((prev) => [...prev, saved]);
      }
      resetTestimonialForm();
      await refreshPublicData();
      showMsg('ok', 'Depoimento salvo com sucesso.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao salvar depoimento.'));
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    try {
      await adminDeleteTestimonial(id);
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      if (editingTestimonialId === id) resetTestimonialForm();
      await refreshPublicData();
      showMsg('ok', 'Depoimento excluído.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao excluir depoimento.'));
    }
  };

  // ---- SERVICES HANDLERS ----
  const resetServiceForm = () => {
    setEditingServiceId(null);
    setServiceForm({
      title: '',
      category: SERVICE_CATEGORIES[0],
      price: '',
      description: '',
      featuresText: '',
      targetProfile: '',
      availabilityNote: 'Preços e disponibilidade sujeitos a alteração sem aviso prévio.',
      isActive: true,
      sortOrder: services.length + 1,
    });
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (serviceForm.title.trim().length < 3) {
      showMsg('err', 'O nome do serviço deve ter pelo menos 3 caracteres.');
      return;
    }
    if (serviceForm.description.trim().length < 10) {
      showMsg('err', 'A descrição do serviço deve ter pelo menos 10 caracteres.');
      return;
    }

    const features = serviceForm.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    try {
      const saved = await adminSaveService(editingServiceId, {
        title: serviceForm.title,
        category: serviceForm.category,
        price: serviceForm.price,
        description: serviceForm.description,
        features,
        targetProfile: serviceForm.targetProfile,
        availabilityNote: serviceForm.availabilityNote,
        isActive: serviceForm.isActive,
        sortOrder: Number(serviceForm.sortOrder) || 0,
      });

      if (editingServiceId) {
        setServices((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      } else {
        setServices((prev) => [...prev, saved]);
      }
      resetServiceForm();
      await refreshPublicData();
      showMsg('ok', 'Serviço atualizado com sucesso.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao salvar serviço.'));
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await adminDeleteService(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      if (editingServiceId === id) resetServiceForm();
      await refreshPublicData();
      showMsg('ok', 'Serviço removido.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao excluir serviço.'));
    }
  };

  // ---- INSTITUTIONAL & SETTINGS HANDLERS ----
  const handleSaveInstitutional = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instForm) return;
    try {
      await adminSaveInstitutional(instForm);
      await refreshPublicData();
      showMsg('ok', 'Textos institucionais atualizados.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao salvar textos institucionais.'));
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    try {
      const saved = await adminSaveSettings(settingsForm);
      setSettingsForm(saved);
      await refreshPublicData();
      showMsg('ok', 'Informações comerciais, domínio e SEO salvos.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Erro ao salvar configurações comerciais.'));
    }
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await adminAddAdmin(newAdmin.uid, newAdmin.name, newAdmin.email);
      setAdminUsers((prev) => {
        const exists = prev.some((u) => u.id === created.id);
        return exists ? prev.map((u) => (u.id === created.id ? created : u)) : [...prev, created];
      });
      setNewAdmin({ uid: '', name: '', email: '' });
      showMsg('ok', 'Novo administrador autorizado cadastrado.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Não foi possível autorizar o administrador.'));
    }
  };

  const handleDeleteAdminUser = async (id: string) => {
    try {
      await adminDeleteAdmin(id);
      setAdminUsers((prev) => prev.filter((u) => u.id !== id));
      showMsg('ok', 'Acesso administrativo removido.');
    } catch (err) {
      showMsg('err', formatErrorMessage(err, 'Não foi possível remover administrador.'));
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'leads', label: `Contatos (${leads.length})`, icon: Inbox },
    { id: 'blog', label: `Blog (${blogPosts.length})`, icon: BookText },
    { id: 'testimonials', label: `Depoimentos (${testimonials.length})`, icon: MessageSquareQuote },
    { id: 'services', label: `Serviços (${services.length})`, icon: Briefcase },
    { id: 'institutional', label: 'Textos Institucionais', icon: FileEdit },
    { id: 'settings', label: 'Comercial, SEO e Equipe', icon: Building2 },
  ];

  return (
    <>
      <SeoHead
        title="Painel Administrativo"
        description="Área administrativa autenticada da Hamburgueria do Zé."
      />

      <div className="min-h-[80vh] bg-[#F4F6F8] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Workspace Header */}
          <div className="flex flex-col gap-4 rounded-xl border border-[#14110F]/10 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C1121F]">
                Painel Administrativo · Sessão Segura Firebase
              </p>
              <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#14110F] sm:text-3xl">
                Gestão Hamburgueria do Zé
              </h1>
              <p className="mt-1 text-xs text-[#14110F]/65">
                Conectado como <strong className="text-[#14110F]">{adminUser.name}</strong> ({adminUser.email})
              </p>
            </div>

            <button
              type="button"
              onClick={() => void logoutAdmin()}
              className="inline-flex items-center gap-2 self-start rounded-md border border-[#14110F]/20 px-4 py-2 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8] sm:self-auto"
            >
              <LogOut className="h-4 w-4" />
              Encerrar sessão
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className={`mt-4 rounded-lg border px-4 py-3 text-sm font-medium ${
                feedback.type === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-red-300 bg-red-50 text-red-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#14110F] text-white'
                      : 'border border-[#14110F]/15 bg-white text-[#14110F]/80 hover:border-[#14110F]/40'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loadingAdminData && (
            <p className="mt-6 text-sm text-[#14110F]/65">Carregando registros protegidos...</p>
          )}

          {/* TAB 1: LEADS CRUD */}
          {activeTab === 'leads' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14110F]/10 pb-4">
                  <h2 className="font-editorial text-xl font-semibold text-[#14110F]">
                    Contatos e Solicitações Recebidas
                  </h2>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#14110F]/20 px-3 py-1.5 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Exportar CSV
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#14110F]/45" />
                    <input
                      type="search"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Buscar nome, protocolo..."
                      className="w-full rounded-md border border-[#14110F]/20 py-2 pl-8 pr-3 text-xs text-[#14110F]"
                    />
                  </div>
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value as 'todos' | LeadStatus)}
                    className="rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  >
                    <option value="todos">Todos os status</option>
                    <option value="novo">Novo</option>
                    <option value="em_atendimento">Em atendimento</option>
                    <option value="concluido">Concluído</option>
                    <option value="arquivado">Arquivado</option>
                  </select>
                  <select
                    value={leadSourceFilter}
                    onChange={(e) => setLeadSourceFilter(e.target.value as 'todas' | LeadSource)}
                    className="rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  >
                    <option value="todas">Todas as origens</option>
                    <option value="simulacao">Simulação</option>
                    <option value="empresas">Empresas (PJ)</option>
                    <option value="contato">Contato Geral</option>
                  </select>
                </div>

                {filteredLeads.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#14110F]/65">
                    Nenhum pedido recebido corresponde aos filtros selecionados.
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-[#14110F]/10">
                    {filteredLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className={`flex flex-col gap-2 py-4 px-3 rounded-lg transition-colors cursor-pointer sm:flex-row sm:items-center sm:justify-between ${
                          selectedLead?.id === lead.id ? 'bg-[#F4F6F8]' : 'hover:bg-[#F4F6F8]/60'
                        }`}
                        onClick={() => handleSelectLead(lead)}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#14110F]/60">
                            <span className="font-mono font-semibold text-[#14110F] tabular-nums">
                              {lead.protocol}
                            </span>
                            <span>·</span>
                            <span>{SOURCE_LABELS[lead.source]}</span>
                            <span>·</span>
                            <span className="font-semibold text-[#C1121F]">
                              {STATUS_LABELS[lead.status]}
                            </span>
                          </div>
                          <div className="mt-1 font-semibold text-sm text-[#14110F]">
                            {lead.fullName}
                          </div>
                          <div className="text-xs text-[#14110F]/70">
                            {lead.solutionType || 'Atendimento geral'}
                            {lead.approximateValue ? ` · ${lead.approximateValue}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-xs text-[#14110F]/55 tabular-nums">
                            {new Date(lead.createdAt).toLocaleDateString('pt-BR')}
                          </div>
                          {buildLeadWhatsappUrl(lead) && (
                            <a
                              href={buildLeadWhatsappUrl(lead) as string}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Chamar ${lead.fullName} no WhatsApp`}
                              title="Chamar no WhatsApp"
                              onClick={(event) => event.stopPropagation()}
                              className="rounded-full bg-[#25D366] p-2 text-[#14110F] transition-colors hover:bg-[#1fbb59]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Lead Detail & Management Drawer */}
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-5">
                {!selectedLead ? (
                  <div className="py-12 text-center text-sm text-[#14110F]/65">
                    Selecione um contato na lista ao lado para visualizar detalhes confidenciais e atualizar o andamento.
                  </div>
                ) : (
                  <form onSubmit={handleSaveLead} className="space-y-4">
                    <div className="flex items-start justify-between gap-4 border-b border-[#14110F]/10 pb-3">
                      <div>
                        <span className="font-mono text-xs text-[#C1121F] tabular-nums">
                          {selectedLead.protocol}
                        </span>
                        <h3 className="font-editorial text-xl font-semibold text-[#14110F]">
                          {selectedLead.fullName}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteLead(selectedLead.id)}
                        aria-label="Excluir pedido"
                        className="rounded-md p-2 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-[#14110F]/55">Telefone / WhatsApp</dt>
                        <dd className="font-semibold tabular-nums text-[#14110F]">{selectedLead.phone}</dd>
                      </div>
                      <div>
                        <dt className="text-[#14110F]/55">E-mail</dt>
                        <dd className="font-semibold break-all text-[#14110F]">{selectedLead.email}</dd>
                      </div>
                      {selectedLead.cpfCnpj && (
                        <div>
                          <dt className="text-[#14110F]/55">CPF / CNPJ</dt>
                          <dd className="font-mono font-semibold tabular-nums text-[#14110F]">
                            {selectedLead.cpfCnpj}
                          </dd>
                        </div>
                      )}
                      {selectedLead.companyName && (
                        <div>
                          <dt className="text-[#14110F]/55">Empresa</dt>
                          <dd className="font-semibold text-[#14110F]">{selectedLead.companyName}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-[#14110F]/55">Solução</dt>
                        <dd className="font-medium text-[#14110F]">{selectedLead.solutionType || '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-[#14110F]/55">Valor aproximado</dt>
                        <dd className="font-mono font-medium tabular-nums text-[#14110F]">
                          {selectedLead.approximateValue || '—'}
                        </dd>
                      </div>
                      {selectedLead.deliveryType && (
                        <div>
                          <dt className="text-[#14110F]/55">Recebimento</dt>
                          <dd className="font-medium text-[#14110F]">
                            {selectedLead.deliveryType === 'entrega' ? 'Entrega' : 'Retirada no local'}
                          </dd>
                        </div>
                      )}
                      {selectedLead.address && (
                        <div className="sm:col-span-2">
                          <dt className="text-[#14110F]/55">Endereço da entrega</dt>
                          <dd className="text-[#14110F]">{selectedLead.address}</dd>
                        </div>
                      )}
                      {selectedLead.message && (
                        <div className="sm:col-span-2 rounded-md bg-[#F4F6F8] p-3">
                          <dt className="text-[#14110F]/55 mb-1">Mensagem do cliente</dt>
                          <dd className="whitespace-pre-line text-[#14110F]/85">{selectedLead.message}</dd>
                        </div>
                      )}
                    </dl>

                    {leadWhatsappUrl && (
                      <a
                        href={leadWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#14110F] transition-colors hover:bg-[#1fbb59]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Chamar no WhatsApp
                      </a>
                    )}

                    <div className="border-t border-[#14110F]/10 pt-4 space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#14110F]">
                          Status do atendimento
                        </label>
                        <select
                          value={leadStatusDraft}
                          onChange={(e) => setLeadStatusDraft(e.target.value as LeadStatus)}
                          className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                        >
                          <option value="novo">Novo</option>
                          <option value="em_atendimento">Em atendimento</option>
                          <option value="concluido">Concluído</option>
                          <option value="arquivado">Arquivado</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#14110F]">
                          Anotações internas da equipe
                        </label>
                        <textarea
                          rows={3}
                          value={leadNotesDraft}
                          onChange={(e) => setLeadNotesDraft(e.target.value)}
                          placeholder="Registre retornos realizados ou pendências..."
                          className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-md bg-[#14110F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C1121F]"
                      >
                        Salvar atualização do contato
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: BLOG CRUD */}
          {activeTab === 'blog' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-editorial text-xl font-semibold text-[#14110F]">
                    {editingPostId ? 'Editar Artigo' : 'Publicar Novo Artigo'}
                  </h2>
                  {editingPostId && (
                    <button
                      type="button"
                      onClick={resetPostForm}
                      className="text-xs font-semibold text-[#C1121F] hover:underline"
                    >
                      Novo artigo
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePost} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Título *</label>
                    <input
                      type="text"
                      required
                      minLength={4}
                      value={postForm.title}
                      onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#14110F]">Slug (URL amigável)</label>
                      <input
                        type="text"
                        value={postForm.slug}
                        onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })}
                        placeholder="gerado-automaticamente"
                        className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#14110F]">Categoria *</label>
                      <select
                        value={postForm.category}
                        onChange={(e) =>
                          setPostForm({ ...postForm, category: e.target.value as BlogCategory })
                        }
                        className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                      >
                        {BLOG_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#14110F]">Imagem de capa</label>
                      <select
                        value={postForm.coverImage}
                        onChange={(e) => setPostForm({ ...postForm, coverImage: e.target.value })}
                        className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                      >
                        {COVER_PRESETS.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#14110F]">Tempo de leitura</label>
                      <input
                        type="text"
                        value={postForm.readingTime}
                        onChange={(e) => setPostForm({ ...postForm, readingTime: e.target.value })}
                        className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Resumo *</label>
                    <textarea
                      rows={2}
                      required
                      minLength={10}
                      value={postForm.summary}
                      onChange={(e) => setPostForm({ ...postForm, summary: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Conteúdo completo *</label>
                    <textarea
                      rows={6}
                      required
                      minLength={20}
                      value={postForm.content}
                      onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#14110F]">
                    <input
                      type="checkbox"
                      checked={postForm.published}
                      onChange={(e) => setPostForm({ ...postForm, published: e.target.checked })}
                    />
                    Publicar imediatamente no blog
                  </label>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#14110F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C1121F]"
                  >
                    <Plus className="h-4 w-4 text-[#F7C331]" />
                    {editingPostId ? 'Salvar alterações do artigo' : 'Criar artigo'}
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-7">
                <h2 className="font-editorial text-xl font-semibold text-[#14110F] mb-4">
                  Artigos Cadastrados
                </h2>
                <div className="divide-y divide-[#14110F]/10">
                  {blogPosts.map((post) => (
                    <div key={post.id} className="flex items-start justify-between gap-4 py-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#14110F]/60">
                          <span className="font-semibold text-[#C1121F]">{post.category}</span>
                          <span>·</span>
                          <span>{post.published ? 'Publicado' : 'Rascunho'}</span>
                        </div>
                        <h3 className="mt-1 font-semibold text-sm text-[#14110F]">{post.title}</h3>
                        <p className="mt-1 text-xs text-[#14110F]/70 line-clamp-2">{post.summary}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(post.id);
                            setEditingPostCreatedAt(post.createdAt);
                            setPostForm({
                              title: post.title,
                              slug: post.slug,
                              category: post.category,
                              summary: post.summary,
                              content: post.content,
                              coverImage: post.coverImage || COVER_PRESETS[0].url,
                              readingTime: post.readingTime,
                              authorName: post.authorName,
                              published: post.published,
                            });
                          }}
                          className="rounded-md border border-[#14110F]/20 px-3 py-1.5 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePost(post.id)}
                          aria-label="Excluir artigo"
                          className="rounded-md p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TESTIMONIALS CRUD */}
          {activeTab === 'testimonials' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-editorial text-xl font-semibold text-[#14110F]">
                    {editingTestimonialId ? 'Editar Depoimento' : 'Cadastrar Depoimento Autorizado'}
                  </h2>
                  {editingTestimonialId && (
                    <button
                      type="button"
                      onClick={resetTestimonialForm}
                      className="text-xs font-semibold text-[#C1121F] hover:underline"
                    >
                      Novo
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveTestimonial} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Nome do cliente *</label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={testimonialForm.authorName}
                      onChange={(e) =>
                        setTestimonialForm({ ...testimonialForm, authorName: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Perfil / Cargo</label>
                    <input
                      type="text"
                      value={testimonialForm.authorRole}
                      onChange={(e) =>
                        setTestimonialForm({ ...testimonialForm, authorRole: e.target.value })
                      }
                      placeholder="Ex.: Cliente frequente / Delivery"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Empresa / Contexto</label>
                    <input
                      type="text"
                      value={testimonialForm.companyOrContext}
                      onChange={(e) =>
                        setTestimonialForm({ ...testimonialForm, companyOrContext: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Depoimento autorizado *</label>
                    <textarea
                      rows={4}
                      required
                      minLength={10}
                      value={testimonialForm.quote}
                      onChange={(e) =>
                        setTestimonialForm({ ...testimonialForm, quote: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-xs text-[#14110F]">
                      <input
                        type="checkbox"
                        checked={testimonialForm.published}
                        onChange={(e) =>
                          setTestimonialForm({ ...testimonialForm, published: e.target.checked })
                        }
                      />
                      Exibir publicamente na página inicial
                    </label>
                    <label className="flex items-center gap-2 text-xs text-[#14110F]">
                      <input
                        type="checkbox"
                        checked={testimonialForm.isProvisional}
                        onChange={(e) =>
                          setTestimonialForm({ ...testimonialForm, isProvisional: e.target.checked })
                        }
                      />
                      Marcar como espaço provisório editável
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-md bg-[#14110F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C1121F]"
                  >
                    {editingTestimonialId ? 'Salvar depoimento' : 'Adicionar depoimento'}
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-7">
                <h2 className="font-editorial text-xl font-semibold text-[#14110F] mb-4">
                  Depoimentos Gerenciados
                </h2>
                <div className="divide-y divide-[#14110F]/10">
                  {testimonials.map((t) => (
                    <div key={t.id} className="flex items-start justify-between gap-4 py-4">
                      <div>
                        <div className="text-xs text-[#14110F]/60">
                          {t.published ? 'Publicado' : 'Oculto'} ·{' '}
                          {t.isProvisional ? 'Espaço provisório' : 'Autorizado real'}
                        </div>
                        <div className="mt-1 font-semibold text-sm text-[#14110F]">{t.authorName}</div>
                        <p className="mt-1 text-xs italic text-[#14110F]/75">“{t.quote}”</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTestimonialId(t.id);
                            setEditingTestimonialCreatedAt(t.createdAt);
                            setTestimonialForm({
                              authorName: t.authorName,
                              authorRole: t.authorRole,
                              companyOrContext: t.companyOrContext,
                              quote: t.quote,
                              isProvisional: t.isProvisional,
                              published: t.published,
                              sortOrder: t.sortOrder,
                            });
                          }}
                          className="rounded-md border border-[#14110F]/20 px-3 py-1.5 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTestimonial(t.id)}
                          aria-label="Excluir depoimento"
                          className="rounded-md p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SERVICES CRUD */}
          {activeTab === 'services' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-editorial text-xl font-semibold text-[#14110F]">
                    {editingServiceId ? 'Editar Serviço' : 'Cadastrar Serviço'}
                  </h2>
                  {editingServiceId && (
                    <button
                      type="button"
                      onClick={resetServiceForm}
                      className="text-xs font-semibold text-[#C1121F] hover:underline"
                    >
                      Novo
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveService} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Nome do serviço *</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={serviceForm.title}
                      onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Categoria *</label>
                    <select
                      value={serviceForm.category}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, category: e.target.value as ServiceCategory })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Preço (ex.: R$ 32,90)</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={serviceForm.price}
                      onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                      placeholder="Deixe vazio se não exibir preço"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Descrição *</label>
                    <textarea
                      rows={3}
                      required
                      minLength={10}
                      value={serviceForm.description}
                      onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">
                      Principais características (uma por linha, até 8)
                    </label>
                    <textarea
                      rows={3}
                      value={serviceForm.featuresText}
                      onChange={(e) => setServiceForm({ ...serviceForm, featuresText: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Perfil indicado</label>
                    <input
                      type="text"
                      value={serviceForm.targetProfile}
                      onChange={(e) => setServiceForm({ ...serviceForm, targetProfile: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Nota de disponibilidade</label>
                    <input
                      type="text"
                      value={serviceForm.availabilityNote}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, availabilityNote: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#14110F]">
                    <input
                      type="checkbox"
                      checked={serviceForm.isActive}
                      onChange={(e) => setServiceForm({ ...serviceForm, isActive: e.target.checked })}
                    />
                    Serviço ativo no catálogo público
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-md bg-[#14110F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C1121F]"
                  >
                    {editingServiceId ? 'Salvar serviço' : 'Cadastrar serviço'}
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 lg:col-span-7">
                <h2 className="font-editorial text-xl font-semibold text-[#14110F] mb-4">
                  Serviços Cadastrados
                </h2>
                <div className="divide-y divide-[#14110F]/10">
                  {services.map((s) => (
                    <div key={s.id} className="flex items-start justify-between gap-4 py-4">
                      <div>
                        <div className="text-xs text-[#14110F]/60">
                          {s.category} · {s.isActive ? 'Ativo' : 'Oculto'}
                        </div>
                        <div className="mt-1 font-semibold text-sm text-[#14110F]">
                          {s.title}
                          {s.price ? <span className="ml-2 text-[#C1121F]">{s.price}</span> : null}
                        </div>
                        <p className="mt-1 text-xs text-[#14110F]/70">{s.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingServiceId(s.id);
                            setServiceForm({
                              title: s.title,
                              category: s.category,
                              price: s.price ?? '',
                              description: s.description,
                              featuresText: s.features.join('\n'),
                              targetProfile: s.targetProfile,
                              availabilityNote: s.availabilityNote,
                              isActive: s.isActive,
                              sortOrder: s.sortOrder,
                            });
                          }}
                          className="rounded-md border border-[#14110F]/20 px-3 py-1.5 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteService(s.id)}
                          aria-label="Excluir serviço"
                          className="rounded-md p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INSTITUTIONAL TEXTS */}
          {activeTab === 'institutional' && instForm && (
            <form
              onSubmit={handleSaveInstitutional}
              className="mt-6 rounded-xl border border-[#14110F]/10 bg-white p-6 space-y-5"
            >
              <h2 className="font-editorial text-xl font-semibold text-[#14110F]">
                Textos Institucionais (Início e Quem Somos)
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#14110F]">Título Principal (Início)</label>
                  <input
                    type="text"
                    value={instForm.homeHeroTitle}
                    onChange={(e) => setInstForm({ ...instForm, homeHeroTitle: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14110F]">Título Quem Somos</label>
                  <input
                    type="text"
                    value={instForm.aboutTitle}
                    onChange={(e) => setInstForm({ ...instForm, aboutTitle: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#14110F]">Subtítulo Principal (Início)</label>
                  <textarea
                    rows={2}
                    value={instForm.homeHeroSubtitle}
                    onChange={(e) => setInstForm({ ...instForm, homeHeroSubtitle: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#14110F]">Apresentação Resumida (Início)</label>
                  <textarea
                    rows={3}
                    value={instForm.homeAboutDescription}
                    onChange={(e) => setInstForm({ ...instForm, homeAboutDescription: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#14110F]">História da Empresa</label>
                  <textarea
                    rows={4}
                    value={instForm.aboutHistory}
                    onChange={(e) => setInstForm({ ...instForm, aboutHistory: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14110F]">Nossa Missão</label>
                  <textarea
                    rows={3}
                    value={instForm.aboutMission}
                    onChange={(e) => setInstForm({ ...instForm, aboutMission: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14110F]">Nossa Visão</label>
                  <textarea
                    rows={3}
                    value={instForm.aboutVision}
                    onChange={(e) => setInstForm({ ...instForm, aboutVision: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#14110F]">
                    Nossos Valores (um por linha)
                  </label>
                  <textarea
                    rows={4}
                    value={instForm.aboutValues.join('\n')}
                    onChange={(e) =>
                      setInstForm({
                        ...instForm,
                        aboutValues: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#14110F]">Nosso Compromisso</label>
                  <textarea
                    rows={3}
                    value={instForm.aboutCommitment}
                    onChange={(e) => setInstForm({ ...instForm, aboutCommitment: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-md bg-[#14110F] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#C1121F]"
              >
                Salvar textos institucionais
              </button>
            </form>
          )}

          {/* TAB 6: COMMERCIAL SETTINGS, SEO & ADMIN USERS */}
          {activeTab === 'settings' && settingsForm && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveSettings}
                className="rounded-xl border border-[#14110F]/10 bg-white p-6 space-y-4 lg:col-span-7"
              >
                <h2 className="font-editorial text-xl font-semibold text-[#14110F]">
                  Informações Comerciais, WhatsApp e SEO
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#14110F]">
                      Domínio / URL oficial do site (para SEO e links canônicos)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.siteDomain}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, siteDomain: e.target.value })
                      }
                      placeholder="https://www.hamburgueriadoze.com.br"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">E-mail comercial</label>
                    <input
                      type="email"
                      value={settingsForm.commercialEmail}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, commercialEmail: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Telefone</label>
                    <input
                      type="text"
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">
                      WhatsApp (somente dígitos com DDD, ex.: 11999999999)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs tabular-nums text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">
                      Chave Pix (para pagamento do pedido)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.pixKey}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, pixKey: e.target.value })
                      }
                      placeholder="Telefone, e-mail, CPF/CNPJ ou chave aleatória"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                    <p className="mt-1 text-[10px] leading-snug text-[#14110F]/55">
                      Enquanto estiver vazio, o site não exibe a opção de pagamento por Pix.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">
                      Nome do recebedor Pix
                    </label>
                    <input
                      type="text"
                      value={settingsForm.pixReceiverName}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, pixReceiverName: e.target.value })
                      }
                      placeholder="Como está na conta que recebe (ex.: JOAO A SILVA)"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs uppercase text-[#14110F]"
                    />
                    <p className="mt-1 text-[10px] leading-snug text-[#14110F]/55">
                      Deixe vazio para usar o nome da empresa.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">
                      Cidade no comprovante Pix
                    </label>
                    <input
                      type="text"
                      value={settingsForm.pixCity}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, pixCity: e.target.value })
                      }
                      placeholder="Ex.: BELO HORIZONTE"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs uppercase text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Horário de atendimento</label>
                    <input
                      type="text"
                      value={settingsForm.businessHours}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, businessHours: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#14110F]">Endereço comercial</label>
                    <input
                      type="text"
                      value={settingsForm.address}
                      onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                    <label className="mt-2 flex items-center gap-2 text-xs text-[#14110F]">
                      <input
                        type="checkbox"
                        checked={settingsForm.addressConfirmed}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, addressConfirmed: e.target.checked })
                        }
                      />
                      Endereço comercial confirmado (exibir mapa na página Contato)
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">Instagram URL</label>
                    <input
                      type="text"
                      value={settingsForm.instagramUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                      }
                      placeholder="https://instagram.com/..."
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">LinkedIn URL</label>
                    <input
                      type="text"
                      value={settingsForm.linkedinUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })
                      }
                      placeholder="https://linkedin.com/company/..."
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#14110F]">Facebook URL</label>
                    <input
                      type="text"
                      value={settingsForm.facebookUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                      }
                      placeholder="https://facebook.com/..."
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">
                      Google Analytics 4 (Measurement ID)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.gaMeasurementId}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, gaMeasurementId: e.target.value })
                      }
                      placeholder="G-XXXXXXXXXX"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs font-mono text-[#14110F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14110F]">
                      Google Search Console (Token de verificação)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.searchConsoleToken}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, searchConsoleToken: e.target.value })
                      }
                      placeholder="código content da meta tag"
                      className="mt-1 w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs font-mono text-[#14110F]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="rounded-md bg-[#14110F] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#C1121F]"
                >
                  Salvar informações comerciais
                </button>
              </form>

              {/* Authorized Admins Management */}
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 space-y-5 lg:col-span-5">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#C1121F]" />
                  <h2 className="font-editorial text-xl font-semibold text-[#14110F]">
                    Administradores Autorizados
                  </h2>
                </div>

                <div className="rounded-md bg-[#F4F6F8] p-3 text-xs text-[#14110F]/80">
                  <span className="font-semibold text-[#14110F]">Administrador principal:</span>{' '}
                  {BOOTSTRAPPED_ADMIN_EMAIL}
                </div>

                <div className="divide-y divide-[#14110F]/10">
                  {adminUsers.map((u) => (
                    <div key={u.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#14110F]">{u.name}</div>
                        <div className="text-[#14110F]/65 truncate">{u.email}</div>
                        <div className="font-mono text-[11px] text-[#14110F]/50 truncate">UID: {u.id}</div>
                      </div>
                      {u.id !== adminUser.id && isBootstrappedAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteAdminUser(u.id)}
                          aria-label="Remover administrador"
                          className="rounded-md p-1.5 text-red-700 hover:bg-red-50 shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleCreateAdminUser} className="border-t border-[#14110F]/10 pt-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14110F]">
                    <UserPlus className="h-4 w-4 text-[#C1121F]" />
                    Autorizar novo administrador Google
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#14110F]/65">
                    Peça para o colaborador acessar <strong>/admin</strong> e entrar com o Google. A tela exibirá o código <strong>UID</strong> para você autorizá-lo abaixo.
                  </p>
                  <input
                    type="text"
                    required
                    value={newAdmin.uid}
                    onChange={(e) => setNewAdmin({ ...newAdmin, uid: e.target.value })}
                    placeholder="UID do usuário no Firebase Auth"
                    className="w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs font-mono text-[#14110F]"
                  />
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                    placeholder="Nome completo"
                    className="w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                  <input
                    type="email"
                    required
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    placeholder="E-mail Google do administrador"
                    className="w-full rounded-md border border-[#14110F]/20 px-3 py-2 text-xs text-[#14110F]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-md border border-[#14110F]/25 px-4 py-2 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
                  >
                    Autorizar acesso administrativo
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
