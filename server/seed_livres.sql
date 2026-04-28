-- ═══════════════════════════════════════════════════
--  IMPORT LISTE BIBLIOTHÈQUE FRANÇAIS — 09/02/2026
--  Catégories issues du document Word
-- ═══════════════════════════════════════════════════

-- S'assurer que la table genres existe
CREATE TABLE IF NOT EXISTS genres (
  id        SERIAL PRIMARY KEY,
  nom       VARCHAR(200) UNIQUE NOT NULL,
  couleur   VARCHAR(20) DEFAULT '#d1ecf1',
  ordre     INTEGER DEFAULT 99,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Genres de base
INSERT INTO genres (nom, couleur, ordre) VALUES
  ('Roman',              '#d4edda', 1),
  ('Roman policier',     '#d1ecf1', 2),
  ('Thriller',           '#f8d7da', 3),
  ('Horreur',            '#f8d7da', 4),
  ('Science-fiction',    '#cce5ff', 5),
  ('Fantasy',            '#e2d9f3', 6),
  ('Romance',            '#fce4ec', 7),
  ('Aventure',           '#fff3cd', 8),
  ('Historique',         '#d4edda', 9),
  ('Classique',          '#e2e3e5', 10),
  ('Jeunesse',           '#fff9c4', 11),
  ('Nouvelles',          '#d1ecf1', 12),
  ('Histoires courtes',  '#d1ecf1', 13),
  ('Biographie',         '#e2e3e5', 14),
  ('Documentaire',       '#e2e3e5', 15),
  ('Poésie',             '#e2d9f3', 16),
  ('Théâtre',            '#fce4ec', 17),
  ('Bande dessinée',     '#fff3cd', 18),
  ('Manga',              '#fff3cd', 19),
  ('Littérature générale','#e2e3e5', 20),
  ('FLE',                '#d4edda', 21),
  ('Manuel scolaire',    '#cce5ff', 22),
  ('Cahier de français', '#cce5ff', 23),
  ('Livre dont vous êtes le héros', '#e2d9f3', 24)
ON CONFLICT (nom) DO NOTHING;

-- ── FRANÇAIS FLE ──────────────────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('Les sons, les syllabes, les mots', 'Collectif', 'Bordas', '', 'FLE', 'Tous niveaux', '', 1, 'Bon', 'FLE SON'),
('L''Atelier A1 – Guide pratique de classe', 'Collectif', 'Didier FLE', '', 'FLE', 'Tous niveaux', 'Méthode de français niveau A1.', 1, 'Bon', 'FLE ATE'),
('L''Atelier A1 – Cahier d''activités', 'Collectif', 'Didier FLE', '', 'FLE', 'Tous niveaux', 'Cahier d''activités niveau A1.', 1, 'Bon', 'FLE ATE'),
('Le nouveau taxi 3 – Cahier d''exercices', 'Collectif', 'Hachette FLE', '', 'FLE', 'Tous niveaux', '', 1, 'Bon', 'FLE TAX'),
('Edito Pro B1 – Français professionnel', 'Collectif', 'Didier FLE', '', 'FLE', 'Tous niveaux', 'Français professionnel niveau B1.', 1, 'Bon', 'FLE EDI'),
('Vocabulaire en dialogue', 'Siréjols, Evelyne', 'CLE International', '', 'FLE', 'Tous niveaux', '', 1, 'Bon', 'FLE SIR'),
('Français pour réussir 4', 'Liemans, Michel', 'Van In', '', 'FLE', '4e secondaire', '', 1, 'Bon', 'FLE LIE')
ON CONFLICT DO NOTHING;

-- ── MANUELS DE FRANÇAIS ───────────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('Je m''évalue en français – 1re sec.', 'Boulanger, Anne-Martine', '', '2013', 'Manuel scolaire', '1re secondaire', '', 6, 'Bon', 'MAN BOU'),
('Français pour se qualifier 5e – Documents et synthèses', 'Collectif', 'Van In', '', 'Manuel scolaire', '5e secondaire', '', 2, 'Bon', 'MAN VAN'),
('Français pour se qualifier 5e – Ateliers de communication', 'Collectif', 'Van In', '', 'Manuel scolaire', '5e secondaire', '', 2, 'Bon', 'MAN VAN'),
('Français pour se qualifier 6e – Documents et synthèses', 'Collectif', 'Van In', '', 'Manuel scolaire', '6e secondaire', '', 1, 'Bon', 'MAN VAN'),
('Précis de littérature française par genre et par siècle', 'Collectif', 'Magnard', '2007', 'Manuel scolaire', 'Tous niveaux', '', 1, 'Bon', 'MAN MAG'),
('1001 expressions préférées des Français', 'Collectif', 'Lire hors-série', '2020', 'Manuel scolaire', 'Tous niveaux', '', 1, 'Bon', 'MAN LIR'),
('L''art de bien parler', 'Collectif', 'Philosophie magazine', '', 'Manuel scolaire', 'Tous niveaux', '', 1, 'Bon', 'MAN PHI'),
('Le grand quizz de la langue française – été 2022', 'Collectif', 'Le Figaro littéraire', '2022', 'Manuel scolaire', 'Tous niveaux', '', 1, 'Bon', 'MAN FIG'),
('Le grand quizz de la langue française – été 2020', 'Collectif', 'Le Figaro littéraire', '2020', 'Manuel scolaire', 'Tous niveaux', '', 1, 'Bon', 'MAN FIG'),
('Millefeuille de français – 1re', 'Collectif', 'Erasme', '2010', 'Manuel scolaire', '1re secondaire', '', 2, 'Bon', 'MAN ERA'),
('Couleur français – 1re', 'Collectif', 'De Boeck', '2008', 'Manuel scolaire', '1re secondaire', '', 1, 'Bon', 'MAN BOE'),
('Couleur français – 2e', 'Collectif', 'De Boeck', '2010', 'Manuel scolaire', '2e secondaire', '', 1, 'Bon', 'MAN BOE'),
('Terre de lettres – 6e prim.', 'Collectif', 'Nathan', '2013', 'Manuel scolaire', 'Tous niveaux', '', 1, 'Bon', 'MAN NAT'),
('Terre des lettres – 1re', 'Collectif', 'Nathan', '2010', 'Manuel scolaire', '1re secondaire', '', 1, 'Bon', 'MAN NAT'),
('Voix active – 2e', 'Collectif', 'Van In', '', 'Manuel scolaire', '2e secondaire', '', 1, 'Bon', 'MAN VAN'),
('Voix active – 4e – Documents et fiches-outils', 'Collectif', 'Van In', '', 'Manuel scolaire', '4e secondaire', '', 1, 'Bon', 'MAN VAN'),
('Voix active – 4e – Livre-cahier', 'Collectif', 'Van In', '', 'Manuel scolaire', '4e secondaire', '', 3, 'Bon', 'MAN VAN'),
('Point Virgule – 1re – Référentiel', 'Collectif', 'Plantyn', '2010', 'Manuel scolaire', '1re secondaire', '', 4, 'Bon', 'MAN PLA'),
('Point Virgule – 1re – Cahier d''activités', 'Collectif', 'Plantyn', '2010', 'Cahier de français', '1re secondaire', '', 1, 'Bon', 'CAH PLA'),
('Point Virgule – 2e – Référentiel', 'Collectif', 'Plantyn', '', 'Manuel scolaire', '2e secondaire', '', 3, 'Bon', 'MAN PLA'),
('Point Virgule – 3e – Référentiel', 'Collectif', 'Plantyn', '', 'Manuel scolaire', '3e secondaire', '', 26, 'Bon', 'MAN PLA'),
('Point Virgule – 4e – Référentiel', 'Collectif', 'Plantyn', '', 'Manuel scolaire', '4e secondaire', '', 26, 'Bon', 'MAN PLA'),
('Point Virgule – 4e – Cahier d''activités', 'Collectif', 'Plantyn', '', 'Cahier de français', '4e secondaire', '', 1, 'Bon', 'CAH PLA')
ON CONFLICT DO NOTHING;

-- ── ROMANS 1re SECONDAIRE ─────────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('La remplaçante', 'Andriat, Frank', 'Mijade', '', 'Roman', '1re secondaire', '', 27, 'Bon', '843 AND'),
('Léo des villes, Léo des champs', 'Arrou-Vignod, Jean-Philippe', 'Thierry Magnier', '', 'Roman', '1re secondaire', '', 24, 'Bon', '843 ARR'),
('Les enfants d''Athéna', 'Brisou-Pellen, Evelyne', 'Livre de poche', '', 'Roman', '1re secondaire', '', 5, 'Bon', '843 BRI'),
('La maison aux 52 portes', 'Brisou-Pellen, Evelyne', 'Pocket Jeunesse', '', 'Roman', '1re secondaire', '', 7, 'Bon', '843 BRI'),
('Panique dans la mythologie – L''odyssée d''Hugo', 'Clavel, Fabien', 'Rageot', '2025', 'Roman', '1re secondaire', '', 15, 'Bon', '843 CLA'),
('Le puma aux yeux d''émeraude', 'Clément, Yves-Marie', 'Nathan poche', '2025', 'Roman', '1re secondaire', '', 19, 'Bon', '843 CLE'),
('Les chats', 'Delval, Marie-Hélène', 'Bayard', '', 'Roman', '1re secondaire', '', 68, 'Bon', '843 DEL'),
('La bibliothécaire', 'Gudule', 'Livre de poche', '', 'Roman', '1re secondaire', '', 50, 'Bon', '843 GUD'),
('Crime city', 'Gudule', 'Mijade', '', 'Roman policier', '1re secondaire', '', 26, 'Bon', '813 GUD'),
('Ne vous disputez jamais avec un spectre', 'Gudule', 'Livre de poche', '', 'Roman', '1re secondaire', '', 31, 'Bon', '843 GUD'),
('Sweet Sixteen', 'Heurtier, Annelise', 'Casterman Poche', '', 'Roman', '1re secondaire', '', 15, 'Bon', '843 HEU'),
('L''histoire d''Helen Keller', 'Hickok, Lorena A.', 'PKJ', '2025', 'Roman', '1re secondaire', '', 5, 'Bon', '843 HIC'),
('La sorcière de midi', 'Honaker, Michel', 'Rageot', '', 'Roman', '1re secondaire', '', 30, 'Bon', '843 HON'),
('Lambada pour l''enfer', 'Hugo, Hector', 'Syros Jeunesse', '', 'Roman', '1re secondaire', '', 21, 'Bon', '843 HUG'),
('Le cri du livre', 'Martinez, Carole', 'PKJ', '', 'Roman', '1re secondaire', '', 19, 'Bon', '843 MAR'),
('Pièges et sortilèges', 'Missonnier, Catherine', 'Rageot', '', 'Roman', '1re secondaire', '', 28, 'Bon', '843 MIS'),
('La balafre', 'Mourlevat, Jean-Claude', 'PKJ', '', 'Roman', '1re secondaire', '', 25, 'Bon', '843 MOU'),
('L''enfant Océan', 'Mourlevat, Jean-Claude', 'PKJ', '2025', 'Roman', '1re secondaire', '', 25, 'Bon', '843 MOU'),
('La rivière à l''envers – 1. Tomek', 'Mourlevat, Jean-Claude', 'PKJ', '2025', 'Roman', '1re secondaire', '', 28, 'Bon', '843 MOU'),
('La rivière à l''envers – 2. Hannah', 'Mourlevat, Jean-Claude', 'PKJ', '2025', 'Roman', '1re secondaire', '', 5, 'Bon', '843 MOU'),
('La 3e vengeance de Robert Poutifard', 'Mourlevat, Jean-Claude', 'Folio Junior', '', 'Roman', '1re secondaire', 'Robert Poutifard est l''anti-héros par excellence : cet instituteur à la retraite est un vieux garçon aigri qui décide de punir les élèves qui ont bousillé sa carrière. Un roman cruellement drôle.', 20, 'Bon', '843 MOU'),
('Cabot-caboche', 'Pennac, Daniel', 'PKJ', '', 'Roman', '1re secondaire', '', 49, 'Bon', '843 PEN'),
('Pax et le petit soldat', 'Pennypacker, Sara', 'Folio Junior', '', 'Roman', '1re secondaire', '', 5, 'Bon', '843 PEN'),
('L''enfant-loup', 'Reynaud, Florence', 'Livre de poche', '', 'Roman', '1re secondaire', '', 5, 'Bon', '843 REY'),
('Le jeu d''Hiroki', 'Senabre, Eric', 'Didier Jeunesse', '2025', 'Roman', '1re secondaire', '', 14, 'Bon', '843 SEN'),
('Le livre dont vous êtes la victime', 'Ténor, Arthur', 'PKJ', '', 'Roman', '1re secondaire', '', 13, 'Bon', '843 TEN')
ON CONFLICT DO NOTHING;

-- ── AUTRES ROMANS 1re (stock) ─────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('Monsieur papa', 'Cauvin, Patrick', 'Livre de poche', '', 'Roman', '1re secondaire', 'Le quotidien d''un gamin parisien dans les années 70, entre deux parents séparés.', 22, 'Bon', '843 CAU'),
('Matilda', 'Dahl, Roald', 'Folio Junior', '', 'Roman', '1re secondaire', 'Un classique qu''on ne présente plus...', 25, 'Bon', '843 DAH'),
('Piège sur internet', 'Delteil, Gérard', 'Livre de poche', '', 'Roman policier', '1re secondaire', 'Histoire policière pleine de rebondissements sur fond de voyage scolaire à New York.', 25, 'Bon', '813 DEL'),
('Comme des héros', 'Duroy, Lionel', 'Fayard', '', 'Roman', '1re secondaire', 'Un livre court qui aborde de manière grave et légère la guerre de Bosnie.', 22, 'Bon', '843 DUR'),
('Le tyran d''Axilane', 'Grimaud, Michel', 'Folio Junior', '', 'Science-fiction', '1re secondaire', 'Une troupe de baladins pacifiques emprisonnée par un tyran cruel.', 22, 'Usé', '823.9 GRI'),
('Un âge pour tout', 'Manier, Daniel', 'Livre de poche', '', 'Roman', '1re secondaire', 'Une histoire courte qui parle du coma et de la relation frère-sœur.', 24, 'Bon', '843 MAN')
ON CONFLICT DO NOTHING;

-- ── HISTOIRES COURTES 1re ─────────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('Le téléphone', 'Duchâteau, André-Paul', 'FWB', '', 'Histoires courtes', '1re secondaire', 'Brève nouvelle qui parle du meurtre d''une star par un fan.', 29, 'Bon', '843.01 DUC'),
('Il neige en moi', 'Colot, Marie', 'FWB', '', 'Histoires courtes', '1re secondaire', 'Nouvelle qui parle d''un ado fugueur pris en stop par un couple de personnes âgées.', 29, 'Bon', '843.01 COL'),
('Depuis ta mort', 'Andriat, Frank', 'Grasset Jeunesse', '', 'Histoires courtes', '1re secondaire', 'Un livre court qui aborde la thématique du deuil (la mort d''un père).', 14, 'Bon', '843.01 AND'),
('Tour B2, mon amour', 'Bottero, Pierre', 'Flammarion Tribal', '', 'Histoires courtes', '1re secondaire', '', 23, 'Bon', '843.01 BOT'),
('Le garçon en pyjama rayé', 'Boyne, John', 'Folio Junior', '', 'Roman', '1re secondaire', '', 44, 'Bon', '843 BOY'),
('Un si terrible secret', 'Brisou-Pellen, Evelyne', 'Rageot', '', 'Roman', '1re secondaire', '', 33, 'Bon', '843 BRI'),
('Skeleton Creek', 'Carman, Patrick', 'Bayard', '2025', 'Roman', '1re secondaire', '', 25, 'Bon', '843 CAR'),
('L''huile d''olive ne meurt jamais', 'Chérer, Sophie', 'École des loisirs', '', 'Roman', '1re secondaire', '', 48, 'Bon', '843 CHE'),
('Fashion Victim', 'Cohen-Janca', 'Éditions du Rouergue', '', 'Roman', '1re secondaire', 'Vincent, complexé par son acné, se transforme peu à peu grâce à un manteau. Un roman sur l''adolescence.', 9, 'Bon', '843 COH'),
('On n''a rien vu venir – Roman à 7 voix', 'Collectif', 'Alice Poche', '2026', 'Nouvelles', '1re secondaire', '', 15, 'Bon', '843.01 COL'),
('Parvana, une enfance en Afghanistan', 'Ellis, Deborah', 'Livre de poche', '', 'Roman', '1re secondaire', '', 18, 'Bon', '843 ELL'),
('L''envers du décor', 'Gudule', 'Livre de poche', '', 'Roman', '1re secondaire', 'Félix et sa maman ont perdu leur logement. Ils découvrent la solidarité dans un squat.', 13, 'Bon', '843 GUD'),
('Le passeur', 'Lowry, Lois', 'École des loisirs', '', 'Science-fiction', '1re secondaire', '', 26, 'Bon', '823.9 LOW'),
('À vos risques et périls', 'Maret, Pascale', 'Thierry Magnier', '', 'Roman', '1re secondaire', '', 14, 'Bon', '843 MAR'),
('Derrière la porte', 'Moka', 'École des loisirs', '', 'Roman', '1re secondaire', '', 27, 'Bon', '843 MOK'),
('L''enfant des ombres', 'Moka', 'École des loisirs', '', 'Roman', '1re secondaire', '', 53, 'Bon', '843 MOK'),
('Pourquoi ?', 'Moka', 'École des loisirs', '', 'Roman', '1re secondaire', '', 14, 'Bon', '843 MOK'),
('Baby-sitter blues', 'Murail, Marie-Aude', 'École des loisirs', '', 'Roman', '1re secondaire', '', 35, 'Bon', '843 MUR'),
('Maïté Coiffure', 'Murail, Marie-Aude', 'École des loisirs', '', 'Roman', '1re secondaire', '', 20, 'Bon', '843 MUR'),
('Moi, Ambrose, roi du scrabble', 'Nielsen, Susin', 'Hélium', '', 'Roman', '1re secondaire', '', 5, 'Bon', '843 NIE'),
('Souviens-toi de Titus', 'Nozière, Jean-Paul', 'Rageot', '', 'Roman', '1re secondaire', '', 25, 'Bon', '843 NOZ'),
('Frères de sang', 'Ollivier, Mikael', 'Thierry Magnier', '', 'Roman', '1re secondaire', '', 19, 'Bon', '843 OLL'),
('L''homme du jardin', 'Petit, Xavier-Laurent', 'École des loisirs', '', 'Roman', '1re secondaire', '', 51, 'Bon', '843 PET'),
('Maestro', 'Petit, Xavier-Laurent', 'École des loisirs', '', 'Roman', '1re secondaire', '', 15, 'Bon', '843 PET'),
('La malédiction', 'Pitz, Clarence', 'Auzou Belgique', '2026', 'Roman', '1re secondaire', '', 15, 'Bon', '843 PIT'),
('Mon nez, mon chat, l''amour et… moi', 'Rennison, Louise', 'Gallimard Jeunesse', '', 'Roman', '1re secondaire', '', 10, 'Bon', '843 REN'),
('Le passage', 'Sachar, Louis', 'École des loisirs', '', 'Roman', '1re secondaire', '', 19, 'Bon', '843 SAC'),
('La contrescarpe', 'Sanejouand, Catherine', 'Thierry Magnier', '', 'Roman', '1re secondaire', '', 25, 'Bon', '843 SAN'),
('Une bouteille dans la mer de Gaza', 'Zenatti, Valérie', 'École des loisirs', '2025', 'Roman', '1re secondaire', '', 15, 'Bon', '843 ZEN')
ON CONFLICT DO NOTHING;

-- ── HISTOIRES COURTES 2e ──────────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('Matin brun', 'Pavloff, Franck', 'Cheyne', '', 'Histoires courtes', '2e secondaire', 'Nouvelle très courte sur la montée du totalitarisme dans un État imaginaire où seul le brun est autorisé.', 59, 'Bon', '843.01 PAV'),
('Une histoire comme plein d''autres', 'Fonck, J.-L.', 'FWB', '', 'Histoires courtes', '2e secondaire', '', 6, 'Bon', '843.01 FON'),
('Sauvages', 'Bernard, Nathalie', 'Thierry Magnier poche', '2025', 'Histoires courtes', '2e secondaire', '', 23, 'Bon', '843.01 BER'),
('Garçon ou fille', 'Blacker, Terence', 'Gallimard Scripto', '', 'Roman', '2e secondaire', '', 14, 'Bon', '843 BLA'),
('La noirceur des couleurs', 'Blasco, Martin', 'École des loisirs', '', 'Roman', '2e secondaire', '', 26, 'Bon', '843 BLA'),
('La tresse', 'Colombani, Laetitia', 'Livre de poche', '', 'Roman', '2e secondaire', '', 13, 'Bon', '843 COL'),
('Robinson Crusoë (classique abrégé)', 'Defoe, Daniel', 'École des loisirs', '', 'Classique', '2e secondaire', '', 26, 'Bon', '843 DEF'),
('Le meilleur des mondes', 'Huxley, Aldous', 'Plon', '', 'Science-fiction', '2e secondaire', '', 13, 'Bon', '823.9 HUX'),
('La déclaration – L''histoire d''Anna', 'Malley, Gemma', 'Naïve', '', 'Science-fiction', '2e secondaire', '', 9, 'Usé', '823.9 MAL'),
('On est tous faits de molécules', 'Nielsen, Susin', 'Hélium', '2024', 'Roman', '2e secondaire', '', 23, 'Bon', '843 NIE'),
('Impact', 'Norek, Olivier', 'Pocket', '', 'Thriller', '2e secondaire', '', 14, 'Bon', '813.6 NOR'),
('Prisonniers du paradis', 'Paasilinna, Arto', 'Livre de poche', '', 'Roman', '2e secondaire', '', 22, 'Bon', '843 PAA'),
('Made in Vietnam', 'Philipps, Caroline', 'Livre de poche', '', 'Roman', '2e secondaire', '', 27, 'Bon', '843 PHI'),
('Disparition programmée', 'Smith, Roland', 'Flammarion Tribal', '', 'Thriller', '2e secondaire', '', 15, 'Bon', '813.6 SMI'),
('Témoins en danger', 'Smith, Roland', 'Flammarion Tribal', '', 'Thriller', '2e secondaire', '', 3, 'Bon', '813.6 SMI'),
('La vague', 'Strasser, Todd', 'Pocket', '2024', 'Roman', '2e secondaire', '', 22, 'Bon', '843 STR'),
('Inconnu à cette adresse', 'Taylor, Kressmann', 'Livre de poche', '', 'Histoires courtes', '2e secondaire', 'Correspondance entre deux amis, l''un juif, l''autre non, durant la montée du nazisme. Glaçant et poignant.', 29, 'Bon', '843.01 TAY'),
('Boucs émissaires', 'Cole, Brock', 'École des loisirs', '', 'Roman', '2e secondaire', 'Deux ados laissés sur un îlot de nuit font preuve de résilience.', 10, 'Bon', '843 COL'),
('La balle est dans ton camp', 'Cormier, Robert', 'École des loisirs', '', 'Roman', '2e secondaire', 'Henry découvre que M. Hairston, l''épicier, est un manipulateur dangereux.', 26, 'Bon', '843 COR'),
('La guerre des chocolats', 'Cormier, Robert', 'École des loisirs', '', 'Roman', '2e secondaire', '', 26, 'Bon', '843 COR'),
('J''envie ceux qui sont dans ton cœur', 'Desplechin, Marie', 'École des loisirs', '', 'Roman', '2e secondaire', '', 22, 'Bon', '843 DES'),
('Je suis innocent !!!', 'Ellis, Mel', 'Castor Poche', '1987', 'Roman policier', '2e secondaire', 'Danny accusé à tort du meurtre d''un villageois.', 31, 'Usé', '813 ELL'),
('Kidnapping', 'Firdion, Jean-Marie', 'Thierry Magnier', '', 'Roman', '2e secondaire', '', 13, 'Bon', '843 FIR'),
('Traqués', 'Garnier, Pascal', 'École des loisirs', '', 'Roman', '2e secondaire', '', 18, 'Bon', '843 GAR'),
('Mercredi mensonge', 'Grenier, Christian', 'Bayard Jeunesse', '', 'Roman', '2e secondaire', 'Un fils cache son déménagement à Lyon à son vieux père pour ne pas lui faire de peine.', 13, 'Bon', '843 GRE'),
('La vie à reculons', 'Gudule', 'Livre de poche', '', 'Roman', '2e secondaire', '', 25, 'Bon', '843 GUD'),
('Les enfants de Noé', 'Joubert, Jean', 'École des loisirs', '', 'Roman', '2e secondaire', '', 26, 'Bon', '843 JOU'),
('Le plus grand matin du monde', 'Kochka', 'Thierry Magnier', '', 'Roman', '2e secondaire', '', 13, 'Bon', '843 KOC'),
('La fille du canal', 'Lenain, Thierry', 'PKJ', '', 'Roman', '2e secondaire', 'Aborde avec tact le sujet délicat de la pédophilie, dans une narration à deux voix.', 26, 'Bon', '843 LEN'),
('Un pacte avec le diable', 'Lenain, Thierry', 'PKJ', '', 'Roman', '2e secondaire', 'Une jeune fille fugue et rencontre un jeune homme dépendant à la drogue.', 18, 'Bon', '843 LEN'),
('Ce livre devrait me permettre...', 'Mazas, Sylvain', 'Vraoum éditions', '', 'Roman', '2e secondaire', '', 14, 'Bon', '843 MAZ'),
('Tête à rap', 'Murail, Marie-Aude', 'École des loisirs', '', 'Roman policier', '2e secondaire', 'Nils Hazard face à un assassin qui s''en prend aux drogués. Enquête policière et préoccupations sociales.', 24, 'Bon', '813 MUR'),
('Loeïza', 'Niobey, Frédérique', 'Éditions du Rouergue', '', 'Roman', '2e secondaire', 'L''amitié improbable entre une ado de banlieue et une vieille dame.', 24, 'Bon', '843 NIO'),
('Héro, mon amour', 'Onichimowska, Anna', 'Thierry Magnier', '', 'Roman', '2e secondaire', '', 7, 'Bon', '843 ONI'),
('Les intrus du parc Paradis', 'Peck, Richard', 'Duculot', '1979', 'Roman', '2e secondaire', '', 5, 'Usé', '843 PEC'),
('Harry Potter à l''école des sorciers', 'Rowling, J.K.', 'Folio Junior', '', 'Fantasy', '2e secondaire', 'Harry Potter découvre qu''il est un sorcier et intègre l''école de magie de Poudlard.', 25, 'Bon', '843.9 ROW'),
('Un boulot d''enfer', 'Thinard, Florence', 'Thierry Magnier', '', 'Roman', '2e secondaire', '', 15, 'Bon', '843 THI')
ON CONFLICT DO NOTHING;

-- ── ROMANS 3e SECONDAIRE ─────────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('Les impatientes', 'Amal, Djaïli Amadou', 'J''ai Lu', '', 'Roman', '3e secondaire', '', 28, 'Bon', '843 AMA'),
('Antigone', 'Anouilh, Jean', 'La Table ronde', '', 'Théâtre', '3e secondaire', '', 6, 'Bon', '842 ANO'),
('Bluebird', 'Damas, Geneviève', 'Folio', '2025', 'Roman', '3e secondaire', '', 10, 'Bon', '843 DAM'),
('L''homme nu', 'Dugain, Marc & Labbé, Christophe', 'Pocket', '', 'Documentaire', '3e secondaire', '', 25, 'Bon', '000 DUG'),
('Charlotte', 'Foenkinos, David', 'Folio', '2025', 'Roman', '3e secondaire', '', 10, 'Bon', '843 FOE'),
('Quand les ânes de la colline sont devenus barbus', 'Henry, John', 'Diagonale', '', 'Roman', '3e secondaire', '', 19, 'Bon', '843 HEN'),
('L''aventurière des sables', 'Marquis, Sarah', 'PKJ', '2025', 'Biographie', '3e secondaire', '', 5, 'Bon', 'B MAR'),
('L''avare', 'Molière', 'Pocket', '', 'Théâtre', '3e secondaire', '', 4, 'Bon', '842 MOL'),
('Les femmes savantes', 'Molière', 'Larousse classiques', '', 'Théâtre', '3e secondaire', '', 1, 'Bon', '842 MOL'),
('Les fourberies de Scapin', 'Molière', 'Diverses collections', '', 'Théâtre', '3e secondaire', '', 2, 'Bon', '842 MOL'),
('Le malade imaginaire', 'Molière', 'Diverses collections', '', 'Théâtre', '3e secondaire', '', 21, 'Bon', '842 MOL'),
('Le médecin malgré lui', 'Molière', 'Le Livre de poche', '', 'Théâtre', '3e secondaire', '', 1, 'Bon', '842 MOL'),
('Les précieuses ridicules', 'Molière', 'Bordas', '', 'Théâtre', '3e secondaire', '', 1, 'Bon', '842 MOL'),
('Le Tartuffe', 'Molière', 'Diverses collections', '', 'Théâtre', '3e secondaire', '', 10, 'Bon', '842 MOL'),
('La ferme des animaux', 'Orwell, George', 'Folio', '', 'Classique', '3e secondaire', '', 25, 'Bon', '843 ORL'),
('Elles iront voir la mer', 'Sylvain, Anne', 'Genèse éditions', '', 'Roman', '3e secondaire', '', 26, 'Bon', '843 SYL'),
('L''Odyssée blanche', 'Vanier, Nicolas', 'Pocket', '2025', 'Aventure', '3e secondaire', '', 24, 'Bon', '843.3 VAN'),
('Les Montagnes Blanches (1)', 'Christopher, John', 'École des loisirs', '', 'Science-fiction', '3e secondaire', 'Will refuse d''être Coiffé par les Tripodes qui gouvernent la Terre et part rejoindre un groupe rebelle.', 40, 'Bon', '823.9 CHR'),
('La Cité d''or et de plomb (2)', 'Christopher, John', 'École des loisirs', '', 'Science-fiction', '3e secondaire', '', 3, 'Bon', '823.9 CHR'),
('Le Puits de feu (3)', 'Christopher, John', 'École des loisirs', '', 'Science-fiction', '3e secondaire', '', 3, 'Bon', '823.9 CHR'),
('Vol, envol', 'Feth, Monika', 'Thierry Magnier', '', 'Roman', '3e secondaire', '', 7, 'Bon', '843 FET'),
('Traqué', 'Fukuda, Andrew', 'Michel Lafon Poche', '', 'Thriller', '3e secondaire', '', 10, 'Bon', '813.6 FUK'),
('La nuit du concert', 'Kerr, M.E.', 'École des loisirs', '', 'Roman', '3e secondaire', '', 18, 'Bon', '843 KER'),
('Brèves rencontres avec ma mère', 'Reinhardt, Dana', 'Thierry Magnier', '', 'Roman', '3e secondaire', '', 6, 'Bon', '843 REI'),
('Les aventures d''Adrian Mole, 15 ans', 'Townsend, Sue', 'Point Virgule', '', 'Roman', '3e secondaire', '', 11, 'Bon', '843 TOW'),
('Les larmes de l''assassin', 'Bondoux, Anne-Laure', 'Bayard Jeunesse', '', 'Roman policier', '3e secondaire', '', 17, 'Bon', '813 BON')
ON CONFLICT DO NOTHING;

-- ── ROMANS 4e SECONDAIRE ─────────────────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('Les virus de l''ombre', 'Charif, Hicham', 'Le navire en pleine ville', '', 'Roman', '4e secondaire', '', 11, 'Bon', '843 CHA'),
('Le Colonel Chabert', 'Balzac, Honoré de', 'Folio', '', 'Classique', '4e secondaire', '', 27, 'Bon', '843 BAL'),
('Hate List', 'Brown, Jennifer', 'Livre de poche', '', 'Roman', '4e secondaire', '', 27, 'Bon', '843 BRO'),
('Horace', 'Corneille', 'Livre de poche', '', 'Théâtre', '4e secondaire', '', 1, 'Bon', '842 COR'),
('Le Cid', 'Corneille', 'Livre de poche', '', 'Théâtre', '4e secondaire', '', 1, 'Bon', '842 COR'),
('À contrepied', 'Hoarau, Etienne', 'Pocket', '', 'Roman', '4e secondaire', '', 13, 'Bon', '843 HOA'),
('Hygiène de l''assassin', 'Nothomb, Amélie', 'Livre de poche', '', 'Roman', '4e secondaire', '', 28, 'Bon', '843 NOT'),
('Stupeur et tremblements', 'Nothomb, Amélie', 'Livre de poche', '', 'Roman', '4e secondaire', '', 29, 'Bon', '843 NOT'),
('Britannicus', 'Racine', 'Folio classique', '', 'Théâtre', '4e secondaire', '', 27, 'Bon', '842 RAC'),
('Phèdre', 'Racine', 'Folio classique', '', 'Théâtre', '4e secondaire', '', 41, 'Bon', '842 RAC'),
('L''étranger (BD)', 'Ferrandez, Jacques / Camus, Albert', 'Gallimard', '', 'Bande dessinée', '4e secondaire', '', 15, 'Bon', '741.5 FER'),
('Quartier lointain', 'Taniguchi, Jiro', 'Casterman', '', 'Manga', '4e secondaire', '', 24, 'Bon', '741.5 TAN'),
('Dans les forêts de Sibérie', 'Tesson, Sylvain', 'Folio', '', 'Biographie', '4e secondaire', '', 16, 'Bon', 'B TES')
ON CONFLICT DO NOTHING;

-- ── LIVRES DONT VOUS ÊTES LE HÉROS ───────────────────────
INSERT INTO livres (titre, auteur, editeur, annee, genre, niveau, resume, stock, etat, cdu) VALUES
('La guerre de Troie aura-t-elle lieu', 'Brennan, Herbie', 'Folio Junior', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 BRE'),
('Les maîtres des ténèbres', 'Dever, Joe & Chalk, Gary', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 DEV'),
('À feu et à sang', 'Farrell, Simon & Sutherland, Jon', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 FAR'),
('La dernière invasion', 'Farrell, Simon & Sutherland, Jon', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', 'Exemplaire abîmé.', 1, 'Endommagé', '843.9 FAR'),
('La créature venue du chaos', 'Jackson, Steve', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 JAC'),
('Le maître des tempêtes', 'Jackson, Steve & Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 JAC'),
('Le pirate de l''au-delà', 'Jackson, Steve & Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 JAC'),
('La forêt de la malédiction', 'Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 LIV'),
('La sorcière des neiges', 'Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 LIV'),
('Le labyrinthe de la mort', 'Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 LIV'),
('Le sang des zombies', 'Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 LIV'),
('Les sombres cohortes', 'Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 LIV'),
('Retour à la montagne de feu', 'Livingstone, Ian', '', '', 'Livre dont vous êtes le héros', 'Tous niveaux', '', 1, 'Bon', '843.9 LIV')
ON CONFLICT DO NOTHING;
