/**
 * Creates the wedding record and the first admin account. Safe to run more than once.
 * Reads ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME (and optional ADMIN_PHONE, WEDDING_NAME,
 * WEDDING_START_DATE) from the .env file. Run: npm run seed:admin --workspace @triyugi/api
 */
import * as argon2 from 'argon2';
import { connectDb, disconnectDb } from '@triyugi/db';
import { normalizePhone, passwordSchema } from '@triyugi/shared';
import { Users, Weddings } from '../database/models';

function fail(message: string): never {
  console.error(`\nSeed failed: ${message}\n`);
  process.exit(1);
}

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Admin';
  const phoneInput = process.env.ADMIN_PHONE?.trim();

  if (!uri) fail('MONGODB_URI is not set in .env');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Set a valid ADMIN_EMAIL in .env');
  if (!password) fail('Set ADMIN_PASSWORD in .env');
  const strength = passwordSchema.safeParse(password);
  if (!strength.success) fail(`ADMIN_PASSWORD: ${strength.error.issues.map((i) => i.message).join(', ')}`);

  let phone: string | undefined;
  if (phoneInput) {
    phone = normalizePhone(phoneInput) ?? undefined;
    if (!phone) fail('ADMIN_PHONE is not a valid mobile number');
  }

  await connectDb(uri);
  try {
    if (!(await Weddings.findOne({}).lean())) {
      const start = process.env.WEDDING_START_DATE ? new Date(process.env.WEDDING_START_DATE) : new Date();
      await Weddings.create({
        name: process.env.WEDDING_NAME?.trim() || 'Triyugi Narayan Mohotsav',
        startDate: Number.isNaN(start.getTime()) ? new Date() : start,
        currency: 'INR',
        defaultLanguage: 'en',
      });
      console.log('Created the wedding record.');
    }

    if (await Users.findOne({ role: 'admin' }).lean()) {
      console.log('An admin account already exists. Nothing to do.');
      return;
    }

    await Users.create({
      name,
      email,
      phone,
      passwordHash: await argon2.hash(password),
      role: 'admin',
      status: 'active',
      language: 'en',
    });
    console.log(`Admin account created for ${email}. You can log in now.`);
  } finally {
    await disconnectDb();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
