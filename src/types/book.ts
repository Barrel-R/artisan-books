export interface BookImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface BookVideo {
  url: string;
  title?: string;
  isExternal?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  price: number;
  ageRange: string;
  gender?: string;
  pageCount: number;
  materials?: string;
  dimensions?: string;
  manufacturingTime?: string;
  cardColor?: string;
  featured: boolean;
  isAvailable: boolean;
  stockQuantity: number;
  categories: Category[];
  coverImage: BookImage;
  gallery: BookImage[];
  videos: BookVideo[];
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  heroBadge: string;
  heroTitle: string;
  heroImageUrl?: string;
  aboutTitle: string;
  aboutText: string;
  aboutImageUrl?: string;
  whyTitle: string;
  whyText: string;
  whatsappNumber: string;
  instagramHandle: string;
  defaultOrderMessage: string;
  customOrderMessage: string;
}

export interface BookTemplate {
  id: string;
  name: string;
  price: number;
  ageRange: string;
  pageCount: number;
  materials?: string;
  dimensions?: string;
  manufacturingTime?: string;
  cardColor: string;
  featured: boolean;
  shortDescriptionTemplate?: string;
  longDescriptionTemplate?: string;
  categoryIds: string[];
}
