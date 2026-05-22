import { config } from 'dotenv';
config();

const preProcessor = {
  getPort: () => {
    return process.env.PORT ? parseInt(process.env.PORT) : 8080;
  },
  getAddress: () => {
    let address = process.env.APP_ADDRESS || (process.env.NODE_ENV === 'production'
      ? 'https://bisg-bcc-backend.1zwrjp4gczkx.us-south.codeengine.appdomain.cloud'
      : 'https://localhost:8080');
    // Make sure there is no slash tail
    while (address.endsWith('/')) {
      address = address.substring(0, address.length - 1);
    }
    return address;
  },
  getAppUrl: () => {
    return `${preProcessor.getAddress()}`;
  },
};

const APP_URL = preProcessor.getAppUrl();

const VARS = {
  APP_NAME: process.env.APP_NAME || 'IBM BIAN',
  PORT: process.env.PORT || 8080,
  // Simple Auth (replaces SSO)
  CREDENTIALS_FILE: process.env.CREDENTIALS_FILE || './credentials.json',
  AUTH_FAILURE_URL: process.env.AUTH_FAILURE_URL || `${APP_URL}?auth-error`,
  // SSO (deprecated - kept for backward compatibility)
  SSO_CLIENT_ID : process.env.SSO_CLIENT_ID || '',
  SSO_CLIENT_SECRET : process.env.SSO_CLIENT_SECRET || '',
  SSO_DISCOVERY_URL : process.env.SSO_DISCOVERY_URL ? process.env.SSO_DISCOVERY_URL : '',
  SSO_CALLBACK_URL : `${APP_URL}/api/auth/sso/callback`,
  SSO_FAILURE_URL: process.env.SSO_FAILURE_URL || `${APP_URL}?auth-error`,
  SSO_LOGOUT_URL: process.env.SSO_LOGOUT_URL || '',
  // COS
  COS_ENDPOINT : process.env.COS_ENDPOINT || '',
  COS_APIKEY_ID : process.env.COS_APIKEY_ID || '',
  COS_SERVICE_INSTANCE_ID : process.env.COS_SERVICE_INSTANCE_ID || '',
  ACCESS_KEY_ID : process.env.ACCESS_KEY_ID || '',
  SECRET_ACCESS_KEY : process.env.SECRET_ACCESS_KEY || '',
  USE_COS : process.env.USE_COS || '',
  // Session
  SESSION_AGE: process.env.SESSION_AGE ? Number(process.env.SESSION_AGE) : 64800000,
  SESSION_SECRET: process.env.SESSION_SECRET || 'ibm-bian-secret',
  SESSION_COOKIE_PATH: process.env.SESSION_COOKIE_PATH || '/',
  COOKIE_SECURE: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : true,
  COOKIE_SAMESITE: process.env.COOKIE_SAMESITE || 'none',
  REDIS_URL: process.env.REDIS_URL ? process.env.REDIS_URL : '',
  REDIS_SSL: process.env.REDIS_SSL ? process.env.REDIS_SSL === 'true' : true,
  // PlantUML & GraphViz Configuration
  GRAPHVIZ_DOT: process.env.GRAPHVIZ_DOT || '',
  IMAGE_FORMAT: process.env.IMAGE_FORMAT || 'svg',
  PLANTUML_LIMIT_SIZE: process.env.PLANTUML_LIMIT_SIZE || '8192',
  APP_URL,
};

export default VARS;
