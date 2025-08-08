'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCMQBw9tfKCl8AjafcGFQhfsLVnWasELXg",
  authDomain: "local-labor-now.firebaseapp.com",
  projectId: "local-labor-now",
  storageBucket: "local-labor-now.appspot.com",
  messagingSenderId: "694759142356",
  appId: "1:694759142356:web:3f98dfe207f736cead1c41",
  measurementId: "G-XXXXXXXXXX"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
