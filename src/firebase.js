import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyClgk9Xy6UakPRip_fNFFI52Qt09uEGr4o",
  authDomain: "jobs-app-2fe0f.firebaseapp.com",
  projectId: "jobs-app-2fe0f",
  storageBucket: "jobs-app-2fe0f.firebasestorage.app",
  messagingSenderId: "72094299937",
  appId: "1:72094299937:web:11120da45f60012a263060"
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };
