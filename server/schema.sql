-- ═══════════════════════════════════════════════════
--  SCHÉMA BASE DE DONNÉES — BIBLIOTHÈQUE SCOLAIRE
-- ═══════════════════════════════════════════════════

-- Genres personnalisables
CREATE TABLE IF NOT EXISTS genres (
  id         SERIAL PRIMARY KEY,
  nom        VARCHAR(200) UNIQUE NOT NULL,
  couleur    VARCHAR(20) DEFAULT '#d1ecf1',
  ordre      INTEGER DEFAULT 99,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Livres
CREATE TABLE IF NOT EXISTS livres (
  id          SERIAL PRIMARY KEY,
  titre       VARCHAR(500) NOT NULL,
  auteur      VARCHAR(500) NOT NULL,
  editeur     VARCHAR(500),
  annee       VARCHAR(10),
  genre       VARCHAR(200),
  niveau      VARCHAR(100),
  resume      TEXT,
  isbn        VARCHAR(20),
  photo_url   TEXT,
  cdu         VARCHAR(50),
  stock       INTEGER DEFAULT 1,
  etat        VARCHAR(50) DEFAULT 'Bon',
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Élèves
CREATE TABLE IF NOT EXISTS eleves (
  id          SERIAL PRIMARY KEY,
  nom         VARCHAR(200) NOT NULL,
  prenom      VARCHAR(200) NOT NULL,
  classe      VARCHAR(50),
  type        VARCHAR(20) DEFAULT 'eleve',  -- 'eleve' ou 'prof'
  matiere     VARCHAR(200),                  -- pour les profs
  code_barre  VARCHAR(100) UNIQUE,           -- scan carte étudiante
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Emprunts
CREATE TABLE IF NOT EXISTS emprunts (
  id            SERIAL PRIMARY KEY,
  livre_id      INTEGER REFERENCES livres(id) ON DELETE SET NULL,
  eleve_id      INTEGER REFERENCES eleves(id) ON DELETE SET NULL,
  date_emprunt  DATE NOT NULL DEFAULT CURRENT_DATE,
  date_retour   DATE NOT NULL,
  date_rendu    DATE,
  rendu         BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Admins
CREATE TABLE IF NOT EXISTS admins (
  id            SERIAL PRIMARY KEY,
  login         VARCHAR(100) UNIQUE NOT NULL,
  nom           VARCHAR(200),
  password_hash VARCHAR(200) NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_livres_titre   ON livres(titre);
CREATE INDEX IF NOT EXISTS idx_livres_auteur  ON livres(auteur);
CREATE INDEX IF NOT EXISTS idx_livres_genre   ON livres(genre);
CREATE INDEX IF NOT EXISTS idx_emprunts_rendu ON emprunts(rendu);
CREATE INDEX IF NOT EXISTS idx_emprunts_date  ON emprunts(date_retour);
CREATE INDEX IF NOT EXISTS idx_eleves_code    ON eleves(code_barre);
