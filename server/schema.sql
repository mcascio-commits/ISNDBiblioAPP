-- ═══════════════════════════════════════════════════
--  SCHÉMA BASE DE DONNÉES — BIBLIOTHÈQUE SCOLAIRE
-- ═══════════════════════════════════════════════════
-- Exécuter ce fichier une seule fois pour initialiser la base

-- Table des livres
CREATE TABLE IF NOT EXISTS livres (
  id          SERIAL PRIMARY KEY,
  titre       VARCHAR(500) NOT NULL,
  auteur      VARCHAR(500) NOT NULL,
  editeur     VARCHAR(500),
  annee       VARCHAR(10),
  genre       VARCHAR(100),
  niveau      VARCHAR(100),
  resume      TEXT,
  isbn        VARCHAR(20),
  photo_url   TEXT,
  cdu         VARCHAR(50),
  stock       INTEGER DEFAULT 1,
  etat        VARCHAR(50) DEFAULT 'Bon',
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Table des élèves
CREATE TABLE IF NOT EXISTS eleves (
  id         SERIAL PRIMARY KEY,
  nom        VARCHAR(200) NOT NULL,
  prenom     VARCHAR(200) NOT NULL,
  classe     VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Table des emprunts
CREATE TABLE IF NOT EXISTS emprunts (
  id              SERIAL PRIMARY KEY,
  livre_id        INTEGER REFERENCES livres(id) ON DELETE SET NULL,
  eleve_id        INTEGER REFERENCES eleves(id) ON DELETE SET NULL,
  date_emprunt    DATE NOT NULL DEFAULT CURRENT_DATE,
  date_retour     DATE NOT NULL,
  date_rendu      DATE,
  rendu           BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMP DEFAULT NOW()
);

-- Table des admins
CREATE TABLE IF NOT EXISTS admins (
  id           SERIAL PRIMARY KEY,
  login        VARCHAR(100) UNIQUE NOT NULL,
  nom          VARCHAR(200),
  password_hash VARCHAR(200) NOT NULL,
  created_at   TIMESTAMP DEFAULT NOW()
);

-- Index pour les recherches fréquentes
CREATE INDEX IF NOT EXISTS idx_livres_titre   ON livres(titre);
CREATE INDEX IF NOT EXISTS idx_livres_auteur  ON livres(auteur);
CREATE INDEX IF NOT EXISTS idx_livres_genre   ON livres(genre);
CREATE INDEX IF NOT EXISTS idx_emprunts_rendu ON emprunts(rendu);
CREATE INDEX IF NOT EXISTS idx_emprunts_date  ON emprunts(date_retour);

-- ───────────────────────────────────────────────────
-- DONNÉES DE DÉPART (seed)
-- ───────────────────────────────────────────────────

-- Livres exemples
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, isbn, cdu, stock, etat) VALUES
  ('Le Seigneur des Anneaux', 'J.R.R. Tolkien', 'Christian Bourgois', '1954', 'Fantasy', '4e secondaire',
   'Frodo Sacquet entreprend un voyage périlleux pour détruire l''Anneau Unique et sauver la Terre du Milieu.',
   '9782267011258', '843.9 TOL', 3, 'Bon'),
  ('1984', 'George Orwell', 'Gallimard', '1949', 'Classique', '5e secondaire',
   'Dans un futur dystopique dirigé par Big Brother, Winston Smith cherche à résister au totalitarisme.',
   '9782070368228', '843 ORL', 2, 'Très bon'),
  ('Dix petits nègres', 'Agatha Christie', 'Le Masque', '1939', 'Roman policier', '3e secondaire',
   'Dix inconnus réunis sur une île isolée commencent à mourir un par un selon une comptine mystérieuse.',
   '9782702430033', '813 CHR', 4, 'Bon'),
  ('Harry Potter à l''école des sorciers', 'J.K. Rowling', 'Gallimard Jeunesse', '1997', 'Fantasy', '1re secondaire',
   'Harry Potter découvre qu''il est un sorcier et intègre l''école de magie de Poudlard.',
   '9782070541270', '843.9 ROW', 5, 'Bon'),
  ('Le Petit Prince', 'Antoine de Saint-Exupéry', 'Gallimard', '1943', 'Classique', 'Tous niveaux',
   'Un pilote échoué dans le désert rencontre un mystérieux petit prince venu d''une autre planète.',
   '9782070612758', '843 SAI', 3, 'Très bon')
ON CONFLICT DO NOTHING;

-- Élèves exemples
INSERT INTO eleves (nom, prenom, classe) VALUES
  ('Dupont', 'Alice', '4B'),
  ('Martin', 'Lucas', '3A'),
  ('Bernard', 'Emma', '5C')
ON CONFLICT DO NOTHING;
