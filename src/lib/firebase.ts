'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  "projectId": "local-labor-now",
  "appId": "1:694759142356:web:3f98dfe207f736cead1c41",
  "storageBucket": "local-labor-now.appspot.com",
  "apiKey": "AIzaSyCMQBw9tfKCl8AjafcGFQhfsLVnWasELXg",
  "authDomain": "local-labor-now.firebaseapp.com",
  "messagingSenderId": "694759142356",
  "measurementId": "G-XXXXXXXXXX"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
