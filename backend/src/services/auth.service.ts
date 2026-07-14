import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/apiError';
import { comparePassword, hashPassword } from '../utils/password';
import {
  hashToken,
  newTokenId,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  durationToMs,
} from '../utils/jwt';
import { env } from '../config/env';
import { Role } from '@prisma/client';

const publicUser = (u: {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
}) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  isActive: u.isActive,
  createdAt: u.createdAt,
});

async function issueTokenPair(userId: string, role: Role, email: string) {
  const accessToken = signAccessToken({ sub: userId, role, email });

  const jti = newTokenId();
  const refreshToken = signRefreshToken({ sub: userId, jti });

  await prisma.refreshToken.create({
    data: {
      id: jti,
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + durationToMs(env.jwt.refreshExpiresIn)),
    },
  });

  return { accessToken, refreshToken };
}

export const authService = {
  async register(input: { name: string; email: string; password: string }) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw ApiError.conflict('An account with this email already exists');

    const passwordHash = await hashPassword(input.password);
    // First registered user becomes admin so the system is bootstrappable; everyone after is a team_member by default.
    const userCount = await prisma.user.count();
    const role: Role = userCount === 0 ? Role.admin : Role.team_member;

    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash, role },
    });

    const tokens = await issueTokenPair(user.id, user.role, user.email);
    return { user: publicUser(user), ...tokens };
  },

  async login(input: { email: string; password: string }) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw ApiError.unauthorized('Invalid email or password');
    if (!user.isActive) throw ApiError.forbidden('This account has been deactivated');

    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) throw ApiError.unauthorized('Invalid email or password');

    const tokens = await issueTokenPair(user.id, user.role, user.email);
    return { user: publicUser(user), ...tokens };
  },

  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }

    const stored = await prisma.refreshToken.findUnique({ where: { id: payload.jti } });
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw ApiError.unauthorized('Refresh token has been revoked or expired');
    }
    if (stored.tokenHash !== hashToken(refreshToken)) {
      throw ApiError.unauthorized('Refresh token mismatch');
    }

    const user = await prisma.user.findUnique({ where: { id: stored.userId } });
    if (!user || !user.isActive) throw ApiError.unauthorized('Account is not available');

    // Rotate: revoke the old token, issue a new pair.
    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });
    const tokens = await issueTokenPair(user.id, user.role, user.email);
    return { user: publicUser(user), ...tokens };
  },

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    try {
      const payload = verifyRefreshToken(refreshToken);
      await prisma.refreshToken.updateMany({
        where: { id: payload.jti },
        data: { revoked: true },
      });
    } catch {
      // Token already invalid/expired — nothing to revoke, logout still succeeds.
    }
  },
};
