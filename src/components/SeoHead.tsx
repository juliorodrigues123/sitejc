import { useEffect } from 'react';
import { useSite } from '../context/SiteContext.tsx';

interface SeoHeadProps {
  title: string;
  description: string;
  schemaJson?: Record<string, unknown>;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({ title, description, schemaJson }: SeoHeadProps) {
  const { settings } = useSite();

  useEffect(() => {
    const fullTitle = title.includes('JC Soluções Financeiras')
      ? title
      : `${title} · JC Soluções Financeiras`;
    document.title = fullTitle;

    const baseOrigin = settings?.siteDomain
      ? settings.siteDomain.replace(/\/+$/, '')
      : window.location.origin;
    const currentUrl = baseOrigin + window.location.pathname;

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', currentUrl);
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    if (settings?.searchConsoleToken) {
      setMeta('name', 'google-site-verification', settings.searchConsoleToken);
    }
  }, [title, description, settings?.searchConsoleToken]);

  useEffect(() => {
    const gaId = settings?.gaMeasurementId;
    if (!gaId || !/^G-[A-Z0-9]{6,16}$/.test(gaId)) return;

    const existingScript = document.getElementById('jc-ga4-script');
    if (!existingScript) {
      const s = document.createElement('script');
      s.id = 'jc-ga4-script';
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(s);

      const inline = document.createElement('script');
      inline.id = 'jc-ga4-inline';
      inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
      document.head.appendChild(inline);
    }
  }, [settings?.gaMeasurementId]);

  useEffect(() => {
    const existing = document.getElementById('jc-page-jsonld');
    if (existing) existing.remove();
    if (!schemaJson) return;

    const script = document.createElement('script');
    script.id = 'jc-page-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaJson);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [schemaJson]);

  return null;
}
