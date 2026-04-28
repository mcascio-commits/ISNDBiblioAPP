import { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import { ANNEES, ETATS, addDays, today, formatDate } from './constants';
import { BookSearchBar, BarcodeScanner } from './BookSearch';

// ─── MODAL ────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`}>
        <div className="modal-header"><h2>{title}</h2><button className="close-btn" onClick={onClose}>✕</button></div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// ─── BOOK FORM ────────────────────────────────────────────────────────────
export function BookForm({ initial = {}, onSave, onCancel }) {
  const [genres, setGenres] = useState([]);
  const [form, setForm] = useState({
    titre:'', auteur:'', editeur:'', annee:'',
    genre:'', niveau: ANNEES[6], resume:'',
    stock:1, etat: ETATS[0], photo_url:'', isbn:'',
    ...initial,
  });
  const [cdu,          setCdu]         = useState(initial.cdu || '');
  const [saving,       setSaving]      = useState(false);
  const [isbnLoading,  setIsbnLoading] = useState(false);
  const [showScanner,  setShowScanner] = useState(false);
  const [prefillAlert, setPrefillAlert]= useState('');

  useEffect(() => { api.getGenres().then(setGenres).catch(()=>{}); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!form.genre && !form.auteur) return;
    api.getCDU(form.genre, form.auteur).then(r => setCdu(r.cdu)).catch(()=>{});
  }, [form.genre, form.auteur]);

  const fillFromData = (data, source) => {
    setForm(f => ({
      ...f,
      titre:     data.titre     || f.titre,
      auteur:    data.auteur    || f.auteur,
      editeur:   data.editeur   || f.editeur,
      annee:     data.annee     || f.annee,
      isbn:      data.isbn      || f.isbn,
      photo_url: data.photo_url || f.photo_url,
      resume:    data.resume    || f.resume,
    }));
    setPrefillAlert(`✅ Données récupérées depuis ${source}. Vérifiez et complétez.`);
    setTimeout(() => setPrefillAlert(''), 5000);
  };

  const lookupISBN = async () => {
    const isbn = form.isbn.replace(/[^0-9X]/gi, '');
    if (isbn.length < 10) return;
    setIsbnLoading(true);
    try {
      const data = await api.lookupISBN(isbn);
      if (data.titre) fillFromData(data, 'ISBN');
    } catch {}
    setIsbnLoading(false);
  };

  const handleSave = async () => {
    if (!form.titre.trim() || !form.auteur.trim()) { alert('Titre et auteur obligatoires.'); return; }
    setSaving(true);
    try { await onSave({ ...form, cdu }); } finally { setSaving(false); }
  };

  return (
    <div>
      {/* Zone recherche rapide */}
      <div style={{ background:'var(--parch2)', border:'1.5px solid var(--border)', borderRadius:'var(--r)', padding:'1rem', marginBottom:'1.2rem' }}>
        <div style={{ fontSize:'.78rem', fontWeight:700, color:'var(--forest)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'.6rem' }}>
          🚀 Remplissage automatique
        </div>
        <div style={{ display:'flex', gap:'.5rem', flexWrap:'wrap', alignItems:'flex-start' }}>
          <div style={{ flex:1, minWidth:200 }}>
            <BookSearchBar onSelect={book => fillFromData(book, 'Google Books')} />
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowScanner(true)}>📷 Scanner</button>
          <div style={{ display:'flex', gap:'.4rem' }}>
            <input style={{ width:160, padding:'.48rem .7rem', border:'1.5px solid var(--border)', borderRadius:'var(--r)', fontFamily:'Source Serif 4,serif', fontSize:'.88rem', background:'var(--cream)' }}
              value={form.isbn} onChange={e=>set('isbn',e.target.value)} onKeyDown={e=>e.key==='Enter'&&lookupISBN()} placeholder="ISBN…" />
            <button className="btn btn-ghost btn-sm" onClick={lookupISBN} disabled={isbnLoading}>
              {isbnLoading ? <span className="spinner"/> : '🔍'}
            </button>
          </div>
        </div>
        {prefillAlert && <div className="alert alert-success" style={{marginTop:'.6rem',marginBottom:0}}>{prefillAlert}</div>}
      </div>

      {showScanner && (
        <Modal title="📷 Scanner le code-barres" onClose={() => setShowScanner(false)}>
          <BarcodeScanner onResult={data => { fillFromData(data,'code-barres'); setShowScanner(false); }} onClose={() => setShowScanner(false)} />
        </Modal>
      )}

      <div className="form-row">
        <div className="form-group"><label>Titre *</label><input value={form.titre} onChange={e=>set('titre',e.target.value)} /></div>
        <div className="form-group"><label>Auteur *</label><input value={form.auteur} onChange={e=>set('auteur',e.target.value)} /></div>
      </div>
      <div className="form-row">
        <div className="form-group"><label>Éditeur</label><input value={form.editeur} onChange={e=>set('editeur',e.target.value)} /></div>
        <div className="form-group"><label>Année</label><input value={form.annee} onChange={e=>set('annee',e.target.value)} placeholder="AAAA" /></div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Genre</label>
          <select value={form.genre} onChange={e=>set('genre',e.target.value)}>
            <option value="">— Choisir un genre —</option>
            {genres.map(g=><option key={g.id} value={g.nom}>{g.nom}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Niveau conseillé</label>
          <select value={form.niveau} onChange={e=>set('niveau',e.target.value)}>
            {ANNEES.map(a=><option key={a}>{a}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group"><label>Stock</label><input type="number" min="0" value={form.stock} onChange={e=>set('stock',parseInt(e.target.value)||0)} /></div>
        <div className="form-group">
          <label>État</label>
          <select value={form.etat} onChange={e=>set('etat',e.target.value)}>
            {ETATS.map(e=><option key={e}>{e}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group"><label>URL photo</label><input value={form.photo_url} onChange={e=>set('photo_url',e.target.value)} placeholder="https://..." /></div>
      <div className="form-group"><label>Résumé</label><textarea value={form.resume} onChange={e=>set('resume',e.target.value)} rows={3} /></div>

      {/* CDU affiché */}
      <div className="cdu-display">
        <div>
          <div className="cdu-label-sm">Code CDU généré automatiquement</div>
          <div className="cdu-code">{cdu || '…'}</div>
        </div>
        <div style={{fontSize:'.8rem',color:'#888',flex:1}}>Genre : <strong>{form.genre||'?'}</strong> · Auteur : <strong>{form.auteur||'?'}</strong></div>
      </div>

      <div style={{display:'flex',gap:'.7rem',justifyContent:'flex-end',marginTop:'1rem'}}>
        <button className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <><span className="spinner"/> Enregistrement…</> : '💾 Enregistrer'}
        </button>
      </div>
    </div>
  );
}

// ─── CDU PRINT ────────────────────────────────────────────────────────────
export function PrintCDU({ livre, onClose }) {
  const doPrint = () => {
    const w = window.open('','_blank');
    w.document.write(`<html><head><title>CDU</title><style>body{margin:20px;font-family:monospace;display:flex;align-items:center;justify-content:center;min-height:100vh}.label{width:60mm;height:30mm;border:2px solid #000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;text-align:center}.cdu{font-size:20px;font-weight:bold}.titre{font-size:9px;margin-top:4px}.auteur{font-size:8px;color:#444}</style></head><body><div class="label"><div class="cdu">${livre.cdu}</div><div class="titre">${livre.titre.slice(0,28)}</div><div class="auteur">${livre.auteur.slice(0,28)}</div></div></body></html>`);
    w.document.close(); w.focus(); w.print(); w.close();
  };
  return (
    <Modal title="Imprimer l'étiquette CDU" onClose={onClose}>
      <div style={{textAlign:'center',padding:'1.5rem'}}>
        <div style={{display:'inline-block',border:'2px solid #000',padding:'16px 32px',fontFamily:'monospace',borderRadius:'4px',background:'#fff',minWidth:180}}>
          <div style={{fontSize:'2rem',fontWeight:'bold',letterSpacing:'.05em'}}>{livre.cdu}</div>
          <div style={{fontSize:'.85rem',marginTop:'4px'}}>{livre.titre.slice(0,28)}</div>
          <div style={{fontSize:'.75rem',color:'#555'}}>{livre.auteur.slice(0,28)}</div>
        </div>
        <div style={{marginTop:'1.5rem',display:'flex',gap:'.7rem',justifyContent:'center'}}>
          <button className="btn btn-ghost" onClick={onClose}>Fermer</button>
          <button className="btn btn-primary" onClick={doPrint}>🖨️ Imprimer</button>
        </div>
      </div>
    </Modal>
  );
}

// ─── LOAN MODAL — multi-livres + profs ────────────────────────────────────
export function LoanModal({ livreInitial, onSave, onCancel }) {
  const [eleves,    setEleves]   = useState([]);
  const [panier,    setPanier]   = useState(livreInitial ? [livreInitial] : []);
  const [recherche, setRecherche]= useState('');
  const [resultats, setResultats]= useState([]);
  const [mode,      setMode]     = useState('2sem');
  const [customDate,setCustom]   = useState(addDays(14));
  const [eleveId,   setEleveId]  = useState('');
  const [newEleve,  setNewEleve] = useState({ nom:'', prenom:'', classe:'', type:'eleve', matiere:'' });
  const [isNew,     setIsNew]    = useState(false);
  const [saving,    setSaving]   = useState(false);
  const [scanCarte, setScanCarte]= useState(false);

  useEffect(() => { api.getElevesPublic().then(setEleves).catch(()=>{}); }, []);

  // Durées : élèves → 1/2/3 sem, profs → 3sem/1mois/2mois/date
  const isProf = isNew ? newEleve.type === 'prof' : eleves.find(e=>e.id===eleveId)?.type === 'prof';

  const DUREES_ELEVE = [['1sem','1 semaine',7],['2sem','2 semaines',14],['3sem','3 semaines',21],['custom','Date précise',0]];
  const DUREES_PROF  = [['3sem','3 semaines',21],['1mois','1 mois',30],['2mois','2 mois',60],['custom','Date précise',0]];
  const durees = isProf ? DUREES_PROF : DUREES_ELEVE;

  const dateRetour = mode === 'custom' ? customDate
    : addDays(durees.find(d=>d[0]===mode)?.[2] || 14);

  // Recherche livres pour panier
  const searchLivres = useCallback(async (q) => {
    if (q.length < 2) { setResultats([]); return; }
    try { setResultats((await api.getLivres({ q })).filter(l => parseInt(l.disponible) > 0 && !panier.find(p=>p.id===l.id))); }
    catch {}
  }, [panier]);

  useEffect(() => { const t = setTimeout(() => searchLivres(recherche), 300); return () => clearTimeout(t); }, [recherche, searchLivres]);

  const ajouterAuPanier = (livre) => { setPanier(p=>[...p,livre]); setRecherche(''); setResultats([]); };
  const retirerDuPanier = (id)    => setPanier(p=>p.filter(l=>l.id!==id));

  // Scan carte étudiant
  const handleScanCarte = async (code) => {
    try {
      const r = await api.lookupBarcode(code);
      if (r.found) {
        setEleveId(r.eleve.id);
        setIsNew(false);
        setScanCarte(false);
      } else {
        setScanCarte(false);
        setIsNew(true);
        setNewEleve(f => ({ ...f }));
        alert(`Carte non reconnue (${code}). Encodez l'élève manuellement — la carte sera liée à son profil.`);
      }
    } catch {}
  };

  const handleSave = async () => {
    if (!panier.length) { alert('Ajoutez au moins un livre.'); return; }
    setSaving(true);
    try {
      let eleve_id = eleveId;
      if (isNew) {
        if (!newEleve.nom.trim()||!newEleve.prenom.trim()) { alert('Nom et prénom requis.'); setSaving(false); return; }
        const created = await api.addEleve(newEleve);
        eleve_id = created.id;
      } else {
        if (!eleve_id) { alert('Sélectionnez un emprunteur.'); setSaving(false); return; }
      }
      await onSave({ livre_ids: panier.map(l=>l.id), eleve_id, date_retour: dateRetour });
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setSaving(false);
  };

  return (
    <Modal title="📖 Enregistrer un prêt" onClose={onCancel} wide>

      {/* PANIER */}
      <div style={{marginBottom:'1.2rem'}}>
        <div style={{fontWeight:700,color:'var(--forest)',fontSize:'.85rem',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:'.5rem'}}>
          📚 Livres à emprunter ({panier.length})
        </div>
        {panier.map(l => (
          <div key={l.id} style={{display:'flex',alignItems:'center',gap:'.7rem',padding:'.5rem .7rem',background:'var(--parch2)',borderRadius:'var(--r)',marginBottom:'.4rem',border:'1px solid var(--border)'}}>
            <div style={{flex:1}}>
              <div style={{fontWeight:600,fontSize:'.9rem'}}>{l.titre}</div>
              <div style={{fontSize:'.78rem',color:'#666',fontStyle:'italic'}}>{l.auteur}</div>
            </div>
            <code style={{fontFamily:'monospace',fontSize:'.8rem',color:'var(--forest)',fontWeight:700}}>{l.cdu}</code>
            <button className="btn btn-danger btn-sm" onClick={()=>retirerDuPanier(l.id)}>✕</button>
          </div>
        ))}
        {/* Recherche ajout livre */}
        <div style={{position:'relative',marginTop:'.5rem'}}>
          <input className="search-input" value={recherche} onChange={e=>setRecherche(e.target.value)}
            placeholder="+ Ajouter un livre au panier…" style={{width:'100%'}} />
          {resultats.length > 0 && (
            <div style={{position:'absolute',top:'100%',left:0,right:0,background:'var(--cream)',border:'1.5px solid var(--border)',borderRadius:'var(--r)',zIndex:50,maxHeight:200,overflowY:'auto',boxShadow:'var(--shadow-lg)'}}>
              {resultats.map(l=>(
                <div key={l.id} onClick={()=>ajouterAuPanier(l)}
                  style={{padding:'.6rem 1rem',cursor:'pointer',borderBottom:'1px solid var(--border)',display:'flex',justifyContent:'space-between',alignItems:'center'}}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--parch2)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <div>
                    <div style={{fontWeight:600,fontSize:'.9rem'}}>{l.titre}</div>
                    <div style={{fontSize:'.78rem',color:'#666'}}>{l.auteur}</div>
                  </div>
                  <span className="badge badge-green">{l.disponible} dispo.</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <hr style={{margin:'1rem 0',border:'none',borderTop:'1px solid var(--border)'}}/>

      {/* EMPRUNTEUR */}
      <div style={{marginBottom:'1.2rem'}}>
        <div style={{fontWeight:700,color:'var(--forest)',fontSize:'.85rem',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:'.5rem'}}>
          👤 Emprunteur
        </div>
        <div style={{display:'flex',gap:'.5rem',marginBottom:'1rem',flexWrap:'wrap'}}>
          <button className={`btn ${!isNew?'btn-primary':'btn-ghost'}`} onClick={()=>setIsNew(false)}>Existant</button>
          <button className={`btn ${isNew?'btn-primary':'btn-ghost'}`} onClick={()=>setIsNew(true)}>Nouveau</button>
          <button className="btn btn-ghost" onClick={()=>setScanCarte(true)}>📷 Scanner carte</button>
        </div>

        {!isNew ? (
          <div className="form-group">
            <label>Sélectionner</label>
            <select value={eleveId} onChange={e=>setEleveId(e.target.value)}>
              <option value="">— Choisir —</option>
              <optgroup label="👨‍🏫 Professeurs">
                {eleves.filter(u=>u.type==='prof').map(u=><option key={u.id} value={u.id}>{u.nom} {u.prenom}{u.matiere?` (${u.matiere})`:''}</option>)}
              </optgroup>
              <optgroup label="🎓 Élèves">
                {eleves.filter(u=>u.type!=='prof').map(u=><option key={u.id} value={u.id}>{u.nom} {u.prenom} — {u.classe}</option>)}
              </optgroup>
            </select>
          </div>
        ) : (
          <div>
            <div style={{display:'flex',gap:'.5rem',marginBottom:'.8rem'}}>
              <button className={`btn btn-sm ${newEleve.type==='eleve'?'btn-primary':'btn-ghost'}`} onClick={()=>setNewEleve(f=>({...f,type:'eleve'}))}>🎓 Élève</button>
              <button className={`btn btn-sm ${newEleve.type==='prof'?'btn-primary':'btn-ghost'}`} onClick={()=>setNewEleve(f=>({...f,type:'prof'}))}>👨‍🏫 Professeur</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Nom</label><input autoFocus value={newEleve.nom} onChange={e=>setNewEleve(f=>({...f,nom:e.target.value}))} /></div>
              <div className="form-group"><label>Prénom</label><input value={newEleve.prenom} onChange={e=>setNewEleve(f=>({...f,prenom:e.target.value}))} /></div>
            </div>
            {newEleve.type==='eleve'
              ? <div className="form-group"><label>Classe</label><input value={newEleve.classe} onChange={e=>setNewEleve(f=>({...f,classe:e.target.value}))} placeholder="ex: 4B" /></div>
              : <div className="form-group"><label>Matière enseignée</label><input value={newEleve.matiere} onChange={e=>setNewEleve(f=>({...f,matiere:e.target.value}))} placeholder="ex: Français" /></div>
            }
          </div>
        )}
      </div>

      {scanCarte && (
        <Modal title="📷 Scanner la carte étudiante" onClose={()=>setScanCarte(false)}>
          <BarcodeScanner onResult={data => { if (data.isbn) handleScanCarte(data.isbn); }} onClose={()=>setScanCarte(false)} />
        </Modal>
      )}

      <hr style={{margin:'1rem 0',border:'none',borderTop:'1px solid var(--border)'}}/>

      {/* DURÉE */}
      <div className="form-group">
        <label>Durée du prêt {isProf && <span style={{color:'var(--gold)',fontWeight:600}}> (Professeur)</span>}</label>
        <div className="dur-group">
          {durees.map(([v,l])=>(
            <button key={v} className={`dur-btn ${mode===v?'active':''}`} onClick={()=>setMode(v)}>{l}</button>
          ))}
        </div>
      </div>
      {mode==='custom' && (
        <div className="form-group"><label>Date de retour</label><input type="date" value={customDate} min={today()} onChange={e=>setCustom(e.target.value)} /></div>
      )}
      <div className="alert alert-success">
        <span>📅</span>
        <span>Retour prévu le <strong>{formatDate(dateRetour)}</strong>
          {panier.length > 1 && ` · ${panier.length} livres concernés`}
        </span>
      </div>

      <div style={{display:'flex',gap:'.7rem',justifyContent:'flex-end',marginTop:'1rem'}}>
        <button className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button className="btn btn-gold" onClick={handleSave} disabled={saving||!panier.length}>
          {saving ? <><span className="spinner"/> Enregistrement…</> : `📖 Enregistrer ${panier.length > 1 ? panier.length+' prêts' : 'le prêt'}`}
        </button>
      </div>
    </Modal>
  );
}

// ─── GESTION DES GENRES ───────────────────────────────────────────────────
export function AdminGenres() {
  const [genres,  setGenres]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(false);
  const [editId,  setEditId]  = useState(null);
  const [form,    setForm]    = useState({ nom:'', couleur:'#d1ecf1', ordre:99 });

  const COULEURS = [
    ['#d4edda','Vert'],['#d1ecf1','Bleu clair'],['#f8d7da','Rouge clair'],
    ['#fff3cd','Jaune'],['#cce5ff','Bleu'],['#e2d9f3','Violet'],
    ['#fce4ec','Rose'],['#e2e3e5','Gris'],['#fff9c4','Jaune pâle'],
  ];

  const load = async () => { setLoading(true); try { setGenres(await api.getGenres()); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const openAdd  = () => { setEditId(null); setForm({ nom:'', couleur:'#d1ecf1', ordre:99 }); setModal(true); };
  const openEdit = (g) => { setEditId(g.id); setForm({ nom:g.nom, couleur:g.couleur, ordre:g.ordre }); setModal(true); };

  const handleSave = async () => {
    if (!form.nom.trim()) { alert('Nom requis.'); return; }
    try {
      if (editId) await api.updateGenre(editId, form);
      else await api.addGenre(form);
      setModal(false); load();
    } catch (err) { alert(err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce genre ? Les livres qui l\'utilisent ne seront pas supprimés.')) return;
    try { await api.deleteGenre(id); load(); } catch (err) { alert(err.message); }
  };

  return (
    <div>
      <div className="section-title">
        Genres / Catégories ({genres.length})
        <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Ajouter un genre</button>
      </div>
      {loading ? <div className="empty">⏳</div> : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:'.8rem'}}>
          {genres.map(g=>(
            <div key={g.id} style={{background:g.couleur||'var(--parch2)',border:'1.5px solid var(--border)',borderRadius:'var(--r)',padding:'.8rem 1rem',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'.5rem'}}>
              <div>
                <div style={{fontWeight:600,fontSize:'.95rem'}}>{g.nom}</div>
                <div style={{fontSize:'.75rem',color:'#666'}}>Ordre : {g.ordre}</div>
              </div>
              <div style={{display:'flex',gap:'.3rem'}}>
                <button className="btn btn-ghost btn-sm" onClick={()=>openEdit(g)}>✏️</button>
                <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(g.id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {modal && (
        <Modal title={editId ? 'Modifier le genre' : 'Ajouter un genre'} onClose={()=>setModal(false)}>
          <div className="form-group"><label>Nom du genre</label><input autoFocus value={form.nom} onChange={e=>setForm(f=>({...f,nom:e.target.value}))} placeholder="ex: FLE, Roman graphique…" /></div>
          <div className="form-group">
            <label>Couleur de l'étiquette</label>
            <div style={{display:'flex',gap:'.5rem',flexWrap:'wrap',marginTop:'.3rem'}}>
              {COULEURS.map(([c,l])=>(
                <div key={c} onClick={()=>setForm(f=>({...f,couleur:c}))} title={l}
                  style={{width:32,height:32,borderRadius:'50%',background:c,cursor:'pointer',border:form.couleur===c?'3px solid var(--forest)':'2px solid var(--border)',transition:'border .15s'}} />
              ))}
            </div>
          </div>
          <div className="form-group"><label>Ordre d'affichage (1 = en premier)</label><input type="number" value={form.ordre} onChange={e=>setForm(f=>({...f,ordre:parseInt(e.target.value)||99}))} /></div>
          <div style={{display:'flex',gap:'.7rem',justifyContent:'flex-end'}}>
            <button className="btn btn-ghost" onClick={()=>setModal(false)}>Annuler</button>
            <button className="btn btn-primary" onClick={handleSave}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
