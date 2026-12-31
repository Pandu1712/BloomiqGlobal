import { Router } from 'express';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

router.get('/robots.txt', (_req, res) => {
  const baseUrl = env.CLIENT_URL.split(',')[0].trim();
  res
    .type('text/plain')
    .send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /student',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`
      ].join('\n')
    );
});

router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const baseUrl = env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '');
    const staticPaths = [
      '/',
      '/about',
      '/study-abroad',
      '/countries',
      '/universities',
      '/courses',
      '/services',
      '/pricing',
      '/book-consultation',
      '/success-stories',
      '/blog',
      '/faqs',
      '/contact',
      '/privacy-policy',
      '/terms-and-conditions',
      '/cancellation-policy',
      '/refund-policy',
      '/service-delivery-policy',
      '/cookie-policy',
      '/data-handling-policy'
    ];

    const [countries] = await pool.query(
      `SELECT slug, updated_at FROM countries WHERE deleted_at IS NULL AND is_active = TRUE`
    );
    const [universities] = await pool.query(
      `SELECT slug, updated_at FROM universities WHERE deleted_at IS NULL AND is_active = TRUE`
    );
    const [courses] = await pool.query(
      `SELECT slug, updated_at FROM courses WHERE deleted_at IS NULL AND is_active = TRUE`
    );
    const [blogs] = await pool.query(
      `SELECT slug, updated_at FROM blog_posts WHERE deleted_at IS NULL AND status = 'published'`
    );

    const urls = [
      ...staticPaths.map((p) => ({ loc: `${baseUrl}${p}` })),
      ...countries.map((c) => ({ loc: `${baseUrl}/countries/${c.slug}`, lastmod: c.updated_at })),
      ...universities.map((u) => ({
        loc: `${baseUrl}/universities/${u.slug}`,
        lastmod: u.updated_at
      })),
      ...courses.map((co) => ({ loc: `${baseUrl}/courses/${co.slug}`, lastmod: co.updated_at })),
      ...blogs.map((b) => ({ loc: `${baseUrl}/blog/${b.slug}`, lastmod: b.updated_at }))
    ];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((u) => {
        const mod = u.lastmod
          ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>`
          : '';
        return `  <url><loc>${escapeXml(u.loc)}</loc>${mod}</url>`;
      }),
      '</urlset>'
    ].join('\n');

    res.type('application/xml').send(xml);
  } catch (error) {
    next(error);
  }
});

export default router;
