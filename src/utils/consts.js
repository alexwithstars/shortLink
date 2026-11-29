export const BASE_ROUTES = {
  PING: '/ping',
  APP: '/app',
  ALL: '/all',
  LINK: '/link',
  PASS: '/pass',
  CLICKS: '/clicks',
  ALIASES: '/aliases'
}

export const RESERVED_ROUTES = Object.values(BASE_ROUTES).map(route => route.slice(1))

export const {
  NODE_ENV = 'development',
  AUTH_TOKEN = '',
  MODEL = '',
  MONGO_CONNECT_URI = '',
  PORT = 3000,
  DEBUG = 'n',
  FIREBASE_API_KEY = '',
  FIREBASE_AUTH_DOMAIN = '',
  FIREBASE_PROJECT_ID = '',
  FIREBASE_STORAGE_BUCKET = '',
  FIREBASE_MESSAGING_SENDER_ID = '',
  FIREBASE_APP_ID = '',
  FIREBASE_DATABASE_URL = ''
} = globalThis?.process?.env ?? {}

export const FIREBASE_CONFIG = {
  apiKey: FIREBASE_API_KEY,
  authDomain: FIREBASE_AUTH_DOMAIN,
  projectId: FIREBASE_PROJECT_ID,
  storageBucket: FIREBASE_STORAGE_BUCKET,
  messagingSenderId: FIREBASE_MESSAGING_SENDER_ID,
  appId: FIREBASE_APP_ID,
  databaseURL: FIREBASE_DATABASE_URL
}

export const MODELS_MAP = {
  firebase: './models/firebase/shortener.js',
  mongodb: './models/mongodb/shortener.js'
}

export const PRODUCTION = NODE_ENV === 'production'
export const DEBUG_MODE = DEBUG === 'y' || DEBUG === 'true' || DEBUG === '1'
