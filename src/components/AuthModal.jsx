import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register, loginWithGoogle } = useAuth();
  const [tab, setTab] = useState('login'); // 'login' | 'register'

  // Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Register
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regError, setRegError] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  // General Google Auth State
  const [googleError, setGoogleError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  if (!isOpen) return null;

  const parseFirebaseError = (code) => {
    switch (code) {
      case 'auth/user-not-found': return 'No existe una cuenta con ese email.';
      case 'auth/wrong-password': return 'Contraseña incorrecta.';
      case 'auth/email-already-in-use': return 'Ese email ya está registrado.';
      case 'auth/weak-password': return 'La contraseña debe tener al menos 6 caracteres.';
      case 'auth/invalid-email': return 'El email no es válido.';
      case 'auth/too-many-requests': return 'Demasiados intentos. Intentá más tarde.';
      case 'auth/invalid-credential': return 'Email o contraseña incorrectos.';
      case 'auth/popup-closed-by-user': return 'La ventana de inicio de sesión fue cerrada.';
      case 'auth/cancelled-popup-request': return 'Operación cancelada. Intentá nuevamente.';
      default: return 'Ocurrió un error. Intentá de nuevo.';
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setGoogleError('');
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPassword);
      onClose();
    } catch (err) {
      setLoginError(parseFirebaseError(err.code));
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    setGoogleError('');
    if (regPassword !== regConfirm) {
      setRegError('Las contraseñas no coinciden.');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setRegLoading(true);
    try {
      await register(regEmail, regPassword, regName);
      onClose();
    } catch (err) {
      setRegError(parseFirebaseError(err.code));
    } finally {
      setRegLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleError('');
    setLoginError('');
    setRegError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err) {
      setGoogleError(parseFirebaseError(err.code));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <div className="overlay visible" onClick={onClose} />
      <div className="auth-modal">
        {/* Header del modal */}
        <div className="auth-modal-head">
          <div className="auth-logo">Nardis<span className="dot-swirl"> </span>Vintage</div>
          <button className="drawer-close" onClick={onClose}>&times;</button>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setLoginError(''); setGoogleError(''); }}
          >
            Iniciar Sesión
          </button>
          <button
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => { setTab('register'); setRegError(''); setGoogleError(''); }}
          >
            Crear Cuenta
          </button>
        </div>

        <div className="auth-modal-body">
          {/* ── LOGIN ── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="auth-form">
              <p className="auth-subtitle">Accedé a tu cuenta para sincronizar tu carrito.</p>

              <div className="auth-field">
                <label>Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="tu@email.com"
                  required
                />
              </div>

              <div className="auth-field">
                <label>Contraseña</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              {loginError && <div className="auth-error">{loginError}</div>}

              <button
                type="submit"
                className="checkout-btn"
                disabled={loginLoading || googleLoading}
                style={{ marginTop: '8px' }}
              >
                {loginLoading ? 'Ingresando...' : 'Iniciar Sesión'}
              </button>
            </form>
          )}

          {/* ── REGISTER ── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="auth-form">
              <p className="auth-subtitle">Creá tu cuenta para guardar tu carrito y pedidos.</p>

              <div className="auth-field">
                <label>Nombre</label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Tu nombre"
                />
              </div>

              <div className="auth-field">
                <label>Email</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="tu@email.com"
                  required
                />
              </div>

              <div className="auth-field">
                <label>Contraseña</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                />
              </div>

              <div className="auth-field">
                <label>Confirmar Contraseña</label>
                <input
                  type="password"
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                  placeholder="Repetí tu contraseña"
                  required
                />
              </div>

              {regError && <div className="auth-error">{regError}</div>}

              <button
                type="submit"
                className="checkout-btn"
                disabled={regLoading || googleLoading}
                style={{ marginTop: '8px' }}
              >
                {regLoading ? 'Creando cuenta...' : 'Crear Cuenta'}
              </button>
            </form>
          )}

          {/* ── SECCIÓN COMPARTIDA GOOGLE LOGIN ── */}
          <div className="auth-divider">
            <span>O</span>
          </div>

          {googleError && <div className="auth-error" style={{ marginBottom: '14px' }}>{googleError}</div>}

          <button
            type="button"
            className="google-btn"
            onClick={handleGoogleLogin}
            disabled={loginLoading || regLoading || googleLoading}
          >
            <svg viewBox="0 0 48 48" width="18" height="18" style={{ marginRight: '10px' }}>
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.5 24c0-1.55-.15-3.24-.47-4.77H24v9.03h12.75c-.55 2.97-2.22 5.5-4.75 7.2l7.39 5.74c4.32-3.99 6.86-9.87 6.86-17.2z"/>
              <path fill="#FBBC05" d="M10.54 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.98-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.39-5.74c-2.11 1.4-4.8 2.3-8.5 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            {googleLoading ? 'Iniciando sesión...' : 'Continuar con Google'}
          </button>

          <p className="auth-switch" style={{ marginTop: '20px' }}>
            {tab === 'login' ? (
              <>
                ¿No tenés cuenta?{' '}
                <button type="button" className="auth-link" onClick={() => { setTab('register'); setRegError(''); setGoogleError(''); }}>
                  Creá una aquí
                </button>
              </>
            ) : (
              <>
                ¿Ya tenés cuenta?{' '}
                <button type="button" className="auth-link" onClick={() => { setTab('login'); setLoginError(''); setGoogleError(''); }}>
                  Iniciá sesión aquí
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </>
  );
}
