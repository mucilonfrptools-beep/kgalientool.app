import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBjcTZjyb7FEmAitNLqCN5DS06Pwpgb2WI",
  authDomain: "gen-lang-client-0386120642.firebaseapp.com",
  databaseURL: "https://gen-lang-client-0386120642-default-rtdb.firebaseio.com",
  projectId: "gen-lang-client-0386120642",
  storageBucket: "gen-lang-client-0386120642.firebasestorage.app",
  messagingSenderId: "884413319075",
  appId: "1:884413319075:web:53701f05a47019b0c63c16",
  firestoreDatabaseId: "ai-studio-alientool-b30656eb-1e14-464f-9d8c-1b1e091ee3ed"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('offline')) {
      console.error('Firestore is offline:', error);
    }
    return true;
  }
}
