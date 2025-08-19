const API = import.meta.env.VITE_API_URL || "http://localhost:4000";
const base = (p) => `${API}${p}`;

export async function fetchJSON(path, options = {}) {
  const res = await fetch(base(path), {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) throw new Error((await res.text().catch(() => "")) || res.statusText);
  return res.status === 204 ? null : res.json();
}

export const NotesAPI = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetchJSON(`/api/notes?${q}`);
  },
  create: (payload) =>
    fetchJSON(`/api/notes`, { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) =>
    fetchJSON(`/api/notes/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  remove: (id) => fetchJSON(`/api/notes/${id}`, { method: "DELETE" }),
  tags: () => fetchJSON(`/api/notes/__/tags/list`),
};
