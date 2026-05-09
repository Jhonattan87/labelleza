import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  getDocs,
  where,
} from "firebase/firestore";
import { Producto, ProductoForm, EstadoStock } from "../types";
import toast from "react-hot-toast";

function calcularEstadoStock(
  stockActual: number,
  stockMinimo: number
): EstadoStock {
  if (stockActual === 0) return "agotado";
  if (stockActual <= stockMinimo) return "critico";
  if (stockActual <= stockMinimo * 1.5) return "bajo";
  return "normal";
}

function calcularMargen(precioVenta: number, precioCompra: number): number {
  if (!precioVenta) return 0;
  return Number(
    (((precioVenta - precioCompra) / precioVenta) * 100).toFixed(1)
  );
}

export function useProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "productos"), orderBy("nombre"));
    const unsub = onSnapshot(q, (snap) => {
      const data: Producto[] = snap.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          sku: raw.sku,
          nombre: raw.nombre,
          descripcion: raw.descripcion,
          categoria: raw.categoria,
          proveedorId: raw.proveedorId,
          proveedor: raw.proveedor,
          precioCompra: raw.precioCompra,
          precioVenta: raw.precioVenta,
          stockActual: raw.stockActual,
          stockMinimo: raw.stockMinimo,
          stockMaximo: raw.stockMaximo,
          unidadMedida: raw.unidadMedida,
          imagenUrl: raw.imagenUrl,
          activo: raw.activo,
          estadoStock: calcularEstadoStock(raw.stockActual, raw.stockMinimo),
          margen: calcularMargen(raw.precioVenta, raw.precioCompra),
        };
      });
      setProductos(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const agregarProducto = async (datos: ProductoForm): Promise<void> => {
    try {
      const duplicado = await getDocs(
        query(collection(db, "productos"), where("sku", "==", datos.sku.trim()))
      );
      if (!duplicado.empty) {
        toast.error(`El SKU "${datos.sku}" ya está en uso`);
        return;
      }

      await addDoc(collection(db, "productos"), {
        ...datos,
        stockActual: Number(datos.stockActual),
        stockMinimo: Number(datos.stockMinimo),
        stockMaximo: Number(datos.stockMaximo),
        precioCompra: Number(datos.precioCompra),
        precioVenta: Number(datos.precioVenta),
        activo: true,
        creadoEn: serverTimestamp(),
      });
      toast.success("Producto agregado correctamente");
    } catch (error) {
      toast.error("Error al agregar el producto");
      console.error(error);
    }
  };

  const actualizarProducto = async (
    id: string,
    datos: Partial<Producto>
  ): Promise<void> => {
    try {
      await updateDoc(doc(db, "productos", id), {
        ...datos,
        actualizadoEn: serverTimestamp(),
      });
      toast.success("Producto actualizado");
    } catch (error) {
      toast.error("Error al actualizar el producto");
      console.error(error);
    }
  };

  const actualizarStockMinimo = async (
    id: string,
    stockMinimo: number,
    stockMaximo: number
  ): Promise<void> => {
    try {
      await updateDoc(doc(db, "productos", id), {
        stockMinimo: Number(stockMinimo),
        stockMaximo: Number(stockMaximo),
        actualizadoEn: serverTimestamp(),
      });
      toast.success("Alertas de stock actualizadas");
    } catch (error) {
      toast.error("Error al actualizar");
      console.error(error);
    }
  };

  const eliminarProducto = async (id: string): Promise<void> => {
    try {
      await updateDoc(doc(db, "productos", id), { activo: false });
      toast.success("Producto desactivado");
    } catch (error) {
      toast.error("Error al eliminar");
      console.error(error);
    }
  };

  const alertasActivas = productos.filter(
    (p) =>
      p.estadoStock === "agotado" ||
      p.estadoStock === "critico" ||
      p.estadoStock === "bajo"
  );

  return {
    productos,
    loading,
    alertasActivas,
    agregarProducto,
    actualizarProducto,
    actualizarStockMinimo,
    eliminarProducto,
  };
}