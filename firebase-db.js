// firebase-db.js
// Firebase Web SDK CDN imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    getDocs, 
    addDoc, 
    setDoc,
    updateDoc, 
    deleteDoc, 
    doc 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Firebase Configuration. Replace these placeholders with your actual keys from Firebase Console!
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Check if credentials have been replaced with real values
export const isFirebaseConfigured = () => {
    return firebaseConfig.apiKey && 
           !firebaseConfig.apiKey.includes("YOUR_") && 
           firebaseConfig.projectId && 
           !firebaseConfig.projectId.includes("YOUR_");
};

// Initialize Firebase
let app = null;
let db = null;

if (isFirebaseConfigured()) {
    try {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        console.log("🔥 Firebase Firestore connected successfully.");
    } catch (error) {
        console.error("❌ Firebase initialization failed:", error);
    }
} else {
    console.warn("⚠️ Firebase credentials are placeholders. Falling back to local static data.");
}

// ==========================================================================
// Database Fetch Helpers (Returns null if Firebase is not active)
// ==========================================================================

export async function fetchCollection(collectionName) {
    if (!db) return null;
    try {
        const querySnapshot = await getDocs(collection(db, collectionName));
        const data = [];
        querySnapshot.forEach((doc) => {
            data.push({ id: doc.id, ...doc.data() });
        });
        return data.length > 0 ? data : null;
    } catch (error) {
        console.error(`Error fetching collection ${collectionName}:`, error);
        return null;
    }
}

// Specific Fetchers
export const fetchSkills = () => fetchCollection("skills");
export const fetchProjects = () => fetchCollection("projects");
export const fetchCertifications = () => fetchCollection("certifications");
export const fetchCheckpoints = () => fetchCollection("checkpoints");

// ==========================================================================
// Database CRUD Operations (For Admin Panel)
// ==========================================================================

// Generic Add
export async function addDocument(collectionName, data, customId = null) {
    if (!db) throw new Error("Firebase database not initialized.");
    try {
        if (customId) {
            // Write with a specific ID (useful for matching keys, e.g. project slug keys)
            await setDoc(doc(db, collectionName, customId), data);
            return customId;
        } else {
            // Write with auto-generated ID
            const docRef = await addDoc(collection(db, collectionName), data);
            return docRef.id;
        }
    } catch (error) {
        console.error(`Error adding to ${collectionName}:`, error);
        throw error;
    }
}

// Generic Update
export async function updateDocument(collectionName, docId, data) {
    if (!db) throw new Error("Firebase database not initialized.");
    try {
        const docRef = doc(db, collectionName, docId);
        await updateDoc(docRef, data);
        return true;
    } catch (error) {
        console.error(`Error updating document ${docId} in ${collectionName}:`, error);
        throw error;
    }
}

// Generic Delete
export async function deleteDocument(collectionName, docId) {
    if (!db) throw new Error("Firebase database not initialized.");
    try {
        const docRef = doc(db, collectionName, docId);
        await deleteDoc(docRef);
        return true;
    } catch (error) {
        console.error(`Error deleting document ${docId} in ${collectionName}:`, error);
        throw error;
    }
}
