// firebase.js (or whatever this file is named)

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAzZXiXunAE3_znMVH7o_lj4hH1Ob2KEWk",
  authDomain: "lawyer-hiring-app-b3415.firebaseapp.com",
  projectId: "lawyer-hiring-app-b3415",
  storageBucket: "lawyer-hiring-app-b3415.firebasestorage.app",
  messagingSenderId: "815352042500",
  appId: "1:815352042500:web:395555ef16b23003a45151",
};

// Prevent Firebase from initializing twice (Next.js fix)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// ✅ EXPORT THESE (VERY IMPORTANT)
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Admin Email (hardcoded in Flutter app)
export const ADMIN_EMAIL = "admin@gmail.com";

// Collections
export const COLLECTIONS = {
  LAWYERS_LICENSE: "LawyersLicense",
  LAWYERS: "Lawyers",
  LAWYERS_NOTIFICATIONS: "LawyersNotifications",
  USERS: "Users",
};

// Verification Status
export const VERIFICATION_STATUS = {
  NOT_VERIFIED: "Not Verified",
  SUBMITTED: "Submitted",
  VERIFIED: "Verified",
};

export default app;
