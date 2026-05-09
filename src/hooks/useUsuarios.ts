import { useState, useEffect } from "react";
import { db, auth } from "../firebase/config";
import {
  collection,
  onSnapshot,
  updateDoc,
  doc,
  setDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { Usuario, Rol } from "../types";
import toast from "react-hot-toast";
import { deleteApp } from "firebase/app";



export function useUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "usuarios"), orderBy("nombre"));
    const unsub = onSnapshot(q, (snap) => {
      const data: Usuario[] = snap.docs.map((d) => ({
        uid: d.id,
        ...d.data(),
      })) as Usuario[];
      setUsuarios(data);
      setLoading(false);
    });
    return unsub;
  }, []);

const crearUsuario = async (
  nombre: string,
  email: string,
  password: string,
  rol: Rol
): Promise<void> => {
  try {
    const { initializeApp, deleteApp } = await import("firebase/app");
    const {
      getAuth,
      createUserWithEmailAndPassword: createUser,
    } = await import("firebase/auth");

    // App temporal para no cerrar sesión del admin
    const appTemporal = initializeApp(
      auth.app.options,
      "appTemporal_" + Date.now()
    );
    const authTemporal = getAuth(appTemporal);

    const credencial = await createUser(authTemporal, email, password);

    await setDoc(doc(db, "usuarios", credencial.user.uid), {
      nombre,
      email,
      rol,
      activo:   true,
      creadoEn: serverTimestamp(),
    });

    // Elimina la app temporal
    await deleteApp(appTemporal);

    toast.success("Usuario creado correctamente");
  } catch (error: any) {
    if (error.code === "auth/email-already-in-use") {
      toast.error("Este correo ya está registrado");
    } else {
      toast.error("Error al crear el usuario");
    }
    console.error(error);
  }
};

  const actualizarRol = async (uid: string, rol: Rol): Promise<void> => {
    try {
      await updateDoc(doc(db, "usuarios", uid), { rol });
      toast.success("Rol actualizado");
    } catch (error) {
      toast.error("Error al actualizar el rol");
      console.error(error);
    }
  };

  const desactivarUsuario = async (uid: string): Promise<void> => {
    try {
      await updateDoc(doc(db, "usuarios", uid), { activo: false });
      toast.success("Usuario desactivado");
    } catch (error) {
      toast.error("Error al desactivar el usuario");
      console.error(error);
    }
  };

  return {
    usuarios,
    loading,
    crearUsuario,
    actualizarRol,
    desactivarUsuario,
  };
}