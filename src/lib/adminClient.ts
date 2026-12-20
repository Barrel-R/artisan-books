import { slugify, supabase } from '@/lib/supabase';

export type ToastType = 'success' | 'error' | 'info';

const QUEUED_TOAST_KEY = 'gatinha_admin_toast';

const TOAST_ICONS: Record<ToastType, string> = {
  success:
    '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  error:
    '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>',
  info:
    '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>',
};

const TOAST_ALERT_CLASSES: Record<ToastType, string> = {
  success: 'alert-success',
  error: 'alert-error',
  info: 'alert-info',
};

export function showToast(message: string, type: ToastType = 'success') {
  const container = document.getElementById('admin-toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.setAttribute('role', 'status');
  toast.className = `alert ${TOAST_ALERT_CLASSES[type]} shadow-lg rounded-2xl text-sm font-semibold transition-all duration-300 max-w-sm`;

  const iconWrap = document.createElement('span');
  iconWrap.innerHTML = TOAST_ICONS[type];

  const msgSpan = document.createElement('span');
  msgSpan.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Fechar notificação');
  closeBtn.className = 'btn btn-ghost btn-xs btn-circle ml-1';
  closeBtn.textContent = '✕';

  const dismiss = () => {
    toast.classList.add('opacity-0', 'translate-x-2');
    window.setTimeout(() => toast.remove(), 250);
  };

  closeBtn.addEventListener('click', dismiss);
  toast.append(iconWrap, msgSpan, closeBtn);
  container.appendChild(toast);

  window.setTimeout(dismiss, 3800);
}

export function queueToast(message: string, type: ToastType = 'success') {
  try {
    sessionStorage.setItem(QUEUED_TOAST_KEY, JSON.stringify({ message, type }));
  } catch {
    // ignore storage errors
  }
}

export function flushQueuedToast() {
  try {
    const raw = sessionStorage.getItem(QUEUED_TOAST_KEY);
    if (!raw) return;
    sessionStorage.removeItem(QUEUED_TOAST_KEY);
    const parsed = JSON.parse(raw) as { message?: string; type?: ToastType };
    if (parsed.message) {
      showToast(parsed.message, parsed.type || 'success');
    }
  } catch {
    // ignore parse errors
  }
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  const modal = document.getElementById('admin-confirm-modal') as HTMLDialogElement | null;
  const titleEl = document.getElementById('confirm-modal-title');
  const messageEl = document.getElementById('confirm-modal-message');
  const okBtn = document.getElementById('confirm-modal-ok') as HTMLButtonElement | null;
  const cancelBtn = document.getElementById('confirm-modal-cancel') as HTMLButtonElement | null;

  if (!modal || !titleEl || !messageEl || !okBtn || !cancelBtn) {
    return Promise.resolve(false);
  }

  titleEl.textContent = options.title;
  messageEl.textContent = options.message;
  okBtn.textContent = options.confirmLabel || 'Confirmar';
  cancelBtn.textContent = options.cancelLabel || 'Cancelar';
  okBtn.className = `btn rounded-full font-bold ${options.danger ? 'btn-error' : 'btn-primary'}`;

  return new Promise((resolve) => {
    let settled = false;

    const cleanup = () => {
      okBtn.removeEventListener('click', onConfirm);
      cancelBtn.removeEventListener('click', onCancel);
      modal.removeEventListener('close', onClose);
    };

    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (modal.open) modal.close();
      resolve(value);
    };

    const onConfirm = () => finish(true);
    const onCancel = () => finish(false);
    const onClose = () => finish(false);

    okBtn.addEventListener('click', onConfirm);
    cancelBtn.addEventListener('click', onCancel);
    modal.addEventListener('close', onClose);

    modal.showModal();
  });
}

export interface PromptOptions {
  title: string;
  message: string;
  placeholder?: string;
  defaultValue?: string;
  confirmLabel?: string;
}

export function promptDialog(options: PromptOptions): Promise<string | null> {
  const modal = document.getElementById('admin-prompt-modal') as HTMLDialogElement | null;
  const titleEl = document.getElementById('prompt-modal-title');
  const messageEl = document.getElementById('prompt-modal-message');
  const inputEl = document.getElementById('prompt-modal-input') as HTMLInputElement | null;
  const formEl = document.getElementById('prompt-modal-form') as HTMLFormElement | null;
  const okBtn = document.getElementById('prompt-modal-ok') as HTMLButtonElement | null;
  const cancelBtn = document.getElementById('prompt-modal-cancel') as HTMLButtonElement | null;

  if (!modal || !titleEl || !messageEl || !inputEl || !formEl || !okBtn || !cancelBtn) {
    return Promise.resolve(null);
  }

  titleEl.textContent = options.title;
  messageEl.textContent = options.message;
  inputEl.placeholder = options.placeholder || '';
  inputEl.value = options.defaultValue || '';
  okBtn.textContent = options.confirmLabel || 'Salvar';

  return new Promise((resolve) => {
    let settled = false;

    const cleanup = () => {
      formEl.removeEventListener('submit', onSubmit);
      cancelBtn.removeEventListener('click', onCancel);
      modal.removeEventListener('close', onClose);
    };

    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (modal.open) modal.close();
      resolve(value);
    };

    const onSubmit = (e: Event) => {
      e.preventDefault();
      const val = inputEl.value.trim();
      finish(val || null);
    };
    const onCancel = () => finish(null);
    const onClose = () => finish(null);

    formEl.addEventListener('submit', onSubmit);
    cancelBtn.addEventListener('click', onCancel);
    modal.addEventListener('close', onClose);

    modal.showModal();
    window.setTimeout(() => inputEl.focus(), 50);
  });
}

export async function requireAdminSession() {
  if (!supabase) {
    return { configured: false as const, session: null };
  }

  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) {
    window.location.href = '/admin/login';
    return { configured: true as const, session: null };
  }

  return { configured: true as const, session: data.session };
}

async function invalidatePublicCatalog(): Promise<boolean> {
  try {
    const session = await supabase?.auth.getSession();
    const token = session?.data.session?.access_token;
    if (!token) return false;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch('/admin/invalidate-catalog', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(5000),
        });
        if (response.ok) return true;
        if (response.status < 500) return false;
      } catch (error) {
        if (attempt === 1) console.error('Falha ao atualizar o cache da vitrine:', error);
      }
    }
  } catch (error) {
    console.error('Falha ao atualizar o cache da vitrine:', error);
  }
  return false;
}

export async function refreshPublicCatalog(): Promise<string> {
  return await invalidatePublicCatalog() ? '' : ' A vitrine pode levar até um minuto para mostrar a alteração.';
}

export async function uploadMediaFile(
  file: File,
  folder: 'covers' | 'gallery' | 'videos' | 'site'
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase não configurado.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const baseName = slugify(file.name.replace(/\.[^/.]+$/, '')) || 'arquivo';
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const filePath = `${folder}/${baseName}-${uniqueSuffix}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('books-media')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from('books-media').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function ensureUniqueSlug(title: string, excludeBookId?: string): Promise<string> {
  const base = slugify(title) || `livro-${Date.now()}`;
  if (!supabase) return base;

  const { data } = await supabase
    .from('books')
    .select('id, slug')
    .ilike('slug', `${base}%`);

  const existing = (data ?? []).filter((row) => row.id !== excludeBookId).map((row) => row.slug);
  if (!existing.includes(base)) {
    return base;
  }

  let counter = 2;
  while (existing.includes(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}
