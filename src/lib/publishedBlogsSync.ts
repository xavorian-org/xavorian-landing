import { getReleasedBlogPosts, type BlogBlock, type BlogPost } from '@/data/blog';

export interface PublishedBlogSeoEntry {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
  publishedAt: string;
  updatedAt: string;
}

const FALLBACK_SUPABASE_URL = 'https://bxiptffmsxamsgkzqutj.supabase.co';

function getSupabaseRestConfig(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || FALLBACK_SUPABASE_URL).replace(/\/$/, '');
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    '';
  if (!url || !key) return null;
  return { url, key };
}

function stripInlineMd(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

/**
 * Converts Markdown blog content from Supabase `blog_posts.content` into Xavorian `BlogBlock[]`
 * so Supabase-published articles render identically to static editorial articles, including
 * clickable WhatsApp CTA link cards.
 */
export function markdownToBlogBlocks(markdown: string): BlogBlock[] {
  if (!markdown || !markdown.trim()) return [];
  const blocks: BlogBlock[] = [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let listBuf: string[] = [];
  let quoteBuf: string[] = [];
  let paraBuf: string[] = [];

  const flushPara = () => {
    if (paraBuf.length === 0) return;
    const raw = paraBuf.join(' ').trim();
    paraBuf = [];
    if (!raw) return;
    const links: Array<{ label: string; href: string }> = [];
    const linkRe = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = linkRe.exec(raw)) !== null) {
      links.push({ label: stripInlineMd(m[1]), href: m[2] });
    }
    const cleanText = stripInlineMd(raw);
    if (cleanText) blocks.push(cleanText);
    if (links.length > 0) {
      blocks.push({ links });
    }
  };

  const flushList = () => {
    if (listBuf.length === 0) return;
    blocks.push({ list: listBuf.map(stripInlineMd).filter(Boolean) });
    listBuf = [];
  };

  const flushQuote = () => {
    if (quoteBuf.length === 0) return;
    const raw = quoteBuf.join(' ').trim();
    quoteBuf = [];
    const links: Array<{ label: string; href: string }> = [];
    const linkRe = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = linkRe.exec(raw)) !== null) {
      links.push({ label: stripInlineMd(m[1]), href: m[2] });
    }
    blocks.push({
      callout: 'info',
      title: 'Direct WhatsApp Property Desk',
      body: stripInlineMd(raw),
    });
    if (links.length > 0) {
      blocks.push({ links });
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushPara();
      flushList();
      flushQuote();
      continue;
    }
    if (trimmed.startsWith('## ')) {
      flushPara();
      flushList();
      flushQuote();
      blocks.push({ h2: stripInlineMd(trimmed.slice(3)) });
      continue;
    }
    if (trimmed.startsWith('### ')) {
      flushPara();
      flushList();
      flushQuote();
      blocks.push({ h3: stripInlineMd(trimmed.slice(4)) });
      continue;
    }
    if (trimmed.startsWith('> ')) {
      flushPara();
      flushList();
      quoteBuf.push(trimmed.slice(2).trim());
      continue;
    }
    if (/^([-*]|\d+\.)\s+/.test(trimmed)) {
      flushPara();
      flushQuote();
      listBuf.push(trimmed.replace(/^([-*]|\d+\.)\s+/, ''));
      continue;
    }
    flushList();
    flushQuote();
    paraBuf.push(trimmed);
  }

  flushPara();
  flushList();
  flushQuote();
  return blocks;
}

interface SupabaseBlogRow {
  slug: string;
  title: string;
  excerpt?: string | null;
  content?: string | null;
  body_blocks?: BlogBlock[] | null;
  category?: string | null;
  author?: string | null;
  author_role?: string | null;
  author_twitter?: string | null;
  cover_image?: string | null;
  reading_minutes?: number | null;
  faq?: Array<{ question: string; answer: string }> | null;
  published_at?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

function rowToBlogPost(row: SupabaseBlogRow, fallbackIso: string): BlogPost {
  const pubIso = row.published_at || row.created_at || fallbackIso;
  const dateStr = pubIso.split('T')[0];
  const bodyBlocks =
    Array.isArray(row.body_blocks) && row.body_blocks.length > 0
      ? row.body_blocks
      : markdownToBlogBlocks(row.content || '');
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || '',
    date: dateStr,
    readingTime: `${row.reading_minutes || 4} min read`,
    category: row.category || 'Real Estate Guide',
    body: bodyBlocks.length > 0 ? bodyBlocks : [row.excerpt || row.title],
    cover: row.cover_image || undefined,
    coverImage: row.cover_image || undefined,
    author: {
      name: row.author || 'Xavorian Property Desk',
      role: row.author_role || 'Editorial & Verification Research',
      twitter: row.author_twitter || undefined,
    },
    faq: Array.isArray(row.faq) && row.faq.length > 0 ? row.faq : undefined,
    scheduledFor: pubIso,
  };
}

/**
 * Fetches a single published blog post by slug from Supabase `public.blog_posts`.
 */
export async function getSupabasePublishedBlogPostBySlug(
  slug: string,
  now: Date = new Date()
): Promise<BlogPost | null> {
  const cfg = getSupabaseRestConfig();
  if (!cfg || !slug) return null;
  try {
    const nowIso = now.toISOString();
    const endpoint =
      `${cfg.url}/rest/v1/blog_posts` +
      `?select=slug,title,excerpt,content,body_blocks,category,author,author_role,author_twitter,cover_image,reading_minutes,faq,published_at,updated_at,created_at` +
      `&slug=eq.${encodeURIComponent(slug)}` +
      `&status=eq.published` +
      `&or=(published_at.is.null,published_at.lte.${encodeURIComponent(nowIso)})` +
      `&limit=1`;

    const res = await fetch(endpoint, {
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
      },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as SupabaseBlogRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rowToBlogPost(rows[0], nowIso);
  } catch {
    return null;
  }
}

/**
 * Merges static released posts + all published Supabase `blog_posts` for `/blog` index rendering.
 */
export async function getAllReleasedBlogPostsWithSupabase(
  now: Date = new Date()
): Promise<BlogPost[]> {
  const bySlug = new Map<string, BlogPost>();
  for (const post of getReleasedBlogPosts(now)) {
    bySlug.set(post.slug, post);
  }

  const cfg = getSupabaseRestConfig();
  if (cfg) {
    try {
      const nowIso = now.toISOString();
      let offset = 0;
      const pageSize = 500;
      while (true) {
        const endpoint =
          `${cfg.url}/rest/v1/blog_posts` +
          `?select=slug,title,excerpt,category,author,author_role,cover_image,reading_minutes,published_at,updated_at,created_at` +
          `&status=eq.published` +
          `&or=(published_at.is.null,published_at.lte.${encodeURIComponent(nowIso)})` +
          `&order=published_at.desc.nullslast` +
          `&offset=${offset}&limit=${pageSize}`;
        const res = await fetch(endpoint, {
          headers: {
            apikey: cfg.key,
            Authorization: `Bearer ${cfg.key}`,
          },
          next: { revalidate: 300 },
        });
        if (!res.ok) break;
        const rows = (await res.json()) as SupabaseBlogRow[];
        if (!Array.isArray(rows) || rows.length === 0) break;
        for (const row of rows) {
          if (!row.slug || bySlug.has(row.slug)) continue;
          bySlug.set(row.slug, rowToBlogPost(row, nowIso));
        }
        if (rows.length < pageSize) break;
        offset += pageSize;
      }
    } catch {
      // Static bundle fallback remains intact
    }
  }

  return Array.from(bySlug.values()).sort((a, b) =>
    (b.scheduledFor || b.date).localeCompare(a.scheduledFor || a.date)
  );
}

/**
 * Merges the statically bundled released blog posts with all currently published rows in
 * Supabase `public.blog_posts` (filtering out future scheduled drafts) so `sitemap.xml` and
 * `feed.xml` always reflect every live article on release day.
 */
export async function getAllPublishedBlogsForSeo(
  now: Date = new Date()
): Promise<PublishedBlogSeoEntry[]> {
  const bySlug = new Map<string, PublishedBlogSeoEntry>();

  for (const post of getReleasedBlogPosts(now)) {
    const iso = new Date(post.scheduledFor || post.date).toISOString();
    bySlug.set(post.slug, {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      category: post.category || 'Real Estate Guide',
      authorName: post.author?.name || 'Xavorian Property Desk',
      publishedAt: iso,
      updatedAt: iso,
    });
  }

  const cfg = getSupabaseRestConfig();
  if (cfg) {
    try {
      const nowIso = now.toISOString();
      let offset = 0;
      const pageSize = 1000;
      while (true) {
        const endpoint =
          `${cfg.url}/rest/v1/blog_posts` +
          `?select=slug,title,excerpt,category,author,published_at,updated_at,created_at` +
          `&status=eq.published` +
          `&or=(published_at.is.null,published_at.lte.${encodeURIComponent(nowIso)})` +
          `&order=published_at.desc.nullslast` +
          `&offset=${offset}&limit=${pageSize}`;

        const res = await fetch(endpoint, {
          headers: {
            apikey: cfg.key,
            Authorization: `Bearer ${cfg.key}`,
          },
          next: { revalidate: 300 },
        });
        if (!res.ok) break;
        const rows = (await res.json()) as Array<{
          slug?: string;
          title?: string;
          excerpt?: string | null;
          category?: string | null;
          author?: string | null;
          published_at?: string | null;
          updated_at?: string | null;
          created_at?: string | null;
        }>;
        if (!Array.isArray(rows) || rows.length === 0) break;

        for (const r of rows) {
          if (!r.slug) continue;
          const pub = r.published_at || r.created_at || nowIso;
          const upd = r.updated_at || pub;
          const existing = bySlug.get(r.slug);
          bySlug.set(r.slug, {
            slug: r.slug,
            title: r.title || existing?.title || r.slug,
            excerpt: r.excerpt || existing?.excerpt || '',
            category: r.category || existing?.category || 'Real Estate Guide',
            authorName: r.author || existing?.authorName || 'Xavorian Property Desk',
            publishedAt: pub,
            updatedAt: upd,
          });
        }
        if (rows.length < pageSize) break;
        offset += pageSize;
      }
    } catch {
      // Static bundle fallback remains intact if PostgREST is unreachable during build
    }
  }

  return Array.from(bySlug.values()).sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );
}
