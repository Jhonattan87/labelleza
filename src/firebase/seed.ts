import { db } from "./config";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

async function limpiarColeccion(nombre: string) {
  const snap = await getDocs(collection(db, nombre));
  await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, nombre, d.id))));
  console.log(`🗑️ ${nombre} limpiada (${snap.size} docs eliminados)`);
}

const seedDatabase = async () => {
  console.log("🌸 Iniciando seed limpio de LaBelleza...");

  try {
    // ─── LIMPIAR COLECCIONES ──────────────────────────────
    console.log("🧹 Limpiando datos anteriores...");
    await limpiarColeccion("productos");
    await limpiarColeccion("proveedores");
    await limpiarColeccion("ventas");
    await limpiarColeccion("devoluciones");
    await limpiarColeccion("ordenes");
    await limpiarColeccion("usuarios");

    // ─── USUARIOS ─────────────────────────────────────────
    console.log("👤 Creando usuarios...");
    const usuarios = [
      { nombre: "Administrador",  email: "admin@labelleza.com",  password: "Admin123!",  rol: "administrador" },
      { nombre: "María García",   email: "maria@labelleza.com",  password: "Maria123!",  rol: "vendedor"      },
      { nombre: "Carlos Ruiz",    email: "carlos@labelleza.com", password: "Carlos123!", rol: "almacenista"   },
    ];

    for (const u of usuarios) {
      try {
        const { initializeApp, deleteApp } = await import("firebase/app");
        const { getAuth, createUserWithEmailAndPassword } = await import("firebase/auth");
        const appTemp = initializeApp(db.app.options, "seed_" + Date.now());
        const authTemp = getAuth(appTemp);
        const cred = await createUserWithEmailAndPassword(authTemp, u.email, u.password);
        await addDoc(collection(db, "usuarios"), {
          uid: cred.user.uid, nombre: u.nombre, email: u.email,
          rol: u.rol, activo: true, creadoEn: serverTimestamp(),
        });
        await deleteApp(appTemp);
        console.log("✅ Usuario creado:", u.email);
      } catch {
        console.log("⚠️ Usuario ya existe en Auth:", u.email);
      }
    }

    // ─── PROVEEDORES ──────────────────────────────────────
    console.log("🚚 Creando proveedores...");
    const provRef = collection(db, "proveedores");

    const prov1 = await addDoc(provRef, {
      nombre: "Cosméticos Colombia S.A.S", nit: "900123456-1",
      contactoNombre: "María Rodríguez",   contactoTelefono: "3001234567",
      contactoEmail: "ventas@cosmeticoscolombia.com",
      ciudad: "Bogotá",   direccion: "Cra 15 # 93-75",
      activo: true, creadoEn: serverTimestamp(),
    });

    const prov2 = await addDoc(provRef, {
      nombre: "Belleza Total Ltda",        nit: "800987654-2",
      contactoNombre: "Carlos Pérez",      contactoTelefono: "3109876543",
      contactoEmail: "pedidos@bellezatotal.com",
      ciudad: "Medellín", direccion: "Calle 50 # 45-20",
      activo: true, creadoEn: serverTimestamp(),
    });

    const prov3 = await addDoc(provRef, {
      nombre: "Distribuidora Glamour",     nit: "700456789-3",
      contactoNombre: "Ana López",         contactoTelefono: "3205678901",
      contactoEmail: "info@glamour.com",
      ciudad: "Cali",     direccion: "Av 6N # 23-45",
      activo: true, creadoEn: serverTimestamp(),
    });

    console.log("✅ 3 proveedores creados");

    // ─── PRODUCTOS ────────────────────────────────────────
    console.log("📦 Creando productos...");

    const productosData = [
      {
        sku: "CAB-001", nombre: "Tinte capilar rubio ceniza 60g",
        categoria: "Cabello",      proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 12000, precioVenta: 28000,
        stockActual: 40, stockMinimo: 10, stockMaximo: 80, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CAB-002", nombre: "Shampoo reparador keratina 400ml",
        categoria: "Cabello",      proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 18000, precioVenta: 42000,
        stockActual: 6, stockMinimo: 10, stockMaximo: 60, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "PIE-001", nombre: "Sérum vitamina C 30ml",
        categoria: "Piel facial",  proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 35000, precioVenta: 89000,
        stockActual: 4, stockMinimo: 5, stockMaximo: 30, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "PIE-002", nombre: "Crema hidratante facial FPS30 50ml",
        categoria: "Piel facial",  proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 28000, precioVenta: 68000,
        stockActual: 0, stockMinimo: 5, stockMaximo: 25, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "CUE-001", nombre: "Crema corporal coco y vainilla 400ml",
        categoria: "Cuerpo",       proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 20000, precioVenta: 48000,
        stockActual: 22, stockMinimo: 8, stockMaximo: 50, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "UNA-001", nombre: "Esmalte gel semipermanente rojo 15ml",
        categoria: "Uñas",         proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 8000,  precioVenta: 22000,
        stockActual: 28, stockMinimo: 12, stockMaximo: 60, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "MAQ-001", nombre: "Base líquida beige natural 30ml",
        categoria: "Maquillaje",   proveedorId: prov2.id, proveedor: "Belleza Total Ltda",
        precioCompra: 25000, precioVenta: 62000,
        stockActual: 7, stockMinimo: 6, stockMaximo: 30, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "MAQ-002", nombre: "Labial mate rosa nude 3.5g",
        categoria: "Maquillaje",   proveedorId: prov3.id, proveedor: "Distribuidora Glamour",
        precioCompra: 12000, precioVenta: 32000,
        stockActual: 20, stockMinimo: 8, stockMaximo: 45, unidadMedida: "unidad", activo: true,
      },
      {
        sku: "FRA-001", nombre: "Perfume floral femenino 50ml",
        categoria: "Fragancias",   proveedorId: prov1.id, proveedor: "Cosméticos Colombia S.A.S",
        precioCompra: 45000, precioVenta: 110000,
        stockActual: 8, stockMinimo: 4, stockMaximo: 20, unidadMedida: "unidad", activo: true,
      },
    ];

    const ids: Record<string, string> = {};
    for (const p of productosData) {
      const ref = await addDoc(collection(db, "productos"), { ...p, creadoEn: serverTimestamp() });
      ids[p.sku] = ref.id;
    }
    console.log(`✅ ${productosData.length} productos creados`);

    // ─── VENTAS ───────────────────────────────────────────
    console.log("🛒 Creando ventas...");

    const ventasData = [
      {
        numeroVenta: "VTA-001",
        clienteNombre: "Valentina Torres", clienteDocumento: "1012345678",
        items: [
          { productoId: ids["CAB-001"], nombreProducto: "Tinte capilar rubio ceniza 60g", cantidad: 2, precioUnitario: 28000, precioCompra: 12000, descuento: 0, subtotal: 56000 },
          { productoId: ids["PIE-001"], nombreProducto: "Sérum vitamina C 30ml",          cantidad: 1, precioUnitario: 89000, precioCompra: 35000, descuento: 0, subtotal: 89000 },
        ],
        subtotal: 145000, descuento: 0, total: 145000, margenTotal: 91000,
        metodoPago: "efectivo", estado: "completada", vendedor: "María García",
      },
      {
        numeroVenta: "VTA-002",
        clienteNombre: "Camila Restrepo", clienteDocumento: "1098765432",
        items: [
          { productoId: ids["MAQ-001"], nombreProducto: "Base líquida beige natural 30ml", cantidad: 1, precioUnitario: 62000, precioCompra: 25000, descuento: 0, subtotal: 62000 },
          { productoId: ids["MAQ-002"], nombreProducto: "Labial mate rosa nude 3.5g",      cantidad: 2, precioUnitario: 32000, precioCompra: 12000, descuento: 0, subtotal: 64000 },
        ],
        subtotal: 126000, descuento: 6000, total: 120000, margenTotal: 77000,
        metodoPago: "tarjeta", estado: "completada", vendedor: "María García",
      },
      {
        numeroVenta: "VTA-003",
        clienteNombre: "Sofía Mendoza", clienteDocumento: "1056789012",
        items: [
          { productoId: ids["FRA-001"], nombreProducto: "Perfume floral femenino 50ml",      cantidad: 1, precioUnitario: 110000, precioCompra: 45000, descuento: 0, subtotal: 110000 },
          { productoId: ids["CUE-001"], nombreProducto: "Crema corporal coco y vainilla 400ml", cantidad: 1, precioUnitario: 48000, precioCompra: 20000, descuento: 0, subtotal: 48000 },
        ],
        subtotal: 158000, descuento: 8000, total: 150000, margenTotal: 93000,
        metodoPago: "nequi", estado: "completada", vendedor: "María García",
      },
      {
        numeroVenta: "VTA-004",
        clienteNombre: "Cliente general",
        items: [
          { productoId: ids["UNA-001"], nombreProducto: "Esmalte gel semipermanente rojo 15ml", cantidad: 3, precioUnitario: 22000, precioCompra: 8000, descuento: 0, subtotal: 66000 },
        ],
        subtotal: 66000, descuento: 0, total: 66000, margenTotal: 42000,
        metodoPago: "efectivo", estado: "completada", vendedor: "María García",
      },
    ];

    for (const v of ventasData) {
      await addDoc(collection(db, "ventas"), { ...v, usuarioId: "seed", creadoEn: serverTimestamp() });
    }
    console.log(`✅ ${ventasData.length} ventas creadas`);

    // ─── DEVOLUCIÓN ───────────────────────────────────────
    console.log("↩️ Creando devolución...");

    await addDoc(collection(db, "devoluciones"), {
      ventaId: "seed", numeroVenta: "VTA-001", usuarioId: "seed",
      motivo: "Producto defectuoso",
      descripcion: "El tinte llegó con el empaque golpeado",
      items: [{ productoId: ids["CAB-001"], nombreProducto: "Tinte capilar rubio ceniza 60g", cantidad: 1, reingresoInventario: true }],
      estado: "pendiente", montoDevuelto: 0,
      creadoEn: serverTimestamp(),
    });

    console.log("✅ Devolución creada");
    console.log("─────────────────────────────────");
    console.log("🎉 Seed completado!");
    console.log("admin@labelleza.com   /  Admin123!");
    console.log("maria@labelleza.com   /  Maria123!");
    console.log("carlos@labelleza.com  /  Carlos123!");

  } catch (error) {
    console.error("❌ Error en seed:", error);
    throw error;
  }
};

export default seedDatabase;
