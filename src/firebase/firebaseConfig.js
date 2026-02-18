import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC-hKThMvUPzeeWnLk-vaWfWZKAgtNIX7Y",
  authDomain: "shift-and-go-minigame.firebaseapp.com",
  projectId: "shift-and-go-minigame",
  storageBucket: "shift-and-go-minigame.firebasestorage.app",
  messagingSenderId: "372456252093",
  appId: "1:372456252093:web:78f829b3993a48c0480dd4"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);