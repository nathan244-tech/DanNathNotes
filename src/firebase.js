import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your specific Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAq9VIqQP0i_5VBb371LSbl3OlffrguTjQ",
  authDomain: "dannath-notes.firebaseapp.com",
  projectId: "dannath-notes",
  storageBucket: "dannath-notes.firebasestorage.app",
  messagingSenderId: "977085971233",
  appId: "1:977085971233:web:d53ee18fda118b61599c60",
  measurementId: "G-F0J6X5VV0Y"
};

// Initialize Firebase and export the tools we need
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();