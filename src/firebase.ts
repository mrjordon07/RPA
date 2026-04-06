import { initializeApp, getApp, getApps, deleteApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

// Default configuration with placeholders
const placeholderConfig = {
  apiKey: "PLACEHOLDER",
  authDomain: "PLACEHOLDER",
  projectId: "PLACEHOLDER",
  storageBucket: "PLACEHOLDER",
  messagingSenderId: "PLACEHOLDER",
  appId: "PLACEHOLDER",
  firestoreDatabaseId: "(default)"
};

// Function to check if a config is valid (not placeholders)
const isValidConfig = (config: any) => {
  return config && config.apiKey && config.apiKey !== 'PLACEHOLDER' && config.apiKey !== 'AI_STUDIO_PLACEHOLDER';
};

// Initialize with placeholders initially to prevent build/runtime crashes
let app = getApps().length === 0 ? initializeApp(placeholderConfig) : getApp();
export let auth = getAuth(app);
// @ts-ignore
export let db = getFirestore(app, placeholderConfig.firestoreDatabaseId || '(default)');

// Export a flag to check if the real config is loaded
export let isFirebaseConfigReady = false;

// Callbacks for when config is ready
const configReadyCallbacks: (() => void)[] = [];
export const onFirebaseConfigReady = (callback: () => void) => {
  if (isFirebaseConfigReady) {
    callback();
  } else {
    configReadyCallbacks.push(callback);
  }
};

// Attempt to load the real config
const loadRealConfig = async () => {
  try {
    // @ts-ignore
    const config = await import('@/firebase-applet-config.json');
    const realConfig = config.default || config;
    if (isValidConfig(realConfig)) {
      // Re-initialize the default app with real config
      if (getApps().length > 0) {
        await deleteApp(app);
      }
      app = initializeApp(realConfig);
      auth = getAuth(app);
      db = getFirestore(app, realConfig.firestoreDatabaseId || '(default)');
      
      isFirebaseConfigReady = true;
      console.log('Firebase initialized with real configuration.');
      
      // Notify callbacks
      configReadyCallbacks.forEach(cb => cb());
      
      testConnection();
    }
  } catch (e) {
    console.warn('Firebase configuration not yet available.');
  }
};

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Firestore connection verified successfully.');
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    }
    // Skip logging for other errors, as this is simply a connection test.
  }
}

loadRealConfig();

export default app;
