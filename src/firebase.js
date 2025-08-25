// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDuK_uZ-zKtIlzxYMCCxZd1KaZcXXVczdE",
    authDomain: "todo-manager-fc827.firebaseapp.com",
    projectId: "todo-manager-fc827",
    storageBucket: "todo-manager-fc827.firebasestorage.app",
    messagingSenderId: "807508574901",
    appId: "1:807508574901:web:fb6e2f6df073d5fe84b4fc",
    measurementId: "G-PTSR4QBDWR"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
