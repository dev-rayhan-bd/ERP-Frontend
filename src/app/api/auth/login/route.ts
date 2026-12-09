import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth-crypto';
import { ensureSuperAdmin } from '@/lib/bootstrap';

export async function POST(req: NextRequest) {
  try {
    await ensureSuperAdmin();

    const body = await req.json().catch(() => null);
    const identifier = String(body?.identifier ?? body?.username ?? '').trim();
    const password = String(body?.password ?? '');

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Email/Username and password are required.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: identifier, mode: 'insensitive' } },
          { username: { equals: identifier, mode: 'insensitive' } },
        ],
      },
    });

    if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid credentials.' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        roleName: user.roleName,
        factory: user.factory,
      },
    });
  } catch (err) {
    console.error('[auth/login] Error:', err);
    return NextResponse.json(
      { error: 'Authentication service error.' },
      { status: 500 }
    );
  }
}
