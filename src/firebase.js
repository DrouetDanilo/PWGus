// ============================================================
// CONFIGURACIÓN DE FIREBASE — Nardis Vintage
// ============================================================

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDJJPlfUulfVS0OQz_PAmNJ6jQsnsPu_Uw",
  authDomain: "nardis-vintages.firebaseapp.com",
  databaseURL: "https://nardis-vintages-default-rtdb.firebaseio.com/",
  projectId: "nardis-vintages",
  storageBucket: "nardis-vintages.appspot.com",
  messagingSenderId: "673795883233",
  appId: "1:673795883233:web:323c9ddd9f732c44a7f7a0",
  measurementId: "G-0TLF27HY33"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export default app;
