const bcrypt = require('bcrypt');
require('dotenv').config();
const pool = require('./pool');

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@campusdesk.edu',
    password: 'password123',
    role: 'admin',
  },
  {
    name: 'Maintenance Staff',
    email: 'staff@campusdesk.edu',
    password: 'password123',
    role: 'staff',
  },
  {
    name: 'Student User',
    email: 'student@campusdesk.edu',
    password: 'password123',
    role: 'student',
  },
];

async function seed() {
  try {
    for (const user of seedUsers) {
      const [existing] = await pool.query(
        'SELECT id FROM users WHERE email = ?',
        [user.email]
      );

      if (existing.length > 0) {
        console.log(`Skipped existing user: ${user.email} (${user.role})`);
        continue;
      }

      const passwordHash = await bcrypt.hash(user.password, 10);
      await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [user.name, user.email, passwordHash, user.role]
      );
      console.log(`Seeded user: ${user.email} (${user.role})`);
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
