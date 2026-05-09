import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";



import { auth, db } from "../firebase/config";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  UserCredential,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Usuario } from "../types";

// ─── Forma del contexto ────────────────────────────────────
interface AuthContextType {
  usuario: Usuario | null;
  login: (email: string, password: string) => Promise<UserCredential>;
  logout: () => Promise<void>;
  cargando: boolean;
}

// ─── Crear el contexto ─────────────────────────────────────
const AuthContext = createContext<AuthContextType | null>(null);

// ─── Proveedor ─────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const snap = await getDoc(doc(db, "usuarios", user.uid));
          if (snap.exists()) {
            setUsuario({
              uid: user.uid,
              email: user.email!,
              ...snap.data(),
            } as Usuario);
          } else {
            setUsuario(null);
          }
        } catch (error) {
          console.error("Error al obtener usuario:", error);
          setUsuario(null);
        }
      } else {
        setUsuario(null);
      }
      setCargando(false);
    });

    return unsub;
  }, []);

  const login = (email: string, password: string): Promise<UserCredential> =>
    signInWithEmailAndPassword(auth, email, password);

  const logout = (): Promise<void> => signOut(auth);

  return (
    <AuthContext.Provider value={{ usuario, login, logout, cargando }}>
      {!cargando && children}
    </AuthContext.Provider>
  );
}

// ─── Hook para usar el contexto ────────────────────────────
export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}