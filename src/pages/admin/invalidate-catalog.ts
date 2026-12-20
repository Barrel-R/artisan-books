import type { APIRoute } from 'astro';
import { dangerouslyDeleteByTag } from '@vercel/functions';
import { PUBLIC_CATALOG_TAG } from '@/lib/publicPageCache';
import { supabase } from '@/lib/supabase';

export const POST: APIRoute = async ({ request }) => {
  const headers = { 'Cache-Control': 'no-store' };
  const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return new Response(null, { status: 401, headers });
  if (!supabase) return new Response(null, { status: 503, headers });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || data.user?.role !== 'authenticated') {
    return new Response(null, { status: 401, headers });
  }

  try {
    await dangerouslyDeleteByTag(PUBLIC_CATALOG_TAG);
    return new Response(null, { status: 204, headers });
  } catch (error) {
    console.error('[Vercel] Falha ao invalidar o cache da vitrine:', error);
    return new Response(null, { status: 503, headers });
  }
};
