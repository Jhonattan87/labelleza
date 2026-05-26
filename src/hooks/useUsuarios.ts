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
import { Usuario, Rol } from "../types";
import toast from "react-hot-toast";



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
  let credencial: any = null;

  try {
    credencial = await createUser(authTemporal, email, password);
  } catch (authError: any) {
    await deleteApp(appTemporal);
    if (authError.code === "auth/email-already-in-use") {
      toast.error("Este correo ya está registrado en el sistema");
    } else {
      toast.error("Error al crear el usuario");
      console.error(authError);
    }
    return;
  }

  try {
    await setDoc(doc(db, "usuarios", credencial.user.uid), {
      nombre,
      email,
      rol,
      activo:   true,
      creadoEn: serverTimestamp(),
    });
    await deleteApp(appTemporal);
    toast.success("Usuario creado correctamente");
  } catch (firestoreError: any) {
    // Rollback: si Firestore falla, eliminar el usuario de Auth
    // para evitar cuentas huérfanas sin perfil en la app
    try {
      await credencial.user.delete();
    } catch (_) {}
    await deleteApp(appTemporal);
    toast.error("Error al guardar el perfil del usuario. Intenta de nuevo");
    console.error(firestoreError);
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