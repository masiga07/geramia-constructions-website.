
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { saveProjectImageUpload } from "./projectImageUpload";

/**
 * Returns the directory used for uploaded and generated files.
 * Defaults to the project's uploads folder.
 * Production hosting can provide a persistent directory using STORAGE_DIR.
 */
export function getStorageRoot(): string {
  return path.resolve(
    process.env.STORAGE_DIR || path.join(process.cwd(), "uploads")
  );
}

function normalizeKey(relKey: string): string {
  const key = relKey.replace(/\\/g, "/").replace(/^\/+/, "");
  const segments = key.split("/");

  if (
    !key ||
    segments.some(
      (segment) => !segment || segment === "." || segment === ".."
    )
  ) {
    throw new Error("Invalid storage file path.");
  }

  return segments.join("/");
}

function appendHashSuffix(relKey: string): string {
  const hash = randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");

  if (lastDot === -1) {
    return `${relKey}_${hash}`;
  }

  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

function getFilePath(key: string): string {
  const storageRoot = getStorageRoot();
  const filePath = path.resolve(storageRoot, key);
  const relativePath = path.relative(storageRoot, filePath);

  if (
    !relativePath ||
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error("Invalid storage file path.");
  }

  return filePath;
}

function getPublicUrl(key: string): string {
  return `/manus-storage/${key
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream",
): Promise<{ key: string; url: string }> {
  void contentType;

  const key = appendHashSuffix(normalizeKey(relKey));
  const filePath = getFilePath(key);

  const fileData = Buffer.isBuffer(data)
    ? data
    : Buffer.from(data);

  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, fileData);

  return {
    key,
    url: getPublicUrl(key),
  };
}

/**
 * Delete a stored file using its storage key.
 * Returns false if the file does not exist.
 */
export async function storageDelete(relKey: string): Promise<boolean> {
  const key = normalizeKey(relKey);
  const filePath = getFilePath(key);

  try {
    await unlink(filePath);
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return false;
    }

    throw error;
  }
}

export async function storageGet(
  relKey: string,
): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);

  return {
    key,
    url: getPublicUrl(key),
  };
}

export async function storageGetSignedUrl(
  relKey: string,
): Promise<string> {
  const key = normalizeKey(relKey);
  return getPublicUrl(key);
}