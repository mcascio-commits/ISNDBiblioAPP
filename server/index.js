require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const fetch    = require('node-fetch');
const path     = require('path');
const fs       = require('fs');
const pool     = require('./db');
const { generateCDU } = require('./cdu');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'bibliogest-secret-dev';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/build')));

// ─── INIT DB ──────────────────────────────────────────────────────────────
async function initDB() {
  try {
    await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
    console.log('✅ Schéma OK');
    // Seed genres si vide
    const gCount = await pool.query('SELECT COUNT(*) FROM genres');
    if (parseInt(gCount.rows[0].count) === 0) {
      await pool.query(fs.readFileSync(path.join(__dirname, 'seed_livres.sql'), 'utf8'));
      console.log('✅ Genres importés');
    }
    // Seed livres indépendamment des genres (ON CONFLICT DO NOTHING protège les doublons)
    const lCount = await pool.query('SELECT COUNT(*) FROM livres');
    if (parseInt(lCount.rows[0].count) < 50) {
      await pool.query(fs.readFileSync(path.join(__dirname, 'seed_livres.sql'), 'utf8'));
      console.log('✅ Livres importés');
    }
    for (const a of [
      { login:'admin',  nom:'Administrateur', password: process.env.ADMIN_PASSWORD_1||'biblio2024' },
      { login:'biblio', nom:'Bibliothécaire',  password: process.env.ADMIN_PASSWORD_2||'ecole1234'  },
    ]) {
      const ex = await pool.query('SELECT id FROM admins WHERE login=$1', [a.login]);
      if (!ex.rows.length) {
        const hash = await bcrypt.hash(a.password, 10);
        await pool.query('INSERT INTO admins (login,nom,password_hash) VALUES ($1,$2,$3)', [a.login, a.nom, hash]);
      }
    }
    console.log('✅ Admins OK');
  } catch (err) { console.error('❌ Init DB:', err.message); }
}

// ─── AUTH ──────────────────────────────────────────────────────────────────
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Non authentifié' });
  try { req.admin = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Token invalide' }); }
}

app.post('/api/auth/login', async (req, res) => {
  const { login, password } = req.body;
  try {
    const r = await pool.query('SELECT * FROM admins WHERE login=$1', [login]);
    if (!r.rows.length) return res.status(401).json({ error: 'Identifiants incorrects' });
    const ok = await bcrypt.compare(password, r.rows[0].password_hash);
    if (!ok) return res.status(401).json({ error: 'Identifiants incorrects' });
    const token = jwt.sign({ id:r.rows[0].id, login:r.rows[0].login, nom:r.rows[0].nom }, JWT_SECRET, { expiresIn:'8h' });
    res.json({ token, nom: r.rows[0].nom });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ══════════════════════════════════════════════════════════════════════════
//  GENRES
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/genres', async (_req, res) => {
  try { res.json((await pool.query('SELECT * FROM genres ORDER BY ordre, nom')).rows); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/genres', auth, async (req, res) => {
  const { nom, couleur, ordre } = req.body;
  try {
    const r = await pool.query(
      'INSERT INTO genres (nom,couleur,ordre) VALUES ($1,$2,$3) ON CONFLICT (nom) DO NOTHING RETURNING *',
      [nom, couleur||'#d1ecf1', ordre||99]
    );
    res.json(r.rows[0] || { error: 'Genre déjà existant' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/genres/:id', auth, async (req, res) => {
  const { nom, couleur, ordre } = req.body;
  try {
    const r = await pool.query('UPDATE genres SET nom=$1,couleur=$2,ordre=$3 WHERE id=$4 RETURNING *', [nom, couleur, ordre, req.params.id]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/genres/:id', auth, async (req, res) => {
  try { await pool.query('DELETE FROM genres WHERE id=$1', [req.params.id]); res.json({ ok:true }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

// ══════════════════════════════════════════════════════════════════════════
//  LIVRES
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/livres', async (req, res) => {
  const { q, genre, niveau } = req.query;
  try {
    let sql = `SELECT l.*, GREATEST(0, l.stock - COUNT(e.id) FILTER (WHERE e.rendu=FALSE)) AS disponible
      FROM livres l LEFT JOIN emprunts e ON e.livre_id=l.id WHERE 1=1`;
    const p = [];
    if (q)      { p.push(`%${q}%`); sql += ` AND (l.titre ILIKE $${p.length} OR l.auteur ILIKE $${p.length} OR l.isbn ILIKE $${p.length})`; }
    if (genre)  { p.push(genre);  sql += ` AND l.genre=$${p.length}`; }
    if (niveau) { p.push(niveau); sql += ` AND l.niveau=$${p.length}`; }
    sql += ' GROUP BY l.id ORDER BY l.titre';
    res.json((await pool.query(sql, p)).rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/livres', auth, async (req, res) => {
  const { titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, stock, etat } = req.body;
  try {
    const r = await pool.query(
      `INSERT INTO livres (titre,auteur,editeur,annee,genre,niveau,resume,isbn,photo_url,cdu,stock,etat)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, generateCDU(genre,auteur), stock||1, etat||'Bon']
    );
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/livres/:id', auth, async (req, res) => {
  const { titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, stock, etat } = req.body;
  try {
    const r = await pool.query(
      `UPDATE livres SET titre=$1,auteur=$2,editeur=$3,annee=$4,genre=$5,niveau=$6,
       resume=$7,isbn=$8,photo_url=$9,cdu=$10,stock=$11,etat=$12 WHERE id=$13 RETURNING *`,
      [titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, generateCDU(genre,auteur), stock, etat, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/livres/:id', auth, async (req, res) => {
  try { await pool.query('DELETE FROM livres WHERE id=$1', [req.params.id]); res.json({ ok:true }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── ISBN LOOKUP ───────────────────────────────────────────────────────────
app.get('/api/isbn/:isbn', async (req, res) => {
  const isbn = req.params.isbn.replace(/[^0-9X]/gi, '');
  const result = { titre:'', auteur:'', editeur:'', annee:'', isbn, photo_url:'', resume:'', genre:'' };
  try {
    const j1 = await (await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`, { timeout:5000 })).json();
    const b  = j1[`ISBN:${isbn}`];
    if (b) { result.titre=b.title||''; result.auteur=b.authors?.[0]?.name||''; result.editeur=b.publishers?.[0]?.name||''; result.annee=b.publish_date?.replace(/[^0-9]/g,'').slice(0,4)||''; result.photo_url=b.cover?.large||b.cover?.medium||''; result.resume=b.excerpts?.[0]?.text||''; result.source='OpenLibrary'; return res.json(result); }
  } catch {}
  try {
    const v = (await (await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`, { timeout:5000 })).json()).items?.[0]?.volumeInfo;
    if (v) { result.titre=v.title||''; result.auteur=v.authors?.[0]||''; result.editeur=v.publisher||''; result.annee=v.publishedDate?.slice(0,4)||''; result.photo_url=v.imageLinks?.thumbnail?.replace('http://','https://')||''; result.resume=v.description||''; result.genre=v.categories?.[0]||''; result.source='Google Books'; return res.json(result); }
  } catch {}
  res.status(404).json({ error:'Livre non trouvé', ...result });
});

app.get('/api/cdu', (req, res) => res.json({ cdu: generateCDU(req.query.genre, req.query.auteur) }));

// ─── IMPORT FORCÉ DES LIVRES (admin) ──────────────────────────────────────
app.post('/api/admin/import-livres', auth, async (req, res) => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'seed_livres.sql'), 'utf8');
    await pool.query(sql);
    const count = await pool.query('SELECT COUNT(*) FROM livres');
    res.json({ ok: true, total: count.rows[0].count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════
//  ÉLÈVES & PROFS
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/eleves', auth, async (req, res) => {
  const { q, type } = req.query;
  try {
    let sql = `SELECT e.*, COUNT(emp.id) FILTER (WHERE emp.rendu=FALSE) AS emprunts_actifs
      FROM eleves e LEFT JOIN emprunts emp ON emp.eleve_id=e.id WHERE 1=1`;
    const p = [];
    if (q)    { p.push(`%${q}%`); sql += ` AND (e.nom ILIKE $${p.length} OR e.prenom ILIKE $${p.length} OR e.classe ILIKE $${p.length})`; }
    if (type) { p.push(type); sql += ` AND e.type=$${p.length}`; }
    sql += ' GROUP BY e.id ORDER BY e.type DESC, e.nom, e.prenom';
    res.json((await pool.query(sql, p)).rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/eleves/public', async (_req, res) => {
  try { res.json((await pool.query('SELECT id,nom,prenom,classe,type,matiere FROM eleves ORDER BY type DESC, nom, prenom')).rows); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

// Scan code-barres carte étudiant
app.get('/api/eleves/barcode/:code', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM eleves WHERE code_barre=$1', [req.params.code]);
    res.json(r.rows.length ? { found:true, eleve:r.rows[0] } : { found:false });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/eleves', async (req, res) => {
  const { nom, prenom, classe, type, matiere, code_barre } = req.body;
  try {
    const ex = await pool.query(
      'SELECT id FROM eleves WHERE LOWER(nom)=LOWER($1) AND LOWER(prenom)=LOWER($2) AND LOWER(COALESCE(classe,\'\'))=LOWER(COALESCE($3,\'\'))',
      [nom, prenom, classe]
    );
    if (ex.rows.length) {
      if (code_barre) await pool.query('UPDATE eleves SET code_barre=$1 WHERE id=$2', [code_barre, ex.rows[0].id]);
      return res.json((await pool.query('SELECT * FROM eleves WHERE id=$1', [ex.rows[0].id])).rows[0]);
    }
    const r = await pool.query(
      'INSERT INTO eleves (nom,prenom,classe,type,matiere,code_barre) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [nom, prenom, classe||'', type||'eleve', matiere||null, code_barre||null]
    );
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/eleves/:id', auth, async (req, res) => {
  const { nom, prenom, classe, type, matiere, code_barre } = req.body;
  try {
    const r = await pool.query(
      'UPDATE eleves SET nom=$1,prenom=$2,classe=$3,type=$4,matiere=$5,code_barre=$6 WHERE id=$7 RETURNING *',
      [nom, prenom, classe, type||'eleve', matiere||null, code_barre||null, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/eleves/:id', auth, async (req, res) => {
  try { await pool.query('DELETE FROM eleves WHERE id=$1', [req.params.id]); res.json({ ok:true }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

// ══════════════════════════════════════════════════════════════════════════
//  EMPRUNTS — supporte plusieurs livres en un seul appel
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/emprunts', auth, async (req, res) => {
  const { statut } = req.query;
  try {
    let where = 'WHERE 1=1';
    if (statut==='actifs')      where += ' AND emp.rendu=FALSE';
    if (statut==='retard')      where += ' AND emp.rendu=FALSE AND emp.date_retour < CURRENT_DATE';
    if (statut==='aujourd_hui') where += ' AND emp.rendu=FALSE AND emp.date_retour = CURRENT_DATE';
    res.json((await pool.query(`
      SELECT emp.*, l.titre, l.auteur, l.cdu,
             e.nom AS eleve_nom, e.prenom AS eleve_prenom,
             e.classe AS eleve_classe, e.type AS eleve_type, e.matiere AS eleve_matiere
      FROM emprunts emp
      LEFT JOIN livres l ON l.id=emp.livre_id
      LEFT JOIN eleves e ON e.id=emp.eleve_id
      ${where} ORDER BY emp.date_retour ASC, emp.created_at DESC`)).rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/emprunts/stats', auth, async (req, res) => {
  try {
    const r = await pool.query(`SELECT
      COUNT(*) FILTER (WHERE rendu=FALSE) AS actifs,
      COUNT(*) FILTER (WHERE rendu=FALSE AND date_retour < CURRENT_DATE) AS retard,
      COUNT(*) FILTER (WHERE rendu=FALSE AND date_retour = CURRENT_DATE) AS aujourd_hui,
      COUNT(*) FILTER (WHERE rendu=TRUE) AS rendus FROM emprunts`);
    const l = await pool.query('SELECT COUNT(*) AS total_titres, COALESCE(SUM(stock),0) AS total_stock FROM livres');
    const e = await pool.query('SELECT COUNT(*) AS total FROM eleves');
    res.json({ ...r.rows[0], ...l.rows[0], total_eleves: e.rows[0].total });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Un ou plusieurs livres → même date de retour
app.post('/api/emprunts', async (req, res) => {
  const { livre_id, livre_ids, eleve_id, date_retour } = req.body;
  const ids = livre_ids || (livre_id ? [livre_id] : []);
  if (!ids.length) return res.status(400).json({ error: 'Aucun livre sélectionné' });
  try {
    const results = [];
    for (const lid of ids) {
      const dispo = await pool.query(
        `SELECT GREATEST(0, l.stock - COUNT(e.id) FILTER (WHERE e.rendu=FALSE)) AS dispo
         FROM livres l LEFT JOIN emprunts e ON e.livre_id=l.id WHERE l.id=$1 GROUP BY l.id`, [lid]);
      if (!dispo.rows.length || parseInt(dispo.rows[0].dispo) < 1) {
        const t = (await pool.query('SELECT titre FROM livres WHERE id=$1', [lid])).rows[0]?.titre || lid;
        return res.status(400).json({ error: `"${t}" n'est plus disponible` });
      }
      results.push((await pool.query(
        'INSERT INTO emprunts (livre_id,eleve_id,date_retour) VALUES ($1,$2,$3) RETURNING *',
        [lid, eleve_id, date_retour])).rows[0]);
    }
    res.json(results);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.patch('/api/emprunts/:id/rendu', auth, async (req, res) => {
  try {
    res.json((await pool.query('UPDATE emprunts SET rendu=TRUE,date_rendu=CURRENT_DATE WHERE id=$1 RETURNING *', [req.params.id])).rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));

initDB().then(() => app.listen(PORT, () => console.log(`🚀 Port ${PORT}`)));
