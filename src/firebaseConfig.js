// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import {getStorage} from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDEhIV5Pot5oMWI-OTrIcFHWqqKTUlx8zM",
  authDomain: "linkedin-clone-53b09.firebaseapp.com",
  projectId: "linkedin-clone-53b09",
   storageBucket: "linkedin-clone-53b09.firebasestorage.app",
  messagingSenderId: "778060640948",
  appId: "1:778060640948:web:dcc16a3ffce02e0f291de1",
  measurementId: "G-R1GB3ZB36C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const firestore = getFirestore(app);
const storage = getStorage(app)
export {auth, app, firestore, storage};

