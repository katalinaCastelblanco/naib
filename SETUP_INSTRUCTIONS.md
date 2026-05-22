# Setup Instructions - Simple Authentication

## ⚠️ IMPORTANT: Next Steps Required

The authentication system has been successfully migrated from OAuth to simple username/password authentication. However, **you must complete these steps before the application will work:**

## 🚀 Required Steps (Do This First!)

### Step 1: Install Dependencies
```bash
npm install
```

This will install:
- `bcrypt` - For password hashing
- `passport-local` - For local authentication strategy

### Step 2: Generate Real Password Hashes

The `credentials.json` file currently has placeholder hashes. You **MUST** generate real password hashes:

```bash
npm run hash-password
```

**For each of the 5 users**, run the command and:
1. Enter your desired password
2. Copy the generated hash
3. Replace the placeholder hash in `credentials.json`

**Example:**
```bash
$ npm run hash-password

=== Password Hashing Utility ===

Enter password to hash: MySecurePassword123!

✓ Password hashed successfully!

Hashed password:
$2b$10$XYZ123...ABC789

Copy this hash to your credentials.json file.
```

Then update `credentials.json`:
```json
{
  "username": "admin",
  "password": "$2b$10$XYZ123...ABC789",  // ← Paste the hash here
  ...
}
```

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
*** Simple Auth Initialized ***
Loaded 5 users from credentials file
Server running on port 8080
```

### Step 4: Test Login

**Using cURL:**
```bash
curl -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"YourPassword"}' \
  -v
```

**Using your frontend:**
```javascript
fetch('/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'admin',
    password: 'YourPassword'
  }),
  credentials: 'include'
})
```

---

## 📋 What Was Changed

### New Files Created
1. ✅ `credentials.json` - User credentials (5 sample users)
2. ✅ `credentials.json.template` - Template for reference
3. ✅ `scripts/hash-password.mjs` - Password hashing utility
4. ✅ `src/server/app_modules/simple-auth.js` - New authentication module
5. ✅ `MIGRATION.md` - Complete migration documentation
6. ✅ `AUTH_README.md` - Quick reference guide
7. ✅ `SETUP_INSTRUCTIONS.md` - This file

### Modified Files
1. ✅ `package.json` - Added bcrypt and passport-local dependencies
2. ✅ `src/server/index.mjs` - Replaced ibmId with simpleAuth
3. ✅ `src/server/app_modules/user.js` - Updated to support both OAuth and simple auth
4. ✅ `src/server/app_modules/env.js` - Added simple auth configuration
5. ✅ `.gitignore` - Excluded credentials.json from git

### Deprecated Files (Kept for Reference)
- `src/server/app_modules/ibmid.js` - Old OAuth module (not used anymore)

---

## 👥 Default Users

The system includes 5 sample users. **Set passwords for each:**

| Username | Name | Email | UID |
|----------|------|-------|-----|
| admin | Admin User | admin@company.com | admin-001 |
| user1 | John Doe | john.doe@company.com | user-001 |
| user2 | Jane Smith | jane.smith@company.com | user-002 |
| user3 | Michael Johnson | michael.johnson@company.com | user-003 |
| user4 | Sarah Williams | sarah.williams@company.com | user-004 |

---

## 🔒 Security Notes

✅ **Implemented:**
- Bcrypt password hashing (10 rounds)
- Session-based authentication
- Credentials file excluded from git
- HTTPS support (existing SSL certs)

⚠️ **Important:**
- Change all default passwords before deployment
- Keep `credentials.json` secure and backed up
- Use strong passwords (min 12 characters, mixed case, numbers, symbols)
- Consider implementing rate limiting for production

---

## 🧪 Testing Checklist

After setup, verify:

- [ ] `npm install` completes successfully
- [ ] All 5 users have real password hashes in credentials.json
- [ ] Server starts without errors
- [ ] Can login with valid credentials
- [ ] Cannot login with invalid credentials
- [ ] `/api/verify` returns user info
- [ ] `/api/profile` returns user profile
- [ ] `/api/logout` destroys session
- [ ] Session persists across requests
- [ ] Frontend works without changes

---

## 📚 Documentation

- **Quick Start:** [AUTH_README.md](AUTH_README.md)
- **Complete Guide:** [MIGRATION.md](MIGRATION.md)
- **This File:** Setup instructions and next steps

---

## 🆘 Troubleshooting

### Error: "Credentials file not found or invalid"
**Solution:** Ensure `credentials.json` exists in project root
```bash
ls -la credentials.json
```

### Error: "Invalid credentials" (but password is correct)
**Solution:** Regenerate password hash
```bash
npm run hash-password
# Copy new hash to credentials.json
```

### Server won't start
**Solution:** Check for missing dependencies
```bash
npm install
```

### Frontend shows "Unauthorized"
**Solution:** Ensure cookies are enabled and `credentials: 'include'` is set in fetch requests

---

## 🎯 Summary

✅ **Migration Complete**
- OAuth replaced with simple username/password authentication
- No frontend changes required
- All API endpoints maintain same behavior
- Ready for isolated/offline deployment

🔧 **Action Required**
1. Run `npm install`
2. Generate password hashes for all 5 users
3. Update `credentials.json` with real hashes
4. Test login functionality
5. Deploy to isolated environment

📖 **Need Help?**
- See [MIGRATION.md](MIGRATION.md) for detailed documentation
- See [AUTH_README.md](AUTH_README.md) for quick reference
- Check troubleshooting section above

---

## 🚀 Ready to Deploy?

Once you've completed the required steps above:

1. ✅ Dependencies installed
2. ✅ Password hashes generated
3. ✅ Login tested successfully
4. ✅ All endpoints working

Your application is ready for deployment in an isolated environment with no internet dependency!