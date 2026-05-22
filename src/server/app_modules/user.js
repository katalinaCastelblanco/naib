export const userManager = (req, res, next) => {
  const user = {
    first_name: '',
    last_name: '',
    name: '',
    email: '',
    access_token: '',
    refresh_token: '',
    expires_at: 0,
    authorized: false,
  };

  // Check if user is authenticated
  if (Object.hasOwn(req, 'user') && req.user) {
    // Check for OAuth structure (legacy support)
    if (Object.hasOwn(req.user, 'data') && Object.hasOwn(req.user, 'token')) {
      /** @type {{ data: { firstName: string?, lastName: string?, displayName: string?, cn: string?, name: string?, email: string, given_name: string, family_name: string, expires_at: number } }} */
      const { data: json = { emailAddress: '', firstName: '', given_name: '', lastName: '', family_name: '', displayName: '', cn: '', name: '', expires_at: 0 } } = req.user;
      /** @type {{ token: { access_token: string, refresh_token: string } }} */
      const { token = { access_token: '', refresh_token: '' } } = req.user;

      user.first_name = json.firstName;
      user.last_name = json.lastName;
      user.name = json.displayName;
      // Fallback
      if (user.first_name === '') {
        user.first_name = json.given_name;
      }
      // Fallback
      if (user.last_name === '') {
        user.last_name = json.family_name;
      }

      if (user.name === '') {
        user.name = json.name;
      }

      user.email = json.emailAddress;
      user.access_token = token.access_token;
      user.expires_at = json.expires_at;
      user.refresh_token = token.refresh_token;
      user.authorized = true;
    }
    // Simple auth structure (new)
    else if (Object.hasOwn(req.user, 'first_name') && Object.hasOwn(req.user, 'email')) {
      user.first_name = req.user.first_name || '';
      user.last_name = req.user.last_name || '';
      user.name = req.user.name || `${req.user.first_name} ${req.user.last_name}`.trim();
      user.email = req.user.email || '';
      user.expires_at = req.user.expires_at || 0;
      
      // Generate a session-based access token (for compatibility)
      user.access_token = req.sessionID || '';
      user.refresh_token = '';
      user.authorized = true;
    }
  }
  
  res.locals.user = user;
  return next();
};
