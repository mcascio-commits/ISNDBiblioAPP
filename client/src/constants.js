// ═══════════════════════════════════════════════════
//  CONSTANTES PARTAGÉES
// ═══════════════════════════════════════════════════

export const GENRES = [
  'Roman policier','Thriller','Horreur','Science-fiction','Fantasy',
  'Romance','Aventure','Historique','Jeunesse','Nouvelles',
  'Biographie','Documentaire','Poésie','Bande dessinée','Manga','Classique','Littérature générale',
];
export const ANNEES = [
  '1re secondaire','2e secondaire','3e secondaire',
  '4e secondaire','5e secondaire','6e secondaire','Tous niveaux',
];
export const ETATS = ['Neuf','Très bon','Bon','Usé','Endommagé'];

export function formatDate(d) {
  if (!d) return '—';
  const date = new Date(d);
  return date.toLocaleDateString('fr-BE', { day:'2-digit', month:'2-digit', year:'numeric' });
}

export function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function today() {
  return new Date().toISOString().split('T')[0];
}

export function isLate(dateRetour) {
  if (!dateRetour) return false;
  return dateRetour.split('T')[0] < today();
}

export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,600;1,8..60,300&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --ink:#1a1208;--parch:#faf6ef;--parch2:#f2ebe0;
  --forest:#2d5016;--forest2:#3d6b20;
  --gold:#b8860b;--gold2:#d4a017;
  --cream:#fff8ee;--red:#c0392b;
  --border:#d4c5a9;
  --shadow:0 2px 12px rgba(26,18,8,.12);
  --shadow-lg:0 8px 32px rgba(26,18,8,.18);
  --r:8px;
}
body{font-family:'Source Serif 4',Georgia,serif;background:var(--parch);color:var(--ink);min-height:100vh}
.app{display:flex;flex-direction:column;min-height:100vh}
.header{background:var(--forest);color:#fff;padding:0 2rem;display:flex;align-items:center;justify-content:space-between;box-shadow:0 2px 16px rgba(0,0,0,.3);position:sticky;top:0;z-index:100;flex-wrap:wrap;gap:.5rem}
.header-brand{display:flex;align-items:center;gap:1rem;padding:.9rem 0;cursor:pointer}
.header-brand h1{font-family:'Playfair Display',serif;font-size:1.5rem;font-weight:700}
.header-brand p{font-size:.78rem;opacity:.75;font-style:italic}
.header-nav{display:flex;gap:.25rem;flex-wrap:wrap;padding:.4rem 0}
.nav-btn{background:none;border:none;color:rgba(255,255,255,.8);padding:.5rem .9rem;border-radius:var(--r);cursor:pointer;font-family:'Source Serif 4',serif;font-size:.85rem;transition:all .2s;display:inline-flex;align-items:center;gap:.3rem}
.nav-btn:hover{background:rgba(255,255,255,.15);color:#fff}
.nav-btn.active{background:rgba(255,255,255,.2);color:#fff;font-weight:600}
.main{flex:1;padding:2rem;max-width:1300px;margin:0 auto;width:100%}
.form-group{margin-bottom:1rem}
.form-group label{display:block;font-size:.8rem;font-weight:600;color:var(--forest);margin-bottom:.3rem;text-transform:uppercase;letter-spacing:.04em}
.form-group input,.form-group select,.form-group textarea{width:100%;padding:.55rem .8rem;border:1.5px solid var(--border);border-radius:var(--r);font-family:'Source Serif 4',serif;font-size:.92rem;background:var(--cream);color:var(--ink);transition:border .2s}
.form-group input:focus,.form-group select:focus,.form-group textarea:focus{outline:none;border-color:var(--forest2);box-shadow:0 0 0 3px rgba(45,80,22,.12)}
.form-group textarea{resize:vertical;min-height:80px}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
@media(max-width:600px){.form-row{grid-template-columns:1fr}}
.btn{display:inline-flex;align-items:center;gap:.4rem;padding:.55rem 1.1rem;border:none;border-radius:var(--r);cursor:pointer;font-family:'Source Serif 4',serif;font-size:.88rem;font-weight:600;transition:all .2s;line-height:1.2}
.btn:disabled{opacity:.5;cursor:not-allowed}
.btn-primary{background:var(--forest);color:#fff}.btn-primary:hover:not(:disabled){background:var(--forest2)}
.btn-gold{background:var(--gold);color:#fff}.btn-gold:hover:not(:disabled){background:var(--gold2)}
.btn-danger{background:var(--red);color:#fff}.btn-danger:hover:not(:disabled){background:#a93226}
.btn-ghost{background:transparent;border:1.5px solid var(--border);color:var(--ink)}.btn-ghost:hover:not(:disabled){border-color:var(--forest);color:var(--forest)}
.btn-sm{padding:.32rem .65rem;font-size:.78rem}
.btn-full{width:100%;justify-content:center}
.badge{display:inline-block;padding:.2rem .6rem;border-radius:99px;font-size:.72rem;font-weight:600}
.badge-green{background:#d4edda;color:#155724}
.badge-gold{background:#fff3cd;color:#856404}
.badge-red{background:#f8d7da;color:#721c24}
.badge-blue{background:#d1ecf1;color:#0c5460}
.badge-gray{background:#e2e3e5;color:#383d41}
.table-wrap{overflow-x:auto;border-radius:var(--r);border:1px solid var(--border)}
table{width:100%;border-collapse:collapse;font-size:.88rem}
th{background:var(--parch2);padding:.6rem .9rem;text-align:left;font-size:.74rem;text-transform:uppercase;letter-spacing:.06em;color:var(--forest);border-bottom:2px solid var(--border)}
td{padding:.6rem .9rem;border-bottom:1px solid var(--border);vertical-align:middle}
tr:last-child td{border-bottom:none}
tr:hover td{background:var(--parch2)}
.late-row td{background:#fff0f0!important}
.search-bar{display:flex;gap:.7rem;align-items:center;flex-wrap:wrap;margin-bottom:1.5rem}
.search-input{flex:1;min-width:180px;padding:.55rem .9rem;border:1.5px solid var(--border);border-radius:var(--r);font-family:'Source Serif 4',serif;font-size:.92rem;background:var(--cream);color:var(--ink)}
.search-input:focus{outline:none;border-color:var(--forest2)}
.filter-select{padding:.5rem .8rem;border-radius:var(--r);border:1.5px solid var(--border);font-family:'Source Serif 4',serif;background:var(--cream);font-size:.88rem;color:var(--ink)}
.book-card{background:var(--cream);border:1px solid var(--border);border-radius:var(--r);box-shadow:var(--shadow);overflow:hidden;display:flex;flex-direction:column;transition:transform .2s,box-shadow .2s}
.book-card:hover{transform:translateY(-3px);box-shadow:var(--shadow-lg)}
.book-cover{height:160px;background:linear-gradient(135deg,var(--forest) 0%,var(--forest2) 100%);display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:pointer}
.book-cover img{width:100%;height:100%;object-fit:cover}
.book-cover-ph{color:rgba(255,255,255,.4);font-size:3rem}
.book-info{padding:1rem;flex:1;display:flex;flex-direction:column;gap:.3rem}
.book-title{font-family:'Playfair Display',serif;font-size:.95rem;font-weight:600;line-height:1.3;cursor:pointer}
.book-author{font-size:.8rem;color:#666;font-style:italic}
.book-meta{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.4rem}
.book-actions{padding:.7rem 1rem;background:var(--parch2);display:flex;gap:.5rem;border-top:1px solid var(--border)}
.grid4{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:1.2rem}
.stats-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:1rem;margin-bottom:2rem}
.stat-card{background:var(--cream);border:1px solid var(--border);border-radius:var(--r);padding:1.2rem;display:flex;flex-direction:column;gap:.3rem;box-shadow:var(--shadow);cursor:pointer;transition:box-shadow .2s}
.stat-card:hover{box-shadow:var(--shadow-lg)}
.stat-number{font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:var(--forest)}
.stat-label{font-size:.78rem;color:#666;text-transform:uppercase;letter-spacing:.06em}
.modal-overlay{position:fixed;inset:0;background:rgba(26,18,8,.6);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1rem;backdrop-filter:blur(2px)}
.modal{background:var(--cream);border-radius:var(--r);box-shadow:var(--shadow-lg);width:100%;max-width:680px;max-height:90vh;display:flex;flex-direction:column;border:1px solid var(--border)}
.modal-wide{max-width:880px}
.modal-header{background:var(--forest);color:#fff;padding:1rem 1.3rem;display:flex;align-items:center;justify-content:space-between;border-radius:var(--r) var(--r) 0 0;flex-shrink:0}
.modal-header h2{font-family:'Playfair Display',serif;font-size:1.1rem;line-height:1.3}
.modal-body{padding:1.4rem;overflow-y:auto}
.close-btn{background:none;border:none;color:#fff;font-size:1.4rem;cursor:pointer;opacity:.8;line-height:1;flex-shrink:0}
.close-btn:hover{opacity:1}
.alert{padding:.8rem 1rem;border-radius:var(--r);font-size:.88rem;margin-bottom:1rem;display:flex;align-items:flex-start;gap:.6rem}
.alert-warn{background:#fff3cd;border:1px solid #ffc107;color:#856404}
.alert-danger{background:#f8d7da;border:1px solid #dc3545;color:#721c24}
.alert-success{background:#d4edda;border:1px solid #28a745;color:#155724}
.tabs{display:flex;gap:.25rem;margin-bottom:1.5rem;background:var(--parch2);padding:.3rem;border-radius:var(--r);border:1px solid var(--border);flex-wrap:wrap}
.tab{flex:1;min-width:120px;padding:.5rem;border:none;background:none;cursor:pointer;border-radius:6px;font-family:'Source Serif 4',serif;font-size:.85rem;color:#555;transition:all .2s;text-align:center}
.tab.active{background:var(--forest);color:#fff;font-weight:600}
.section-title{font-family:'Playfair Display',serif;font-size:1.4rem;color:var(--forest);margin-bottom:1.2rem;padding-bottom:.5rem;border-bottom:2px solid var(--gold);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem}
.empty{text-align:center;padding:3rem;color:#888;font-style:italic}
.empty-icon{font-size:3rem;margin-bottom:.8rem;display:block}
.cdu-display{background:var(--parch2);border:2px solid var(--gold);border-radius:var(--r);padding:.8rem 1.2rem;display:flex;align-items:center;gap:1rem;margin:.5rem 0 1rem}
.cdu-code{font-family:monospace;font-size:1.6rem;font-weight:800;color:var(--forest);letter-spacing:.08em}
.cdu-label-sm{font-size:.78rem;color:#666;text-transform:uppercase;letter-spacing:.06em}
.isbn-bar{display:flex;gap:.5rem;align-items:center;margin-bottom:1rem;padding:.8rem;background:var(--parch2);border-radius:var(--r);border:1px solid var(--border)}
.login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 60% 40%,#3d6b20 0%,#1a380a 60%,#0d1f05 100%)}
.login-box{background:var(--cream);border-radius:12px;padding:2.5rem;width:100%;max-width:400px;box-shadow:0 20px 60px rgba(0,0,0,.4)}
.login-box h1{font-family:'Playfair Display',serif;font-size:1.8rem;color:var(--forest);text-align:center;margin-bottom:.3rem}
.dur-group{display:flex;gap:.5rem;flex-wrap:wrap}
.dur-btn{padding:.45rem .9rem;border-radius:var(--r);border:1.5px solid var(--border);background:var(--cream);font-family:'Source Serif 4',serif;font-size:.85rem;cursor:pointer;transition:all .2s}
.dur-btn.active{background:var(--forest);color:#fff;border-color:var(--forest)}
.spinner{display:inline-block;width:18px;height:18px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
`;
