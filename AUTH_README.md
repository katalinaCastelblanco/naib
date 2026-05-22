# Simple Authentication System

## Quick Start

This application now uses a simple username/password authentication system instead of OAuth, making it suitable for isolated/offline environments.

## Setup (3 Steps)

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Credentials File
```bash
cp credentials.json.template credentials.json
```

### 3. Set Passwords
```bash
npm run hash-password
```

Copy the generated hash to `credentials.json` for each user.

## Login

### Via API (Frontend)
```javascript
fetch('/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'admin',
    password: 'your-password'
  }),
  credentials: 'include'
})
```

### Via cURL (Testing)
```bash
curl -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your-password"}' \
  -c cookies.txt
```

## Default Users

The template includes 5 users (you must set passwords):
- `admin` - Admin User
- `user1` - John Doe
- `user2` - Jane Smith
- `user3` - Michael Johnson
- `user4` - Sarah Williams

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/login` | POST | Login with username/password |
| `/api/logout` | GET | Logout and destroy session |
| `/api/verify` | GET | Get current user info |
| `/api/profile` | GET | Get detailed user profile |

## Security

✅ Bcrypt password hashing (10 rounds)  
✅ Session-based authentication  
✅ HTTPS support  
✅ Credentials excluded from git  

## Adding Users

1. Generate password hash:
```bash
npm run hash-password
```

2. Add to `credentials.json`:
```json
{
  "username": "newuser",
  "password": "$2b$10$generated_hash",
  "first_name": "New",
  "last_name": "User",
  "name": "New User",
  "email": "newuser@company.com",
  "uid": "user-new"
}
```

3. Restart server

## Troubleshooting

**Can't login?**
- Verify credentials.json exists
- Check password hash is correct
- Ensure username matches exactly

**Session not persisting?**
- Check cookies are enabled
- Verify `credentials: 'include'` in fetch requests
- Check SESSION_SECRET in .env

## Full Documentation

See [MIGRATION.md](MIGRATION.md) for complete documentation.

## Environment Variables

```env
# Optional - defaults shown
CREDENTIALS_FILE=./credentials.json
AUTH_FAILURE_URL=https://localhost:8080?auth-error
SESSION_AGE=64800000
SESSION_SECRET=ibm-bian-secret
```

## Files

- `credentials.json` - User credentials (create from template)
- `credentials.json.template` - Template with 5 sample users
- `scripts/hash-password.mjs` - Password hashing utility
- `src/server/app_modules/simple-auth.js` - Authentication module
- `MIGRATION.md` - Complete migration guide