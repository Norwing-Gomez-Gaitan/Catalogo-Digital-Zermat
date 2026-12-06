import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando siembra de base de datos para Promotora Zermat...");

  // 1. Configuración de Promotora Zermat
  const config = await prisma.configuracion.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      nombreNegocio: "Promotora de Zermat — Xiomara Gaitán",
      logoUrl: "/images/logo-zermat.png",
      whatsapp: "5215512345678",
      mensajeWhatsApp:
        "Hola Xiomara, estoy interesado en el siguiente producto de Promotora Zermat:\n\nProducto: [Nombre del producto]\nCódigo: [Código del producto]\n\n¿Podrías brindarme más información sobre su precio y disponibilidad?",
      bannerUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1920&q=80",
      bannerTitulo: "Elegancia, Belleza & Fragancias Únicas",
      bannerSubtitulo:
        "Descubre el catálogo digital exclusivo de Zermat. Asesoría personalizada y atención directa vía WhatsApp.",
      descripcion:
        "Distribuidora autorizada Zermat con atención personalizada de Xiomara Gaitán. Fragancias finas, tratamientos faciales, cuidado corporal y cosméticos.",
      redesSociales: {
        facebook: "https://facebook.com/promotorazermat",
        instagram: "https://instagram.com/promotorazermat",
        tiktok: "https://tiktok.com/@promotorazermat",
      },
      email: "contacto@promotorazermat.com",
      telefono: "+52 55 1234 5678",
      horarioAtencion: "Lunes a Sábado de 9:00 AM a 8:00 PM",
    },
  });
  console.log("✅ Configuración del negocio establecida:", config.nombreNegocio);

  // 2. Administrador inicial (Superadmin)
  const adminEmail = "admin@zermat.com";
  const existingAdmin = await prisma.admin.findUnique({ where: { correo: adminEmail } });

  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash("Gabrielito1212", salt);

    await prisma.admin.create({
      data: {
        nombre: "Xiomara Gaitan",
        correo: adminEmail,
        passwordHash,
        rol: "SUPERADMIN",
        activo: true,
      },
    });
    console.log("✅ Administrador creado: admin@zermat.com / Gabrielito1212");
  } else {
    console.log("ℹ️ Administrador ya existe:", adminEmail);
  }

  // 3. Categorías iniciales
  const categoriasData = [
    {
      nombre: "Perfumería",
      slug: "perfumeria",
      descripcion: "Fragancias finas de alta fijación para damas, caballeros y jóvenes con esencias exclusivas.",
      imagen: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80",
      orden: 1,
    },
    {
      nombre: "Cuidado Personal",
      slug: "cuidado-personal",
      descripcion: "Tratamientos para la piel, cremas antiedad, hidratantes corporales y protección solar.",
      imagen: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
      orden: 2,
    },
    {
      nombre: "Maquillaje",
      slug: "maquillaje",
      descripcion: "Labiales de larga duración, bases perfeccionadoras, sombras y máscaras para realzar tu belleza.",
      imagen: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80",
      orden: 3,
    },
    {
      nombre: "Bebés & Niños",
      slug: "bebes-y-ninos",
      descripcion: "Línea suave y delicada formulada especialmente para la piel sensible de los más pequeños.",
      imagen: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
      orden: 4,
    },
  ];

  const categoriasMap = new Map();
  for (const cat of categoriasData) {
    const createdCat = await prisma.categoria.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoriasMap.set(cat.slug, createdCat.id);
  }
  console.log("✅ Categorías registradas correctamente.");

  // 4. Productos de muestra con códigos y fotografías
  const productosData = [
    {
      categoriaId: categoriasMap.get("perfumeria"),
      nombre: "Perfume Femenino Alicia Glamour 100ml",
      slug: "perfume-femenino-alicia-glamour-100ml",
      codigo: "ZER-001",
      descripcion:
        "Fragancia sofisticada floral oriental con notas de jazmín blanco, vainilla dulce y maderas cálidas. Excelente fijación durante todo el día, perfecta para ocasiones especiales.",
      precio: 650.0,
      precioOferta: 550.0,
      destacado: true,
      publicado: true,
      disponibilidad: "DISPONIBLE" as const,
      imagenes: [
        {
          url: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: true,
          orden: 0,
        },
        {
          url: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: false,
          orden: 1,
        },
      ],
    },
    {
      categoriaId: categoriasMap.get("perfumeria"),
      nombre: "Fragancia Masculina Titanium Intense 100ml",
      slug: "fragancia-masculina-titanium-intense-100ml",
      codigo: "ZER-002",
      descripcion:
        "Fragancia amaderada especiada para el hombre moderno y decidido. Notas de bergamota fresca, cardamomo y fondo de cedro.",
      precio: 680.0,
      precioOferta: null,
      destacado: true,
      publicado: true,
      disponibilidad: "DISPONIBLE" as const,
      imagenes: [
        {
          url: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: true,
          orden: 0,
        },
      ],
    },
    {
      categoriaId: categoriasMap.get("cuidado-personal"),
      nombre: "Crema Facial Rejuvenecedora Caviar Therapy 50g",
      slug: "crema-facial-rejuvenecedora-caviar-therapy-50g",
      codigo: "ZER-003",
      descripcion:
        "Tratamiento intensivo antiedad enriquecido con extracto de caviar y ácido hialurónico. Hidrata a profundidad y reduce líneas de expresión.",
      precio: 490.0,
      precioOferta: 420.0,
      destacado: true,
      publicado: true,
      disponibilidad: "DISPONIBLE" as const,
      imagenes: [
        {
          url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: true,
          orden: 0,
        },
      ],
    },
    {
      categoriaId: categoriasMap.get("cuidado-personal"),
      nombre: "Loción Corporal Hidratación Profunda con Almendras 400ml",
      slug: "locion-corporal-hidratacion-profunda-almendras-400ml",
      codigo: "ZER-004",
      descripcion:
        "Fórmula sedosa de rápida absorción que restaura la barrera natural de la piel dejándola suave, tersa y con un aroma exquisito.",
      precio: 280.0,
      precioOferta: null,
      destacado: false,
      publicado: true,
      disponibilidad: "DISPONIBLE" as const,
      imagenes: [
        {
          url: "https://images.unsplash.com/photo-1608248597359-5b778216c0fa?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: true,
          orden: 0,
        },
      ],
    },
    {
      categoriaId: categoriasMap.get("maquillaje"),
      nombre: "Labial Mate Indeleble Rouge Royal",
      slug: "labial-mate-indeleble-rouge-royal",
      codigo: "ZER-005",
      descripcion:
        "Color de alto impacto con acabado mate aterciopelado. No reseca los labios y dura hasta 16 horas sin transferirse.",
      precio: 210.0,
      precioOferta: 180.0,
      destacado: true,
      publicado: true,
      disponibilidad: "DISPONIBLE" as const,
      imagenes: [
        {
          url: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: true,
          orden: 0,
        },
      ],
    },
    {
      categoriaId: categoriasMap.get("maquillaje"),
      nombre: "Base de Maquillaje Perfeccionadora SPF 20",
      slug: "base-de-maquillaje-perfeccionadora-spf-20",
      codigo: "ZER-006",
      descripcion:
        "Cobertura media a alta construible con acabado satinado natural. Protege tu piel del sol y disimula poros e imperfecciones.",
      precio: 340.0,
      precioOferta: null,
      destacado: false,
      publicado: true,
      disponibilidad: "DISPONIBLE" as const,
      imagenes: [
        {
          url: "https://images.unsplash.com/photo-1631730486784-5456119f69ae?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: true,
          orden: 0,
        },
      ],
    },
    {
      categoriaId: categoriasMap.get("bebes-y-ninos"),
      nombre: "Colonia Suave para Bebé Baby Zermat 120ml",
      slug: "colonia-suave-bebe-baby-zermat-120ml",
      codigo: "ZER-007",
      descripcion:
        "Fragancia hipoalergénica sin alcohol, con notas frescas y tiernas que brindan una sensación de limpieza y bienestar a tu bebé.",
      precio: 260.0,
      precioOferta: 220.0,
      destacado: true,
      publicado: true,
      disponibilidad: "DISPONIBLE" as const,
      imagenes: [
        {
          url: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
          imagenPrincipal: true,
          orden: 0,
        },
      ],
    },
  ];

  for (const prod of productosData) {
    const existing = await prisma.producto.findUnique({ where: { codigo: prod.codigo } });
    if (!existing) {
      await prisma.producto.create({
        data: {
          categoriaId: prod.categoriaId,
          nombre: prod.nombre,
          slug: prod.slug,
          codigo: prod.codigo,
          descripcion: prod.descripcion,
          precio: prod.precio,
          precioOferta: prod.precioOferta,
          destacado: prod.destacado,
          publicado: prod.publicado,
          disponibilidad: prod.disponibilidad,
          imagenes: {
            create: prod.imagenes,
          },
        },
      });
    }
  }
  console.log("✅ Productos registrados correctamente.");

  // 5. Promoción de bienvenida
  const primerProducto = await prisma.producto.findFirst();
  const existingPromo = await prisma.promocion.findFirst();
  if (!existingPromo && primerProducto) {
    await prisma.promocion.create({
      data: {
        productoId: primerProducto.id,
        titulo: "Especial Temporada de Belleza",
        descripcion: "Aprovecha descuentos exclusivos en fragancias seleccionadas y tratamientos de belleza Zermat.",
        descuento: 20,
        imagenBanner: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80",
        activo: true,
      },
    });
    console.log("✅ Promoción inicial creada.");
  }

  console.log("🌟 Siembra completada con éxito.");
}

main()
  .catch((e) => {
    console.error("Error durante el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
