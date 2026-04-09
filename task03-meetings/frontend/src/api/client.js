const BASE = '/api';
async function req(path, opts = {}) {
  const r = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export const api = {
  // Meetings
  getMeetings: (p = {}) => req('/meetings?' + new URLSearchParams(p)),
  getRecent: () => req('/meetings/recent'),
  getOpenActions: () => req('/meetings/open-actions'),
  getMeeting: (id) => req(`/meetings/${id}`),
  updateMeeting: (id, data) => req(`/meetings/${id}`, { method: 'PUT', body: data }),
  deleteMeeting: (id) => req(`/meetings/${id}`, { method: 'DELETE' }),
  addActionItem: (id, data) => req(`/meetings/${id}/action-items`, { method: 'POST', body: data }),
  // Action items
  getActionItems: (p = {}) => req('/action-items?' + new URLSearchParams(p)),
  updateActionItem: (id, data) => req(`/action-items/${id}`, { method: 'PATCH', body: data }),
};
