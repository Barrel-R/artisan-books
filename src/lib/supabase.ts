import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { defaultSiteSettings } from '@/data/defaults';
import type { Book, BookImage, BookTemplate, BookVideo, Category, SiteSettings } from '@/types/book';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

interface RawCategoryRow {
  id: string;
  name: string;
  slug: string;
}

interface RawBookMediaRow {
  id: string;
  type: 'image' | 'video';
  url: string;
  caption: string | null;
  sort_order: number | null;
}

interface RawBookCategoryJoin {
  categories: RawCategoryRow | RawCategoryRow[] | null;
}

interface RawBookRow {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  long_description: string | null;
  price: number | string;
  age_range: string;
  gender: string | null;
  page_count: number;
  materials: string | null;
  dimensions: string | null;
  manufacturing_time: string | null;
  card_color: string | null;
  featured: boolean;
  is_available?: boolean | null;
  stock_quantity?: number | null;
  cover_url: string | null;
  cover_alt: string | null;
  book_categories?: RawBookCategoryJoin[] | null;
  book_media?: RawBookMediaRow[] | null;
}

interface RawSiteSettingsRow {
  site_name: string | null;
  tagline: string | null;
  hero_badge?: string | null;
  hero_title?: string | null;
  hero_image_url?: string | null;
  about_title: string | null;
  about_text: string | null;
  about_image_url?: string | null;
  why_title?: string | null;
  why_text?: string | null;
  whatsapp_number: string | null;
  instagram_handle: string | null;
  default_order_message: string | null;
  custom_order_message: string | null;
}

function isExternalVideoUrl(url: string): boolean {
  return /youtube\.com|youtu\.be|instagram\.com|vimeo\.com/i.test(url);
}

function mapBook(row: RawBookRow): Book {
  const categories: Category[] = (row.book_categories ?? [])
    .flatMap((rel) => {
      if (!rel.categories) return [];
      return Array.isArray(rel.categories) ? rel.categories : [rel.categories];
    })
    .filter((cat) => Boolean(cat?.id && cat?.name))
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
    }));

  const sortedMedia = [...(row.book_media ?? [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );

  const gallery: BookImage[] = sortedMedia
    .filter((m) => m.type === 'image')
    .map((m, idx) => ({
      url: m.url,
      alt: m.caption || `${row.title} — foto ${idx + 1}`,
      caption: m.caption || undefined,
    }));

  const videos: BookVideo[] = sortedMedia
    .filter((m) => m.type === 'video')
    .map((m) => ({
      url: m.url,
      title: m.caption || undefined,
      isExternal: isExternalVideoUrl(m.url),
    }));

  const numericPrice = typeof row.price === 'string' ? Number.parseFloat(row.price) : row.price;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description,
    longDescription: row.long_description || row.short_description,
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    ageRange: row.age_range || 'Livre',
    gender: row.gender || undefined,
    pageCount: row.page_count || 0,
    materials: row.materials || undefined,
    dimensions: row.dimensions || undefined,
    manufacturingTime: row.manufacturing_time || undefined,
    cardColor: row.card_color || 'blue-100',
    featured: Boolean(row.featured),
    isAvailable: row.is_available ?? true,
    stockQuantity: typeof row.stock_quantity === 'number' ? row.stock_quantity : 5,
    categories,
    coverImage: {
      url: row.cover_url || '/images/book-placeholder.svg',
      alt: row.cover_alt || `Capa do livro ${row.title}`,
    },
    gallery,
    videos,
  };
}

const BOOK_SELECT = `
  id,
  title,
  slug,
  short_description,
  long_description,
  price,
  age_range,
  gender,
  page_count,
  materials,
  dimensions,
  manufacturing_time,
  card_color,
  featured,
  is_available,
  stock_quantity,
  cover_url,
  cover_alt,
  book_categories (
    categories (
      id,
      name,
      slug
    )
  ),
  book_media (
    id,
    type,
    url,
    caption,
    sort_order
  )
`;

export async function getBooks(onReadError?: () => void): Promise<Book[]> {
  if (!supabase) {
    onReadError?.();
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('books')
      .select(BOOK_SELECT)
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data as unknown as RawBookRow[]).map(mapBook);
  } catch (error) {
    onReadError?.();
    console.error('[Supabase] Falha ao buscar livros:', error);
    return [];
  }
}

export async function getBookBySlug(slug: string, onReadError?: () => void): Promise<Book | undefined> {
  if (!supabase) {
    onReadError?.();
    return undefined;
  }

  try {
    const { data, error } = await supabase
      .from('books')
      .select(BOOK_SELECT)
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return undefined;
    }

    return mapBook(data as unknown as RawBookRow);
  } catch (error) {
    onReadError?.();
    console.error('[Supabase] Falha ao buscar livro por slug:', error);
    return undefined;
  }
}

export async function getCategories(onReadError?: () => void): Promise<Category[]> {
  if (!supabase) {
    onReadError?.();
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name, slug')
      .order('name', { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []) as Category[];
  } catch (error) {
    onReadError?.();
    console.error('[Supabase] Falha ao buscar categorias:', error);
    return [];
  }
}

export async function getSiteSettings(onReadError?: () => void): Promise<SiteSettings> {
  if (!supabase) {
    onReadError?.();
    return defaultSiteSettings;
  }

  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return defaultSiteSettings;
    }

    const row = data as RawSiteSettingsRow;
    return {
      siteName: row.site_name || defaultSiteSettings.siteName,
      tagline: row.tagline || defaultSiteSettings.tagline,
      heroBadge: row.hero_badge || defaultSiteSettings.heroBadge,
      heroTitle: row.hero_title || defaultSiteSettings.heroTitle,
      heroImageUrl: row.hero_image_url || undefined,
      aboutTitle: row.about_title || defaultSiteSettings.aboutTitle,
      aboutText: row.about_text || defaultSiteSettings.aboutText,
      aboutImageUrl: row.about_image_url || undefined,
      whyTitle: row.why_title || defaultSiteSettings.whyTitle,
      whyText: row.why_text || defaultSiteSettings.whyText,
      whatsappNumber: row.whatsapp_number || defaultSiteSettings.whatsappNumber,
      instagramHandle: row.instagram_handle || defaultSiteSettings.instagramHandle,
      defaultOrderMessage: row.default_order_message || defaultSiteSettings.defaultOrderMessage,
      customOrderMessage: row.custom_order_message || defaultSiteSettings.customOrderMessage,
    };
  } catch (error) {
    onReadError?.();
    console.error('[Supabase] Falha ao buscar configurações:', error);
    return defaultSiteSettings;
  }
}

interface RawBookTemplateRow {
  id: string;
  name: string;
  price: number | string;
  age_range: string;
  page_count: number;
  materials: string | null;
  dimensions: string | null;
  manufacturing_time: string | null;
  card_color: string | null;
  featured: boolean;
  short_description_template: string | null;
  long_description_template: string | null;
  category_ids: string[] | null;
}

export async function getBookTemplates(): Promise<BookTemplate[]> {
  if (!supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('book_templates')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw error;
    }

    return (data as unknown as RawBookTemplateRow[]).map((row) => {
      const numericPrice = typeof row.price === 'string' ? Number.parseFloat(row.price) : row.price;
      return {
        id: row.id,
        name: row.name,
        price: Number.isFinite(numericPrice) ? numericPrice : 75,
        ageRange: row.age_range || '3-8 anos',
        pageCount: row.page_count || 8,
        materials: row.materials || undefined,
        dimensions: row.dimensions || undefined,
        manufacturingTime: row.manufacturing_time || undefined,
        cardColor: row.card_color || 'blue-100',
        featured: Boolean(row.featured),
        shortDescriptionTemplate: row.short_description_template || undefined,
        longDescriptionTemplate: row.long_description_template || undefined,
        categoryIds: row.category_ids ?? [],
      };
    });
  } catch (error) {
    console.error('[Supabase] Falha ao buscar templates:', error);
    return [];
  }
}
