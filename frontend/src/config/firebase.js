import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyDhTeuVNql3WP-dtxI-SHr7v4-4iOYoFNo",
    authDomain: "sign-springboot.firebaseapp.com",
    projectId: "sign-springboot",
    storageBucket: "sign-springboot.firebasestorage.app",
    messagingSenderId: "378781519349",
    appId: "1:378781519349:web:383f3135c2af91944364bc",
    measurementId: "G-F6Z42DEFS9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
