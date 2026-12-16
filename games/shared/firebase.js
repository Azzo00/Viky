/* Configurazione Firebase condivisa da tutte le pagine (progetto verdetto-rana).
   Includere DOPO firebase-app-compat.js e firebase-database-compat.js. */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyD-6qxY--ANgVXhV8_kz1-ZE05uOcOuUv4",
  authDomain: "verdetto-rana.firebaseapp.com",
  databaseURL: "https://verdetto-rana-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "verdetto-rana",
  storageBucket: "verdetto-rana.firebasestorage.app",
  messagingSenderId: "642373729546",
  appId: "1:642373729546:web:aff92a32635f77bf6a4ef3"
};
if (window.firebase && !firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
var db = window.firebase ? firebase.database() : null;
