import { db } from '../firebase'
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp 
} from 'firebase/firestore'

const DOSSIERS_COLLECTION = 'dossiers'
const USERS_COLLECTION = 'users'

// Dossiers
export const getAllDossiers = async () => {
  const q = query(collection(db, DOSSIERS_COLLECTION), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export const getDossierById = async (id) => {
  const docRef = doc(db, DOSSIERS_COLLECTION, id)
  const snapshot = await getDoc(docRef)
  return { id: snapshot.id, ...snapshot.data() }
}

export const getDossierByUserId = async (userId) => {
  const q = query(collection(db, DOSSIERS_COLLECTION), where('userId', '==', userId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))[0]
}

export const createDossier = async (dossierData) => {
  const docRef = await addDoc(collection(db, DOSSIERS_COLLECTION), {
    ...dossierData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    progression: calculateProgression(dossierData.fraisPayes, dossierData.fraisTotal)
  })
  return { id: docRef.id, ...dossierData }
}

export const updateDossier = async (id, dossierData) => {
  const docRef = doc(db, DOSSIERS_COLLECTION, id)
  await updateDoc(docRef, {
    ...dossierData,
    updatedAt: serverTimestamp(),
    progression: calculateProgression(dossierData.fraisPayes, dossierData.fraisTotal)
  })
}

export const deleteDossier = async (id) => {
  const docRef = doc(db, DOSSIERS_COLLECTION, id)
  await deleteDoc(docRef)
}

// Utilisateurs
export const createUser = async (userData) => {
  const docRef = await addDoc(collection(db, USERS_COLLECTION), {
    ...userData,
    createdAt: serverTimestamp()
  })
  return { id: docRef.id, ...userData }
}

export const getAllUsers = async () => {
  const snapshot = await getDocs(collection(db, USERS_COLLECTION))
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

// Calculs
const calculateProgression = (fraisPayes, fraisTotal) => {
  if (fraisTotal === 0) return 0
  return Math.round((fraisPayes / fraisTotal) * 100)
}

// Etapes par defaut
export const getDefaultEtapes = () => {
  return [
    'Dépot du dossier',
    'Vérification des documents',
    'Validation préliminaire',
    'Paiement des frais',
    'Traitement en cours',
    "En attente d'expédition de la carte",
    "En cours d'expédition de la carte"
  ]
}