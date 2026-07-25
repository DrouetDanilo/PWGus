import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useAdmin } from '../hooks/useAdmin';
import { ref as dbRef, set, push, remove } from 'firebase/database';
import { db } from '../firebase';

// ── URL del Google Apps Script desplegado ──
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwlLqSQW2N3w-Q_uqMZ0cDpKSpNc8_Y2IT3zPLCSDDJ-ME95cLWADpRkcfX5xJdhJWl/exec';

// Convierte un File a base64 string
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result.split(',')[1]); // quitar "data:...;base64,"
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function UpdateContent({ products, melodies }) {
  const { currentUser } = useAuth();
  const { isAdmin, adminLoading } = useAdmin(currentUser);
  const navigate = useNavigate();

  const [activeSubTab, setActiveSubTab] = useState('products');

  // Formulario Producto
  const [prodName, setProdName]         = useState('');
  const [prodCat, setProdCat]           = useState('Personajes');
  const [prodPrice, setProdPrice]       = useState('');
  const [prodGrabado, setProdGrabado]   = useState(false);
  const [prodFile, setProdFile]         = useState(null);
  const [prodPreview, setProdPreview]   = useState(null);
  const [prodFileType, setProdFileType] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading]       = useState(false);
  const [prodSuccess, setProdSuccess]   = useState('');
  const fileInputRef = useRef(null);

  // Formulario Melodía
  const [melTitle, setMelTitle]     = useState('');
  const [melVideoId, setMelVideoId] = useState('');
  const [melDesc, setMelDesc]       = useState('');
  const [melSuccess, setMelSuccess] = useState('');

  // Redirección si no es Admin
  React.useEffect(() => {
    if (!adminLoading && !isAdmin) {
      const timer = setTimeout(() => navigate('/'), 2000);
      return () => clearTimeout(timer);
    }
  }, [isAdmin, adminLoading, navigate]);

  if (adminLoading) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'80vh', fontFamily:'inherit' }}>
        <h2>Verificando credenciales de administrador...</h2>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', height:'80vh', fontFamily:'inherit', textAlign:'center', padding:'20px' }}>
        <h2 style={{ color:'#b22234' }}>Acceso Denegado</h2>
        <p>No tenés permisos para acceder a esta sección. Redirigiendo a la tienda...</p>
      </div>
    );
  }

  // ── Manejo de selección de archivo ──
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && !isVideo) {
      alert('Solo se permiten imágenes (JPG, PNG, WebP) o videos (MP4, WebM).');
      return;
    }

    setProdFile(file);
    setProdFileType(isImage ? 'image' : 'video');

    const reader = new FileReader();
    reader.onload = (ev) => setProdPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const clearFile = () => {
    setProdFile(null);
    setProdPreview(null);
    setProdFileType('');
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const uploadToDrive = async (file) => {
    const base64 = await fileToBase64(file);

    setUploadProgress(30);

    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      // text/plain evita el preflight CORS que Apps Script no soporta
      headers: { 'Content-Type': 'text/plain' },
      redirect: 'follow',
      body: JSON.stringify({
        file:     base64,
        mimeType: file.type,
        fileName: `${Date.now()}_${file.name.replace(/\s+/g, '_')}`,
      }),
    });

    setUploadProgress(80);

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || 'Error al subir el archivo a Drive');
    }

    setUploadProgress(100);
    return result.url;
  };

  // ── Guardar Producto ──
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!prodName || !prodPrice) return;

    const priceNum = parseFloat(prodPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('El precio debe ser un número positivo.');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      let mediaUrl  = '';
      let mediaType = '';

      if (prodFile) {
        setUploadProgress(10);
        mediaUrl  = await uploadToDrive(prodFile);
        mediaType = prodFileType;
      }

      const productsRef   = dbRef(db, 'products');
      const newProductRef = push(productsRef);

      await set(newProductRef, {
        id:        newProductRef.key,
        name:      prodName,
        cat:       prodCat,
        price:     priceNum,
        grabado:   prodGrabado,
        mediaUrl:  mediaUrl,
        mediaType: mediaType,
        emoji: '📦',
        bg:    '#f0ede6',
      });

      setProdSuccess('¡Producto subido con éxito!');
      setProdName('');
      setProdPrice('');
      setProdGrabado(false);
      clearFile();
      setTimeout(() => setProdSuccess(''), 2500);

    } catch (err) {
      console.error(err);
      alert('Error al subir: ' + err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // ── Guardar Melodía ──
  const handleAddMelody = (e) => {
    e.preventDefault();
    if (!melTitle || !melVideoId) return;

    const melodiesRef  = dbRef(db, 'melodies');
    const newMelodyRef = push(melodiesRef);

    set(newMelodyRef, {
      id:          newMelodyRef.key,
      title:       melTitle,
      id_video:    melVideoId,
      description: melDesc
    }).then(() => {
      setMelSuccess('¡Melodía subida con éxito!');
      setMelTitle('');
      setMelVideoId('');
      setMelDesc('');
      setTimeout(() => setMelSuccess(''), 2500);
    }).catch(err => {
      console.error(err);
      alert('Error al guardar la melodía en la base de datos.');
    });
  };

  const handleDeleteProduct = (firebaseKey) => {
    if (window.confirm('¿Seguro que querés eliminar este producto?')) {
      remove(dbRef(db, `products/${firebaseKey}`));
    }
  };

  const handleDeleteMelody = (firebaseKey) => {
    if (window.confirm('¿Seguro que querés eliminar esta melodía?')) {
      remove(dbRef(db, `melodies/${firebaseKey}`));
    }
  };

  return (
    <div style={{ maxWidth:'1000px', margin:'40px auto', padding:'0 20px', fontFamily:'inherit' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'30px', flexWrap:'wrap', gap:'15px' }}>
        <h1 style={{ fontFamily:'Playfair Display, serif', margin:0 }}>Panel de Control Nardis</h1>
        <button className="checkout-btn" style={{ width:'auto', padding:'10px 20px' }} onClick={() => navigate('/')}>
          ← Volver a la Tienda
        </button>
      </div>

      <div className="auth-tabs" style={{ marginBottom:'30px' }}>
        <button className={`auth-tab ${activeSubTab === 'products' ? 'active' : ''}`} onClick={() => setActiveSubTab('products')}>
          Gestionar Productos
        </button>
        <button className={`auth-tab ${activeSubTab === 'melodies' ? 'active' : ''}`} onClick={() => setActiveSubTab('melodies')}>
          Gestionar Melodías
        </button>
      </div>

      {activeSubTab === 'products' ? (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'40px' }} className="videos-grid">

          {/* ── Formulario Productos ── */}
          <div style={{ background:'var(--paper)', padding:'24px', borderRadius:'8px', border:'1px solid var(--line)' }}>
            <h3 style={{ margin:'0 0 20px', fontFamily:'Playfair Display, serif' }}>Agregar Producto</h3>
            <form onSubmit={handleAddProduct} className="auth-form">

              <div className="auth-field">
                <label>Nombre del Producto</label>
                <input type="text" value={prodName} onChange={(e) => setProdName(e.target.value)} placeholder="Ej. El Viaje de Chihiro" required />
              </div>

              <div className="auth-field">
                <label>Categoría</label>
                <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} style={{ padding:'11px', border:'1px solid var(--line)', borderRadius:'5px', background:'var(--cream)', color:'var(--ink)' }}>
                  <option value="Personajes">Personajes</option>
                  <option value="Animales">Animales</option>
                  <option value="Madera">Madera</option>
                  <option value="Grabado">Grabado</option>
                </select>
              </div>

              <div className="auth-field">
                <label>Precio (USD)</label>
                <input type="number" step="0.01" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} placeholder="39.90" required />
              </div>

              {/* ── Uploader ── */}
              <div className="auth-field">
                <label>Imagen o Video del Producto</label>
                <span style={{ fontSize:'0.72rem', color:'var(--ink-soft)' }}>Se guardará en Google Drive automáticamente</span>

                {!prodPreview ? (
                  <label
                    htmlFor="prod-file-input"
                    style={{
                      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                      gap:'8px', border:'2px dashed var(--line)', borderRadius:'8px',
                      padding:'28px 16px', cursor:'pointer', color:'var(--ink-soft)',
                      fontSize:'0.85rem', textAlign:'center', marginTop:'6px',
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const f = e.dataTransfer.files[0];
                      if (f) handleFileChange({ target: { files: [f] } });
                    }}
                  >
                    <span style={{ fontSize:'2rem' }}>📁</span>
                    <span><strong>Haz clic o arrastrá</strong> un archivo aquí</span>
                    <span style={{ fontSize:'0.75rem' }}>Imágenes: JPG, PNG, WebP · Videos: MP4, WebM</span>
                    <input
                      id="prod-file-input"
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      style={{ display:'none' }}
                      onChange={handleFileChange}
                    />
                  </label>
                ) : (
                  <div style={{ position:'relative', borderRadius:'8px', overflow:'hidden', border:'1px solid var(--line)', marginTop:'6px' }}>
                    {prodFileType === 'image'
                      ? <img src={prodPreview} alt="Preview" style={{ width:'100%', maxHeight:'200px', objectFit:'cover', display:'block' }} />
                      : <video src={prodPreview} controls style={{ width:'100%', maxHeight:'200px', display:'block' }} />
                    }
                    <button
                      type="button"
                      onClick={clearFile}
                      style={{
                        position:'absolute', top:'8px', right:'8px',
                        background:'rgba(0,0,0,0.6)', color:'#fff', border:'none',
                        borderRadius:'50%', width:'28px', height:'28px', cursor:'pointer',
                        fontSize:'0.85rem', display:'flex', alignItems:'center', justifyContent:'center',
                      }}
                    >✕</button>
                    <div style={{ padding:'6px 10px', fontSize:'0.75rem', color:'var(--ink-soft)', background:'var(--cream)' }}>
                      {prodFile?.name} · {(prodFile?.size / 1024).toFixed(0)} KB
                    </div>
                  </div>
                )}
              </div>

              {/* Barra de progreso */}
              {uploading && (
                <div style={{ margin:'4px 0 8px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', color:'var(--ink-soft)', marginBottom:'4px' }}>
                    <span>Subiendo a Google Drive...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div style={{ background:'var(--line)', borderRadius:'4px', height:'6px', overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${uploadProgress}%`, background:'var(--charcoal)', transition:'width 0.4s', borderRadius:'4px' }} />
                  </div>
                </div>
              )}

              <div style={{ display:'flex', gap:'10px', alignItems:'center', margin:'8px 0' }}>
                <input type="checkbox" id="chkAdminGrabado" checked={prodGrabado} onChange={(e) => setProdGrabado(e.target.checked)} style={{ width:'18px', height:'18px', cursor:'pointer' }} />
                <label htmlFor="chkAdminGrabado" style={{ cursor:'pointer', fontSize:'0.85rem' }}>Es personalizado (Grabado)</label>
              </div>

              {prodSuccess && <div style={{ color:'green', fontWeight:600, fontSize:'0.85rem' }}>{prodSuccess}</div>}

              <button type="submit" className="checkout-btn" disabled={uploading}>
                {uploading ? `Subiendo... ${uploadProgress}%` : 'Subir Producto'}
              </button>
            </form>
          </div>

          {/* ── Listado Productos ── */}
          <div>
            <h3 style={{ margin:'0 0 20px', fontFamily:'Playfair Display, serif' }}>Productos en Base de Datos</h3>
            <div style={{ maxHeight:'550px', overflowY:'auto', display:'flex', flexDirection:'column', gap:'12px' }}>
              {products.map((p) => (
                <div key={p.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'var(--paper)', padding:'12px 16px', borderRadius:'6px', border:'1px solid var(--line)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                    {p.mediaUrl
                      ? (p.mediaType === 'video'
                          ? <video src={p.mediaUrl} style={{ width:'44px', height:'44px', objectFit:'cover', borderRadius:'6px' }} muted />
                          : <img src={p.mediaUrl} alt={p.name} style={{ width:'44px', height:'44px', objectFit:'cover', borderRadius:'6px' }} />)
                      : <span style={{ fontSize:'1.5rem' }}>{p.emoji || '📦'}</span>
                    }
                    <div>
                      <strong style={{ fontSize:'0.9rem' }}>{p.name}</strong>
                      <div style={{ fontSize:'0.75rem', color:'var(--ink-soft)' }}>{p.cat} — ${p.price}</div>
                    </div>
                  </div>
                  <button className="remove-link" onClick={() => handleDeleteProduct(p.id)} style={{ color:'#b22234', cursor:'pointer', border:'none', background:'none' }}>
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

      ) : (

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'40px' }} className="videos-grid">
          <div style={{ background:'var(--paper)', padding:'24px', borderRadius:'8px', border:'1px solid var(--line)' }}>
            <h3 style={{ margin:'0 0 20px', fontFamily:'Playfair Display, serif' }}>Agregar Melodía</h3>
            <form onSubmit={handleAddMelody} className="auth-form">
              <div className="auth-field">
                <label>Título de la Melodía</label>
                <input type="text" value={melTitle} onChange={(e) => setMelTitle(e.target.value)} placeholder="Ej. Canon in D - Pachelbel" required />
              </div>
              <div className="auth-field">
                <label>ID del Video de YouTube</label>
                <input type="text" value={melVideoId} onChange={(e) => setMelVideoId(e.target.value)} placeholder="Ej. 8Cgb28wF2ZI" required />
                <span style={{ fontSize:'0.7rem', color:'var(--ink-soft)', marginTop:'2px' }}>
                  El código al final del link del video (ej: youtube.com/watch?v=<b>8Cgb28wF2ZI</b>)
                </span>
              </div>
              <div className="auth-field">
                <label>Descripción corta</label>
                <input type="text" value={melDesc} onChange={(e) => setMelDesc(e.target.value)} placeholder="Ej. Disponible en todas las cajas de madera" />
              </div>
              {melSuccess && <div style={{ color:'green', fontWeight:600, fontSize:'0.85rem' }}>{melSuccess}</div>}
              <button type="submit" className="checkout-btn">Subir Melodía</button>
            </form>
          </div>

          <div>
            <h3 style={{ margin:'0 0 20px', fontFamily:'Playfair Display, serif' }}>Melodías en Base de Datos</h3>
            <div style={{ maxHeight:'550px', overflowY:'auto', display:'flex', flexDirection:'column', gap:'12px' }}>
              {melodies.map((m) => (
                <div key={m.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'var(--paper)', padding:'12px 16px', borderRadius:'6px', border:'1px solid var(--line)' }}>
                  <div>
                    <strong style={{ fontSize:'0.9rem' }}>{m.title}</strong>
                    <div style={{ fontSize:'0.75rem', color:'var(--ink-soft)' }}>Video ID: {m.id_video}</div>
                  </div>
                  <button className="remove-link" onClick={() => handleDeleteMelody(m.id)} style={{ color:'#b22234', cursor:'pointer', border:'none', background:'none' }}>
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
