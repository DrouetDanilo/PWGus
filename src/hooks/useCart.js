import { useState, useEffect, useCallback } from 'react';
import { ref, set, onValue, off } from 'firebase/database';
import { db } from '../firebase';

/**
 * Hook que sincroniza el carrito con Firebase Realtime Database si hay sesión,
 * o con localStorage si el usuario no está autenticado.
 */
export function useCart(currentUser) {
  const [cart, setCartState] = useState(() => {
    try {
      const saved = localStorage.getItem('nardis_cart');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // ── Sincronizar con Firebase cuando el usuario está logueado ──
  useEffect(() => {
    if (!currentUser) return;

    const cartRef = ref(db, `carts/${currentUser.uid}`);

    // Escuchar cambios en tiempo real
    onValue(cartRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCartState(data);
      } else {
        // Si no hay carrito en Firebase, migrar el carrito local
        const localCart = (() => {
          try {
            const saved = localStorage.getItem('nardis_cart');
            return saved ? JSON.parse(saved) : {};
          } catch {
            return {};
          }
        })();
        if (Object.keys(localCart).length > 0) {
          set(cartRef, localCart);
        }
      }
    });

    return () => off(cartRef);
  }, [currentUser]);

  // ── Persistir cambios ──
  const setCart = useCallback((updater) => {
    setCartState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;

      // Guardar en localStorage siempre
      localStorage.setItem('nardis_cart', JSON.stringify(next));

      // Guardar en Firebase si hay sesión
      if (currentUser) {
        const cartRef = ref(db, `carts/${currentUser.uid}`);
        set(cartRef, next);
      }

      return next;
    });
  }, [currentUser]);

  // ── Limpiar carrito local al cerrar sesión ──
  useEffect(() => {
    if (!currentUser) {
      // Dejar el carrito como está en localStorage al desloguear
      // (el usuario puede seguir usando sin cuenta)
    }
  }, [currentUser]);

  return [cart, setCart];
}
