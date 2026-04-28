import { useState, useEffect } from 'react';
import { api } from './api';
import { GENRES, ANNEES, ETATS, addDays, today, formatDate } from './constants';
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
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// ─── BOOK FORM ────────────────────────────────────────────────────────────
export function BookForm({ initial = {}, onSave, onCancel }) {
  const [form, setForm] = useState({
    titre:'', auteur:'', editeur:'', annee:'',
    genre: GENRES[0], niveau: ANNEES[6], resume:'',
    stock:1, etat: ETATS[0], photo_url:'', isbn:'',
    ...initial,
  });
  const [cdu,          setCdu]         = useState(initial.cdu || '');
  const [saving,       setSaving]      = useState(false);
  const [isbnLoading,  setIsbnLoading] = useState(false);
  const [showScanner,  setShowScanner] = useState(false);
  const [prefillAlert, setPrefillAlert]= useState(''); // message quand données auto-remplies

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Régénérer CDU à chaque changement de genre ou auteur
  useEffect(() => {
    if (!form.genre && !form.auteur) return;
    api.getCDU(form.genre, form.auteur)
      .then(r => setCdu(r.cdu))
      .catch(() => {});
  }, [form.genre, form.auteur]);

  // Remplir le formulaire depuis une source externe (recherche titre ou scan)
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
    setPrefillAlert(`✅ Données récupérées depuis ${source}. Vérifiez et complétez si besoin.`);
    setTimeout(() => setPrefillAlert(''), 5000);
  };

  // Lookup ISBN automatique si ISBN complet
  const lookupISBN = async () => {
    const isbn = form.isbn.replace(/[^0-9X]/gi, '');
    if (isbn.length < 10) return;
    setIsbnLoading(true);
    try {
      const data = await api.lookupISBN(isbn);
      if (data.titre) {
        setForm(f => ({
          ...f,
          titre:     data.titre     || f.titre,
          auteur:    data.auteur    || f.auteur,
          editeur:   data.editeur   || f.editeur,
          annee:     data.annee     || f.annee,
          photo_url: data.photo_url || f.photo_url,
          resume:    data.resume    || f.resume,
        }));
      }
    } catch {}
    setIsbnLoading(false);
  };

  const handleSave = async () => {
    if (!form.titre.trim() || !form.auteur.trim()) { alert('Le titre et l\'auteur sont obligatoires.'); return; }
    setSaving(true);
    try {
      await onSave({ ...form, cdu });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>

      {/* ── ZONE DE RECHERCHE RAPIDE ─────────────────────────── */}
      <div style={{ background:'var(--parch2)', border:'1.5px solid var(--border)', borderRadius:'var(--r)', padding:'1rem', marginBottom:'1.2rem' }}>
        <div style={{ fontSize:'.78rem', fontWeight:700, color:'var(--forest)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'.6rem' }}>
          🚀 Remplissage automatique — choisissez une méthode
        </div>
        <div style={{ display:'flex', gap:'.5rem', marginBottom:'.8rem', flexWrap:'wrap' }}>
          <div style={{ flex:1, minWidth:200 }}>
            {/* Recherche par titre */}
            <BookSearchBar onSelect={book => fillFromData(book, 'Google Books')} />
          </div>
          <button
            className="btn btn-ghost"
            style={{ flexShrink:0, alignSelf:'flex-start' }}
            onClick={() => setShowScanner(true)}
            title="Scanner le code-barres avec la caméra"
          >
            📷 Scanner code-barres
          </button>
          <div style={{ display:'flex', gap:'.4rem', flexShrink:0, alignSelf:'flex-start' }}>
            <input
              style={{ width:170, padding:'.48rem .7rem', border:'1.5px solid var(--border)', borderRadius:'var(--r)', fontFamily:'Source Serif 4,serif', fontSize:'.88rem', background:'var(--cream)' }}
              value={form.isbn}
              onChange={e => set('isbn', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && lookupISBN()}
              placeholder="ISBN manuel…"
            />
            <button className="btn btn-ghost btn-sm" onClick={lookupISBN} disabled={isbnLoading} title="Chercher par ISBN">
              {isbnLoading ? <span className="spinner" /> : '🔍'}
            </button>
          </div>
        </div>
        {prefillAlert && (
          <div className="alert alert-success" style={{ marginBottom:0 }}>
            <span>{prefillAlert}</span>
          </div>
        )}
      </div>

      {/* Scanner modal */}
      {showScanner && (
        <Modal title="📷 Scanner le code-barres" onClose={() => setShowScanner(false)}>
          <BarcodeScanner
            onResult={data => { fillFromData(data, 'code-barres'); setShowScanner(false); }}
            onClose={() => setShowScanner(false)}
          />
        </Modal>
      )}

      {/* ── CHAMPS DU FORMULAIRE ─────────────────────────────── */}
      <div className="form-row">
        <div className="form-group"><label>Titre *</label><input value={form.titre} onChange={e=>set('titre',e.target.value)} placeholder="Titre du livre" /></div>
        <div className="form-group"><label>Auteur *</label><input value={form.auteur} onChange={e=>set('auteur',e.target.value)} placeholder="Prénom Nom" /></div>
      </div>
      <div className="form-row">
        <div className="form-group"><label>Maison d'édition</label><input value={form.editeur} onChange={e=>set('editeur',e.target.value)} /></div>
        <div className="form-group"><label>Année de publication</label><input value={form.annee} onChange={e=>set('annee',e.target.value)} placeholder="AAAA" /></div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Genre</label>
          <select value={form.genre} onChange={e=>set('genre',e.target.value)}>
            {GENRES.map(g=><option key={g}>{g}</option>)}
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
        <div className="form-group"><label>Exemplaires en stock</label><input type="number" min="0" value={form.stock} onChange={e=>set('stock',parseInt(e.target.value)||0)} /></div>
        <div className="form-group">
          <label>État</label>
          <select value={form.etat} onChange={e=>set('etat',e.target.value)}>
            {ETATS.map(e=><option key={e}>{e}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group"><label>URL photo de couverture</label><input value={form.photo_url} onChange={e=>set('photo_url',e.target.value)} placeholder="https://..." /></div>
      <div className="form-group"><label>Résumé</label><textarea value={form.resume} onChange={e=>set('resume',e.target.value)} rows={3} /></div>

      {/* CDU généré */}
      <div className="cdu-display">
        <div>
          <div className="cdu-label-sm">Code CDU généré automatiquement</div>
          <div className="cdu-code">{cdu || '…'}</div>
        </div>
        <div style={{ fontSize:'.8rem', color:'#888', flex:1 }}>
          Basé sur le genre <strong>{form.genre}</strong> et l'auteur <strong>{form.auteur || '…'}</strong>
        </div>
      </div>

      <div style={{ display:'flex', gap:'.7rem', justifyContent:'flex-end', marginTop:'1rem' }}>
        <button className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <><span className="spinner" /> Enregistrement…</> : '💾 Enregistrer'}
        </button>
      </div>
    </div>
  );
}

// ─── CDU PRINT ────────────────────────────────────────────────────────────
export function PrintCDU({ livre, onClose }) {
  const doPrint = () => {
    const w = window.open('','_blank');
    w.document.write(`<html><head><title>Étiquette CDU</title>
    <style>
      body{margin:20px;font-family:monospace;display:flex;align-items:center;justify-content:center;min-height:100vh}
      .label{width:60mm;height:30mm;border:2px solid #000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;text-align:center}
      .cdu{font-size:20px;font-weight:bold;letter-spacing:.05em}
      .titre{font-size:9px;margin-top:4px}
      .auteur{font-size:8px;color:#444}
    </style></head>
    <body>
      <div class="label">
        <div class="cdu">${livre.cdu}</div>
        <div class="titre">${livre.titre.slice(0,28)}</div>
        <div class="auteur">${livre.auteur.slice(0,28)}</div>
      </div>
    </body></html>`);
    w.document.close(); w.focus(); w.print(); w.close();
  };

  return (
    <Modal title="Imprimer l'étiquette CDU" onClose={onClose}>
      <div style={{ textAlign:'center', padding:'1.5rem' }}>
        <div style={{ display:'inline-block', border:'2px solid #000', padding:'16px 32px', fontFamily:'monospace', borderRadius:'4px', background:'#fff', minWidth:180 }}>
          <div style={{ fontSize:'2rem', fontWeight:'bold', letterSpacing:'.05em' }}>{livre.cdu}</div>
          <div style={{ fontSize:'.85rem', marginTop:'4px' }}>{livre.titre.slice(0,28)}</div>
          <div style={{ fontSize:'.75rem', color:'#555' }}>{livre.auteur.slice(0,28)}</div>
        </div>
        <div style={{ marginTop:'1.5rem', display:'flex', gap:'.7rem', justifyContent:'center' }}>
          <button className="btn btn-ghost" onClick={onClose}>Fermer</button>
          <button className="btn btn-primary" onClick={doPrint}>🖨️ Imprimer l'étiquette</button>
        </div>
      </div>
    </Modal>
  );
}

// ─── LOAN MODAL ───────────────────────────────────────────────────────────
export function LoanModal({ livre, onSave, onCancel }) {
  const [eleves, setEleves] = useState([]);
  const [mode, setMode] = useState('2sem');
  const [customDate, setCustomDate] = useState(addDays(14));
  const [eleveId, setEleveId] = useState('');
  const [newEleve, setNewEleve] = useState({ nom:'', prenom:'', classe:'' });
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getElevesPublic().then(setEleves).catch(() => {});
  }, []);

  const dateRetour = mode==='1sem' ? addDays(7)
    : mode==='2sem' ? addDays(14)
    : mode==='3sem' ? addDays(21)
    : customDate;

  const handleSave = async () => {
    setSaving(true);
    try {
      let eleve_id = eleveId;
      if (isNew) {
        if (!newEleve.nom.trim()||!newEleve.prenom.trim()||!newEleve.classe.trim()) {
          alert('Remplissez tous les champs de l\'élève.'); setSaving(false); return;
        }
        const created = await api.addEleve(newEleve);
        eleve_id = created.id;
      } else {
        if (!eleve_id) { alert('Sélectionnez un élève.'); setSaving(false); return; }
      }
      await onSave({ livre_id: livre.id, eleve_id, date_retour: dateRetour });
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setSaving(false);
  };

  return (
    <Modal title={`Enregistrer un prêt — ${livre.titre.slice(0,40)}`} onClose={onCancel}>
      {parseInt(livre.disponible) < 1 && (
        <div className="alert alert-danger">⚠️ Aucun exemplaire disponible actuellement.</div>
      )}
      <div className="form-group">
        <label>Durée du prêt</label>
        <div className="dur-group">
          {[['1sem','1 semaine'],['2sem','2 semaines'],['3sem','3 semaines'],['custom','Date précise']].map(([v,l])=>(
            <button key={v} className={`dur-btn ${mode===v?'active':''}`} onClick={()=>setMode(v)}>{l}</button>
          ))}
        </div>
      </div>
      {mode==='custom' && (
        <div className="form-group"><label>Date de retour</label><input type="date" value={customDate} min={today()} onChange={e=>setCustomDate(e.target.value)} /></div>
      )}
      <div className="alert alert-success">
        <span>📅</span>
        <span>Date de retour prévue : <strong>{formatDate(dateRetour)}</strong></span>
      </div>
      <hr style={{ margin:'1rem 0', border:'none', borderTop:'1px solid var(--border)' }} />
      <div style={{ display:'flex', gap:'.5rem', marginBottom:'1rem' }}>
        <button className={`btn ${!isNew?'btn-primary':'btn-ghost'}`} onClick={()=>setIsNew(false)}>Élève existant</button>
        <button className={`btn ${isNew?'btn-primary':'btn-ghost'}`} onClick={()=>setIsNew(true)}>Nouvel élève</button>
      </div>
      {!isNew ? (
        <div className="form-group">
          <label>Sélectionner l'élève</label>
          <select value={eleveId} onChange={e=>setEleveId(e.target.value)}>
            <option value="">— Choisir un élève —</option>
            {eleves.map(u=><option key={u.id} value={u.id}>{u.nom} {u.prenom} — {u.classe}</option>)}
          </select>
        </div>
      ) : (
        <div>
          <div className="form-row">
            <div className="form-group"><label>Nom</label><input autoFocus value={newEleve.nom} onChange={e=>setNewEleve(f=>({...f,nom:e.target.value}))} /></div>
            <div className="form-group"><label>Prénom</label><input value={newEleve.prenom} onChange={e=>setNewEleve(f=>({...f,prenom:e.target.value}))} /></div>
          </div>
          <div className="form-group"><label>Classe</label><input value={newEleve.classe} onChange={e=>setNewEleve(f=>({...f,classe:e.target.value}))} placeholder="ex: 4B" /></div>
        </div>
      )}
      <div style={{ display:'flex', gap:'.7rem', justifyContent:'flex-end', marginTop:'1rem' }}>
        <button className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button className="btn btn-gold" onClick={handleSave} disabled={saving || parseInt(livre.disponible) < 1}>
          {saving ? <><span className="spinner" /> Enregistrement…</> : '📖 Enregistrer le prêt'}
        </button>
      </div>
    </Modal>
  );
}
