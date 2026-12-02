import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

export type UserRole =
  | "PASTOR_ADMIN"
  | "CHURCH_WORKER"
  | "COMMUNITY_ADMIN"
  | "MEMBER";

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
  role: UserRole;
}

export const SESSION_COOKIE_NAME = "church_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 hours

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET must be set to a strong secret in production.");
    }
    return new TextEncoder().encode("dev-only-insecure-fallback-secret-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, 12);
}

export async function verifyPassword(
  plainPassword: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "PASTOR_ADMIN" &&
        payload.role !== "CHURCH_WORKER" &&
        payload.role !== "COMMUNITY_ADMIN" &&
        payload.role !== "MEMBER")
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const headerStore = await headers();
  const authHeader = headerStore.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) {
      return verifySessionToken(bearerToken);
    }
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireSession(
  allowedRoles?: UserRole[]
): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export interface PasswordResetPayload {
  userId: number;
  email: string;
  pwHashPrefix: string;
}

export async function createPasswordResetToken(
  payload: PasswordResetPayload
): Promise<string> {
  return new SignJWT({ ...payload, purpose: "password-reset" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(getSecretKey());
}

export async function createPasswordResetOtpChallenge(
  payload: PasswordResetPayload
): Promise<{ otp: string; challengeToken: string }> {
  const otp = String(crypto.randomInt(100000, 1000000));
  const otpHash = crypto
    .createHmac("sha256", getSecretKey())
    .update(`${payload.email}:${otp}`)
    .digest("hex");

  const challengeToken = await new SignJWT({
    ...payload,
    otpHash,
    purpose: "password-reset-otp",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getSecretKey());

  return { otp, challengeToken };
}

export async function verifyPasswordResetOtpChallenge(
  challengeToken: string,
  email: string,
  otp: string
): Promise<PasswordResetPayload | null> {
  try {
    const { payload } = await jwtVerify(challengeToken, getSecretKey());
    if (
      payload.purpose !== "password-reset-otp" ||
      typeof payload.userId !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.pwHashPrefix !== "string" ||
      typeof payload.otpHash !== "string"
    ) {
      return null;
    }
    if (payload.email !== email.trim().toLowerCase()) return null;

    const expectedHex = crypto
      .createHmac("sha256", getSecretKey())
      .update(`${payload.email}:${otp.trim()}`)
      .digest("hex");

    const a = Buffer.from(payload.otpHash, "hex");
    const b = Buffer.from(expectedHex, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      pwHashPrefix: payload.pwHashPrefix,
    };
  } catch {
    return null;
  }
}

export async function verifyPasswordResetToken(
  token: string
): Promise<PasswordResetPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      payload.purpose !== "password-reset" ||
      typeof payload.userId !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.pwHashPrefix !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      pwHashPrefix: payload.pwHashPrefix,
    };
  } catch {
    return null;
  }
}

export interface SignupChallengePayload {
  name: string;
  email: string;
  passwordHash: string;
}

export async function createSignupOtpChallenge(
  payload: SignupChallengePayload
): Promise<{ otp: string; challengeToken: string }> {
  const otp = String(crypto.randomInt(100000, 1000000));
  const email = payload.email.trim().toLowerCase();
  const otpHash = crypto
    .createHmac("sha256", getSecretKey())
    .update(`signup:${email}:${otp}`)
    .digest("hex");

  const challengeToken = await new SignJWT({
    name: payload.name,
    email,
    passwordHash: payload.passwordHash,
    otpHash,
    purpose: "signup-otp",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getSecretKey());

  return { otp, challengeToken };
}

export async function verifySignupOtpChallenge(
  challengeToken: string,
  email: string,
  otp: string
): Promise<SignupChallengePayload | null> {
  try {
    const { payload } = await jwtVerify(challengeToken, getSecretKey());
    if (
      payload.purpose !== "signup-otp" ||
      typeof payload.name !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.passwordHash !== "string" ||
      typeof payload.otpHash !== "string"
    ) {
      return null;
    }
    if (payload.email !== email.trim().toLowerCase()) return null;

    const expectedHex = crypto
      .createHmac("sha256", getSecretKey())
      .update(`signup:${payload.email}:${otp.trim()}`)
      .digest("hex");

    const a = Buffer.from(payload.otpHash, "hex");
    const b = Buffer.from(expectedHex, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    return {
      name: payload.name,
      email: payload.email,
      passwordHash: payload.passwordHash,
    };
  } catch {
    return null;
  }
}
