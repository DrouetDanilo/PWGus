import { useState, useEffect } from 'react';
import { ref, get } from 'firebase/database';
import { db } from '../firebase';

/**
 * Hook para verificar si el usuario actual tiene rol de administrador en Firebase Realtime Database.
 * Estructura en Firebase: /admins/{uid} = true
 */
export function useAdmin(currentUser) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoading, setAdminLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      setIsAdmin(false);
      setAdminLoading(false);
      return;
    }

    setAdminLoading(true);
    const adminRef = ref(db, `admins/${currentUser.uid}`);
    
    get(adminRef)
      .then((snapshot) => {
        if (snapshot.exists() && snapshot.val() === true) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      })
      .catch((error) => {
        console.error("Error checking admin status:", error);
        setIsAdmin(false);
      })
      .finally(() => {
        setAdminLoading(false);
      });
  }, [currentUser]);

  return { isAdmin, adminLoading };
}
