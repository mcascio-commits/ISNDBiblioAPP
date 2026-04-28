// ═══════════════════════════════════════════════════
//  GÉNÉRATION AUTOMATIQUE DU CODE CDU
//  Classification Décimale Universelle adaptée
// ═══════════════════════════════════════════════════

const CDU_BASE = {
  // Littérature
  'roman policier':      '813',
  'policier':            '813',
  'thriller':            '813.6',
  'horreur':             '813.7',
  'science-fiction':     '823.9',
  'sci-fi':              '823.9',
  'fantasy':             '843.9',
  'romance':             '843.8',
  'romantique':          '843.8',
  'aventure':            '843.3',
  'historique':          '843.1',
  'jeunesse':            'J843',
  'nouvelles':           '843.01',
  'classique':           '843',
  'littérature générale':'840',
  // Documentaire
  'biographie':          'B',
  'documentaire':        '000',
  'sciences':            '500',
  'histoire':            '900',
  'géographie':          '910',
  'philosophie':         '100',
  'psychologie':         '150',
  'art':                 '700',
  'musique':             '780',
  'sport':               '796',
  // Poésie & BD
  'poésie':              '841',
  'théâtre':             '842',
  'bande dessinée':      '741.5',
  'bd':                  '741.5',
  'manga':               '741.5',
};

/**
 * Génère un code CDU à partir du genre et du nom d'auteur
 * Format : BASE NOM3  (ex: 843.9 TOL)
 */
function generateCDU(genre, auteur) {
  const key = (genre || '').toLowerCase().trim();
  const base = CDU_BASE[key] || '843'; // par défaut littérature générale

  // 3 premières lettres du nom de famille (dernier mot de l'auteur)
  const nomFamille = auteur
    ? auteur.trim().split(/\s+/).pop().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
    : 'XXX';

  return `${base} ${nomFamille}`;
}

module.exports = { generateCDU, CDU_BASE };
