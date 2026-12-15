
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";

const COOKIE_NAME = "spendly_lock";
const SESSION_DURATION_SECONDS = 12 * 60 * 60;

interface AppLockPayload {
  sub: string;
  purpose: "spendly-app-lock";
  jti: string;
  iat: number;
  exp: number;
}

async function getPasswordHash(): Promise<string> {
  const settings = await prisma.appLockSettings.upsert({
    where: { id: "primary" },
    update: {},
    create: {
      id: "primary",
      passwordHash: env.APP_LOCK_PASSWORD_HASH,
    },
    select: {
      passwordHash: true,
    },
  });

  return settings.passwordHash;
}

export async function verifyPassword(
  password: string,
): Promise<boolean> {
  const hash = await getPasswordHash();

  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<boolean> {
  const currentHash = await getPasswordHash();

  let valid = false;

  try {
    valid = await argon2.verify(currentHash, currentPassword);
  } catch {
    valid = false;
  }

  if (!valid) return false;

  const newHash = await argon2.hash(newPassword);

  await prisma.$transaction([
    prisma.appLockSettings.update({
      where: { id: "primary" },
      data: { passwordHash: newHash },
    }),
    prisma.appLockSession.updateMany({
      where: { revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  return true;
}

export async function createSession(): Promise<string> {
  const tokenId = randomUUID();

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_SECONDS * 1000,
  );

  await prisma.appLockSession.create({
    data: { tokenId, expiresAt },
  });

  return jwt.sign(
    { purpose: "spendly-app-lock" },
    env.ACCESS_TOKEN_SECRET,
    {
      algorithm: "HS256",
      subject: "spendly-app-lock",
      jwtid: tokenId,
      expiresIn: SESSION_DURATION_SECONDS,
    },
  );
}

export async function verifySession(
  token: string,
): Promise<boolean> {
  let payload: AppLockPayload;

  try {
    payload = jwt.verify(
      token,
      env.ACCESS_TOKEN_SECRET,
      { algorithms: ["HS256"] },
    ) as AppLockPayload;
  } catch {
    return false;
  }

  if (
    payload.sub !== "spendly-app-lock" ||
    payload.purpose !== "spendly-app-lock" ||
    !payload.jti
  ) {
    return false;
  }

  const session = await prisma.appLockSession.findUnique({
    where: { tokenId: payload.jti },
    select: {
      expiresAt: true,
      revokedAt: true,
    },
  });

  return Boolean(
    session &&
    !session.revokedAt &&
    session.expiresAt.getTime() > Date.now(),
  );
}

export async function revokeSession(
  token: string,
): Promise<void> {
  let payload: AppLockPayload;

  try {
    payload = jwt.verify(
      token,
      env.ACCESS_TOKEN_SECRET,
      { algorithms: ["HS256"], ignoreExpiration: true },
    ) as AppLockPayload;
  } catch {
    return;
  }

  if (
    payload.sub !== "spendly-app-lock" ||
    payload.purpose !== "spendly-app-lock" ||
    !payload.jti
  ) {
    return;
  }

  await prisma.appLockSession.updateMany({
    where: {
      tokenId: payload.jti,
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/api/v1",
    maxAge: SESSION_DURATION_SECONDS * 1000,
  };
}

export function getClearCookieOptions() {
  const { maxAge: _maxAge, ...options } = getCookieOptions();
  return options;
}

export {
  COOKIE_NAME,
  SESSION_DURATION_SECONDS,
};
