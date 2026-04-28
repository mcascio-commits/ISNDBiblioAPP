const BASE = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3001';
function getToken() { return localStorage.getItem('bib_token'); }
async function request(method, url, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(BASE + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) { const err = await res.json().catch(() => ({ error: res.statusText })); throw new Error(err.error || 'Erreur serveur'); }
  return res.json();
}

export const api = {
  login: (login, password) => request('POST', '/api/auth/login', { login, password }),
  // Genres
  getGenres:    ()           => request('GET',    '/api/genres'),
  addGenre:     (data)       => request('POST',   '/api/genres', data),
  updateGenre:  (id, data)   => request('PUT',    `/api/genres/${id}`, data),
  deleteGenre:  (id)         => request('DELETE', `/api/genres/${id}`),
  // Livres
  getLivres:    (p={})       => { const q=new URLSearchParams(p).toString(); return request('GET', `/api/livres${q?'?'+q:''}`); },
  addLivre:     (data)       => request('POST',   '/api/livres', data),
  updateLivre:  (id, data)   => request('PUT',    `/api/livres/${id}`, data),
  deleteLivre:  (id)         => request('DELETE', `/api/livres/${id}`),
  lookupISBN:   (isbn)       => request('GET',    `/api/isbn/${isbn}`),
  getCDU:       (genre, auteur) => request('GET', `/api/cdu?genre=${encodeURIComponent(genre)}&auteur=${encodeURIComponent(auteur)}`),
  // Élèves & Profs
  getEleves:       (q, type) => request('GET', `/api/eleves${new URLSearchParams(Object.fromEntries(Object.entries({q,type}).filter(([,v])=>v))).toString() ? '?'+new URLSearchParams(Object.fromEntries(Object.entries({q,type}).filter(([,v])=>v))) : ''}`),
  getElevesPublic: ()        => request('GET', '/api/eleves/public'),
  lookupBarcode:   (code)    => request('GET', `/api/eleves/barcode/${encodeURIComponent(code)}`),
  addEleve:        (data)    => request('POST',   '/api/eleves', data),
  updateEleve:     (id, data)=> request('PUT',    `/api/eleves/${id}`, data),
  deleteEleve:     (id)      => request('DELETE', `/api/eleves/${id}`),
  importLivres: () => request('POST', '/api/admin/import-livres'),
  getEmprunts:  (statut)     => request('GET',   `/api/emprunts${statut?'?statut='+statut:''}`),
  getStats:     ()           => request('GET',    '/api/emprunts/stats'),
  addEmprunt:   (data)       => request('POST',   '/api/emprunts', data),
  marquerRendu: (id)         => request('PATCH',  `/api/emprunts/${id}/rendu`),
};
