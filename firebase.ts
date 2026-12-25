import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

/* CRITICAL: Pass firestoreDatabaseId explicitly — never rely on (default). */
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

// Blueprint-synchronized validation constants (mirrors firebase-blueprint.json & firestore.rules)
export const VALID_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const HTTPS_URL_PATTERN = /^$|^https:\/\/.*$/;

export const MAX_DISPLAY_NAME_LENGTH = 120;
export const MAX_PHOTO_URL_LENGTH = 512;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_BROADCAST_MESSAGE_LENGTH = 500;

export const RADAR_FREQ_OPTIONS = ['1.257 GHz', '3.200 GHz', '5.405 GHz'] as const;
export type RadarFreqOption = (typeof RADAR_FREQ_OPTIONS)[number];

export const VOICE_DIALECT_OPTIONS = [
  'Marwari / Hindi',
  'Mewari / Hindi',
  'Gujarati Border',
  'English Diagnostic',
] as const;
export type VoiceDialectOption = (typeof VOICE_DIALECT_OPTIONS)[number];

export const BROADCAST_DIALECT_OPTIONS = ['Marwari', 'Mewari', 'Dhundhari', 'Hindi'] as const;
export type BroadcastDialectOption = (typeof BROADCAST_DIALECT_OPTIONS)[number];
