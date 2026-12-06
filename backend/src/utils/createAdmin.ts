import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import readline from "readline";

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query: string): Promise<string> => {
  return new Promise((resolve) => rl.question(query, resolve));
};

async function main() {
  console.log("==================================================");
  console.log("🔐 CLI CREACIÓN SEGURA DE ADMINISTRADOR - ZERMAT");
  console.log("==================================================");

  try {
    const nombre = await question("Nombre completo: ");
    const correo = await question("Correo electrónico: ");
    const password = await question("Contraseña (mínimo 6 caracteres): ");
    const rolInput = await question("Rol (1: ADMIN, 2: SUPERADMIN) [1]: ");

    const rol = rolInput.trim() === "2" ? "SUPERADMIN" : "ADMIN";

    if (!nombre.trim() || !correo.trim() || password.length < 6) {
      console.error("❌ Datos inválidos. Verifique nombre, correo y longitud de contraseña.");
      process.exit(1);
    }

    const existing = await prisma.admin.findUnique({
      where: { correo: correo.toLowerCase().trim() },
    });

    if (existing) {
      console.error(`❌ Ya existe un administrador registrado con el correo: ${correo}`);
      process.exit(1);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const admin = await prisma.admin.create({
      data: {
        nombre: nombre.trim(),
        correo: correo.toLowerCase().trim(),
        passwordHash,
        rol,
        activo: true,
      },
    });

    console.log("✅ Administrador creado con éxito:");
    console.log(`- ID: ${admin.id}`);
    console.log(`- Nombre: ${admin.nombre}`);
    console.log(`- Correo: ${admin.correo}`);
    console.log(`- Rol: ${admin.rol}`);
  } catch (error) {
    console.error("❌ Error creando administrador:", error);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main();
