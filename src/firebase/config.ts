// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA0en-2I41sWxeeNQBo5ZJ3KFXLrAduaLI",
  authDomain: "labelleza-d024e.firebaseapp.com",
  projectId: "labelleza-d024e",
  storageBucket: "labelleza-d024e.firebasestorage.app",
  messagingSenderId: "775751769537",
  appId: "1:775751769537:web:93e853461ab6f5c0f0e340",
  measurementId: "G-VKXPTYZ34L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db      = getFirestore(app);
export const auth    = getAuth(app);
export const storage = getStorage(app);
export default app;