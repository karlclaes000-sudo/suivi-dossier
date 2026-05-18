import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// Remplacez par votre configuration Firebase
const firebaseConfig = {
    apiKey: "AIzaSyD2NCqpawW6g86swef6wvEaRpLsTyie_Rc",
    authDomain: "suivi-dossier-cdc35.firebaseapp.com",
    projectId: "suivi-dossier-cdc35",
    storageBucket: "suivi-dossier-cdc35.firebasestorage.app",
    messagingSenderId: "95998939007",
    appId: "1:95998939007:web:0e6319aba24b0be8eb544a",
    measurementId: "G-7VKVVN6KVG"
  };

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export default app