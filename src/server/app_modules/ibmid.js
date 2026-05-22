import passport from 'passport';
import session from 'express-session';
import { Issuer, Strategy } from 'openid-client';

import VARS from './env.js';
import { userManager } from './user.js';
import MemoryStore from 'memorystore';
const SessionStore = MemoryStore(session);

class IBMId {
  client = null;

  async init(app) {
    // Memory Session
    console.log('### Using Memory as the Session Store ###');
    app.use(session({
      cookie: { maxAge: VARS.SESSION_AGE, path: VARS.SESSION_COOKIE_PATH },
      store: new SessionStore({ checkPeriod: VARS.SESSION_AGE }),
      resave: true,
      saveUninitialized: true,
      secret: VARS.SESSION_SECRET
    }));

    app.use(passport.initialize());
    app.use(passport.session());
    app.use(userManager);
    if(!VARS.SSO_CLIENT_ID || !VARS.SSO_CLIENT_SECRET) {
      throw new Error('IBM BIAN SSO Client ID or Client Secret is not configured');
    }

    const { Client } = await Issuer.discover(VARS.SSO_DISCOVERY_URL);
    this.client = new Client({
      client_id: VARS.SSO_CLIENT_ID,
      client_secret: VARS.SSO_CLIENT_SECRET,
      redirect_uris: [ VARS.SSO_CALLBACK_URL ],
      response_types: [ 'code' ],
    });

    const strategy = new Strategy({ client: this.client }, (token, user, done) => {
      user.expires_at = this.#getExpiryTime();
      return done(null, { data: user, token });
    });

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
    passport.use('ibm-bian', strategy);

    app.get(`/api/login`, this.#login())
    app.get(`/api/auth/sso/callback`, this.#callback())
    app.get(`/api/logout`, this.#logout())
    app.get(`/api/verify`, this.#verify())
    app.get(`/api/profile`, this.#profile())
  }

  #login() {
    return (req, res, next) => {
      console.log('### LOGIN ###');
      let redirectUrl = req.header('Referer') ? req.header('Referer') : VARS.APP_URL;
      if(req.query.redirect_url) {
        redirectUrl = req.query.redirect_url;
      }
      console.log('### FINAL REDIRECT URL ###');
      req.session.originalUrl = redirectUrl;
      try {
        return passport.authenticate('ibm-bian', {
          successRedirect: redirectUrl,
          failureRedirect: VARS.SSO_FAILURE_URL,
        })(req, res, next);
      }
      catch(error) {
        console.error('### LOGIN ERROR ###');
        console.error(error);
        return res.redirect(VARS.SSO_FAILURE_URL);
      }
    };
  }

  #callback() {
    return (req, res, next) => {
      console.log('### CALLBACK ###');
      const redirectUrl = req.session.originalUrl ? req.session.originalUrl : VARS.APP_URL;
      try {
        return passport.authenticate('ibm-bian', {
          successRedirect: redirectUrl,
          failureRedirect: VARS.SSO_FAILURE_URL,
        }, (err, user, _info) => {
          if(err) {
            console.error('### PASSPORT CALLBACK ERROR ###');
            console.error(err.message);
            return res.redirect(VARS.SSO_FAILURE_URL);
          }
          if(
            Object.hasOwn(user, 'data') && 
            Object.hasOwn(user.data, 'emailAddress')
          ) {
            return req.logIn(user, (error) => {
              if(error) {
                console.error('### LOGIIN ERROR ###');
                return res.redirect(VARS.SSO_FAILURE_URL);
              }
              console.log(`### LOGIIN SUCCESS: ${user.data.emailAddress} ###`);
              return res.redirect(redirectUrl);
            });
          }
          console.error('### CALLBACK USER DATA ERROR ###');
          return res.redirect(VARS.SSO_FAILURE_URL);
        })(req, res, next);
      }
      catch(error) {
        console.error('### CALLBACK ERROR ###');
        console.error(error);
        return res.redirect(VARS.SSO_FAILURE_URL);
      }
    };
  }

  #logout() {
    return ((req, res) => {
      const { redirect = false } = req.query;
      const isRedirect = (redirect === 'true' || redirect === true);
      const redirectUrl = req.header('Referer') ? req.header('Referer') : VARS.APP_URL;
      return this.logout(req, res, (error => {
        if(error) {
          console.error('### LOGOUT CALLBACK ERROR ###');
          console.error(error);
          if(isRedirect)
            return res.redirect(VARS.SSO_FAILURE_URL);
          return res.status(400).send({ redirect_url: VARS.SSO_FAILURE_URL });
        }
        if(isRedirect)
          return res.redirect(redirectUrl);
        return res.send({ redirect_url: redirectUrl });
      }));
    });
  }

  #verify() {
    return (async (req, res, next) => {
      // Your own logic to deal with user info
      return res.send(res.locals.user);
    });
  }

  #profile() {
    return (async (_req, res, next) => {
      try {
        if(this.client) {
          const userinfo = await this.client.userinfo(res.locals.user.access_token);
          global.uid = userinfo.uid
          return res.json(userinfo);
        }
        throw new Error('Invalid client');
      }
      catch(error) {
        return res.status(403).send({ message: 'Access denied' });
      }
    });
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
    if ((req.isAuthenticated() && authorized)) {
      return next();
    }
    return res.status(401).send({ message: 'Unauthorized' });
  }

  logout(req, res, callback) {
    return req.logOut((logoutError) => {
      if(logoutError) {
        console.error('### LOGOUT CALLBACK ERROR ###');
        console.error(logoutError);
        return callback(logoutError);
      }
      try {
        res.clearCookie('connect.sid');
      } catch (error) {
        console.error('### CLEAR COOKIE ERROR ###');
        console.error(logoutError);
      }
      return req.session.destroy((sessionError) => {
        if(sessionError) {
          console.error('### SESSION DESTROY CALLBACK ERROR ###');
          console.error(sessionError);
          return callback(sessionError);
        }
        console.warn('### LOGOUT SUCCESSFULLY ###');
        return callback(null);
      });
    });
  }

}

export const ibmId = new IBMId();
