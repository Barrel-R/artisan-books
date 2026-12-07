import { describe, expect, it } from 'vitest';
import { buildInstagramUrl, buildWhatsAppUrl, formatPrice, getCardBgClass } from '@/lib/format';
import { slugify } from '@/lib/supabase';

describe('format helpers', () => {
  it('formats price in BRL currency', () => {
    expect(formatPrice(75)).toContain('75,00');
    expect(formatPrice(129.9)).toContain('129,90');
  });

  it('maps valid card colors and falls back safely', () => {
    expect(getCardBgClass('pink-100')).toBe('bg-pink-100');
    expect(getCardBgClass('amber-100')).toBe('bg-amber-100');
    expect(getCardBgClass('unknown-color')).toBe('bg-blue-100');
    expect(getCardBgClass(undefined)).toBe('bg-blue-100');
  });

  it('builds sanitized WhatsApp URL with encoded message', () => {
    const url = buildWhatsAppUrl('+55 (75) 98188-5152', 'Olá! Quero o livro Sonic');
    expect(url).toBe(
      'https://wa.me/5575981885152?text=Ol%C3%A1!%20Quero%20o%20livro%20Sonic'
    );
    expect(buildWhatsAppUrl('', 'Olá')).toBe('#');
  });

  it('builds Instagram URL stripping leading @', () => {
    expect(buildInstagramUrl('@gatinha_arteira')).toBe('https://instagram.com/gatinha_arteira');
    expect(buildInstagramUrl('gatinha_arteira')).toBe('https://instagram.com/gatinha_arteira');
    expect(buildInstagramUrl('')).toBe('#');
  });
});

describe('slugify', () => {
  it('removes accents, symbols and spaces cleanly', () => {
    expect(slugify('Sonic — Livro Interativo')).toBe('sonic-livro-interativo');
    expect(slugify('Super-Heróis & Princesas!')).toBe('super-herois-princesas');
    expect(slugify('  Era Uma Vez...  ')).toBe('era-uma-vez');
  });
});
