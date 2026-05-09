import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventario from "./pages/Inventario";
import Ventas from "./pages/Ventas";
import Devoluciones from "./pages/Devoluciones";
import Proveedores from "./pages/Proveedores";
import Usuarios from "./pages/Usuarios";
import Compras from "./pages/Compras";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute roles={["administrador", "vendedor"]}><Dashboard /></ProtectedRoute>} />
          <Route path="/inventario" element={<ProtectedRoute><Inventario /></ProtectedRoute>} />
          <Route path="/ventas" element={<ProtectedRoute roles={["administrador", "vendedor"]}><Ventas /></ProtectedRoute>} />
          <Route path="/devoluciones" element={<ProtectedRoute><Devoluciones /></ProtectedRoute>} />
          <Route path="/proveedores" element={<ProtectedRoute><Proveedores /></ProtectedRoute>} />
          <Route path="/compras" element={<ProtectedRoute roles={["administrador", "vendedor"]}><Compras /></ProtectedRoute>} />
          <Route path="/usuarios" element={<ProtectedRoute roles={["administrador"]}><Usuarios /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}