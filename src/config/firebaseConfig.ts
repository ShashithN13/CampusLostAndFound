import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCGnYiCUkxYiuARVlNO-stK3Fa3Ab41euU",
  authDomain: "campuslostandfound-a6188.firebaseapp.com",
  projectId: "campuslostandfound-a6188",
  storageBucket: "campuslostandfound-a6188.firebasestorage.app",
  messagingSenderId: "846123312184",
  appId: "1:846123312184:web:35f140958dfb2f66a2b2cd"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export Cloud Firestore Database instance
export const db = getFirestore(app);