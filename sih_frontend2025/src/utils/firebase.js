// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDthdgsSV7PYE3wYPg9iVNxvyp25giNI-g",
  authDomain: "siht-1d1ef.firebaseapp.com",
  projectId: "siht-1d1ef",
  storageBucket: "siht-1d1ef.firebasestorage.app",
  messagingSenderId: "918584449569",
  appId: "1:918584449569:web:223e6645fa2e2072166160",
  measurementId: "G-KPXXHSVVG8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);
export const auth = getAuth(app);
export { auth, RecaptchaVerifier, signInWithPhoneNumber };