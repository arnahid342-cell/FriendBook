import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA6_pCZGtVA7Q9jydRHQ1xDs55jFqFSLJo",
  authDomain: "friendbook-ed3ef.firebaseapp.com",
  projectId: "friendbook-ed3ef",
  storageBucket: "friendbook-ed3ef.firebasestorage.app",
  messagingSenderId: "925554241090",
  appId: "1:925554241090:web:8e800e1aa812c982bd87db"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
