export const SERVICE_CATEGORIES = [
  'Empréstimos e crédito',
  'Financiamentos',
  'Consórcios',
  'Refinanciamento de veículos',
  'Refinanciamento imobiliário',
  'Crédito com garantia',
  'Portabilidade de crédito',
  'Planejamento financeiro',
  'Soluções para empresas',
  'Outras soluções financeiras',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const BLOG_CATEGORIES = [
  'Educação financeira',
  'Crédito e financiamento',
  'Organização financeira',
  'Empreendedorismo',
  'Planejamento financeiro',
  'Dicas e novidades',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export type LeadSource = 'simulacao' | 'empresas' | 'contato';
export type LeadStatus = 'novo' | 'em_atendimento' | 'concluido' | 'arquivado';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  features: string[];
  targetProfile: string;
  availabilityNote: string;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: BlogCategory;
  summary: string;
  content: string;
  coverImage: string;
  readingTime: string;
  authorName: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  authorRole: string;
  companyOrContext: string;
  quote: string;
  isProvisional: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface LeadItem {
  id: string;
  protocol: string;
  source: LeadSource;
  fullName: string;
  phone: string;
  email: string;
  cpfCnpj: string;
  companyName: string;
  solutionType: string;
  approximateValue: string;
  bestContactTime: string;
  message: string;
  lgpdConsent: boolean;
  status: LeadStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  companyName: string;
  siteDomain: string;
  commercialEmail: string;
  phone: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  businessHours: string;
  address: string;
  addressConfirmed: boolean;
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  gaMeasurementId: string;
  searchConsoleToken: string;
  provisionalBannerNote: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface InstitutionalContent {
  homeHeroTitle: string;
  homeHeroSubtitle: string;
  homeAboutKicker: string;
  homeAboutTitle: string;
  homeAboutDescription: string;
  homeCommitmentNote: string;
  aboutTitle: string;
  aboutHistory: string;
  aboutMission: string;
  aboutVision: string;
  aboutValues: string[];
  aboutCommitment: string;
  faqItems: FaqItem[];
}

export interface PublicBootstrapPayload {
  settings: SiteSettings;
  institutional: InstitutionalContent;
  services: ServiceItem[];
  blogPosts: BlogPost[];
  testimonials: Testimonial[];
}

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  createdAt: string;
}

export interface AuthSessionResponse {
  token: string;
  admin: AdminUserPublic;
}
