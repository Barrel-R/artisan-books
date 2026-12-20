import http from 'node:http';
import crypto from 'node:crypto';
import { createReadStream } from 'node:fs';

const PORT = Number(process.env.MOCK_SUPABASE_PORT || 4399);

function createInitialState() {
  return {
    categories: [
      { id: '11111111-1111-4111-8111-111111111101', name: 'Sonic', slug: 'sonic' },
      { id: '11111111-1111-4111-8111-111111111102', name: 'Barbie', slug: 'barbie' },
      { id: '11111111-1111-4111-8111-111111111103', name: 'Princesas', slug: 'princesas' },
    ],
    books: [
      {
        id: '22222222-2222-4222-8222-222222222201',
        title: 'Barbie — Livro Interativo',
        slug: 'barbie-livro-interativo',
        short_description: 'Cenários de moda e looks completos com peças de velcro.',
        long_description: 'Livro interativo da Barbie com cenários para trocar looks e acessórios.',
        price: 79.9,
        age_range: '3-8 anos',
        gender: 'Feminino',
        page_count: 10,
        materials: 'Papel fotográfico plastificado e velcro',
        dimensions: '20 x 20 cm',
        manufacturing_time: '5 a 7 dias úteis',
        card_color: 'pink-100',
        featured: true,
        is_available: true,
        stock_quantity: 5,
        cover_url: '/images/catalog/barbie/capa.jpg',
        cover_alt: 'Capa Barbie',
        created_at: '2026-12-01T10:00:00Z',
        updated_at: '2026-12-01T10:00:00Z',
        categoryIds: ['11111111-1111-4111-8111-111111111102'],
        media: [
          {
            id: '33333333-3333-4333-8333-333333333301',
            type: 'image',
            url: '/images/catalog/barbie/foto-1.jpg',
            caption: 'Página interna Barbie 1',
            sort_order: 0,
          },
          {
            id: '33333333-3333-4333-8333-333333333302',
            type: 'image',
            url: '/images/catalog/barbie/foto-2.jpg',
            caption: 'Página interna Barbie 2',
            sort_order: 1,
          },
        ],
      },
      {
        id: '22222222-2222-4222-8222-222222222202',
        title: 'Sonic — Livro Interativo',
        slug: 'sonic-livro-interativo',
        short_description: 'Personagens do Sonic para colar e montar aventuras.',
        long_description: 'Livro cheio de ação com quarto do Sonic e oficina do Eggman.',
        price: 75.0,
        age_range: '4-9 anos',
        gender: 'Unissex',
        page_count: 8,
        materials: 'Papel fotográfico plastificado e velcro',
        dimensions: '20 x 20 cm',
        manufacturing_time: '5 a 7 dias úteis',
        card_color: 'blue-100',
        featured: true,
        is_available: true,
        stock_quantity: 3,
        cover_url: '/images/catalog/sonic/capa.jpg',
        cover_alt: 'Capa Sonic',
        created_at: '2026-12-01T09:00:00Z',
        updated_at: '2026-12-01T09:00:00Z',
        categoryIds: ['11111111-1111-4111-8111-111111111101'],
        media: [],
      },
      {
        id: '22222222-2222-4222-8222-222222222203',
        title: 'Era Uma Vez... Princesas',
        slug: 'era-uma-vez-princesas',
        short_description: 'Conto de fadas interativo com vestidos e castelo.',
        long_description: 'Livro de princesas com vestidos intercambiáveis.',
        price: 79.9,
        age_range: '3-7 anos',
        gender: 'Feminino',
        page_count: 8,
        materials: 'Papel fotográfico plastificado e velcro',
        dimensions: '20 x 20 cm',
        manufacturing_time: '5 a 7 dias úteis',
        card_color: 'pink-200',
        featured: false,
        is_available: false,
        stock_quantity: 0,
        cover_url: '/images/catalog/princesas/capa.jpg',
        cover_alt: 'Capa Princesas',
        created_at: '2026-12-01T08:00:00Z',
        updated_at: '2026-12-01T08:00:00Z',
        categoryIds: ['11111111-1111-4111-8111-111111111103'],
        media: [],
      },
    ],
    siteSettings: {
      id: 1,
      site_name: 'Gatinha Arteira',
      tagline:
        'Livros interativos feitos à mão, com peças de velcro que a criança move pelas páginas do jeitinho dela.',
      hero_badge: 'Feito à mão com velcro e muito carinho',
      hero_title: 'Livros interativos para colar, descolar e imaginar',
      hero_image_url: '/images/catalog/barbie/capa.jpg',
      about_title: 'Sobre a Gatinha Arteira',
      about_text:
        'Os livros interativos da Gatinha Arteira são feitos para brincar, aprender e soltar a criatividade.',
      about_image_url: '/images/catalog/feira-stand.webp',
      why_title: 'Por que livros interativos?',
      why_text:
        'Nosso objetivo é incentivar nas crianças o desenvolvimento da coordenação motora e da imaginação por meio da interação com os livros, deixando que elas brinquem e customizem tudo do jeitinho que imaginarem. Assim, elas passam menos tempo nas telas e desenvolvem mais foco e criatividade.',
      whatsapp_number: '5575981885152',
      instagram_handle: 'gatinha_arteira',
      default_order_message: 'Olá! Gostaria de encomendar um livro interativo da Gatinha Arteira.',
      custom_order_message: 'Olá! Gostaria de pedir uma customização para um livro da Gatinha Arteira.',
    },
    templates: [
      {
        id: '44444444-4444-4444-8444-444444444401',
        name: 'Livro Espiral 8 páginas',
        price: 75.0,
        age_range: '3-8 anos',
        page_count: 8,
        materials: 'Papel fotográfico plastificado e velcro',
        dimensions: '20 x 20 cm',
        manufacturing_time: '5 a 7 dias úteis',
        card_color: 'blue-100',
        featured: false,
        short_description_template: 'Livro interativo com peças destacáveis em velcro.',
        long_description_template: 'Livro artesanal montado à mão.',
        category_ids: ['11111111-1111-4111-8111-111111111101'],
        created_at: '2026-12-01T08:00:00Z',
      },
    ],
  };
}

let state = createInitialState();

function makeFakeJwt() {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'user-admin-1',
      email: 'admin@gatinha.test',
      role: 'authenticated',
      exp: Math.floor(Date.now() / 1000) + 3600 * 24,
    })
  ).toString('base64url');
  return `${header}.${payload}.mock-sig`;
}

function serializeBook(book) {
  const { categoryIds, media, ...rest } = book;
  return {
    ...rest,
    book_categories: (categoryIds || []).map((cid) => ({
      categories: state.categories.find((c) => c.id === cid) || null,
    })),
    book_media: media || [],
  };
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  });
}

function sendJson(res, status, data, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    ...headers,
  });
  res.end(JSON.stringify(data));
}

function parseEq(val) {
  return val?.startsWith('eq.') ? val.slice(3) : val;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    });
    res.end();
    return;
  }

  const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = reqUrl.pathname;
  const wantsSingle = Boolean(req.headers.accept?.includes('vnd.pgrst.object+json'));

  // Test reset helper
  if (pathname === '/__reset' && req.method === 'POST') {
    state = createInitialState();
    sendJson(res, 200, { ok: true });
    return;
  }

  // Auth endpoints
  if (pathname === '/auth/v1/token' && req.method === 'POST') {
    const body = JSON.parse((await readBody(req)) || '{}');
    if (body.email === 'admin@gatinha.test' && body.password === 'senha123') {
      const token = makeFakeJwt();
      sendJson(res, 200, {
        access_token: token,
        token_type: 'bearer',
        expires_in: 86400,
        refresh_token: 'mock-refresh-token',
        user: {
          id: 'user-admin-1',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'admin@gatinha.test',
        },
      });
    } else {
      sendJson(res, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
    }
    return;
  }

  if (pathname === '/auth/v1/user' && req.method === 'GET') {
    sendJson(res, 200, {
      id: 'user-admin-1',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'admin@gatinha.test',
    });
    return;
  }

  if (pathname === '/auth/v1/logout' && req.method === 'POST') {
    sendJson(res, 204, {});
    return;
  }

  // Storage endpoints
  if (pathname.startsWith('/storage/v1/object/')) {
    if (req.method === 'POST' || req.method === 'PUT') {
      await readBody(req);
      sendJson(res, 200, { Key: pathname.replace('/storage/v1/object/', '') });
      return;
    }
    if (req.method === 'GET') {
      if (pathname === '/storage/v1/object/public/books-media/covers/test-cover.jpg') {
        res.writeHead(200, { 'Content-Type': 'image/jpeg' });
        createReadStream(new URL('../../public/images/catalog/barbie/capa.jpg', import.meta.url)).pipe(res);
        return;
      }
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Access-Control-Allow-Origin': '*' });
      res.end('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#fde08d"/></svg>');
      return;
    }
  }

  // REST: books
  if (pathname === '/rest/v1/books') {
    if (req.method === 'GET') {
      const slugFilter = parseEq(reqUrl.searchParams.get('slug'));
      const ilikeSlug = reqUrl.searchParams.get('slug');
      let list = state.books;
      if (slugFilter) {
        list = list.filter((b) => b.slug === slugFilter);
      } else if (ilikeSlug?.startsWith('ilike.')) {
        const prefix = ilikeSlug.slice(6).replace(/%$/, '');
        list = list.filter((b) => b.slug.startsWith(prefix));
      }
      const mapped = list.map(serializeBook);
      if (wantsSingle) {
        sendJson(res, 200, mapped[0] ?? null);
      } else {
        sendJson(res, 200, mapped);
      }
      return;
    }

    if (req.method === 'POST') {
      const body = JSON.parse((await readBody(req)) || '{}');
      const rows = Array.isArray(body) ? body : [body];
      const inserted = rows.map((row) => {
        const newBook = {
          id: crypto.randomUUID(),
          categoryIds: [],
          media: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...row,
        };
        state.books.unshift(newBook);
        return serializeBook(newBook);
      });
      sendJson(res, 201, wantsSingle ? inserted[0] : inserted);
      return;
    }

    if (req.method === 'PATCH') {
      const id = parseEq(reqUrl.searchParams.get('id'));
      const patch = JSON.parse((await readBody(req)) || '{}');
      const book = state.books.find((b) => b.id === id);
      if (book) Object.assign(book, patch);
      sendJson(res, 200, book ? (wantsSingle ? serializeBook(book) : [serializeBook(book)]) : []);
      return;
    }

    if (req.method === 'DELETE') {
      const id = parseEq(reqUrl.searchParams.get('id'));
      state.books = state.books.filter((b) => b.id !== id);
      sendJson(res, 200, []);
      return;
    }
  }

  // REST: categories
  if (pathname === '/rest/v1/categories') {
    if (req.method === 'GET') {
      sendJson(res, 200, state.categories);
      return;
    }
    if (req.method === 'POST') {
      const body = JSON.parse((await readBody(req)) || '{}');
      const newCat = { id: crypto.randomUUID(), ...body };
      state.categories.push(newCat);
      sendJson(res, 201, wantsSingle ? newCat : [newCat]);
      return;
    }
    if (req.method === 'PATCH') {
      const id = parseEq(reqUrl.searchParams.get('id'));
      const patch = JSON.parse((await readBody(req)) || '{}');
      const cat = state.categories.find((c) => c.id === id);
      if (cat) Object.assign(cat, patch);
      sendJson(res, 200, cat ? (wantsSingle ? cat : [cat]) : []);
      return;
    }
    if (req.method === 'DELETE') {
      const id = parseEq(reqUrl.searchParams.get('id'));
      state.categories = state.categories.filter((c) => c.id !== id);
      state.books.forEach((b) => {
        b.categoryIds = b.categoryIds.filter((cid) => cid !== id);
      });
      sendJson(res, 200, []);
      return;
    }
  }

  // REST: book_categories
  if (pathname === '/rest/v1/book_categories') {
    if (req.method === 'DELETE') {
      const bookId = parseEq(reqUrl.searchParams.get('book_id'));
      const book = state.books.find((b) => b.id === bookId);
      if (book) book.categoryIds = [];
      sendJson(res, 200, []);
      return;
    }
    if (req.method === 'POST') {
      const rows = JSON.parse((await readBody(req)) || '[]');
      for (const row of Array.isArray(rows) ? rows : [rows]) {
        const book = state.books.find((b) => b.id === row.book_id);
        if (book && !book.categoryIds.includes(row.category_id)) {
          book.categoryIds.push(row.category_id);
        }
      }
      sendJson(res, 201, rows);
      return;
    }
  }

  // REST: book_media
  if (pathname === '/rest/v1/book_media') {
    if (req.method === 'DELETE') {
      const bookId = parseEq(reqUrl.searchParams.get('book_id'));
      const book = state.books.find((b) => b.id === bookId);
      if (book) book.media = [];
      sendJson(res, 200, []);
      return;
    }
    if (req.method === 'POST') {
      const rows = JSON.parse((await readBody(req)) || '[]');
      for (const row of Array.isArray(rows) ? rows : [rows]) {
        const book = state.books.find((b) => b.id === row.book_id);
        if (book) {
          book.media.push({ id: crypto.randomUUID(), ...row });
        }
      }
      sendJson(res, 201, rows);
      return;
    }
  }

  // REST: site_settings
  if (pathname === '/rest/v1/site_settings') {
    if (req.method === 'GET') {
      sendJson(res, 200, wantsSingle ? state.siteSettings : [state.siteSettings]);
      return;
    }
    if (req.method === 'POST' || req.method === 'PATCH') {
      const patch = JSON.parse((await readBody(req)) || '{}');
      Object.assign(state.siteSettings, patch);
      sendJson(res, 200, wantsSingle ? state.siteSettings : [state.siteSettings]);
      return;
    }
  }

  // REST: book_templates
  if (pathname === '/rest/v1/book_templates') {
    if (req.method === 'GET') {
      sendJson(res, 200, state.templates);
      return;
    }
    if (req.method === 'POST') {
      const body = JSON.parse((await readBody(req)) || '{}');
      const tpl = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...body,
      };
      state.templates.push(tpl);
      sendJson(res, 201, wantsSingle ? tpl : [tpl]);
      return;
    }
    if (req.method === 'DELETE') {
      const id = parseEq(reqUrl.searchParams.get('id'));
      state.templates = state.templates.filter((t) => t.id !== id);
      sendJson(res, 200, []);
      return;
    }
  }

  sendJson(res, 404, { message: `Unhandled mock route: ${req.method} ${pathname}` });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock Supabase listening on http://127.0.0.1:${PORT}`);
});
