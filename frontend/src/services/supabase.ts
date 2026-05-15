import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

if (!url || !anonKey) {
  throw new Error(
    '缺少 Supabase 环境变量：在 `vstar/frontend/` 下复制 `env.local.example` 为 `.env.local`，填写 `VITE_SUPABASE_URL` 与 `VITE_SUPABASE_ANON_KEY`（Supabase 控制台 → Settings → API，使用 anon public key）。' +
      ' Vite 只会把以 `VITE_` 开头的变量打进前端；`SUPABASE_URL` 等名称不会被读取。',
  );
}

export const supabase = createClient(url, anonKey);

export async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || null;
}
