import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAcLjSygzahLcdgZs2eLZMr8EfXw7dFMe4",
  authDomain: "campus-connect-cb4e6.firebaseapp.com",
  projectId: "campus-connect-cb4e6",
  storageBucket: "campus-connect-cb4e6.appspot.com",  // ← fixed
  messagingSenderId: "822867544199",
  appId: "1:822867544199:web:477c6e3d00abda5c9d1022"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export default app;