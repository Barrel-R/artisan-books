import type { APIContext } from 'astro';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dangerouslyDeleteByTag } from '@vercel/functions';
import { supabase } from '@/lib/supabase';
import { POST } from '@/pages/admin/invalidate-catalog';

vi.mock('@vercel/functions', () => ({ dangerouslyDeleteByTag: vi.fn() }));
vi.mock('@/lib/supabase', () => ({ supabase: { auth: { getUser: vi.fn() } } }));

const getUser = vi.mocked(supabase!.auth.getUser);
const purge = vi.mocked(dangerouslyDeleteByTag);

function post(token?: string) {
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  const request = new Request('https://catalog.invalid/admin/invalidate-catalog', { method: 'POST', headers });
  return POST({ request } as APIContext);
}

afterEach(() => vi.resetAllMocks());

describe('invalidação do cache público', () => {
  it('remove a entrada da CDN após validar uma sessão autenticada', async () => {
    getUser.mockResolvedValue({
      data: {
        user: {
          id: 'test-admin',
          role: 'authenticated',
          app_metadata: {},
          user_metadata: {},
          aud: 'authenticated',
          created_at: '',
        },
      },
      error: null,
    });

    expect((await post('test-token')).status).toBe(204);
    expect(getUser).toHaveBeenCalledWith('test-token');
    expect(purge).toHaveBeenCalledWith('gatinha-catalog');
  });

  it('rejeita requisições sem sessão e mantém o cache', async () => {
    expect((await post()).status).toBe(401);
    expect(getUser).not.toHaveBeenCalled();
    expect(purge).not.toHaveBeenCalled();
  });
});
