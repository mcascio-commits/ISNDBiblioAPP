require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const fetch    = require('node-fetch');
const path     = require('path');
const pool     = require('./db');
const { generateCDU } = require('./cdu');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'bibliogest-secret-dev';

app.use(cors());
app.use(express.json());

// ─── Servir le frontend React en production ───────────────────────────────
app.use(express.static(path.join(__dirname, '../client/build')));

// ─── INIT BASE DE DONNÉES ─────────────────────────────────────────────────
async function initDB() {
  const fs = require('fs');
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  try {
    await pool.query(schema);
    console.log('✅ Schéma base de données initialisé');

    // Créer les comptes admin par défaut s'ils n'existent pas
    const admins = [
      { login: 'admin',  nom: 'Administrateur', password: process.env.ADMIN_PASSWORD_1 || 'biblio2024' },
      { login: 'biblio', nom: 'Bibliothécaire',  password: process.env.ADMIN_PASSWORD_2 || 'ecole1234'  },
    ];
    for (const a of admins) {
      const exists = await pool.query('SELECT id FROM admins WHERE login=$1', [a.login]);
      if (exists.rows.length === 0) {
        const hash = await bcrypt.hash(a.password, 10);
        await pool.query(
          'INSERT INTO admins (login, nom, password_hash) VALUES ($1,$2,$3)',
          [a.login, a.nom, hash]
        );
        console.log(`✅ Admin créé: ${a.login}`);
      }
    }
  } catch (err) {
    console.error('❌ Erreur init DB:', err.message);
  }
}

// ─── MIDDLEWARE AUTH ──────────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Non authentifié' });
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token invalide' });
  }
}

// ══════════════════════════════════════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════════════════════════════════════

app.post('/api/auth/login', async (req, res) => {
  const { login, password } = req.body;
  try {
    const r = await pool.query('SELECT * FROM admins WHERE login=$1', [login]);
    if (!r.rows.length) return res.status(401).json({ error: 'Identifiants incorrects' });
    const admin = r.rows[0];
    const ok = await bcrypt.compare(password, admin.password_hash);
    if (!ok) return res.status(401).json({ error: 'Identifiants incorrects' });
    const token = jwt.sign({ id: admin.id, login: admin.login, nom: admin.nom }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, nom: admin.nom });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════
//  LIVRES
// ══════════════════════════════════════════════════════════════════════════

// Lister les livres (public) avec disponibilité
app.get('/api/livres', async (req, res) => {
  const { q, genre, niveau } = req.query;
  try {
    let sql = `
      SELECT l.*,
        GREATEST(0, l.stock - COUNT(e.id) FILTER (WHERE e.rendu = FALSE)) AS disponible
      FROM livres l
      LEFT JOIN emprunts e ON e.livre_id = l.id
      WHERE 1=1
    `;
    const params = [];
    if (q) {
      params.push(`%${q}%`);
      sql += ` AND (l.titre ILIKE $${params.length} OR l.auteur ILIKE $${params.length} OR l.isbn ILIKE $${params.length})`;
    }
    if (genre) { params.push(genre); sql += ` AND l.genre = $${params.length}`; }
    if (niveau) { params.push(niveau); sql += ` AND l.niveau = $${params.length}`; }
    sql += ' GROUP BY l.id ORDER BY l.titre';
    const r = await pool.query(sql, params);
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ajouter un livre (admin)
app.post('/api/livres', authMiddleware, async (req, res) => {
  const { titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, stock, etat } = req.body;
  const cdu = generateCDU(genre, auteur);
  try {
    const r = await pool.query(
      `INSERT INTO livres (titre,auteur,editeur,annee,genre,niveau,resume,isbn,photo_url,cdu,stock,etat)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, cdu, stock || 1, etat || 'Bon']
    );
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Modifier un livre (admin)
app.put('/api/livres/:id', authMiddleware, async (req, res) => {
  const { titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, stock, etat } = req.body;
  const cdu = generateCDU(genre, auteur);
  try {
    const r = await pool.query(
      `UPDATE livres SET titre=$1,auteur=$2,editeur=$3,annee=$4,genre=$5,niveau=$6,
       resume=$7,isbn=$8,photo_url=$9,cdu=$10,stock=$11,etat=$12 WHERE id=$13 RETURNING *`,
      [titre, auteur, editeur, annee, genre, niveau, resume, isbn, photo_url, cdu, stock, etat, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer un livre (admin)
app.delete('/api/livres/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM livres WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════
//  LOOKUP ISBN (OpenLibrary + Google Books)
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/isbn/:isbn', async (req, res) => {
  const isbn = req.params.isbn.replace(/[^0-9X]/gi, '');
  const result = { titre:'', auteur:'', editeur:'', annee:'', isbn, photo_url:'', resume:'', genre:'' };

  // 1. Essai OpenLibrary
  try {
    const r = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`, { timeout: 5000 });
    const json = await r.json();
    const book = json[`ISBN:${isbn}`];
    if (book) {
      result.titre    = book.title || '';
      result.auteur   = book.authors?.[0]?.name || '';
      result.editeur  = book.publishers?.[0]?.name || '';
      result.annee    = book.publish_date ? book.publish_date.replace(/[^0-9]/g,'').slice(0,4) : '';
      result.photo_url= book.cover?.large || book.cover?.medium || '';
      result.resume   = book.excerpts?.[0]?.text || '';
      result.genre    = book.subjects?.[0]?.name || '';
      result.source   = 'OpenLibrary';
      return res.json(result);
    }
  } catch {}

  // 2. Fallback Google Books
  try {
    const r = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`, { timeout: 5000 });
    const json = await r.json();
    const vol = json.items?.[0]?.volumeInfo;
    if (vol) {
      result.titre    = vol.title || '';
      result.auteur   = vol.authors?.[0] || '';
      result.editeur  = vol.publisher || '';
      result.annee    = vol.publishedDate?.slice(0,4) || '';
      result.photo_url= vol.imageLinks?.thumbnail?.replace('http://','https://') || '';
      result.resume   = vol.description || '';
      result.genre    = vol.categories?.[0] || '';
      result.source   = 'Google Books';
      return res.json(result);
    }
  } catch {}

  res.status(404).json({ error: 'Livre non trouvé', ...result });
});

// ══════════════════════════════════════════════════════════════════════════
//  ÉLÈVES
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/eleves', authMiddleware, async (req, res) => {
  const { q } = req.query;
  try {
    let sql = `
      SELECT e.*,
        COUNT(emp.id) FILTER (WHERE emp.rendu=FALSE) AS emprunts_actifs
      FROM eleves e
      LEFT JOIN emprunts emp ON emp.eleve_id = e.id
      WHERE 1=1
    `;
    const params = [];
    if (q) {
      params.push(`%${q}%`);
      sql += ` AND (e.nom ILIKE $1 OR e.prenom ILIKE $1 OR e.classe ILIKE $1)`;
    }
    sql += ' GROUP BY e.id ORDER BY e.nom, e.prenom';
    const r = await pool.query(sql, params);
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lister élèves sans auth (pour le formulaire public)
app.get('/api/eleves/public', async (req, res) => {
  try {
    const r = await pool.query('SELECT id, nom, prenom, classe FROM eleves ORDER BY nom, prenom');
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/eleves', async (req, res) => {
  const { nom, prenom, classe } = req.body;
  try {
    // Éviter les doublons exacts
    const exists = await pool.query(
      'SELECT id FROM eleves WHERE LOWER(nom)=LOWER($1) AND LOWER(prenom)=LOWER($2) AND LOWER(classe)=LOWER($3)',
      [nom, prenom, classe]
    );
    if (exists.rows.length > 0) return res.json(exists.rows[0]);
    const r = await pool.query(
      'INSERT INTO eleves (nom,prenom,classe) VALUES ($1,$2,$3) RETURNING *',
      [nom, prenom, classe]
    );
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/eleves/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM eleves WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════
//  EMPRUNTS
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/emprunts', authMiddleware, async (req, res) => {
  const { statut } = req.query; // actifs | retard | aujourd_hui | tous
  try {
    let where = 'WHERE 1=1';
    if (statut === 'actifs')      where += ' AND emp.rendu=FALSE';
    if (statut === 'retard')      where += ' AND emp.rendu=FALSE AND emp.date_retour < CURRENT_DATE';
    if (statut === 'aujourd_hui') where += ' AND emp.rendu=FALSE AND emp.date_retour = CURRENT_DATE';

    const r = await pool.query(`
      SELECT emp.*,
             l.titre, l.auteur, l.cdu,
             e.nom AS eleve_nom, e.prenom AS eleve_prenom, e.classe AS eleve_classe
      FROM emprunts emp
      LEFT JOIN livres l  ON l.id  = emp.livre_id
      LEFT JOIN eleves e ON e.id = emp.eleve_id
      ${where}
      ORDER BY emp.date_retour ASC, emp.created_at DESC
    `);
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Statistiques rapides pour le dashboard
app.get('/api/emprunts/stats', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE rendu=FALSE)                              AS actifs,
        COUNT(*) FILTER (WHERE rendu=FALSE AND date_retour < CURRENT_DATE) AS retard,
        COUNT(*) FILTER (WHERE rendu=FALSE AND date_retour = CURRENT_DATE) AS aujourd_hui,
        COUNT(*) FILTER (WHERE rendu=TRUE)                              AS rendus
      FROM emprunts
    `);
    const livresStats = await pool.query(`
      SELECT COUNT(*) AS total_titres, COALESCE(SUM(stock),0) AS total_stock FROM livres
    `);
    const elevesStats = await pool.query('SELECT COUNT(*) AS total FROM eleves');
    res.json({
      ...r.rows[0],
      total_titres: livresStats.rows[0].total_titres,
      total_stock:  livresStats.rows[0].total_stock,
      total_eleves: elevesStats.rows[0].total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/emprunts', async (req, res) => {
  const { livre_id, eleve_id, date_retour } = req.body;
  try {
    // Vérifier disponibilité
    const dispo = await pool.query(
      `SELECT GREATEST(0, l.stock - COUNT(e.id) FILTER (WHERE e.rendu=FALSE)) AS dispo
       FROM livres l LEFT JOIN emprunts e ON e.livre_id=l.id
       WHERE l.id=$1 GROUP BY l.id`,
      [livre_id]
    );
    if (!dispo.rows.length || parseInt(dispo.rows[0].dispo) < 1) {
      return res.status(400).json({ error: 'Aucun exemplaire disponible' });
    }
    const r = await pool.query(
      'INSERT INTO emprunts (livre_id,eleve_id,date_retour) VALUES ($1,$2,$3) RETURNING *',
      [livre_id, eleve_id, date_retour]
    );
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Marquer comme rendu
app.patch('/api/emprunts/:id/rendu', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      'UPDATE emprunts SET rendu=TRUE, date_rendu=CURRENT_DATE WHERE id=$1 RETURNING *',
      [req.params.id]
    );
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════
//  CDU — endpoint de génération
// ══════════════════════════════════════════════════════════════════════════

app.get('/api/cdu', (req, res) => {
  const { genre, auteur } = req.query;
  res.json({ cdu: generateCDU(genre, auteur) });
});

// ── Fallback React ────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

// ── Démarrage ─────────────────────────────────────────────────────────────
initDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`));
});
