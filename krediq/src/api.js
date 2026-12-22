// All server calls live here. Screens call `api.*`, never `fetch` directly.
const BASE = '/api/onboardings';

async function request(path = '', options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running on port 5000.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || `Request failed (${res.status})`);
    err.field = body.field;
    err.status = res.status;
    throw err;
  }
  return body;
}

const post = (path, data = {}) => request(path, { method: 'POST', body: JSON.stringify(data) });

export const api = {
  create: (company) => post('', company),
  get: (id) => request(`/${id}`),
  save: (id, step, data) => request(`/${id}`, { method: 'PATCH', body: JSON.stringify({ step, data }) }),
  submit: (id) => post(`/${id}/submit`),
  approve: (id) => post(`/${id}/approve`),
  reject: (id, reason) => post(`/${id}/reject`, { reason }),
  reopen: (id) => post(`/${id}/reopen`),
  list: ({ status = '', page = 1, limit = 10 }) =>
    request('?' + new URLSearchParams({ status, page, limit }).toString()),
};
