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
} from "firebase/firestore";
import { OrdenCompra, OrdenCompraForm } from "../types";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export function useCompras() {
  const [ordenes, setOrdenes] = useState<OrdenCompra[]>([]);
  const [loading, setLoading] = useState(true);
  const { usuario } = useAuth();

  useEffect(() => {
    const q = query(
      collection(db, "ordenes_compra"),
      orderBy("creadoEn", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      const data: OrdenCompra[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as OrdenCompra[];
      setOrdenes(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const crearOrden = async (datos: OrdenCompraForm): Promise<void> => {
    try {
      const numeroOrden = `OC-${Date.now()}`;
      await addDoc(collection(db, "ordenes_compra"), {
        ...datos,
        numeroOrden,
        usuarioId: usuario?.uid,
        estado: "pendiente",
        creadoEn: serverTimestamp(),
      });
      toast.success("Orden de compra creada correctamente");
    } catch (error) {
      toast.error("Error al crear la orden");
      console.error(error);
    }
  };

  const recibirOrden = async (
    ordenId: string,
    items: OrdenCompra["items"]
  ): Promise<void> => {
    try {
      const batch = writeBatch(db);

      // Actualizar estado de la orden
      batch.update(doc(db, "ordenes_compra", ordenId), {
        estado: "recibida",
        recibidoEn: serverTimestamp(),
      });

      // Aumentar stock de cada producto
      items.forEach((item) => {
        const prodRef = doc(db, "productos", item.productoId);
        batch.update(prodRef, {
          stockActual: item.cantidadRecibida,
          actualizadoEn: serverTimestamp(),
        });
      });

      await batch.commit();
      toast.success("Orden recibida — stock actualizado");
    } catch (error) {
      toast.error("Error al recibir la orden");
      console.error(error);
    }
  };

  const cancelarOrden = async (id: string): Promise<void> => {
    try {
      await updateDoc(doc(db, "ordenes_compra", id), { estado: "cancelada" });
      toast.success("Orden cancelada");
    } catch (error) {
      toast.error("Error al cancelar la orden");
      console.error(error);
    }
  };

  return {
    ordenes,
    loading,
    crearOrden,
    recibirOrden,
    cancelarOrden,
  };
}