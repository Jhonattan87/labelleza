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
import { Proveedor } from "../types";
import toast from "react-hot-toast";

export function useProveedores() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "proveedores"), orderBy("nombre"));
    const unsub = onSnapshot(q, (snap) => {
      const data: Proveedor[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Proveedor[];
      setProveedores(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const agregarProveedor = async (
    datos: Omit<Proveedor, "id" | "creadoEn">
  ): Promise<void> => {
    try {
      await addDoc(collection(db, "proveedores"), {
        ...datos,
        activo: true,
        creadoEn: serverTimestamp(),
      });
      toast.success("Proveedor agregado correctamente");
    } catch (error) {
      toast.error("Error al agregar el proveedor");
      console.error(error);
    }
  };

  const actualizarProveedor = async (
    id: string,
    datos: Partial<Proveedor>
  ): Promise<void> => {
    try {
      await updateDoc(doc(db, "proveedores", id), datos);
      toast.success("Proveedor actualizado");
    } catch (error) {
      toast.error("Error al actualizar el proveedor");
      console.error(error);
    }
  };

  const eliminarProveedor = async (id: string): Promise<void> => {
    try {
      await updateDoc(doc(db, "proveedores", id), { activo: false });
      toast.success("Proveedor desactivado");
    } catch (error) {
      toast.error("Error al eliminar");
      console.error(error);
    }
  };

  return {
    proveedores,
    loading,
    agregarProveedor,
    actualizarProveedor,
    eliminarProveedor,
  };
}