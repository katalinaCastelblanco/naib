import bcrypt from 'bcrypt';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const SALT_ROUNDS = 10;

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function hashPassword() {
  console.log('\n=== Password Hashing Utility ===\n');
  
  const password = await question('Enter password to hash: ');
  
  if (!password) {
    console.error('Error: Password cannot be empty');
    rl.close();
    return;
  }
  
  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    console.log('\n✓ Password hashed successfully!\n');
    console.log('Hashed password:');
    console.log(hash);
    console.log('\nCopy this hash to your credentials.json file.\n');
  } catch (error) {
    console.error('Error hashing password:', error.message);
  }
  
  rl.close();
}

hashPassword();

// Made with Bob
