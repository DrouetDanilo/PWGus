import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';
import { ref, onValue, set } from 'firebase/database';
import { db } from './firebase';

import Header from './components/Header';
import ProductGrid from './components/ProductGrid';
import CartDrawer from './components/CartDrawer';
import MelodiesGallery from './components/MelodiesGallery';
import AuthModal from './components/AuthModal';
import UpdateContent from './pages/UpdateContent';

// Productos base por defecto (si la DB está vacía)
const DEFAULT_PRODUCTS = [
  {id: "1", name: "Amelie", cat: "Personajes", price: 39.90, emoji: "🎀", bg: "#efe0d8", grabado: false},
  {id: "2", name: "Artistic Cats", cat: "Animales", price: 34.90, emoji: "🐈", bg: "#f2efe6", grabado: false},
  {id: "3", name: "Cats", cat: "Animales", price: 29.90, emoji: "🐱", bg: "#2c2b28", dark: true, grabado: false},
  {id: "4", name: "Celta", cat: "Madera", price: 44.90, emoji: "🌳", bg: "#d8bd93", grabado: false},
  {id: "5", name: "Totoro", cat: "Personajes", price: 42.90, emoji: "🌰", bg: "#e6ecdf", grabado: false},
  {id: "6", name: "Corazón Vintage", cat: "Madera", price: 36.90, emoji: "💛", bg: "#e3d3b8", grabado: false},
  {id: "7", name: "Rosa Eterna", cat: "Animales", price: 31.90, emoji: "🌹", bg: "#f0e2e2", grabado: false},
  {id: "8", name: "Grabado Personalizado", cat: "Grabado", price: 49.90, emoji: "✒️", bg: "#eeeadd", grabado: true},
];

// Melodías base por defecto (si la DB está vacía)
const DEFAULT_MELODIES = [
  {
    id: "1",
    title: 'Fly Me to the Moon — Cajita Musical',
    id_video: 'Dq7BITFPbD8',
    description: 'Clásico jazz interpretado en cajita de manivela',
  },
  {
    id: "2",
    title: 'Canon in D — Pachelbel',
    id_video: '8Cgb28wF2ZI',
    description: 'Disponible en todas las cajas de madera',
  },
  {
    id: "3",
    title: 'River Flows in You — Yiruma',
    id_video: 'ZheKSz5XSVM',
    description: 'Disponible en caja Grabado y Totoro',
  },
  {
    id: "4",
    title: 'A Thousand Years',
    id_video: 'YkgkThdzX-8',
    description: 'Disponible en caja Corazón Vintage',
  },
  {
    id: "5",
    title: 'Merry Go Round of Life — Studio Ghibli',
    id_video: 'EZGjTpWCkUQ',
    description: 'Disponible en caja Totoro',
  },
];

const EXCHANGE = {
  USD: { symbol: "$", rate: 1 },
  EUR: { symbol: "€", rate: 0.92 }
};

function AppContent() {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState([]);
  const [melodies, setMelodies] = useState([]);
  const [cart, setCart] = useCart(currentUser);

  const [currency, setCurrency] = useState('USD');
  const [activeTab, setActiveTab] = useState('catalogo');
  const [filterCategory, setFilterCategory] = useState('todo');
  const [sortOption, setSortOption] = useState('az');

  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  // 1. Cargar y Sincronizar Productos desde Firebase Database
  useEffect(() => {
    const productsRef = ref(db, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Firebase devuelve un objeto, lo transformamos en array
        const list = Object.keys(data).map(key => ({
          ...data[key],
          id: key
        }));
        setProducts(list);
      } else {
        // Sembrar datos por defecto si está vacío
        const initialObj = {};
        DEFAULT_PRODUCTS.forEach(p => {
          initialObj[p.id] = p;
        });
        set(productsRef, initialObj);
        setProducts(DEFAULT_PRODUCTS);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Cargar y Sincronizar Melodías desde Firebase Database
  useEffect(() => {
    const melodiesRef = ref(db, 'melodies');
    const unsubscribe = onValue(melodiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map(key => ({
          ...data[key],
          id: key
        }));
        setMelodies(list);
      } else {
        // Sembrar datos por defecto si está vacío
        const initialObj = {};
        DEFAULT_MELODIES.forEach(m => {
          initialObj[m.id] = m;
        });
        set(melodiesRef, initialObj);
        setMelodies(DEFAULT_MELODIES);
      }
    });

    return () => unsubscribe();
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 1800);
  };

  const handleAddToCart = (id) => {
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    showToast('Producto añadido al carrito');
  };

  const handleQtyChange = (id, delta) => {
    setCart(prev => {
      const copy = { ...prev };
      copy[id] = (copy[id] || 0) + delta;
      if (copy[id] <= 0) delete copy[id];
      return copy;
    });
  };

  const handleRemoveFromCart = (id) => {
    setCart(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const toggleCurrency = () => setCurrency(prev => prev === 'USD' ? 'EUR' : 'USD');

  const formatPrice = (price) => {
    const conv = price * EXCHANGE[currency].rate;
    return EXCHANGE[currency].symbol + conv.toFixed(2);
  };

  const totalCartCount = Object.keys(cart).reduce((sum, id) => sum + cart[id], 0);

  const handleCheckout = () => {
    const ids = Object.keys(cart);
    if (ids.length === 0) { showToast('Tu carrito está vacío'); return; }

    let total = 0;
    let summary = "Hola Nardis Vintage, me gustaría comprar las siguientes cajitas musicales:\n\n";

    ids.forEach(idStr => {
      const id = idStr;
      const p = products.find(x => x.id === id);
      if (p) {
        const qty = cart[id];
        total += p.price * qty;
        summary += `- ${p.emoji} ${p.name} (Cant: ${qty}) - Subtotal: ${formatPrice(p.price * qty)}\n`;
      }
    });

    summary += `\n*Total a pagar: ${formatPrice(total)}*`;
    window.open(`https://wa.me/10000000000?text=${encodeURIComponent(summary)}`, '_blank');

    showToast('Redirigiendo a WhatsApp...');
    setCart({});
    setCartOpen(false);
  };

  return (
    <Routes>
      {/* RUTA DE LA TIENDA PRINCIPAL */}
      <Route path="/" element={
        <>
          <Header
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            cartCount={totalCartCount}
            currency={currency}
            toggleCurrency={toggleCurrency}
            searchVisible={searchVisible}
            setSearchVisible={setSearchVisible}
            onCartToggle={() => setCartOpen(true)}
            onAuthToggle={() => setAuthOpen(true)}
          />

          {bannerVisible && (
            <div className="banner" id="banner">
              <span>Cajitas de Manivela — hechas a mano, para regalar recuerdos</span>
              <button className="banner-close" onClick={() => setBannerVisible(false)}>&times;</button>
            </div>
          )}

          <main>
            {activeTab === 'catalogo' ? (
              <>
                <div className="products-head" id="productsHead">
                  <h1 className="page-title">Productos</h1>
                  <div className="controls">
                    <div className="control-group">
                      <label>Filtrar por</label>
                      <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                        <option value="todo">Todo</option>
                        <option value="Personajes">Personajes</option>
                        <option value="Animales">Animales</option>
                        <option value="Madera">Madera</option>
                        <option value="Grabado">Grabado</option>
                      </select>
                    </div>
                    <div className="control-group">
                      <label>Ordenar por</label>
                      <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
                        <option value="az">Alfabéticamente, A-Z</option>
                        <option value="za">Alfabéticamente, Z-A</option>
                        <option value="lowhigh">Precio: menor a mayor</option>
                        <option value="highlow">Precio: mayor a menor</option>
                      </select>
                    </div>
                  </div>
                </div>

                {searchVisible && (
                  <div className="search-bar visible">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar cajitas musicales..."
                      autoFocus
                    />
                  </div>
                )}

                <ProductGrid
                  products={products}
                  filterCategory={filterCategory}
                  sortOption={sortOption}
                  searchQuery={searchQuery}
                  formatPrice={formatPrice}
                  onAddToCart={handleAddToCart}
                />
              </>
            ) : (
              <MelodiesGallery videos={melodies} />
            )}
          </main>

          {/* Botón flotante de WhatsApp */}
          <button
            className="wa-btn"
            onClick={() => window.open('https://wa.me/10000000000?text=Hola,%20quiero%20consultar%20por%20una%20cajita%20musical', '_blank')}
            title="WhatsApp"
          >
            <svg viewBox="0 0 32 32">
              <path d="M16.001 3C9.373 3 4 8.373 4 15c0 2.386.7 4.61 1.902 6.478L4 29l7.723-1.865A11.94 11.94 0 0 0 16 27c6.627 0 12-5.373 12-12S22.628 3 16.001 3zm0 21.8c-1.98 0-3.83-.55-5.41-1.5l-.388-.23-4.58 1.106 1.128-4.463-.253-.4A9.77 9.77 0 0 1 5.2 15c0-5.964 4.836-10.8 10.8-10.8S26.8 9.036 26.8 15 21.965 24.8 16 24.8zm5.94-8.14c-.325-.163-1.923-.95-2.222-1.058-.298-.108-.514-.163-.73.163-.216.325-.838 1.058-1.028 1.276-.19.217-.38.244-.705.082-.325-.163-1.372-.505-2.613-1.610-.966-.86-1.618-1.923-1.807-2.248-.19-.325-.02-.5.143-.663.146-.146.325-.38.488-.57.163-.19.217-.325.325-.542.108-.216.054-.407-.027-.57-.081-.163-.73-1.758-1-2.408-.264-.633-.532-.547-.73-.557l-.622-.011c-.216 0-.57.081-.868.407-.298.325-1.136 1.11-1.136 2.708 0 1.598 1.163 3.142 1.325 3.359.163.216 2.288 3.494 5.545 4.9.775.335 1.38.535 1.851.685.778.247 1.486.212 2.046.129.624-.093 1.923-.786 2.194-1.546.271-.76.271-1.412.19-1.546-.081-.135-.298-.217-.623-.38z"/>
            </svg>
          </button>

          <CartDrawer
            isOpen={cartOpen}
            onClose={() => setCartOpen(false)}
            cart={cart}
            products={products}
            formatPrice={formatPrice}
            onQtyChange={handleQtyChange}
            onRemove={handleRemoveFromCart}
            onCheckout={handleCheckout}
          />

          <AuthModal
            isOpen={authOpen}
            onClose={() => setAuthOpen(false)}
          />

          <div className={`toast ${toastVisible ? 'visible' : ''}`}>
            {toastMsg}
          </div>
        </>
      } />

      {/* RUTA PROTEGIDA DE ADMINISTRACIÓN */}
      <Route path="/updatecontent" element={
        <UpdateContent products={products} melodies={melodies} />
      } />
    </Routes>
  );
}

// ── App raíz con AuthProvider ──
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
