// ═══════════════════════════════════════════════════
//  CLIENT API — toutes les requêtes vers le backend
// ═══════════════════════════════════════════════════

const BASE = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3001';

function getToken() { return localStorage.getItem('bib_token'); }

async function request(method, url, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(BASE + url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Erreur serveur');
  }
  return res.json();
}

export const api = {
  // Auth
  login: (login, password) => request('POST', '/api/auth/login', { login, password }),

  // Livres
  getLivres: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request('GET', `/api/livres${q ? '?' + q : ''}`);
  },
  addLivre:    (data) => request('POST', '/api/livres', data),
  updateLivre: (id, data) => request('PUT', `/api/livres/${id}`, data),
  deleteLivre: (id) => request('DELETE', `/api/livres/${id}`),

  // ISBN lookup
  lookupISBN: (isbn) => request('GET', `/api/isbn/${isbn}`),

  // CDU
  getCDU: (genre, auteur) => request('GET', `/api/cdu?genre=${encodeURIComponent(genre)}&auteur=${encodeURIComponent(auteur)}`),

  // Élèves
  getEleves:      (q) => request('GET', `/api/eleves${q ? '?q=' + encodeURIComponent(q) : ''}`),
  getElevesPublic:()  => request('GET', '/api/eleves/public'),
  addEleve:       (data) => request('POST', '/api/eleves', data),
  deleteEleve:    (id)  => request('DELETE', `/api/eleves/${id}`),

  // Emprunts
  getEmprunts: (statut) => request('GET', `/api/emprunts${statut ? '?statut=' + statut : ''}`),
  getStats:    ()       => request('GET', '/api/emprunts/stats'),
  addEmprunt:  (data)   => request('POST', '/api/emprunts', data),
  marquerRendu:(id)     => request('PATCH', `/api/emprunts/${id}/rendu`),
};
