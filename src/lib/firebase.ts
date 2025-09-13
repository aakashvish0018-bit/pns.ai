
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  "projectId": "studio-7645739628-7e7f3",
  "appId": "1:148915569557:web:00f356108680027fe1ac9c",
  "storageBucket": "studio-7645739628-7e7f3.firebasestorage.app",
  "apiKey": "AIzaSyCknxzo3fDnJTXYaomfN6JnJ3ruHwKxMck",
  "authDomain": "studio-7645739628-7e7f3.firebaseapp.com",
  "messagingSenderId": "148915569557"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
