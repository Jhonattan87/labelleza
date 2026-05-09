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
  writeBatch,
  increment,
} from "firebase/firestore";
import { Venta, VentaForm } from "../types";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export function useVentas() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);
  const { usuario } = useAuth();

  useEffect(() => {
    const q = query(collection(db, "ventas"), orderBy("creadoEn", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const data: Venta[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Venta[];
      setVentas(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const registrarVenta = async (datos: VentaForm): Promise<void> => {
    try {
      const batch = writeBatch(db);

      // Calcular margen total
      const margenTotal = datos.items.reduce((acc, item) => {
        return acc + (item.precioUnitario - item.precioCompra) * item.cantidad;
      }, 0);

      // Generar número de venta
      const numeroVenta = `VTA-${Date.now()}`;

      // Crear la venta
      const ventaRef = doc(collection(db, "ventas"));
      batch.set(ventaRef, {
        ...datos,
        numeroVenta,
        usuarioId: usuario?.uid,
        vendedor: usuario?.nombre,
        margenTotal,
        estado: "completada",
        creadoEn: serverTimestamp(),
      });

      // Descontar stock de cada producto
      datos.items.forEach((item) => {
        const prodRef = doc(db, "productos", item.productoId);
        batch.update(prodRef, {
          stockActual: increment(-item.cantidad),
          actualizadoEn: serverTimestamp(),
        });
      });

      await batch.commit();
      toast.success("Venta registrada correctamente");
    } catch (error) {
      toast.error("Error al registrar la venta");
      console.error(error);
    }
  };

  const anularVenta = async (id: string): Promise<void> => {
    try {
      await updateDoc(doc(db, "ventas", id), { estado: "anulada" });
      toast.success("Venta anulada");
    } catch (error) {
      toast.error("Error al anular la venta");
      console.error(error);
    }
  };

  const totalVentasHoy = ventas
    .filter((v) => {
      const hoy = new Date().toDateString();
      const fechaVenta = v.creadoEn
        ? new Date((v.creadoEn as any).seconds * 1000).toDateString()
        : "";
      return fechaVenta === hoy && v.estado === "completada";
    })
    .reduce((acc, v) => acc + v.total, 0);

  const margenHoy = ventas
    .filter((v) => {
      const hoy = new Date().toDateString();
      const fechaVenta = v.creadoEn
        ? new Date((v.creadoEn as any).seconds * 1000).toDateString()
        : "";
      return fechaVenta === hoy && v.estado === "completada";
    })
    .reduce((acc, v) => acc + v.margenTotal, 0);

  return {
    ventas,
    loading,
    registrarVenta,
    anularVenta,
    totalVentasHoy,
    margenHoy,
  };
}