const CARD_BG_MAP: Record<string, string> = {
  'blue-100': 'bg-blue-100',
  'blue-200': 'bg-blue-200',
  'pink-100': 'bg-pink-100',
  'pink-200': 'bg-pink-200',
  'purple-100': 'bg-purple-100',
  'amber-100': 'bg-amber-100',
};

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price);
}

export function getCardBgClass(cardColor?: string): string {
  if (!cardColor) {
    return CARD_BG_MAP['blue-100'];
  }
  return CARD_BG_MAP[cardColor] ?? CARD_BG_MAP['blue-100'];
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const encodedMessage = encodeURIComponent(message);
  if (!digits) {
    return '#';
  }
  return `https://wa.me/${digits}?text=${encodedMessage}`;
}

export function buildInstagramUrl(handle: string): string {
  const cleanHandle = handle.replace(/^@/, '').trim();
  if (!cleanHandle) {
    return '#';
  }
  return `https://instagram.com/${cleanHandle}`;
}
