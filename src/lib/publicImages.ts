import { getImage, imageConfig } from 'astro:assets';
import { isRemoteAllowed } from 'astro/assets/utils';

const imageSizes = {
  card: {
    width: 480,
    widths: [320, 480, 640, 960],
    sizes: '(min-width: 1536px) 440px, (min-width: 1024px) 30vw, (min-width: 640px) 44vw, calc(100vw - 80px)',
  },
  feature: {
    width: 640,
    widths: [320, 480, 640, 960, 1280],
    sizes: '(min-width: 1280px) 500px, (min-width: 1024px) 40vw, (min-width: 640px) 560px, calc(100vw - 64px)',
  },
  thumbnail: {
    width: 128,
    widths: [128, 256],
    sizes: '(min-width: 1024px) 125px, 21vw',
  },
};

export async function getPublicImage(src: string, layout: keyof typeof imageSizes) {
  const { width, widths, sizes } = imageSizes[layout];
  const local = src.startsWith('/images/');
  const pathname = URL.canParse(src, 'https://catalog.invalid')
    ? new URL(src, 'https://catalog.invalid').pathname
    : '';
  const supported = /\.(?:avif|jpe?g|png|webp)$/i.test(pathname);

  if (!supported || (!local && !isRemoteAllowed(src, imageConfig))) {
    return { src, srcset: undefined, sizes: undefined };
  }

  const image = await getImage({ src, width, widths, format: 'webp', quality: 75 });
  return { src: image.src, srcset: image.srcSet.attribute || undefined, sizes };
}
