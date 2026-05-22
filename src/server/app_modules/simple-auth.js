import passport from 'passport';
import session from 'express-session';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';

import VARS from './env.js';
import { userManager } from './user.js';
import MemoryStore from 'memorystore';
const SessionStore = MemoryStore(session);

class SimpleAuth {
  credentials = null;

  #getRequestBaseUrl(req) {
    const forwardedProto = req.headers['x-forwarded-proto'];
    const protocol = (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto)?.split(',')[0]?.trim() || req.protocol;
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    return `${protocol}://${host}`;
  }

  #getSafeRedirectUrl(req, fallback = VARS.APP_URL) {
    const requestedRedirect = req.query.redirect_url;
    const referer = req.header('Referer');

    if (requestedRedirect) {
      try {
        const redirectUrl = new URL(requestedRedirect);
        const requestBaseUrl = this.#getRequestBaseUrl(req);
        const requestOrigin = new URL(requestBaseUrl).origin;
        if (redirectUrl.origin === requestOrigin || redirectUrl.origin === VARS.APP_URL) {
          return redirectUrl.toString();
        }
      } catch (error) {
        console.warn('### INVALID REDIRECT URL ###', requestedRedirect);
      }
    }

    if (referer) {
      return referer;
    }

    return fallback;
  }

  async init(app) {
    // Load credentials file
    this.#loadCredentials();

    // Memory Session
    console.log('### Using Memory as the Session Store ###');
    app.set('trust proxy', 1);

    app.use(session({
      cookie: {
        maxAge: VARS.SESSION_AGE,
        path: VARS.SESSION_COOKIE_PATH,
        httpOnly: true,
        secure: VARS.COOKIE_SECURE,
        sameSite: VARS.COOKIE_SAMESITE
      },
      store: new SessionStore({ checkPeriod: VARS.SESSION_AGE }),
      resave: true,
      saveUninitialized: true,
      secret: VARS.SESSION_SECRET
    }));

    app.use(passport.initialize());
    app.use(passport.session());
    app.use(userManager);

    // Configure passport local strategy
    const strategy = new LocalStrategy(
      {
        usernameField: 'username',
        passwordField: 'password'
      },
      async (username, password, done) => {
        try {
          const user = await this.#validateCredentials(username, password);
          if (user) {
            // Add expiry time to match OAuth structure
            user.expires_at = this.#getExpiryTime();
            return done(null, user);
          }
          return done(null, false, { message: 'Invalid credentials' });
        } catch (error) {
          return done(error);
        }
      }
    );

    passport.serializeUser((user, cb) => {
      process.nextTick(() => {
        return cb(null, user);
      });
    });

    passport.deserializeUser((user, cb) => {
      process.nextTick(() => {
        return cb(null, user);
      });
    });

    passport.use('simple-auth', strategy);

    // Register routes
    app.post('/api/login', this.#loginPost());
    app.get('/api/login', this.#loginGet());
    app.get('/api/logout', this.#logout());
    app.get('/api/verify', this.#verify());
    app.get('/api/profile', this.#profile());
  }

  #loadCredentials() {
    try {
      const credentialsPath = path.resolve(VARS.CREDENTIALS_FILE);
      console.log(`### Loading credentials from: ${credentialsPath} ###`);
      
      // Check if file exists
      if (!fs.existsSync(credentialsPath)) {
        throw new Error(`Credentials file not found at: ${credentialsPath}`);
      }
      
      const data = fs.readFileSync(credentialsPath, 'utf8');
      this.credentials = JSON.parse(data);
      
      // Validate credentials structure
      if (!this.credentials || !Array.isArray(this.credentials.users)) {
        throw new Error('Invalid credentials file format. Expected { users: [...] }');
      }
      
      if (this.credentials.users.length === 0) {
        throw new Error('No users found in credentials file');
      }
      
      console.log(`### Successfully loaded ${this.credentials.users.length} users from credentials file ###`);
    } catch (error) {
      console.error('### ERROR: Failed to load credentials file ###');
      console.error(`Attempted path: ${VARS.CREDENTIALS_FILE}`);
      console.error(`Resolved path: ${path.resolve(VARS.CREDENTIALS_FILE)}`);
      console.error(`Current working directory: ${process.cwd()}`);
      console.error(`Error: ${error.message}`);
      console.error('\nTroubleshooting:');
      console.error('1. Ensure credentials.json exists in the application root');
      console.error('2. Check CREDENTIALS_FILE environment variable');
      console.error('3. Verify file has correct JSON format with users array');
      console.error('4. Use scripts/hash-password.mjs to generate password hashes');
      throw new Error(`Credentials initialization failed: ${error.message}`);
    }
  }

  async #validateCredentials(username, password) {
    if (!this.credentials || !this.credentials.users) {
      return null;
    }

    const user = this.credentials.users.find(u => u.username === username);
    if (!user) {
      return null;
    }

    try {
      const isValid = await bcrypt.compare(password, user.password);
      if (isValid) {
        // Return user without password
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
    } catch (error) {
      console.error('### Password comparison error ###', error);
    }

    return null;
  }

  #loginPost() {
    return (req, res, next) => {
      console.log('### LOGIN POST ###');
      
      passport.authenticate('simple-auth', (err, user, info) => {
        if (err) {
          console.error('### LOGIN ERROR ###', err);
          return res.status(500).json({ 
            status: 'error',
            message: 'Authentication error',
            error: err.message 
          });
        }

        if (!user) {
          console.log('### LOGIN FAILED: Invalid credentials ###');
          return res.status(401).json({ 
            status: 'error',
            message: info?.message || 'Invalid credentials' 
          });
        }

        req.logIn(user, (loginErr) => {
          if (loginErr) {
            console.error('### LOGIN ERROR ###', loginErr);
            return res.status(500).json({ 
              status: 'error',
              message: 'Login error',
              error: loginErr.message 
            });
          }

          console.log(`### LOGIN SUCCESS: ${user.email} ###`);
          
          // Return user info in response (matching OAuth behavior)
          return res.json({
            status: 'success',
            message: 'Login successful',
            user: {
              first_name: user.first_name,
              last_name: user.last_name,
              name: user.name,
              email: user.email,
              uid: user.uid,
              authorized: true
            }
          });
        });
      })(req, res, next);
    };
  }

  #loginGet() {
    return (req, res) => {
      console.log('### LOGIN GET ###');
      
      // Check if already authenticated
      if (req.isAuthenticated()) {
        const redirectUrl = this.#getSafeRedirectUrl(req, this.#getRequestBaseUrl(req));
        return res.redirect(redirectUrl);
      }

      // If username and password provided in query params (for compatibility)
      if (req.query.username && req.query.password) {
        // Convert to POST-like request
        req.body = {
          username: req.query.username,
          password: req.query.password
        };
        return this.#loginPost()(req, res, () => {});
      }

      // Otherwise, redirect to login page or return error
      const redirectUrl = this.#getSafeRedirectUrl(req, VARS.AUTH_FAILURE_URL);
      return res.redirect(redirectUrl);
    };
  }

  #logout() {
    return (req, res) => {
      const { redirect = false } = req.query;
      const isRedirect = (redirect === 'true' || redirect === true);
      const redirectUrl = this.#getSafeRedirectUrl(req, this.#getRequestBaseUrl(req));
      
      return this.logout(req, res, (error) => {
        if (error) {
          console.error('### LOGOUT CALLBACK ERROR ###', error);
          if (isRedirect) {
            return res.redirect(VARS.AUTH_FAILURE_URL);
          }
          return res.status(400).json({ 
            status: 'error',
            message: 'Logout error',
            redirect_url: VARS.AUTH_FAILURE_URL 
          });
        }
        
        if (isRedirect) {
          return res.redirect(redirectUrl);
        }
        return res.json({ 
          status: 'success',
          message: 'Logout successful',
          redirect_url: redirectUrl 
        });
      });
    };
  }

  #verify() {
    return (req, res) => {
      // Return user info from session (set by userManager middleware)
      return res.json(res.locals.user);
    };
  }

  #profile() {
    return (req, res) => {
      try {
        if (req.isAuthenticated() && req.user) {
          // Set global uid for compatibility with existing code
          global.uid = req.user.uid;
          
          // Return user profile (matching OAuth structure)
          return res.json({
            uid: req.user.uid,
            emailAddress: req.user.email,
            firstName: req.user.first_name,
            lastName: req.user.last_name,
            displayName: req.user.name,
            name: req.user.name,
            email: req.user.email,
            given_name: req.user.first_name,
            family_name: req.user.last_name
          });
        }
        
        return res.status(403).json({ 
          status: 'error',
          message: 'Access denied' 
        });
      } catch (error) {
        console.error('### PROFILE ERROR ###', error);
        return res.status(403).json({ 
          status: 'error',
          message: 'Access denied' 
        });
      }
    };
  }

  /**
   * Calculate expiry time
   * 
   * @returns {Number} Returns expiry time (ms)
   */
  #getExpiryTime() {
    return Math.round((new Date().getTime() + VARS.SESSION_AGE) / 1000);
  }

  authenticate(req, res, next) {
    const { authorized } = res.locals.user;
    if (req.isAuthenticated() && authorized) {
      return next();
    }
    return res.status(401).json({ 
      status: 'error',
      message: 'Unauthorized' 
    });
  }

  logout(req, res, callback) {
    return req.logOut((logoutError) => {
      if (logoutError) {
        console.error('### LOGOUT CALLBACK ERROR ###', logoutError);
        return callback(logoutError);
      }
      
      try {
        // Clear cookie with same options as when it was set
        // This is critical for production with secure cookies and sameSite=none
        res.clearCookie('connect.sid', {
          path: VARS.SESSION_COOKIE_PATH,
          secure: VARS.COOKIE_SECURE,
          sameSite: VARS.COOKIE_SAMESITE,
          httpOnly: true
        });
        console.log('### COOKIE CLEARED WITH OPTIONS ###', {
          path: VARS.SESSION_COOKIE_PATH,
          secure: VARS.COOKIE_SECURE,
          sameSite: VARS.COOKIE_SAMESITE
        });
      } catch (error) {
        console.error('### CLEAR COOKIE ERROR ###', error);
      }
      
      return req.session.destroy((sessionError) => {
        if (sessionError) {
          console.error('### SESSION DESTROY CALLBACK ERROR ###', sessionError);
          return callback(sessionError);
        }
        console.log('### LOGOUT SUCCESSFULLY ###');
        return callback(null);
      });
    });
  }
}

export const simpleAuth = new SimpleAuth();

// Made with Bob
