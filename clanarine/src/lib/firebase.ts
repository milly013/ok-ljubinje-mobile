import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { collection, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBWotgCItJCx8Z68KZ-GD9ElZM_ksOMy2w',
  authDomain: 'okljubinje.firebaseapp.com',
  projectId: 'okljubinje',
  storageBucket: 'okljubinje.firebasestorage.app',
  messagingSenderId: '386730587119',
  appId: '1:386730587119:web:c8a46203bd8e1413047c1a',
  measurementId: 'G-08ZMZSMF26',
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const firestore = getFirestore(firebaseApp);

export type ClubDocument = { id: string } & Record<string, unknown>;
export const clubCollection = (name: string) => collection(firestore, name);
