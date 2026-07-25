import React, { useState } from 'react';

export default function ProductCard({ product, formatPrice, onAddToCart }) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const renderPhoto = () => {
    // Si el producto tiene imagen o video subido, mostrarlo
    if (product.mediaUrl) {
      if (product.mediaType === 'video') {
        return (
          <div className="card-photo" style={{ backgroundColor: '#1a1a1a', padding: 0, overflow: 'hidden' }}>
            <video
              src={product.mediaUrl}
              autoPlay
              muted
              loop
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        );
      }
      return (
        <div className="card-photo" style={{ backgroundColor: product.bg || '#f0ede6', padding: 0, overflow: 'hidden' }}>
          <img
            src={product.mediaUrl}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            onError={(e) => {
              // Si thumbnail falla, intenta con uc?export=view
              if (product.mediaUrl.includes('thumbnail')) {
                const fileId = new URL(product.mediaUrl).searchParams.get('id');
                e.target.src = `https://drive.google.com/uc?export=view&id=${fileId}`;
              }
            }}
          />
        </div>
      );
    }

    // Fallback: diseño original con emoji
    if (product.grabado) {
      return (
        <div className="card-photo grabado" style={{ backgroundColor: product.bg }}>
          <div className="eyebrow">Personaliza tu caja</div>
          <div className="center-word">GRABADO</div>
        </div>
      );
    }

    return (
      <div className="card-photo" style={{ backgroundColor: product.bg }}>
        <div className="eyebrow" style={product.dark ? { color: '#8a8a86' } : {}}>
          Caja musical
        </div>
        <div className="big-name" style={product.dark ? { color: '#f2f2ee' } : {}}>
          {product.name}
        </div>
        <div className="art">{product.emoji}</div>
        <div className="crank" style={product.dark ? { borderColor: '#f2f2ee' } : {}}></div>
        <div className="brand-mark" style={product.dark ? { color: '#9a9591' } : {}}>
          Nardis Vintage
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      {renderPhoto()}
      <div className="card-info">
        <div className="card-cat">{product.cat}</div>
        <div className="card-title">{product.name}</div>
        <div className="card-price">{formatPrice(product.price)}</div>
        <button
          className={`add-btn ${added ? 'added' : ''}`}
          onClick={handleAdd}
          disabled={added}
        >
          {added ? 'Añadido ✓' : 'Añadir al carrito'}
        </button>
      </div>
    </div>
  );
}
