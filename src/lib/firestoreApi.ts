import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {
  AdminUserPublic,
  BlogCategory,
  BlogPost,
  InstitutionalContent,
  LeadItem,
  LeadSource,
  LeadStatus,
  PublicBootstrapPayload,
  ServiceCategory,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../shared/types.ts';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_INSTITUTIONAL_CONTENT,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from './defaultData.ts';
import { OperationType, db, handleFirestoreError } from './firebase.ts';

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  return `https://${trimmed}`;
}

export function isSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * Registra uma falha de leitura sem interromper a página: as rotas públicas sempre
 * degradam para o conteúdo padrão (DEFAULT_*) em vez de deixar o site em branco.
 */
function logPublicReadFallback(
  err: unknown,
  operationType: OperationType,
  path: string,
): void {
  const message = err instanceof Error ? err.message : String(err);
  console.warn(
    `[Hamburgueria do Zé] Falha ao ler ${path} (${operationType}). Usando conteúdo padrão.`,
    message,
  );
}

function makeSafeDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`.slice(0, 120);
}

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function fetchPublicBootstrap(): Promise<PublicBootstrapPayload> {
  let settings = DEFAULT_SITE_SETTINGS;
  let institutional = DEFAULT_INSTITUTIONAL_CONTENT;

  try {
    const settingsSnap = await getDoc(doc(db, 'site_config', 'settings'));
    if (settingsSnap.exists()) {
      const payload = settingsSnap.data()?.payload as Partial<SiteSettings> | undefined;
      if (payload) {
        settings = { ...DEFAULT_SITE_SETTINGS, ...payload };
      }
    }
  } catch (err) {
    logPublicReadFallback(err, OperationType.GET, 'site_config/settings');
  }

  try {
    const instSnap = await getDoc(doc(db, 'site_config', 'institutional'));
    if (instSnap.exists()) {
      const payload = instSnap.data()?.payload as Partial<InstitutionalContent> | undefined;
      if (payload) {
        institutional = { ...DEFAULT_INSTITUTIONAL_CONTENT, ...payload };
      }
    }
  } catch (err) {
    logPublicReadFallback(err, OperationType.GET, 'site_config/institutional');
  }

  let services = DEFAULT_SERVICES;
  try {
    const q = query(collection(db, 'services'), where('isActive', '==', true));
    const snap = await getDocs(q);
    if (!snap.empty) {
      services = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
  } catch (err) {
    logPublicReadFallback(err, OperationType.LIST, 'services');
  }

  let blogPosts = DEFAULT_BLOG_POSTS;
  try {
    const q = query(collection(db, 'blog_posts'), where('published', '==', true));
    const snap = await getDocs(q);
    if (!snap.empty) {
      blogPosts = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  } catch (err) {
    logPublicReadFallback(err, OperationType.LIST, 'blog_posts');
  }

  let testimonials = DEFAULT_TESTIMONIALS;
  try {
    const q = query(collection(db, 'testimonials'), where('published', '==', true));
    const snap = await getDocs(q);
    if (!snap.empty) {
      testimonials = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
  } catch (err) {
    logPublicReadFallback(err, OperationType.LIST, 'testimonials');
  }

  return {
    settings,
    institutional,
    services,
    blogPosts,
    testimonials,
  };
}

export async function fetchPublishedPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const q = query(
      collection(db, 'blog_posts'),
      where('published', '==', true),
      where('slug', '==', slug),
      limit(1),
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const d = snap.docs[0];
      return { id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) };
    }
  } catch (err) {
    logPublicReadFallback(err, OperationType.LIST, `blog_posts/${slug}`);
  }

  return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug && p.published) ?? null;
}

export async function submitPublicLead(input: {
  source: LeadSource;
  fullName: string;
  phone: string;
  email: string;
  cpfCnpj: string;
  companyName: string;
  solutionType: string;
  approximateValue: string;
  deliveryType: string;
  address: string;
  message: string;
  lgpdConsent: boolean;
}): Promise<{ protocol: string; message: string }> {
  const leadId = makeSafeDocId('lead');
  const protocol = `HZ-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`;

  const payload = {
    protocol: cleanStr(protocol, 40),
    source: input.source,
    fullName: cleanStr(input.fullName, 120),
    phone: cleanStr(input.phone, 30),
    email: cleanStr(input.email, 160).toLowerCase(),
    cpfCnpj: cleanStr(input.cpfCnpj, 25),
    companyName: cleanStr(input.companyName, 120),
    solutionType: cleanStr(input.solutionType, 120),
    approximateValue: cleanStr(input.approximateValue, 40),
    deliveryType: cleanStr(input.deliveryType, 10),
    address: cleanStr(input.address, 300),
    message: cleanStr(input.message, 2000),
    lgpdConsent: true as const,
    status: 'novo' as const,
    internalNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leads', leadId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `leads/${leadId}`);
  }

  return {
    protocol,
    message: 'Pedido registrado com sucesso em ambiente seguro.',
  };
}

// ---------------- ADMIN FIRESTORE OPERATIONS ----------------

export async function seedInitialCmsIfNeeded(): Promise<void> {
  const now = new Date().toISOString();

  try {
    const settingsSnap = await getDoc(doc(db, 'site_config', 'settings'));
    if (!settingsSnap.exists()) {
      await setDoc(doc(db, 'site_config', 'settings'), {
        kind: 'settings',
        payload: DEFAULT_SITE_SETTINGS,
        updatedAt: now,
      });
    }

    const instSnap = await getDoc(doc(db, 'site_config', 'institutional'));
    if (!instSnap.exists()) {
      await setDoc(doc(db, 'site_config', 'institutional'), {
        kind: 'institutional',
        payload: DEFAULT_INSTITUTIONAL_CONTENT,
        updatedAt: now,
      });
    }

    const servSnap = await getDocs(query(collection(db, 'services'), limit(1)));
    if (servSnap.empty) {
      const batch = writeBatch(db);
      for (const s of DEFAULT_SERVICES) {
        const { id, ...rest } = s;
        batch.set(doc(db, 'services', id), rest);
      }
      await batch.commit();
    }

    const blogSnap = await getDocs(query(collection(db, 'blog_posts'), limit(1)));
    if (blogSnap.empty) {
      const batch = writeBatch(db);
      for (const p of DEFAULT_BLOG_POSTS) {
        const { id, ...rest } = p;
        batch.set(doc(db, 'blog_posts', id), rest);
      }
      await batch.commit();
    }

    const testSnap = await getDocs(query(collection(db, 'testimonials'), limit(1)));
    if (testSnap.empty) {
      const batch = writeBatch(db);
      for (const t of DEFAULT_TESTIMONIALS) {
        const { id, ...rest } = t;
        batch.set(doc(db, 'testimonials', id), rest);
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site_config');
  }
}

export async function adminListLeads(): Promise<LeadItem[]> {
  try {
    const snap = await getDocs(collection(db, 'leads'));
    return snap.docs
      .map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          protocol: String(raw.protocol || ''),
          source: (raw.source || 'simulacao') as LeadSource,
          fullName: String(raw.fullName || ''),
          phone: String(raw.phone || ''),
          email: String(raw.email || ''),
          cpfCnpj: String(raw.cpfCnpj || ''),
          companyName: String(raw.companyName || ''),
          solutionType: String(raw.solutionType || ''),
          approximateValue: String(raw.approximateValue || ''),
          deliveryType: String(raw.deliveryType || ''),
          address: String(raw.address || ''),
          message: String(raw.message || ''),
          lgpdConsent: Boolean(raw.lgpdConsent),
          status: (raw.status || 'novo') as LeadStatus,
          internalNotes: String(raw.internalNotes || ''),
          createdAt: tsToIso(raw.createdAt),
          updatedAt: tsToIso(raw.updatedAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leads');
  }
}

export async function adminUpdateLead(
  id: string,
  status: LeadStatus,
  internalNotes: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'leads', id), {
      status,
      internalNotes: cleanStr(internalNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `leads/${id}`);
  }
}

export async function adminDeleteLead(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `leads/${id}`);
  }
}

export async function adminListBlogPosts(): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(collection(db, 'blog_posts'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'blog_posts');
  }
}

export async function adminSaveBlogPost(
  id: string | null,
  input: {
    title: string;
    slug: string;
    category: BlogCategory;
    summary: string;
    content: string;
    coverImage: string;
    readingTime: string;
    authorName: string;
    published: boolean;
    existingCreatedAt?: string;
  },
): Promise<BlogPost> {
  const docId = id || makeSafeDocId('post');
  const now = new Date().toISOString();
  const createdAt = input.existingCreatedAt || now;
  const safeSlug = cleanStr(input.slug, 180)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const payload: Omit<BlogPost, 'id'> = {
    slug: safeSlug,
    title: cleanStr(input.title, 180),
    category: input.category,
    summary: cleanStr(input.summary, 400),
    content: cleanStr(input.content, 20000),
    coverImage: cleanStr(input.coverImage, 400),
    readingTime: cleanStr(input.readingTime, 40) || '4 min de leitura',
    authorName: cleanStr(input.authorName, 80) || 'Equipe Editorial da Hamburgueria do Zé',
    published: Boolean(input.published),
    createdAt,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, 'blog_posts', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `blog_posts/${docId}`);
  }

  return { id: docId, ...payload };
}

export async function adminDeleteBlogPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blog_posts', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `blog_posts/${id}`);
  }
}

export async function adminListTestimonials(): Promise<Testimonial[]> {
  try {
    const snap = await getDocs(collection(db, 'testimonials'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'testimonials');
  }
}

export async function adminSaveTestimonial(
  id: string | null,
  input: {
    authorName: string;
    authorRole: string;
    companyOrContext: string;
    quote: string;
    isProvisional: boolean;
    published: boolean;
    sortOrder: number;
    existingCreatedAt?: string;
  },
): Promise<Testimonial> {
  const docId = id || makeSafeDocId('dep');
  const createdAt = input.existingCreatedAt || new Date().toISOString();

  const payload: Omit<Testimonial, 'id'> = {
    authorName: cleanStr(input.authorName, 120),
    authorRole: cleanStr(input.authorRole, 120) || 'Cliente',
    companyOrContext: cleanStr(input.companyOrContext, 120),
    quote: cleanStr(input.quote, 800),
    isProvisional: Boolean(input.isProvisional),
    published: Boolean(input.published),
    sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    createdAt,
  };

  try {
    await setDoc(doc(db, 'testimonials', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `testimonials/${docId}`);
  }

  return { id: docId, ...payload };
}

export async function adminDeleteTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function adminListServices(): Promise<ServiceItem[]> {
  try {
    const snap = await getDocs(collection(db, 'services'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'services');
  }
}

export async function adminSaveService(
  id: string | null,
  input: {
    title: string;
    category: ServiceCategory;
    price: string;
    description: string;
    features: string[];
    targetProfile: string;
    availabilityNote: string;
    isActive: boolean;
    sortOrder: number;
  },
): Promise<ServiceItem> {
  const docId = id || makeSafeDocId('srv');
  const payload: Omit<ServiceItem, 'id'> = {
    title: cleanStr(input.title, 120),
    category: input.category,
    price: cleanStr(input.price, 40),
    description: cleanStr(input.description, 800),
    features: input.features.map((f) => cleanStr(f, 200)).filter(Boolean).slice(0, 8),
    targetProfile: cleanStr(input.targetProfile, 300),
    availabilityNote:
      cleanStr(input.availabilityNote, 300) ||
      'Preços e disponibilidade sujeitos a alteração sem aviso prévio.',
    isActive: Boolean(input.isActive),
    sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'services', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `services/${docId}`);
  }

  return { id: docId, ...payload };
}

export async function adminDeleteService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
  }
}

export async function adminSaveInstitutional(data: InstitutionalContent): Promise<void> {
  try {
    await setDoc(doc(db, 'site_config', 'institutional'), {
      kind: 'institutional',
      payload: data,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site_config/institutional');
  }
}

export async function adminSaveSettings(data: SiteSettings): Promise<SiteSettings> {
  const normalized: SiteSettings = {
    ...data,
    siteDomain: normalizeExternalUrl(cleanStr(data.siteDomain, 200)),
    instagramUrl: normalizeExternalUrl(cleanStr(data.instagramUrl, 300)),
    linkedinUrl: normalizeExternalUrl(cleanStr(data.linkedinUrl, 300)),
    facebookUrl: normalizeExternalUrl(cleanStr(data.facebookUrl, 300)),
    gaMeasurementId: cleanStr(data.gaMeasurementId, 30).toUpperCase(),
    whatsappNumber: cleanStr(data.whatsappNumber, 30).replace(/\D/g, ''),
    pixKey: cleanStr(data.pixKey, 100).replace(/\s/g, ''),
    pixCity: cleanStr(data.pixCity, 20),
    pixReceiverName: cleanStr(data.pixReceiverName, 40),
  };

  if (normalized.pixKey && !/^[a-zA-Z0-9@.+\-]{8,100}$/.test(normalized.pixKey)) {
    throw new Error(
      'Chave Pix inválida. Use um telefone com DDD, e-mail, CPF/CNPJ ou a chave aleatória (sem espaços).',
    );
  }

  if (normalized.pixKey && !normalized.pixCity.trim()) {
    throw new Error('Informe a cidade que aparece no comprovante Pix (ex.: BELO HORIZONTE).');
  }

  if (
    !isSafeUrl(normalized.siteDomain) ||
    !isSafeUrl(normalized.instagramUrl) ||
    !isSafeUrl(normalized.linkedinUrl) ||
    !isSafeUrl(normalized.facebookUrl)
  ) {
    throw new Error('Informe endereços web válidos (ex.: https://hamburgueriadoze.com.br).');
  }

  if (normalized.gaMeasurementId && !/^G-[A-Z0-9]{6,16}$/.test(normalized.gaMeasurementId)) {
    throw new Error('ID do Google Analytics inválido (ex.: G-XXXXXXXXXX).');
  }

  try {
    await setDoc(doc(db, 'site_config', 'settings'), {
      kind: 'settings',
      payload: normalized,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site_config/settings');
  }

  return normalized;
}

export async function adminListAdmins(): Promise<AdminUserPublic[]> {
  try {
    const snap = await getDocs(collection(db, 'admins'));
    return snap.docs.map((d) => ({
      id: d.id,
      name: String(d.data().name || ''),
      email: String(d.data().email || ''),
      role: 'admin',
      createdAt: String(d.data().createdAt || ''),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admins');
  }
}

export async function adminAddAdmin(uid: string, name: string, email: string): Promise<AdminUserPublic> {
  const safeUid = cleanStr(uid, 128);
  if (!/^[a-zA-Z0-9_-]+$/.test(safeUid)) {
    throw new Error('UID inválido. Copie o código UID exibido ao usuário após o login Google.');
  }
  const payload = {
    name: cleanStr(name, 100),
    email: cleanStr(email, 160).toLowerCase(),
    role: 'admin' as const,
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'admins', safeUid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `admins/${safeUid}`);
  }

  return { id: safeUid, ...payload };
}

export async function adminDeleteAdmin(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
  }
}
