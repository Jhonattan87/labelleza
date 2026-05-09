import { db, auth } from "./config";
import {
  collection,
  addDoc,
  serverTimestamp,
  writeBatch,
  doc,
} from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";

const seedDatabase = async () => {
  console.log("🌸 Iniciando seed de LaBelleza...");

  try {
    // ─── USUARIOS ─────────────────────────────────────────
    console.log("👤 Creando usuarios...");

    const usuarios = [
      { nombre: "Administrador", email: "admin@labelleza.com",     password: "Admin123!", rol: "administrador" },
      { nombre: "María Vendedora", email: "maria@labelleza.com",   password: "Maria123!", rol: "vendedor" },
      { nombre: "Carlos Almacén", email: "carlos@labelleza.com",   password: "Carlos123!", rol: "almacenista" },
    ];

    for (const u of usuarios) {
      try {
        const credencial = await createUserWithEmailAndPassword(auth, u.email, u.password);
        await addDoc(collection(db, "usuarios"), {
          uid:      credencial.user.uid,
          nombre:   u.nombre,
          email:    u.email,
          rol:      u.rol,
          activo:   true,
          creadoEn: serverTimestamp(),
        });
        console.log("✅ Usuario creado:", u.email);
      } catch (e: any) {
        console.log("⚠️ Usuario ya existe:", u.email);
      }
    }

    // ─── PROVEEDORES ──────────────────────────────────────
    console.log("🚚 Creando proveedores...");

    const proveedoresRef = collection(db, "proveedores");
    const prov1 = await addDoc(proveedoresRef, {
      nombre:           "Cosméticos Colombia S.A.S",
      nit:              "900123456-1",
      contactoNombre:   "María Rodríguez",
      contactoTelefono: "3001234567",
      contactoEmail:    "ventas@cosmeticoscolombia.com",
      ciudad:           "Bogotá",
      direccion:        "Cra 15 # 93-75",
      activo:           true,
      creadoEn:         serverTimestamp(),
    });

    const prov2 = await addDoc(proveedoresRef, {
      nombre:           "Belleza Total Ltda",
      nit:              "800987654-2",
      contactoNombre:   "Carlos Pérez",
      contactoTelefono: "3109876543",
      contactoEmail:    "pedidos@bellezatotal.com",
      ciudad:           "Medellín",
      direccion:        "Calle 50 # 45-20",
      activo:           true,
      creadoEn:         serverTimestamp(),
    });

    const prov3 = await addDoc(proveedoresRef, {
      nombre:           "Distribuidora Glamour",
      nit:              "700456789-3",
      contactoNombre:   "Ana López",
      contactoTelefono: "3205678901",
      contactoEmail:    "info@glamour.com",
      ciudad:           "Cali",
      direccion:        "Av 6N # 23-45",
      activo:           true,
      creadoEn:         serverTimestamp(),
    });

    console.log("✅ Proveedores creados");

    // ─── PRODUCTOS ────────────────────────────────────────
    console.log("📦 Creando productos...");

    const productosData = [
      // Cabello
      {
        sku: "CAB-001", nombre: "Tinte capilar rubio ceniza 60g",
        descripcion: "Tinte permanente con cobertura total de canas",
        categoria: "Cabello", proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 12000, precioVenta: 28000, stockActual: 45, stockMinimo: 10, stockMaximo: 80,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CAB-002", nombre: "Shampoo reparador keratina 400ml",
        descripcion: "Shampoo con keratina para cabello dañado",
        categoria: "Cabello", proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 18000, precioVenta: 42000, stockActual: 8, stockMinimo: 10, stockMaximo: 60,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CAB-003", nombre: "Mascarilla hidratante cabello seco 250g",
        descripcion: "Mascarilla nutritiva para cabello seco y dañado",
        categoria: "Cabello", proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 22000, precioVenta: 55000, stockActual: 3, stockMinimo: 8, stockMaximo: 40,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CAB-004", nombre: "Acondicionador brillo y suavidad 300ml",
        descripcion: "Acondicionador para todo tipo de cabello",
        categoria: "Cabello", proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 15000, precioVenta: 35000, stockActual: 20, stockMinimo: 8, stockMaximo: 50,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CAB-005", nombre: "Tinte negro intenso 60g",
        descripcion: "Tinte permanente negro intenso",
        categoria: "Cabello", proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 11000, precioVenta: 26000, stockActual: 0, stockMinimo: 10, stockMaximo: 80,
        unidadMedida: "unidad", activo: true,
      },
      // Piel facial
      {
        sku: "PIE-001", nombre: "Sérum vitamina C antienvejecimiento 30ml",
        descripcion: "Sérum iluminador con vitamina C pura",
        categoria: "Piel facial", proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 35000, precioVenta: 89000, stockActual: 3, stockMinimo: 5, stockMaximo: 30,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "PIE-002", nombre: "Crema hidratante facial FPS30 50ml",
        descripcion: "Crema hidratante con protección solar",
        categoria: "Piel facial", proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 28000, precioVenta: 68000, stockActual: 0, stockMinimo: 5, stockMaximo: 25,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "PIE-003", nombre: "Mascarilla arcilla poros 75ml",
        descripcion: "Mascarilla purificante de arcilla verde",
        categoria: "Piel facial", proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 15000, precioVenta: 38000, stockActual: 12, stockMinimo: 6, stockMaximo: 35,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "PIE-004", nombre: "Limpiador facial espuma 150ml",
        descripcion: "Limpiador suave para todo tipo de piel",
        categoria: "Piel facial", proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 20000, precioVenta: 48000, stockActual: 18, stockMinimo: 6, stockMaximo: 40,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "PIE-005", nombre: "Contorno de ojos antiarrugas 15ml",
        descripcion: "Crema especial para el área del ojo",
        categoria: "Piel facial", proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 42000, precioVenta: 98000, stockActual: 7, stockMinimo: 4, stockMaximo: 20,
        unidadMedida: "unidad", activo: true,
      },
      // Cuerpo
      {
        sku: "CUE-001", nombre: "Crema corporal coco y vainilla 400ml",
        descripcion: "Crema hidratante con aroma tropical",
        categoria: "Cuerpo", proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 20000, precioVenta: 48000, stockActual: 25, stockMinimo: 8, stockMaximo: 50,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CUE-002", nombre: "Exfoliante corporal azúcar y miel 300g",
        descripcion: "Exfoliante natural para piel suave",
        categoria: "Cuerpo", proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 18000, precioVenta: 45000, stockActual: 15, stockMinimo: 6, stockMaximo: 40,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CUE-003", nombre: "Aceite corporal argán 100ml",
        descripcion: "Aceite seco de argán para piel radiante",
        categoria: "Cuerpo", proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 25000, precioVenta: 62000, stockActual: 2, stockMinimo: 5, stockMaximo: 25,
        unidadMedida: "unidad", activo: true,
      },
      // Uñas
      {
        sku: "UNA-001", nombre: "Esmalte gel semipermanente rojo 15ml",
        descripcion: "Esmalte de larga duración color rojo pasión",
        categoria: "Uñas", proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 8000, precioVenta: 22000, stockActual: 30, stockMinimo: 12, stockMaximo: 60,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "UNA-002", nombre: "Base endurecedora uñas 15ml",
        descripcion: "Base fortalecedora para uñas débiles",
        categoria: "Uñas", proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 6000, precioVenta: 16000, stockActual: 18, stockMinimo: 10, stockMaximo: 50,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "UNA-003", nombre: "Removedor de esmalte sin acetona 100ml",
        descripcion: "Removedor suave con vitamina E",
        categoria: "Uñas", proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 5000, precioVenta: 12000, stockActual: 35, stockMinimo: 15, stockMaximo: 70,
        unidadMedida: "unidad", activo: true,
      },
      // Maquillaje
      {
        sku: "MAQ-001", nombre: "Base líquida tono 03 beige natural 30ml",
        descripcion: "Base de cobertura media a completa",
        categoria: "Maquillaje", proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 25000, precioVenta: 62000, stockActual: 7, stockMinimo: 6, stockMaximo: 30,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "MAQ-002", nombre: "Labial mate rosa nude 3.5g",
        descripcion: "Labial de larga duración acabado mate",
        categoria: "Maquillaje", proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 12000, precioVenta: 32000, stockActual: 22, stockMinimo: 8, stockMaximo: 45,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "MAQ-003", nombre: "Rímel volumen extremo negro",
        descripcion: "Máscara de pestañas para máximo volumen",
        categoria: "Maquillaje", proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 18000, precioVenta: 45000, stockActual: 14, stockMinimo: 6, stockMaximo: 35,
        unidadMedida: "unidad", activo: true,
      },
      // Fragancias
      {
        sku: "FRA-001", nombre: "Perfume floral femenino 50ml",
        descripcion: "Fragancia floral con notas de jazmín y rosa",
        categoria: "Fragancias", proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 45000, precioVenta: 110000, stockActual: 8, stockMinimo: 4, stockMaximo: 20,
        unidadMedida: "unidad", activo: true,
      },
      {
        sku: "FRA-002", nombre: "Body splash frutal 250ml",
        descripcion: "Bruma corporal con notas frutales",
        categoria: "Fragancias", proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 15000, precioVenta: 38000, stockActual: 16, stockMinimo: 6, stockMaximo: 40,
        unidadMedida: "unidad", activo: true,
      },
    ];

    const productosIds: Record<string, string> = {};
    for (const p of productosData) {
      const ref = await addDoc(collection(db, "productos"), {
        ...p,
        creadoEn: serverTimestamp(),
      });
      productosIds[p.sku] = ref.id;
    }
    console.log("✅ Productos creados:", productosData.length);

    // ─── VENTAS ───────────────────────────────────────────
    console.log("🛒 Creando ventas de ejemplo...");

    const ventasData = [
      {
        numeroVenta: "VTA-000001",
        clienteNombre: "Valentina Torres",
        clienteDocumento: "1012345678",
        items: [
          { productoId: productosIds["CAB-001"], nombreProducto: "Tinte capilar rubio ceniza 60g", cantidad: 2, precioUnitario: 28000, precioCompra: 12000, descuento: 0, subtotal: 56000 },
          { productoId: productosIds["PIE-003"], nombreProducto: "Mascarilla arcilla poros 75ml", cantidad: 1, precioUnitario: 38000, precioCompra: 15000, descuento: 0, subtotal: 38000 },
        ],
        subtotal: 94000, descuento: 0, total: 94000,
        margenTotal: 39000, metodoPago: "efectivo", estado: "completada",
        vendedor: "María Vendedora",
      },
      {
        numeroVenta: "VTA-000002",
        clienteNombre: "Camila Restrepo",
        clienteDocumento: "1098765432",
        items: [
          { productoId: productosIds["PIE-001"], nombreProducto: "Sérum vitamina C 30ml", cantidad: 1, precioUnitario: 89000, precioCompra: 35000, descuento: 0, subtotal: 89000 },
          { productoId: productosIds["MAQ-001"], nombreProducto: "Base líquida tono 03", cantidad: 1, precioUnitario: 62000, precioCompra: 25000, descuento: 0, subtotal: 62000 },
          { productoId: productosIds["MAQ-002"], nombreProducto: "Labial mate rosa nude", cantidad: 2, precioUnitario: 32000, precioCompra: 12000, descuento: 0, subtotal: 64000 },
        ],
        subtotal: 215000, descuento: 15000, total: 200000,
        margenTotal: 117000, metodoPago: "tarjeta", estado: "completada",
        vendedor: "María Vendedora",
      },
      {
        numeroVenta: "VTA-000003",
        clienteNombre: "Cliente general",
        items: [
          { productoId: productosIds["UNA-001"], nombreProducto: "Esmalte gel semipermanente rojo", cantidad: 3, precioUnitario: 22000, precioCompra: 8000, descuento: 0, subtotal: 66000 },
          { productoId: productosIds["UNA-002"], nombreProducto: "Base endurecedora uñas", cantidad: 2, precioUnitario: 16000, precioCompra: 6000, descuento: 0, subtotal: 32000 },
        ],
        subtotal: 98000, descuento: 0, total: 98000,
        margenTotal: 62000, metodoPago: "nequi", estado: "completada",
        vendedor: "María Vendedora",
      },
      {
        numeroVenta: "VTA-000004",
        clienteNombre: "Sofía Mendoza",
        clienteDocumento: "1056789012",
        items: [
          { productoId: productosIds["FRA-001"], nombreProducto: "Perfume floral femenino 50ml", cantidad: 1, precioUnitario: 110000, precioCompra: 45000, descuento: 0, subtotal: 110000 },
          { productoId: productosIds["CUE-001"], nombreProducto: "Crema corporal coco y vainilla", cantidad: 1, precioUnitario: 48000, precioCompra: 20000, descuento: 0, subtotal: 48000 },
        ],
        subtotal: 158000, descuento: 8000, total: 150000,
        margenTotal: 93000, metodoPago: "transferencia", estado: "completada",
        vendedor: "María Vendedora",
      },
      {
        numeroVenta: "VTA-000005",
        clienteNombre: "Daniela Castro",
        items: [
          { productoId: productosIds["CAB-002"], nombreProducto: "Shampoo reparador keratina", cantidad: 1, precioUnitario: 42000, precioCompra: 18000, descuento: 0, subtotal: 42000 },
          { productoId: productosIds["CAB-004"], nombreProducto: "Acondicionador brillo y suavidad", cantidad: 1, precioUnitario: 35000, precioCompra: 15000, descuento: 0, subtotal: 35000 },
          { productoId: productosIds["PIE-004"], nombreProducto: "Limpiador facial espuma", cantidad: 1, precioUnitario: 48000, precioCompra: 20000, descuento: 0, subtotal: 48000 },
        ],
        subtotal: 125000, descuento: 0, total: 125000,
        margenTotal: 72000, metodoPago: "efectivo", estado: "completada",
        vendedor: "María Vendedora",
      },
    ];

    for (const v of ventasData) {
      await addDoc(collection(db, "ventas"), {
        ...v,
        usuarioId: "seed",
        creadoEn:  serverTimestamp(),
      });
    }
    console.log("✅ Ventas creadas:", ventasData.length);

    // ─── DEVOLUCIÓN DE EJEMPLO ────────────────────────────
    console.log("↩️ Creando devolución de ejemplo...");

    await addDoc(collection(db, "devoluciones"), {
      ventaId:       "seed",
      numeroVenta:   "VTA-000001",
      usuarioId:     "seed",
      motivo:        "Producto defectuoso",
      descripcion:   "El tinte venía con el empaque dañado",
      items: [
        {
          productoId:          productosIds["CAB-001"],
          nombreProducto:      "Tinte capilar rubio ceniza 60g",
          cantidad:            1,
          reingresoInventario: true,
        }
      ],
      estado:        "pendiente",
      montoDevuelto: 0,
      creadoEn:      serverTimestamp(),
    });

    console.log("✅ Devolución creada");
    console.log("🎉 Seed completado exitosamente!");
    console.log("─────────────────────────────────");
    console.log("Credenciales de acceso:");
    console.log("Admin:      admin@labelleza.com  /  Admin123!");
    console.log("Vendedor:   maria@labelleza.com  /  Maria123!");
    console.log("Almacén:    carlos@labelleza.com /  Carlos123!");

  } catch (error) {
    console.error("❌ Error en seed:", error);
  }
};

export default seedDatabase;