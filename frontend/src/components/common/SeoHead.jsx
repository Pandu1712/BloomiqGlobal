import { useEffect } from 'react';

function upsertMeta(selector, attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined' || !href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Updates document title, meta description, canonical URL, Open Graph, Twitter cards, and JSON-LD structured data.
 */
export function SeoHead({
  title = 'BloomIQ Global — International Education Consultancy',
  description = 'Discover international universities, courses, scholarships, and expert study abroad counselling across India.',
  canonicalPath,
  ogType = 'website',
  image,
  jsonLd = null
}) {
  useEffect(() => {
    document.title = title;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const canonicalUrl = canonicalPath
      ? `${origin}${canonicalPath}`
      : typeof window !== 'undefined'
        ? window.location.href.split('?')[0]
        : '';

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertLink('canonical', canonicalUrl);

    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'BloomIQ Global');
    if (canonicalUrl) upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    if (image) upsertMeta('meta[property="og:image"]', 'property', 'og:image', image);

    upsertMeta(
      'meta[name="twitter:card"]',
      'name',
      'twitter:card',
      image ? 'summary_large_image' : 'summary'
    );
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    if (image) upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image);

    const scriptId = 'bloomiq-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (jsonLd) {
      const script = existingScript || document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) document.head.appendChild(script);
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, ogType, image, jsonLd]);

  return null;
}
