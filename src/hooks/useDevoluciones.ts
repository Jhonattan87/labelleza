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
} from "firebase/firestore";
import { Devolucion, DevolucionForm } from "../types";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export function useDevoluciones() {
  const [devoluciones, setDevoluciones] = useState<Devolucion[]>([]);
  const [loading, setLoading] = useState(true);
  const { usuario } = useAuth();

  useEffect(() => {
    const q = query(
      collection(db, "devoluciones"),
      orderBy("creadoEn", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      const data: Devolucion[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Devolucion[];
      setDevoluciones(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const registrarDevolucion = async (
    datos: DevolucionForm
  ): Promise<void> => {
    try {
      await addDoc(collection(db, "devoluciones"), {
        ...datos,
        usuarioId: usuario?.uid,
        estado: "pendiente",
        creadoEn: serverTimestamp(),
      });
      toast.success("Devolución registrada correctamente");
    } catch (error) {
      toast.error("Error al registrar la devolución");
      console.error(error);
    }
  };

  const actualizarEstado = async (
    id: string,
    estado: "aprobada" | "rechazada",
    tipoResolucion?: string,
    montoDevuelto?: number
  ): Promise<void> => {
    try {
      await updateDoc(doc(db, "devoluciones", id), {
        estado,
        tipoResolucion,
        montoDevuelto: montoDevuelto ?? 0,
      });
      toast.success(`Devolución ${estado}`);
    } catch (error) {
      toast.error("Error al actualizar la devolución");
      console.error(error);
    }
  };

  return {
    devoluciones,
    loading,
    registrarDevolucion,
    actualizarEstado,
  };
}