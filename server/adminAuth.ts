
import {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";

import {
  createAdminSession,
  deleteAdminSession,
  getAdminBySessionTokenHash,
} from "./adminAuthDb";

export const ADMIN_SESSION_COOKIE = "geramia_admin_session";

const PASSWORD_KEY_LENGTH = 64;
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

const SCRYPT_OPTIONS = {
  N: 16384,
  r: 8,
  p: 1,
  maxmem: 64 * 1024 * 1024,
};

/**
 * Derive a password key using scrypt.
 */
function derivePasswordKey(
  password: string,
  salt: Buffer,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      PASSWORD_KEY_LENGTH,
      SCRYPT_OPTIONS,
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey);
      },
    );
  });
}

/**
 * Hash a new administrator password.
 * Passwords must contain at least 12 characters.
 */
export async function hashAdminPassword(
  password: string,
): Promise<string> {
  if (password.length < 12 || password.length > 1024) {
    throw new Error("Password must contain 12 to 1024 characters");
  }

  const salt = randomBytes(16);
  const derivedKey = await derivePasswordKey(password, salt);

  return [
    "scrypt",
    SCRYPT_OPTIONS.N,
    SCRYPT_OPTIONS.r,
    SCRYPT_OPTIONS.p,
    salt.toString("hex"),
    derivedKey.toString("hex"),
  ].join("$");
}

/**
 * Verify a password against its stored hash.
 */
export async function verifyAdminPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  if (password.length === 0 || password.length > 1024) {
    return false;
  }

  const parts = storedHash.split("$");

  if (parts.length !== 6) return false;

  const [algorithm, n, r, p, saltHex, keyHex] = parts;

  if (
    algorithm !== "scrypt" ||
    Number(n) !== SCRYPT_OPTIONS.N ||
    Number(r) !== SCRYPT_OPTIONS.r ||
    Number(p) !== SCRYPT_OPTIONS.p ||
    !/^[a-f0-9]{32}$/i.test(saltHex) ||
    !/^[a-f0-9]{128}$/i.test(keyHex)
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");

  const actualKey = await derivePasswordKey(password, salt);

  return timingSafeEqual(actualKey, expectedKey);
}

/**
 * Hash a session token before storing or looking it up.
 */
function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Create a secure login session.
 * The raw token is returned only to trusted server-side code.
 */
export async function createAdminLoginSession(adminId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const tokenHash = hashSessionToken(token);

  await createAdminSession(adminId, tokenHash, expiresAt);

  return {
    token,
    expiresAt,
  };
}

/**
 * Authenticate an administrator using their session token.
 */
export async function authenticateAdminSession(token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return undefined;
  }

  const tokenHash = hashSessionToken(token);

  return getAdminBySessionTokenHash(tokenHash);
}

/**
 * Revoke an administrator's session during logout.
 */
export async function logoutAdminSession(token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return;
  }

  const tokenHash = hashSessionToken(token);

  await deleteAdminSession(tokenHash);
}