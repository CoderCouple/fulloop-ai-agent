import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";
import { firebaseConfig } from "../../firebase.config.ts";


// const firebaseConfig = {
//     apiKey: "***REMOVED***",
//     authDomain: "prepto-4a7b8.firebaseapp.com",
//     projectId: "prepto-4a7b8",
//     storageBucket: "prepto-4a7b8.appspot.com",
//     messagingSenderId: "526795337559",
//     appId: "1:526795337559:web:f3cf14ecfd39e0c9285812",
//     measurementId: "G-X12KTRBNQH"
//   }

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const analytics = getAnalytics(app);

export { app, db, analytics, firebaseConfig};