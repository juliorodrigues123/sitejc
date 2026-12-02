import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { fetchPublishedPostBySlug } from '../lib/firestoreApi.ts';
import { BLOG_CATEGORIES, type BlogCategory, type BlogPost } from '../shared/types.ts';

export function BlogPage() {
  const { blogPosts } = useSite();
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | BlogCategory>('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogPosts.filter((post) => {
      const catMatch = selectedCategory === 'Todas' || post.category === selectedCategory;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [blogPosts, selectedCategory, searchQuery]);

  return (
    <>
      <SeoHead
        title="Blog e Conteúdos"
        description="Artigos práticos sobre educação financeira, crédito, organização pessoal, empreendedorismo e planejamento financeiro da JC Soluções Financeiras."
      />

      <section className="bg-[#071B33] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD60]">
            Conhecimento e Educação Financeira
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-semibold text-white sm:text-5xl">
            Blog e Conteúdos
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            Guias claros e objetivos para apoiar decisões conscientes sobre crédito, organização financeira e gestão empresarial.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F6F8] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-[#071B33]/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('Todas')}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedCategory === 'Todas'
                    ? 'bg-[#071B33] text-white'
                    : 'bg-white text-[#071B33]/80 border border-[#071B33]/15 hover:border-[#071B33]/40'
                }`}
              >
                Todas
              </button>
              {BLOG_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#071B33] text-white'
                      : 'bg-white text-[#071B33]/80 border border-[#071B33]/15 hover:border-[#071B33]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#071B33]/45" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar artigos..."
                aria-label="Buscar artigos"
                className="w-full rounded-md border border-[#071B33]/20 bg-white py-2 pl-9 pr-3 text-sm text-[#071B33] focus:border-[#123B63] focus:outline-none"
              />
            </div>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="mt-12 rounded-xl border border-[#071B33]/10 bg-white p-12 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-[#123B63]" />
              <p className="mt-3 text-sm text-[#071B33]/75">
                Nenhum artigo encontrado para os filtros selecionados.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
              {filteredPosts.map((post, index) => (
                <Reveal
                  key={post.id}
                  as="article"
                  delay={(index % 2) * 0.07}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#071B33]/10 bg-white transition-shadow hover:shadow-md"
                >
                  <Link to={`/blog/${post.slug}`} className="block">
                    <EditorialImage
                      src={post.coverImage || '/src/assets/images/blog_editorial_finance_1796166565354.jpg'}
                      alt={post.title}
                      aspectClassName="aspect-[16/9]"
                      fallbackLabel={post.category}
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between p-7">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#071B33]/60">
                        <span className="font-semibold text-[#123B63]">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readingTime}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(post.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <Link to={`/blog/${post.slug}`} className="block">
                        <h2 className="mt-3 font-editorial text-2xl font-semibold leading-snug text-[#071B33] hover:text-[#123B63]">
                          {post.title}
                        </h2>
                      </Link>
                      <p className="mt-3 text-sm leading-relaxed text-[#071B33]/75">{post.summary}</p>
                    </div>

                    <div className="mt-6 border-t border-[#071B33]/10 pt-4">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123B63] hover:text-[#071B33]"
                      >
                        Ler artigo completo
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { blogPosts } = useSite();
  const [post, setPost] = useState<BlogPost | null>(() => blogPosts.find((p) => p.slug === slug) ?? null);
  const [loading, setLoading] = useState(!post);

  useEffect(() => {
    const match = blogPosts.find((p) => p.slug === slug);
    if (match) {
      setPost(match);
      setLoading(false);
      return;
    }
    if (!slug) return;
    setLoading(true);
    fetchPublishedPostBySlug(slug)
      .then((found) => setPost(found))
      .finally(() => setLoading(false));
  }, [slug, blogPosts]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#071B33]/70">
        Carregando artigo...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[#071B33]">Artigo não encontrado</h1>
        <p className="mt-3 text-sm text-[#071B33]/75">
          O conteúdo solicitado não está disponível ou foi movido.
        </p>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#071B33] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o Blog
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={post.title}
        description={post.summary}
        schemaJson={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary,
          datePublished: post.createdAt,
          author: { '@type': 'Organization', name: post.authorName },
        }}
      />

      <article className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123B63] hover:text-[#071B33]"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para todos os artigos
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-[#071B33]/60">
            <span className="font-semibold text-[#123B63]">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime}</span>
            <span aria-hidden="true">·</span>
            <span>{post.authorName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {new Date(post.createdAt).toLocaleDateString('pt-BR')}
            </span>
          </div>

          <h1 className="mt-4 font-editorial text-3xl font-semibold leading-tight text-[#071B33] sm:text-5xl">
            {post.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-[#071B33]/80">{post.summary}</p>

          <div className="mt-8 overflow-hidden rounded-xl border border-[#071B33]/10">
            <EditorialImage
              src={post.coverImage || '/src/assets/images/blog_editorial_finance_1796166565354.jpg'}
              alt={post.title}
              aspectClassName="aspect-[16/9]"
              fallbackLabel={post.category}
            />
          </div>

          <div className="mt-10 space-y-5 text-base leading-relaxed text-[#071B33]/85">
            {post.content.split(/\n\n+/).map((paragraph, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-14 rounded-xl bg-[#071B33] p-8 text-white">
            <h2 className="font-editorial text-2xl font-semibold text-white">
              Quer avaliar possibilidades para o seu caso?
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Envie uma solicitação sem compromisso para conversar com a equipe da JC Soluções Financeiras.
            </p>
            <div className="mt-5">
              <Link
                to="/simule"
                className="inline-flex items-center gap-2 rounded-md bg-[#D6AD60] px-5 py-2.5 text-sm font-semibold text-[#071B33] hover:bg-[#e1be79]"
              >
                Simule sua Solução
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
