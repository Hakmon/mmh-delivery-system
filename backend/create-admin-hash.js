import bcrypt from 'bcrypt';

const password = 'admin123';
bcrypt.hash(password, 10).then(hash => {
  console.log('\n=== COPY THIS HASH ===');
  console.log(hash);
  console.log('======================\n');
  process.exit();
});