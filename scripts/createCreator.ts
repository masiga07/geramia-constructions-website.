import "dotenv/config";
import { eq } from "drizzle-orm";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { adminAccounts } from "../drizzle/schema";
import { getDb } from "../server/db";
import { createAdminAccount } from "../server/adminAuthDb";
import { hashAdminPassword } from "../server/adminAuth";

async function readHidden(prompt: string): Promise<string> {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this script in an interactive PowerShell terminal.");
  }

  return new Promise((resolve, reject) => {
    let value = "";
    let finished = false;

    const cleanup = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\u0003") {
          if (!finished) {
            finished = true;
            cleanup();
            reject(new Error("Password entry cancelled."));
          }
          return;
        }

        if (char === "\r" || char === "\n") {
          if (!finished) {
            finished = true;
            cleanup();
            resolve(value);
          }
          return;
        }

        if (char === "\u007f" || char === "\b") {
          value = value.slice(0, -1);
        } else if (char >= " ") {
          value += char;
        }
      }
    };

    stdout.write(prompt);
    stdin.setEncoding("utf8");
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

async function main() {
  const db = await getDb();

  if (!db) {
    throw new Error("Database connection unavailable. Check your local database and environment.");
  }

  const existingCreator = await db
    .select({ id: adminAccounts.id })
    .from(adminAccounts)
    .where(eq(adminAccounts.adminLevel, "creator"))
    .limit(1);

  if (existingCreator.length > 0) {
    throw new Error("A creator account already exists. Bootstrap creation is disabled.");
  }

  const rl = createInterface({ input: stdin, output: stdout });

  let name: string;
  let email: string;

  try {
    name = (await rl.question("Creator full name: ")).trim();
    email = (await rl.question("Creator email address: ")).trim().toLowerCase();
  } finally {
    rl.close();
  }

  if (!name || name.length > 160) {
    throw new Error("Name must contain between 1 and 160 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
    throw new Error("Enter a valid email address.");
  }

  const existingEmail = await db
    .select({ id: adminAccounts.id })
    .from(adminAccounts)
    .where(eq(adminAccounts.email, email))
    .limit(1);

  if (existingEmail.length > 0) {
    throw new Error("An administrator already uses that email address.");
  }

  const password = await readHidden("Create password (minimum 12 characters): ");
  const confirmation = await readHidden("Confirm password: ");

  if (password !== confirmation) {
    throw new Error("Passwords do not match.");
  }

  const passwordHash = await hashAdminPassword(password);

  await createAdminAccount({
    name,
    email,
    passwordHash,
    adminLevel: "creator",
    isActive: 1,
  });

  console.log("\nCreator account created successfully.");
  console.log(`Account email: ${email}`);
  console.log("Role: creator");
  console.log("Your password was stored as a secure hash.");
}

main()
  .catch((error) => {
    console.error("\nCreator setup failed:", error.message ?? error);
    process.exitCode = 1;
  })
  .finally(() => {
    // End this one-time script even if the MySQL pool remains open.
    setTimeout(() => process.exit(process.exitCode ?? 0), 100);
  });
