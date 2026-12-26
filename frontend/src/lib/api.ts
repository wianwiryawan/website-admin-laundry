import { getApiBaseUrl } from "./utils";

export function logout() {
  localStorage.removeItem("token");
  window.location.href = "/auth";
}

export async function api(path: string, body?: unknown, method?: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: method ?? (body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (res.status === 401 && token) {
    logout();
  }
  if (!res.ok) throw new Error(data.message);
  return data;
}