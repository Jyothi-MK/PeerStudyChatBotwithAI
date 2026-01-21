import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDtIUGsw66cFZb_M09MMqIWvCkA9UPh2oo",
  authDomain: "fbprojectj1.firebaseapp.com",
  projectId: "fbprojectj1",
  storageBucket: "fbprojectj1.firebasestorage.app",
  messagingSenderId: "473270221741",
  appId: "1:473270221741:web:e2efc013e0fa07b5483f24",
  measurementId: "G-9JW5ZNF2QT"

};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
