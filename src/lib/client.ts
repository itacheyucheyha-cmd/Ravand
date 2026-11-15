// درخواست‌های API سمت کلاینت — همیشه مسیر نسبی

export async function api<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? "خطایی رخ داد. دوباره تلاش کنید.");
  }
  return data as T;
}

export function post<T = unknown>(path: string, body?: unknown): Promise<T> {
  return api<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined });
}

export function put<T = unknown>(path: string, body?: unknown): Promise<T> {
  return api<T>(path, { method: "PUT", body: body ? JSON.stringify(body) : undefined });
}
