import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Rol } from "../types";

interface Props {
  children: ReactNode;
  rol?: Rol;
}

export default function ProtectedRoute({ children, rol }: Props) {
  const { usuario } = useAuth();

  if (!usuario) return <Navigate to="/login" />;
  if (rol && usuario.rol !== rol) return <Navigate to="/" />;

  return <>{children}</>;
}