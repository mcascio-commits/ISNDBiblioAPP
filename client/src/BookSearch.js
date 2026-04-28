import { useState, useEffect, useRef, useCallback } from 'react';

/* ═══════════════════════════════════════════════════════════
   RECHERCHE PAR TITRE — suggestions temps réel Google Books
═══════════════════════════════════════════════════════════ */
export function BookSearchBar({ onSelect }) {
  const [query,       setQuery]       = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [open,        setOpen]        = useState(false);
  const debounceRef = useRef(null);
  const wrapRef     = useRef(null);

  // Fermer si clic en dehors
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const search = useCallback(async (q) => {
    if (q.trim().length < 3) { setSuggestions([]); setOpen(false); return; }
    setLoading(true);
    try {
      const res  = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&langRestrict=fr&maxResults=8&printType=books`
      );
      const json = await res.json();
      const items = (json.items || []).map(item => {
        const v = item.volumeInfo;
        return {
          googleId:   item.id,
          titre:      v.title || '',
          auteur:     v.authors?.[0] || '',
          editeur:    v.publisher || '',
          annee:      v.publishedDate?.slice(0, 4) || '',
          isbn:       v.industryIdentifiers?.find(i => i.type === 'ISBN_13')?.identifier
                   || v.industryIdentifiers?.find(i => i.type === 'ISBN_10')?.identifier
                   || '',
          photo_url:  v.imageLinks?.thumbnail?.replace('http://', 'https://') || '',
          resume:     v.description || '',
          genre:      v.categories?.[0] || '',
          pages:      v.pageCount || '',
          langue:     v.language || '',
        };
      });
      setSuggestions(items);
      setOpen(items.length > 0);
    } catch {
      setSuggestions([]);
    }
    setLoading(false);
  }, []);

  const handleChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(v), 400);
  };

  const handleSelect = (book) => {
    onSelect(book);
    setQuery('');
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative', marginBottom: '1.2rem' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '.6rem',
        background: 'linear-gradient(135deg, #2d5016, #3d6b20)',
        borderRadius: 'var(--r)', padding: '.8rem 1rem',
        boxShadow: '0 2px 12px rgba(45,80,22,.2)',
      }}>
        <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>🔍</span>
        <input
          value={query}
          onChange={handleChange}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Rechercher un livre par titre ou auteur…"
          style={{
            flex: 1, border: 'none', background: 'transparent',
            color: '#fff', fontFamily: "'Source Serif 4',serif",
            fontSize: '1rem', outline: 'none',
          }}
        />
        {loading && <span style={{ color: 'rgba(255,255,255,.7)', fontSize: '.85rem' }}>⏳</span>}
      </div>

      {open && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          background: 'var(--cream)', border: '1.5px solid var(--border)',
          borderRadius: 'var(--r)', boxShadow: 'var(--shadow-lg)',
          zIndex: 200, maxHeight: '420px', overflowY: 'auto',
        }}>
          {suggestions.map((book, i) => (
            <div
              key={book.googleId || i}
              onClick={() => handleSelect(book)}
              style={{
                display: 'flex', gap: '.8rem', padding: '.8rem 1rem',
                borderBottom: '1px solid var(--border)', cursor: 'pointer',
                transition: 'background .15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--parch2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* Miniature couverture */}
              <div style={{
                width: 44, height: 60, flexShrink: 0,
                background: 'linear-gradient(135deg,var(--forest),var(--forest2))',
                borderRadius: 4, overflow: 'hidden', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                {book.photo_url
                  ? <img src={book.photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.remove()} />
                  : <span style={{ color: 'rgba(255,255,255,.5)', fontSize: '1.2rem' }}>📖</span>
                }
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, fontSize: '.95rem', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {book.titre}
                </div>
                <div style={{ fontSize: '.8rem', color: '#666', fontStyle: 'italic', marginTop: '2px' }}>
                  {book.auteur}
                </div>
                <div style={{ fontSize: '.75rem', color: '#999', marginTop: '2px', display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                  {book.editeur && <span>{book.editeur}</span>}
                  {book.annee   && <span>· {book.annee}</span>}
                  {book.isbn    && <span>· ISBN {book.isbn}</span>}
                </div>
              </div>
              <div style={{ flexShrink: 0, color: 'var(--forest)', fontSize: '.8rem', fontWeight: 600, alignSelf: 'center' }}>
                Utiliser →
              </div>
            </div>
          ))}
          <div style={{ padding: '.5rem 1rem', fontSize: '.75rem', color: '#aaa', textAlign: 'center' }}>
            Résultats via Google Books
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SCANNER CODE-BARRES — via caméra (QuaggaJS CDN)
═══════════════════════════════════════════════════════════ */
export function BarcodeScanner({ onResult, onClose }) {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const streamRef   = useRef(null);
  const animRef     = useRef(null);
  const [status,    setStatus]  = useState('init'); // init | scanning | found | error
  const [manualIsbn,setManual]  = useState('');
  const [loading,   setLoading] = useState(false);
  const [detected,  setDetected]= useState('');

  // Charger QuaggaJS depuis CDN
  useEffect(() => {
    if (window.Quagga) { startCamera(); return; }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/quagga/0.12.1/quagga.min.js';
    script.onload  = () => startCamera();
    script.onerror = () => setStatus('error');
    document.head.appendChild(script);
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setStatus('scanning');
        startDecoding();
      }
    } catch {
      setStatus('error');
    }
  };

  const stopCamera = () => {
    cancelAnimationFrame(animRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (window.Quagga) try { window.Quagga.stop(); } catch {}
  };

  const startDecoding = () => {
    if (!window.Quagga || !videoRef.current) return;
    window.Quagga.init({
      inputStream: {
        name: 'Live',
        type: 'LiveStream',
        target: videoRef.current,
        constraints: { facingMode: 'environment' },
      },
      decoder: {
        readers: ['ean_reader', 'ean_8_reader', 'code_128_reader', 'upc_reader'],
      },
      locate: true,
    }, (err) => {
      if (err) { setStatus('error'); return; }
      window.Quagga.start();
      window.Quagga.onDetected((result) => {
        const code = result.codeResult?.code;
        if (code && code.length >= 10) {
          stopCamera();
          setDetected(code);
          setStatus('found');
          handleISBN(code);
        }
      });
    });
  };

  const handleISBN = async (isbn) => {
    setLoading(true);
    const clean = isbn.replace(/[^0-9X]/gi, '');
    try {
      // Essai OpenLibrary
      const r1 = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${clean}&format=json&jscmd=data`);
      const j1  = await r1.json();
      const b1  = j1[`ISBN:${clean}`];
      if (b1) {
        onResult({
          titre:     b1.title || '',
          auteur:    b1.authors?.[0]?.name || '',
          editeur:   b1.publishers?.[0]?.name || '',
          annee:     b1.publish_date?.replace(/[^0-9]/g,'').slice(0,4) || '',
          isbn:      clean,
          photo_url: b1.cover?.large || b1.cover?.medium || '',
          resume:    b1.excerpts?.[0]?.text || '',
        });
        return;
      }
      // Fallback Google Books
      const r2 = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${clean}`);
      const j2  = await r2.json();
      const v   = j2.items?.[0]?.volumeInfo;
      if (v) {
        onResult({
          titre:     v.title || '',
          auteur:    v.authors?.[0] || '',
          editeur:   v.publisher || '',
          annee:     v.publishedDate?.slice(0,4) || '',
          isbn:      clean,
          photo_url: v.imageLinks?.thumbnail?.replace('http://','https://') || '',
          resume:    v.description || '',
        });
        return;
      }
      onResult({ isbn: clean }); // ISBN trouvé mais pas de données
    } catch {
      onResult({ isbn: clean });
    }
    setLoading(false);
  };

  const handleManual = () => {
    if (manualIsbn.trim().length < 10) { alert('ISBN trop court (min. 10 chiffres)'); return; }
    stopCamera();
    setDetected(manualIsbn.trim());
    setStatus('found');
    handleISBN(manualIsbn.trim());
  };

  return (
    <div>
      {status === 'init' && (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
          <div style={{ fontSize: '2rem', marginBottom: '.5rem' }}>📷</div>
          Initialisation de la caméra…
        </div>
      )}

      {status === 'scanning' && (
        <div>
          <div style={{ position: 'relative', borderRadius: 'var(--r)', overflow: 'hidden', background: '#000', marginBottom: '1rem' }}>
            <video
              ref={videoRef}
              style={{ width: '100%', maxHeight: 280, display: 'block', objectFit: 'cover' }}
              playsInline muted
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            {/* Viseur */}
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
            }}>
              <div style={{
                width: '70%', height: 60, border: '2px solid rgba(180,220,80,.9)',
                borderRadius: 6, boxShadow: '0 0 0 2000px rgba(0,0,0,.35)',
              }} />
            </div>
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: 'linear-gradient(transparent, rgba(0,0,0,.6))',
              color: '#fff', textAlign: 'center', padding: '.6rem', fontSize: '.85rem',
            }}>
              📸 Pointez le code-barres dans le cadre vert
            </div>
          </div>
          <div className="alert alert-warn" style={{ marginBottom: '1rem' }}>
            <span>💡</span>
            <span>Conseil : bonne lumière, livre stable, code-barres au dos.</span>
          </div>
        </div>
      )}

      {status === 'found' && (
        <div style={{ textAlign: 'center', padding: '1.5rem' }}>
          {loading ? (
            <>
              <div style={{ fontSize: '2rem', marginBottom: '.8rem' }}>⏳</div>
              <div>Recherche des informations pour <strong>{detected}</strong>…</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '2rem', marginBottom: '.8rem' }}>✅</div>
              <div>ISBN <strong>{detected}</strong> détecté !</div>
            </>
          )}
        </div>
      )}

      {status === 'error' && (
        <div>
          <div className="alert alert-danger">
            <span>⚠️</span>
            <span>Caméra inaccessible. Utilisez la saisie manuelle ci-dessous, ou vérifiez les permissions de la caméra dans votre navigateur.</span>
          </div>
        </div>
      )}

      {/* Saisie manuelle toujours disponible */}
      {(status === 'scanning' || status === 'error') && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '.5rem' }}>
          <div style={{ fontSize: '.82rem', color: '#888', marginBottom: '.5rem', textAlign: 'center' }}>
            — ou saisir l'ISBN manuellement —
          </div>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            <input
              className="search-input"
              value={manualIsbn}
              onChange={e => setManual(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleManual()}
              placeholder="ISBN (ex: 9782070360024)"
            />
            <button className="btn btn-primary" onClick={handleManual}>🔍</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '.7rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button className="btn btn-ghost" onClick={() => { stopCamera(); onClose(); }}>Fermer</button>
      </div>
    </div>
  );
}
