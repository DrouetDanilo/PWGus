import React from 'react';
import { useAuth } from '../hooks/useAuth';

export default function Header({
  activeTab,
  setActiveTab,
  cartCount,
  currency,
  toggleCurrency,
  searchVisible,
  setSearchVisible,
  onCartToggle,
  onAuthToggle
}) {
  const { currentUser, logout } = useAuth();

  const handleAccountClick = () => {
    if (!currentUser) onAuthToggle();
  };

  return (
    <>
      <header className="top">
        <div className="logo" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('catalogo')}>
          Nardis<span className="dot-swirl"> </span>Vintage
        </div>
        <div className="top-icons">
          <button
            className="icon-btn"
            id="searchToggle"
            title="Buscar"
            onClick={() => setSearchVisible(!searchVisible)}
          >
            &#128269;
          </button>

          <button
            className="icon-btn"
            id="cartToggle"
            title="Carrito"
            onClick={onCartToggle}
          >
            &#128722;
            {cartCount > 0 && (
              <span className="cart-count" id="cartCount">
                {cartCount}
              </span>
            )}
          </button>

          <button className="currency-pill" id="currencyToggle" onClick={toggleCurrency}>
            <span className={`flag ${currency.toLowerCase()}`}></span>
            <span id="currencyLabel">{currency}</span>
            <span>&#9662;</span>
          </button>
        </div>
      </header>

      <nav className="main-nav">
        <div className="nav-links">
          <button
            onClick={() => setActiveTab('catalogo')}
            className={`nav-link-btn ${activeTab === 'catalogo' ? 'active' : ''}`}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Catálogo
          </button>
          <button
            onClick={() => setActiveTab('galeria')}
            className={`nav-link-btn ${activeTab === 'galeria' ? 'active' : ''}`}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Galería de Melodías
          </button>
        </div>

        {/* Botón de cuenta */}
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="account-link" style={{ cursor: 'default', pointerEvents: 'none' }}>
              👤 {currentUser.displayName || currentUser.email.split('@')[0]}
            </span>
            <button
              onClick={logout}
              className="logout-btn"
              title="Cerrar sesión"
            >
              Salir
            </button>
          </div>
        ) : (
          <button
            onClick={handleAccountClick}
            className="account-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            title="Iniciar sesión / Crear cuenta"
          >
            👤 Cuenta
          </button>
        )}
      </nav>
    </>
  );
}
