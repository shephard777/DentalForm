
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Replace with actual config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyD56f14MWwdH6gVSjnY5jEO-iys7DcVQgk",
  authDomain: "dentacore-pro.firebaseapp.com",
  projectId: "dentacore-pro",
  storageBucket: "dentacore-pro.firebasestorage.app",
  messagingSenderId: "306723894824",
  appId: "1:306723894824:web:5cb6774a4995c34ae6271d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
