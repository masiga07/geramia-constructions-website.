import "dotenv/config";
import { getAdminByEmail } from "../server/adminAuthDb";

async function main() {
  const admin = await getAdminByEmail("masigasamuel901@gmail.com");

  if (!admin) {
    console.log("Account not found.");
    return;
  }

  console.log({
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.adminLevel,
    active: admin.isActive,
  });
}

main()
  .catch((error) => {
    console.error("Verification failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    setTimeout(() => process.exit(process.exitCode ?? 0), 100);
  });
