// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCMm9FcFrYRzL2DV5wosEiBPCQi6zwBHiQ",
  authDomain: "map-app-6df26.firebaseapp.com",
  projectId: "map-app-6df26",
  storageBucket: "map-app-6df26.firebasestorage.app",
  messagingSenderId: "7340254506",
  appId: "1:7340254506:web:11792d75e4662e11156a53"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };