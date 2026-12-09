import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth-crypto';

const globalForBootstrap = globalThis as unknown as {
  superAdminSeedPromise?: Promise<void>;
};

async function seedSuperAdminIfMissing(): Promise<void> {
  const email = (process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || '';

  if (!email || !password) {
    return;
  }

  const username = (process.env.SUPER_ADMIN_USERNAME || 'SUPERADMIN').trim().toUpperCase();
  const name = (process.env.SUPER_ADMIN_NAME || 'Regards Tech Super Admin').trim();

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { username }, { role: 'SUPERADMIN' }],
    },
    select: { id: true },
  });

  if (existing) {
    return;
  }

  await prisma.user.create({
    data: {
      username,
      email,
      name,
      passwordHash: hashPassword(password),
      role: 'SUPERADMIN',
      roleName: 'System Super Admin',
      factory: 'Regards Fashion Ltd.',
      isActive: true,
    },
  });

  console.log(`[bootstrap] Auto-seeded SUPERADMIN user (${email})`);
}

/**
 * Ensures the Super Admin defined in .env exists in the database.
 * Safe to call multiple times; runs once per server process.
 */
export async function ensureSuperAdmin(): Promise<void> {
  if (!globalForBootstrap.superAdminSeedPromise) {
    globalForBootstrap.superAdminSeedPromise = seedSuperAdminIfMissing().catch((err) => {
      // Reset promise on failure so a subsequent request can retry
      globalForBootstrap.superAdminSeedPromise = undefined;
      console.error('[bootstrap] Failed to auto-seed SUPERADMIN:', err);
    });
  }
  await globalForBootstrap.superAdminSeedPromise;
}
