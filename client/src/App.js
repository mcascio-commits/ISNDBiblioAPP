import { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import { CSS, GENRES, ANNEES, formatDate, today, isLate } from './constants';
import { Modal, BookForm, LoanModal, PrintCDU, AdminGenres } from './components';

// ══════════════════════════════════════════════════════════════════════════
//  LOGIN
// ══════════════════════════════════════════════════════════════════════════
function Login({ onLogin }) {
  const [login, setLogin] = useState('');
  const [pass,  setPass]  = useState('');
  const [err,   setErr]   = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setLoading(true); setErr('');
    try {
      const data = await api.login(login, pass);
      localStorage.setItem('bib_token', data.token);
      onLogin(data);
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-wrap">
      <div className="login-box">
        <h1>📚 Bibliogest</h1>
        <p style={{ color:'#666', textAlign:'center', fontStyle:'italic', marginBottom:'2rem', fontSize:'.9rem' }}>
          Espace administrateur
        </p>
        {err && <div className="alert alert-danger">{err}</div>}
        <div className="form-group">
          <label>Identifiant</label>
          <input autoFocus value={login} onChange={e=>setLogin(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handle()} />
        </div>
        <div className="form-group">
          <label>Mot de passe</label>
          <input type="password" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handle()} />
        </div>
        <button className="btn btn-primary btn-full" style={{ marginTop:'.5rem' }} onClick={handle} disabled={loading}>
          {loading ? <><span className="spinner" /> Connexion…</> : 'Se connecter →'}
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  DASHBOARD ADMIN
// ══════════════════════════════════════════════════════════════════════════
function AdminDashboard({ setPage }) {
  const [stats, setStats] = useState(null);
  const [livres, setLivres] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState('');

  useEffect(() => {
    api.getStats().then(setStats).catch(() => {});
    api.getLivres().then(setLivres).catch(() => {});
  }, []);

  const handleImport = async () => {
    if (!window.confirm('Importer les ~200 livres du document Word ?\n\nLes livres déjà existants ne seront pas dupliqués (protection contre les doublons).')) return;
    setImporting(true); setImportMsg('');
    try {
      const r = await api.importLivres();
      setImportMsg(`✅ Import terminé — ${r.total} livres au total dans la base.`);
      api.getStats().then(setStats).catch(() => {});
      api.getLivres().then(setLivres).catch(() => {});
    } catch (err) {
      setImportMsg('❌ Erreur : ' + err.message);
    }
    setImporting(false);
  };

  const genreCounts = livres.length
    ? Object.entries(livres.reduce((acc, l) => { acc[l.genre] = (acc[l.genre]||0)+1; return acc; }, {}))
        .sort((a,b)=>b[1]-a[1])
    : [];

  return (
    <div>
      <div className="section-title">Tableau de bord</div>
      {stats && (
        <div className="stats-row">
          <div className="stat-card" onClick={()=>setPage('livres')}>
            <div className="stat-number">{stats.total_titres}</div><div className="stat-label">Titres au catalogue</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.total_stock}</div><div className="stat-label">Exemplaires total</div>
          </div>
          <div className="stat-card" onClick={()=>setPage('emprunts')}>
            <div className="stat-number">{stats.actifs}</div><div className="stat-label">Prêts en cours</div>
          </div>
          <div className="stat-card" onClick={()=>setPage('emprunts')} style={{ borderColor: parseInt(stats.aujourd_hui)>0?'var(--gold)':undefined }}>
            <div className="stat-number" style={{ color:'var(--gold)' }}>{stats.aujourd_hui}</div>
            <div className="stat-label">À rendre aujourd'hui</div>
          </div>
          <div className="stat-card" onClick={()=>setPage('emprunts')} style={{ borderColor: parseInt(stats.retard)>0?'var(--red)':undefined }}>
            <div className="stat-number" style={{ color: parseInt(stats.retard)>0?'var(--red)':undefined }}>{stats.retard}</div>
            <div className="stat-label">En retard ⚠️</div>
          </div>
          <div className="stat-card" onClick={()=>setPage('eleves')}>
            <div className="stat-number">{stats.total_eleves}</div><div className="stat-label">Élèves enregistrés</div>
          </div>
        </div>
      )}
      {stats && parseInt(stats.retard) > 0 && (
        <div className="alert alert-danger">
          ⚠️ <strong>{stats.retard} livre{stats.retard>1?'s':''}</strong> en retard —{' '}
          <button className="btn btn-danger btn-sm" onClick={()=>setPage('emprunts')}>Voir les retards</button>
        </div>
      )}
      {stats && parseInt(stats.aujourd_hui) > 0 && (
        <div className="alert alert-warn">
          📅 <strong>{stats.aujourd_hui} livre{stats.aujourd_hui>1?'s':''}</strong> doi{stats.aujourd_hui>1?'vent':'t'} être rendu{stats.aujourd_hui>1?'s':''} aujourd'hui.
        </div>
      )}

      {/* Import des livres */}
      <div style={{ background:'var(--parch2)', border:'1.5px solid var(--border)', borderRadius:'var(--r)', padding:'1rem 1.2rem', marginTop:'1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div style={{ fontWeight:600, color:'var(--forest)', marginBottom:'.2rem' }}>📥 Import de la liste de livres (document Word)</div>
          <div style={{ fontSize:'.85rem', color:'#666' }}>Importe les ~200 livres de la bibliothèque de français. Les doublons sont ignorés automatiquement.</div>
          {importMsg && <div style={{ marginTop:'.5rem', fontSize:'.88rem', color: importMsg.startsWith('✅') ? '#155724' : '#721c24', fontWeight:600 }}>{importMsg}</div>}
        </div>
        <button className="btn btn-primary" onClick={handleImport} disabled={importing}>
          {importing ? <><span className="spinner"/> Import en cours…</> : '📥 Importer les livres'}
        </button>
      </div>

      {genreCounts.length > 0 && (
        <div style={{ marginTop:'1.5rem' }}>
          <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:600, marginBottom:'.8rem', color:'var(--forest)', fontSize:'1.05rem' }}>
            Répartition par genre
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'.5rem' }}>
            {genreCounts.map(([g,n]) => (
              <span key={g} className="badge badge-blue" style={{ fontSize:'.88rem', padding:'.3rem .8rem' }}>
                {g} <strong>({n})</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  ADMIN — LIVRES
// ══════════════════════════════════════════════════════════════════════════
function AdminLivres() {
  const [livres,  setLivres]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [fGenre,  setFGenre]  = useState('');
  const [fNiveau, setFNiveau] = useState('');
  const [modal,   setModal]   = useState(null);
  const [selected,setSelected]= useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setLivres(await api.getLivres({ q: search, genre: fGenre, niveau: fNiveau })); }
    catch {}
    setLoading(false);
  }, [search, fGenre, fNiveau]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const addLivre = async (data) => {
    await api.addLivre(data); await load(); setModal(null);
  };
  const editLivre = async (data) => {
    await api.updateLivre(selected.id, data); await load(); setModal(null);
  };
  const deleteLivre = async (id) => {
    if (!window.confirm('Supprimer ce livre ?')) return;
    await api.deleteLivre(id); await load();
  };

  return (
    <div>
      <div className="section-title">
        Catalogue ({livres.length})
        <button className="btn btn-primary btn-sm" onClick={()=>{setSelected(null);setModal('add');}}>+ Ajouter un livre</button>
      </div>
      <div className="search-bar">
        <input className="search-input" placeholder="Rechercher titre, auteur, ISBN…" value={search} onChange={e=>setSearch(e.target.value)} />
        <select className="filter-select" value={fGenre} onChange={e=>setFGenre(e.target.value)}>
          <option value="">Tous les genres</option>
          {GENRES.map(g=><option key={g}>{g}</option>)}
        </select>
        <select className="filter-select" value={fNiveau} onChange={e=>setFNiveau(e.target.value)}>
          <option value="">Tous les niveaux</option>
          {ANNEES.map(a=><option key={a}>{a}</option>)}
        </select>
      </div>
      {loading ? (
        <div className="empty"><span className="empty-icon">⏳</span>Chargement…</div>
      ) : livres.length === 0 ? (
        <div className="empty"><span className="empty-icon">📚</span>Aucun livre trouvé.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Titre / Auteur</th><th>Genre</th><th>Niveau</th>
              <th>CDU</th><th>Stock</th><th>Dispo</th><th>État</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {livres.map(l => (
                <tr key={l.id}>
                  <td>
                    <div style={{ fontWeight:600 }}>{l.titre}</div>
                    <div style={{ fontSize:'.78rem', color:'#666', fontStyle:'italic' }}>{l.auteur}</div>
                    {l.isbn && <div style={{ fontSize:'.72rem', color:'#aaa' }}>ISBN {l.isbn}</div>}
                  </td>
                  <td><span className="badge badge-blue">{l.genre}</span></td>
                  <td style={{ fontSize:'.8rem' }}>{l.niveau}</td>
                  <td>
                    <code style={{ fontFamily:'monospace', background:'var(--parch2)', padding:'2px 8px', borderRadius:4, fontSize:'.85rem', fontWeight:700 }}>
                      {l.cdu}
                    </code>
                  </td>
                  <td style={{ textAlign:'center' }}>{l.stock}</td>
                  <td style={{ textAlign:'center' }}>
                    <span className={`badge ${parseInt(l.disponible)>0?'badge-green':'badge-red'}`}>{l.disponible}</span>
                  </td>
                  <td>
                    <span className={`badge ${l.etat==='Neuf'||l.etat==='Très bon'?'badge-green':l.etat==='Bon'?'badge-gold':'badge-red'}`}>
                      {l.etat}
                    </span>
                  </td>
                  <td>
                    <div style={{ display:'flex', gap:'.3rem', flexWrap:'wrap' }}>
                      <button className="btn btn-ghost btn-sm" title="Étiquette CDU" onClick={()=>{setSelected(l);setModal('cdu');}}>🖨️</button>
                      <button className="btn btn-gold btn-sm" onClick={()=>{setSelected(l);setModal('loan');}}>📖 Prêt</button>
                      <button className="btn btn-ghost btn-sm" onClick={()=>{setSelected(l);setModal('edit');}}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>deleteLivre(l.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(modal==='add') && (
        <Modal title="Ajouter un livre" onClose={()=>setModal(null)} wide>
          <BookForm onSave={addLivre} onCancel={()=>setModal(null)} />
        </Modal>
      )}
      {modal==='edit' && selected && (
        <Modal title="Modifier le livre" onClose={()=>setModal(null)} wide>
          <BookForm initial={{ ...selected, niveau: selected.niveau }} onSave={editLivre} onCancel={()=>setModal(null)} />
        </Modal>
      )}
      {modal==='loan' && selected && (
        <LoanModal livreInitial={selected} onCancel={()=>setModal(null)}
          onSave={async (data) => { await api.addEmpruntBatch(data); await load(); setModal(null); }} />
      )}
      {modal==='cdu' && selected && <PrintCDU livre={selected} onClose={()=>setModal(null)} />}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  ADMIN — EMPRUNTS
// ══════════════════════════════════════════════════════════════════════════
function AdminEmprunts() {
  const [tab,      setTab]    = useState('actifs');
  const [emprunts, setEmprunts] = useState([]);
  const [loading,  setLoading] = useState(true);

  const statuts = { actifs:'actifs', aujourd:'aujourd_hui', retard:'retard', tous:'' };

  const load = useCallback(async () => {
    setLoading(true);
    try { setEmprunts(await api.getEmprunts(statuts[tab])); }
    catch {}
    setLoading(false);
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const marquerRendu = async (id) => {
    await api.marquerRendu(id);
    load();
  };

  return (
    <div>
      <div className="section-title">Gestion des emprunts</div>
      <div className="tabs">
        {[['actifs','📖 Prêts actifs'],['aujourd',"📅 À rendre aujourd'hui"],['retard','⚠️ En retard'],['tous','📋 Tous']].map(([v,l])=>(
          <button key={v} className={`tab ${tab===v?'active':''}`} onClick={()=>setTab(v)}>{l}</button>
        ))}
      </div>
      {loading ? (
        <div className="empty">⏳ Chargement…</div>
      ) : emprunts.length === 0 ? (
        <div className="empty"><span className="empty-icon">✅</span>Aucun emprunt dans cette catégorie.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Livre</th><th>CDU</th><th>Emprunteur</th><th>Classe / Matière</th>
              <th>Emprunté le</th><th>Retour prévu</th><th>Statut</th>
              {tab!=='tous'&&<th>Action</th>}
            </tr></thead>
            <tbody>
              {emprunts.map(e => {
                const late = isLate(e.date_retour) && !e.rendu;
                return (
                  <tr key={e.id} className={late?'late-row':''}>
                    <td>
                      <div style={{ fontWeight:600, fontSize:'.9rem' }}>{e.titre||'Livre supprimé'}</div>
                      <div style={{ fontSize:'.75rem', color:'#666', fontStyle:'italic' }}>{e.auteur}</div>
                    </td>
                    <td><code style={{ fontFamily:'monospace', fontSize:'.82rem', fontWeight:700 }}>{e.cdu}</code></td>
                    <td style={{ fontWeight:600 }}>{e.eleve_type==="prof" ? "👩‍🏫 " : "🎓 "}{e.eleve_nom} {e.eleve_prenom}</td>
                    <td><span className="badge badge-blue">{e.eleve_type==="prof" ? (e.eleve_matiere||"Prof") : (e.eleve_classe||"—")}</span></td>
                    <td>{formatDate(e.date_emprunt)}</td>
                    <td style={{ color:late?'var(--red)':undefined, fontWeight:late?700:undefined }}>
                      {formatDate(e.date_retour)}{late&&' ⚠️'}
                    </td>
                    <td>
                      {e.rendu
                        ? <span className="badge badge-green">Rendu {formatDate(e.date_rendu)}</span>
                        : late ? <span className="badge badge-red">En retard</span>
                        : <span className="badge badge-gold">En cours</span>
                      }
                    </td>
                    {tab!=='tous'&&(
                      <td>
                        {!e.rendu && <button className="btn btn-primary btn-sm" onClick={()=>marquerRendu(e.id)}>✅ Rendu</button>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  ADMIN — ÉLÈVES
// ══════════════════════════════════════════════════════════════════════════
function AdminEleves() {
  const [tab,     setTab]     = useState('eleve'); // 'eleve' | 'prof'
  const [eleves,  setEleves]  = useState([]);
  const [search,  setSearch]  = useState('');
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ nom:'', prenom:'', classe:'', matiere:'' });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { setEleves(await api.getEleves(search, tab)); }
    catch {}
    setLoading(false);
  }, [search, tab]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const addPerson = async () => {
    if (!form.nom.trim()||!form.prenom.trim()) { alert('Nom et prénom requis.'); return; }
    if (tab==='eleve' && !form.classe.trim()) { alert('La classe est requise.'); return; }
    await api.addEleve({ ...form, type: tab });
    setForm({ nom:'', prenom:'', classe:'', matiere:'' }); setModal(false); load();
  };

  const deletePerson = async (id) => {
    if (!window.confirm(`Supprimer cet ${tab==='prof'?'enseignant':'élève'} ?`)) return;
    await api.deleteEleve(id); load();
  };

  const isProfTab = tab === 'prof';

  return (
    <div>
      <div className="section-title">
        Emprunteurs enregistrés
        <button className="btn btn-primary btn-sm" onClick={()=>setModal(true)}>
          + {isProfTab ? 'Ajouter un professeur' : 'Ajouter un élève'}
        </button>
      </div>

      <div className="tabs">
        <button className={`tab ${tab==='eleve'?'active':''}`} onClick={()=>setTab('eleve')}>🎓 Élèves</button>
        <button className={`tab ${tab==='prof'?'active':''}`}  onClick={()=>setTab('prof')}>👩‍🏫 Professeurs</button>
      </div>

      <div className="search-bar">
        <input className="search-input" placeholder={`Rechercher un ${isProfTab?'professeur':'élève'}…`} value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {loading ? <div className="empty">⏳ Chargement…</div> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nom</th><th>Prénom</th>
                <th>{isProfTab ? 'Matière' : 'Classe'}</th>
                <th>Emprunts actifs</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {eleves.length===0 ? (
                <tr><td colSpan={5} style={{ textAlign:'center', padding:'2rem', color:'#888', fontStyle:'italic' }}>
                  Aucun {isProfTab?'professeur':'élève'} enregistré.
                </td></tr>
              ) : eleves.map(u=>(
                <tr key={u.id}>
                  <td style={{ fontWeight:600 }}>{u.nom}</td>
                  <td>{u.prenom}</td>
                  <td><span className="badge badge-blue">{isProfTab ? (u.matiere||'—') : (u.classe||'—')}</span></td>
                  <td>
                    <span className={`badge ${parseInt(u.emprunts_actifs)>0?'badge-gold':'badge-gray'}`}>
                      {u.emprunts_actifs} livre{u.emprunts_actifs!=='1'?'s':''}
                    </span>
                  </td>
                  <td><button className="btn btn-danger btn-sm" onClick={()=>deletePerson(u.id)}>🗑️</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={`Ajouter un ${isProfTab?'professeur':'élève'}`} onClose={()=>setModal(false)}>
          <div className="form-row">
            <div className="form-group"><label>Nom</label><input autoFocus value={form.nom} onChange={e=>setForm(f=>({...f,nom:e.target.value}))} /></div>
            <div className="form-group"><label>Prénom</label><input value={form.prenom} onChange={e=>setForm(f=>({...f,prenom:e.target.value}))} /></div>
          </div>
          {isProfTab ? (
            <div className="form-group"><label>Matière enseignée</label><input value={form.matiere} onChange={e=>setForm(f=>({...f,matiere:e.target.value}))} placeholder="ex: Français" /></div>
          ) : (
            <div className="form-group"><label>Classe</label><input value={form.classe} onChange={e=>setForm(f=>({...f,classe:e.target.value}))} placeholder="ex: 3B" /></div>
          )}
          <div style={{ display:'flex', gap:'.7rem', justifyContent:'flex-end' }}>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Annuler</button>
            <button className="btn btn-primary" onClick={addPerson}>Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  PUBLIC — CATALOGUE ÉLÈVE
// ══════════════════════════════════════════════════════════════════════════
function PublicCatalogue() {
  const [livres,  setLivres]  = useState([]);
  const [search,  setSearch]  = useState('');
  const [fGenre,  setFGenre]  = useState('');
  const [fNiveau, setFNiveau] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail,  setDetail]  = useState(null);
  const [loanModal, setLoanModal] = useState(null);
  const [confirm,   setConfirm]  = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setLivres(await api.getLivres({ q: search, genre: fGenre, niveau: fNiveau })); }
    catch {}
    setLoading(false);
  }, [search, fGenre, fNiveau]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const handleLoan = async (data) => {
    try {
      await api.addEmpruntBatch({ livre_ids: [data.livre_id], eleve_id: data.eleve_id, date_retour: data.date_retour });
      const livre = livres.find(l => l.id === data.livre_id);
      const eleves = await api.getElevesPublic();
      const eleve = eleves.find(e => e.id === data.eleve_id);
      setConfirm({ titre: livre?.titre, dateRetour: data.date_retour, nom: eleve ? `${eleve.prenom} ${eleve.nom}` : '' });
      setLoanModal(null);
      load();
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
  };

  return (
    <div>
      <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
        <div style={{ fontSize:'3rem', marginBottom:'.5rem' }}>📚</div>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'2rem', color:'var(--forest)', marginBottom:'.3rem' }}>
          Bibliothèque de l'école
        </h1>
        <p style={{ color:'#666', fontStyle:'italic' }}>Consultez le catalogue et réservez un livre</p>
      </div>

      <div className="search-bar">
        <input className="search-input" style={{ fontSize:'1rem' }} placeholder="🔍  Rechercher un titre, un auteur…" value={search} onChange={e=>setSearch(e.target.value)} />
        <select className="filter-select" value={fGenre} onChange={e=>setFGenre(e.target.value)}>
          <option value="">Tous les genres</option>
          {GENRES.map(g=><option key={g}>{g}</option>)}
        </select>
        <select className="filter-select" value={fNiveau} onChange={e=>setFNiveau(e.target.value)}>
          <option value="">Tous les niveaux</option>
          {ANNEES.map(a=><option key={a}>{a}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="empty">⏳ Chargement du catalogue…</div>
      ) : (
        <>
          <div style={{ marginBottom:'.8rem', color:'#888', fontSize:'.85rem' }}>
            {livres.length} livre{livres.length!==1?'s':''} trouvé{livres.length!==1?'s':''}
          </div>
          <div className="grid4">
            {livres.map(l => {
              const dispo = parseInt(l.disponible);
              return (
                <div key={l.id} className="book-card">
                  <div className="book-cover" onClick={()=>setDetail(l)}>
                    {l.photo_url
                      ? <img src={l.photo_url} alt={l.titre} onError={e=>{e.target.style.display='none'}} />
                      : <span className="book-cover-ph">📖</span>
                    }
                  </div>
                  <div className="book-info">
                    <div className="book-title" onClick={()=>setDetail(l)}>{l.titre}</div>
                    <div className="book-author">{l.auteur}</div>
                    <div className="book-meta">
                      <span className="badge badge-blue">{l.genre}</span>
                      <span className="badge badge-gray">{l.niveau}</span>
                      <span className={`badge ${dispo>0?'badge-green':'badge-red'}`}>
                        {dispo>0?`${dispo} dispo.`:'Indisponible'}
                      </span>
                    </div>
                  </div>
                  <div className="book-actions">
                    <button className="btn btn-ghost btn-sm" style={{ flex:1 }} onClick={()=>setDetail(l)}>Détails</button>
                    <button className="btn btn-gold btn-sm" style={{ flex:1 }} disabled={dispo<1} onClick={()=>setLoanModal(l)}>
                      {dispo>0?'📖 Emprunter':'Indisponible'}
                    </button>
                  </div>
                </div>
              );
            })}
            {livres.length===0 && (
              <div className="empty" style={{ gridColumn:'1/-1' }}>
                <span className="empty-icon">🔍</span>Aucun livre ne correspond à votre recherche.
              </div>
            )}
          </div>
        </>
      )}

      {detail && (
        <Modal title={detail.titre} onClose={()=>setDetail(null)} wide>
          <div style={{ display:'flex', gap:'1.5rem', flexWrap:'wrap' }}>
            {detail.photo_url && (
              <img src={detail.photo_url} alt="" style={{ width:120, borderRadius:6, objectFit:'cover', flexShrink:0 }}
                onError={e=>e.target.remove()} />
            )}
            <div style={{ flex:1, minWidth:200 }}>
              <div style={{ fontStyle:'italic', color:'#555', marginBottom:'.5rem' }}>{detail.auteur}</div>
              <div style={{ fontSize:'.85rem', color:'#666', marginBottom:'.8rem' }}>
                {detail.editeur}{detail.annee?` — ${detail.annee}`:''}
              </div>
              <div style={{ display:'flex', gap:'.4rem', flexWrap:'wrap', marginBottom:'.8rem' }}>
                <span className="badge badge-blue">{detail.genre}</span>
                <span className="badge badge-gray">{detail.niveau}</span>
                <span className="badge badge-gray" style={{ fontFamily:'monospace', fontWeight:700 }}>CDU : {detail.cdu}</span>
                <span className={`badge ${detail.etat==='Neuf'||detail.etat==='Très bon'?'badge-green':detail.etat==='Bon'?'badge-gold':'badge-red'}`}>{detail.etat}</span>
              </div>
              <p style={{ lineHeight:1.7, color:'#333', marginBottom:'1rem' }}>{detail.resume||'Pas de résumé disponible.'}</p>
              <div style={{ display:'flex', gap:'.7rem', alignItems:'center', flexWrap:'wrap' }}>
                <span className={`badge ${parseInt(detail.disponible)>0?'badge-green':'badge-red'}`} style={{ fontSize:'.9rem' }}>
                  {detail.disponible} exemplaire{detail.disponible!=='1'?'s':''} disponible{detail.disponible!=='1'?'s':''}
                </span>
                <button className="btn btn-gold" disabled={parseInt(detail.disponible)<1}
                  onClick={()=>{setDetail(null);setLoanModal(detail);}}>
                  📖 Emprunter ce livre
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {loanModal && <LoanModal livreInitial={loanModal} onCancel={()=>setLoanModal(null)} onSave={handleLoan} />}

      {confirm && (
        <Modal title="✅ Emprunt enregistré !" onClose={()=>setConfirm(null)}>
          <div style={{ textAlign:'center', padding:'1.5rem' }}>
            <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📚</div>
            {confirm.nom && <p style={{ marginBottom:'.5rem', fontSize:'1.05rem' }}>Bonjour <strong>{confirm.nom}</strong> !</p>}
            <p>Le livre <strong>«&nbsp;{confirm.titre}&nbsp;»</strong> est enregistré à votre nom.</p>
            <p style={{ marginTop:'.8rem', color:'var(--forest)', fontWeight:600, fontSize:'1.05rem' }}>
              📅 Retour prévu le {formatDate(confirm.dateRetour)}
            </p>
            <p style={{ marginTop:'.8rem', fontSize:'.85rem', color:'#888' }}>Rendez-vous à la bibliothèque pour récupérer le livre.</p>
            <button className="btn btn-primary" style={{ marginTop:'1.2rem' }} onClick={()=>setConfirm(null)}>Fermer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  APP ROOT
// ══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [admin, setAdmin] = useState(() => {
    const token = localStorage.getItem('bib_token');
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) { localStorage.removeItem('bib_token'); return null; }
      return payload;
    } catch { return null; }
  });
  const [page, setPage] = useState('catalogue');
  const [retardCount, setRetardCount] = useState(0);

  useEffect(() => {
    if (!admin) return;
    api.getStats().then(s => setRetardCount(parseInt(s.retard)||0)).catch(()=>{});
  }, [admin, page]);

  const logout = () => {
    localStorage.removeItem('bib_token');
    setAdmin(null); setPage('catalogue');
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <header className="header">
          <div className="header-brand" onClick={()=>setPage('catalogue')}>
            <span style={{ fontSize:'1.8rem' }}>📚</span>
            <div>
              <h1>Bibliogest</h1>
              <p>Bibliothèque scolaire</p>
            </div>
          </div>
          <nav className="header-nav">
            <button className={`nav-btn ${page==='catalogue'?'active':''}`} onClick={()=>setPage('catalogue')}>
              🔍 Catalogue
            </button>
            {admin ? (
              <>
                <button className={`nav-btn ${page==='dashboard'?'active':''}`} onClick={()=>setPage('dashboard')}>📊 Tableau de bord</button>
                <button className={`nav-btn ${page==='livres'?'active':''}`} onClick={()=>setPage('livres')}>📚 Livres</button>
                <button className={`nav-btn ${page==='emprunts'?'active':''}`} onClick={()=>setPage('emprunts')}>
                  📖 Emprunts
                  {retardCount>0 && (
                    <span style={{ background:'var(--red)', borderRadius:'99px', padding:'1px 7px', fontSize:'.72rem', marginLeft:'2px' }}>
                      {retardCount}
                    </span>
                  )}
                </button>
                <button className={`nav-btn ${page==='eleves'?'active':''}`} onClick={()=>setPage('eleves')}>🎓 Élèves & Profs</button>
                <button className={`nav-btn ${page==='genres'?'active':''}`} onClick={()=>setPage('genres')}>🏷️ Genres</button>
                <button className="nav-btn" style={{ opacity:.75 }} onClick={logout}>↩ Déconnexion</button>
              </>
            ) : (
              <button className="nav-btn" onClick={()=>setPage('login')}>🔐 Admin</button>
            )}
          </nav>
        </header>

        <main className="main">
          {page==='catalogue' && <PublicCatalogue />}
          {page==='login' && !admin && (
            <div style={{ margin:'-2rem', minHeight:'calc(100vh - 64px)' }}>
              <Login onLogin={data => { setAdmin(data); setPage('dashboard'); }} />
            </div>
          )}
          {admin && page==='dashboard'  && <AdminDashboard setPage={setPage} />}
          {admin && page==='livres'     && <AdminLivres />}
          {admin && page==='emprunts'   && <AdminEmprunts />}
          {admin && page==='eleves'     && <AdminEleves />}
          {admin && page==='genres'     && <AdminGenres />}
        </main>
      </div>
    </>
  );
}
