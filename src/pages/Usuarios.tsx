import { useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useUsuarios } from "../hooks/useUsuarios";
import { Usuario, Rol } from "../types";
import { Plus, Search, UserX, Shield } from "lucide-react";
import toast from "react-hot-toast";

const rolesDisponibles: Rol[] = ["administrador", "vendedor", "almacenista"];

const badgeRol: Record<Rol, string> = {
  administrador: "bg-purple-100 text-purple-700",
  vendedor:      "bg-blue-100 text-blue-700",
  almacenista:   "bg-green-100 text-green-700",
};

export default function Usuarios() {
  const { usuarios, loading, crearUsuario, actualizarRol, desactivarUsuario } =
    useUsuarios();

  const [modalNuevo, setModalNuevo] = useState(false);
  const [busqueda, setBusqueda]     = useState("");

  // Formulario
  const [nombre, setNombre]     = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol]           = useState<Rol>("vendedor");

  const usuariosFiltrados = usuarios.filter(
    (u) =>
      u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.email.toLowerCase().includes(busqueda.toLowerCase())
  );

  const limpiarFormulario = () => {
    setNombre("");
    setEmail("");
    setPassword("");
    setRol("vendedor");
  };

  const handleCrear = async () => {
    if (!nombre || !email || !password) {
      toast.error("Todos los campos son obligatorios");
      return;
    }
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    await crearUsuario(nombre, email, password, rol);
    setModalNuevo(false);
    limpiarFormulario();
  };

  const handleCambiarRol = async (uid: string, nuevoRol: Rol) => {
    await actualizarRol(uid, nuevoRol);
  };

  const handleDesactivar = async (uid: string, nombre: string) => {
    if (window.confirm("¿Desactivar al usuario " + nombre + "?")) {
      await desactivarUsuario(uid);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Usuarios</h1>
            <p className="text-gray-500 text-sm">
              {usuarios.filter((u) => u.activo).length} usuarios activos
            </p>
          </div>
          <button
            onClick={() => setModalNuevo(true)}
            className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={18} />
            Nuevo usuario
          </button>
        </div>

        {/* Buscador */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Usuario", "Correo", "Rol", "Estado", "Acciones"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : usuariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    No se encontraron usuarios
                  </td>
                </tr>
              ) : (
                usuariosFiltrados.map((u) => (
                  <tr key={u.uid} className="hover:bg-gray-50 transition-colors">
                    {/* Avatar + nombre */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-pink-600 text-xs font-bold">
                            {u.nombre.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="font-medium text-gray-800">
                          {u.nombre}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    {/* Selector de rol */}
                    <td className="px-4 py-3">
                      <select
                        value={u.rol}
                        onChange={(e) =>
                          handleCambiarRol(u.uid, e.target.value as Rol)
                        }
                        className={`text-xs px-2.5 py-1 rounded-full font-medium border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-200 ${
                          badgeRol[u.rol]
                        }`}
                      >
                        {rolesDisponibles.map((r) => (
                          <option key={r} value={r} className="bg-white text-gray-800">
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          u.activo
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {u.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.activo && (
                        <button
                          onClick={() => handleDesactivar(u.uid, u.nombre)}
                          className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium"
                        >
                          <UserX size={14} />
                          Desactivar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      {/* Modal nuevo usuario */}
      <Modal
        abierto={modalNuevo}
        onCerrar={() => { setModalNuevo(false); limpiarFormulario(); }}
        titulo="Nuevo usuario"
      >
        <div className="space-y-4">
          {/* Info */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start gap-2">
            <Shield size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-blue-700">
              El usuario recibirá acceso al sistema según el rol asignado.
              Comparte las credenciales de forma segura.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nombre completo *
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              placeholder="María González"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Correo electrónico *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              placeholder="maria@labelleza.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Contraseña *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Rol *
            </label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value as Rol)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white capitalize"
            >
              {rolesDisponibles.map((r) => (
                <option key={r} value={r} className="capitalize">
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Descripcion roles */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
            <p className="text-xs font-medium text-gray-600 mb-2">
              Permisos por rol
            </p>
            <p className="text-xs text-gray-500">
              <span className="font-medium text-purple-600">Administrador</span>
              {" "}— Acceso total, dashboard y gestión de usuarios
            </p>
            <p className="text-xs text-gray-500">
              <span className="font-medium text-blue-600">Vendedor</span>
              {" "}— Ventas, inventario y devoluciones
            </p>
            <p className="text-xs text-gray-500">
              <span className="font-medium text-green-600">Almacenista</span>
              {" "}— Inventario, compras y proveedores
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => { setModalNuevo(false); limpiarFormulario(); }}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleCrear}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Crear usuario
          </button>
        </div>
      </Modal>
    </Layout>
  );
}