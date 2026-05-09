import { useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useProveedores } from "../hooks/useProveedores";
import { Proveedor } from "../types";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

type ProveedorForm = Omit<Proveedor, "id" | "creadoEn">;

const formInicial: ProveedorForm = {
  nombre:           "",
  nit:              "",
  contactoNombre:   "",
  contactoTelefono: "",
  contactoEmail:    "",
  ciudad:           "",
  direccion:        "",
  activo:           true,
};

export default function Proveedores() {
  const { proveedores, loading, agregarProveedor, actualizarProveedor, eliminarProveedor } =
    useProveedores();

  const [modalNuevo, setModalNuevo]     = useState(false);
  const [modalEditar, setModalEditar]   = useState(false);
  const [proveedorSel, setProveedorSel] = useState<Proveedor | null>(null);
  const [busqueda, setBusqueda]         = useState("");
  const [form, setForm]                 = useState<ProveedorForm>(formInicial);
  const [guardando, setGuardando]       = useState(false);

  const proveedoresFiltrados = proveedores.filter(
    (p) =>
      p.activo &&
      (p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        (p.nit ?? "").toLowerCase().includes(busqueda.toLowerCase()) ||
        (p.ciudad ?? "").toLowerCase().includes(busqueda.toLowerCase()))
  );

  const handleGuardar = async () => {
    if (!form.nombre) {
      toast.error("El nombre del proveedor es obligatorio");
      return;
    }
    setGuardando(true);
    await agregarProveedor(form);
    setGuardando(false);
    setModalNuevo(false);
    setForm(formInicial);
  };

  const handleEditar = async () => {
    if (!proveedorSel) return;
    setGuardando(true);
    await actualizarProveedor(proveedorSel.id, form);
    setGuardando(false);
    setModalEditar(false);
  };

  const abrirEditar = (proveedor: Proveedor) => {
    setProveedorSel(proveedor);
    setForm({
      nombre:           proveedor.nombre,
      nit:              proveedor.nit ?? "",
      contactoNombre:   proveedor.contactoNombre ?? "",
      contactoTelefono: proveedor.contactoTelefono ?? "",
      contactoEmail:    proveedor.contactoEmail ?? "",
      ciudad:           proveedor.ciudad ?? "",
      direccion:        proveedor.direccion ?? "",
      activo:           proveedor.activo,
    });
    setModalEditar(true);
  };

  const handleEliminar = async (id: string, nombre: string) => {
    if (window.confirm(`¿Desactivar al proveedor "${nombre}"?`)) {
      await eliminarProveedor(id);
    }
  };

  const camposFormulario = (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <label className="block text-xs font-medium text-gray-600 mb-1">Nombre de la empresa *</label>
        <input type="text" value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          placeholder="Ej: Cosméticos Colombia S.A.S" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">NIT</label>
        <input type="text" value={form.nit}
          onChange={(e) => setForm({ ...form, nit: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          placeholder="900123456-1" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Ciudad</label>
        <input type="text" value={form.ciudad}
          onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          placeholder="Bogotá" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Nombre del contacto</label>
        <input type="text" value={form.contactoNombre}
          onChange={(e) => setForm({ ...form, contactoNombre: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          placeholder="María Rodríguez" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Teléfono</label>
        <input type="text" value={form.contactoTelefono}
          onChange={(e) => setForm({ ...form, contactoTelefono: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          placeholder="3001234567" />
      </div>
      <div className="col-span-2">
        <label className="block text-xs font-medium text-gray-600 mb-1">Correo electrónico</label>
        <input type="email" value={form.contactoEmail}
          onChange={(e) => setForm({ ...form, contactoEmail: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          placeholder="ventas@proveedor.com" />
      </div>
      <div className="col-span-2">
        <label className="block text-xs font-medium text-gray-600 mb-1">Dirección</label>
        <input type="text" value={form.direccion}
          onChange={(e) => setForm({ ...form, direccion: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          placeholder="Cra 15 # 93-75" />
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Proveedores</h1>
            <p className="text-gray-500 text-sm">
              {proveedores.filter((p) => p.activo).length} proveedores activos
            </p>
          </div>
          <button
            onClick={() => setModalNuevo(true)}
            className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={18} />
            Nuevo proveedor
          </button>
        </div>

        {/* Buscador */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, NIT o ciudad..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
        </div>

        {/* Tarjetas */}
        {loading ? (
          <p className="text-center text-gray-400 py-12">Cargando proveedores...</p>
        ) : proveedoresFiltrados.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No se encontraron proveedores</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {proveedoresFiltrados.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3 hover:border-pink-200 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800 text-sm">{p.nombre}</h3>
                    {p.nit && (
                      <p className="text-xs text-gray-400 mt-0.5">NIT: {p.nit}</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => abrirEditar(p)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Pencil size={14} className="text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleEliminar(p.id, p.nombre)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-gray-500">
                  {p.contactoNombre && (
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-gray-400">Contacto</span>
                      <span className="text-gray-700">{p.contactoNombre}</span>
                    </div>
                  )}
                  {p.contactoTelefono && (
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-gray-400">Teléfono</span>
                      <span className="text-gray-700">{p.contactoTelefono}</span>
                    </div>
                  )}
                  {p.contactoEmail && (
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-gray-400">Email</span>
                      <a
                        href={`mailto:${p.contactoEmail}`}
                        className="text-pink-600 hover:underline truncate"
                      >
                        {p.contactoEmail}
                      </a>
                    </div>
                  )}
                  {p.ciudad && (
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-gray-400">Ciudad</span>
                      <span className="text-gray-700">{p.ciudad}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal nuevo */}
      <Modal
        abierto={modalNuevo}
        onCerrar={() => { setModalNuevo(false); setForm(formInicial); }}
        titulo="Nuevo proveedor"
        ancho="max-w-xl"
      >
        {camposFormulario}
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => { setModalNuevo(false); setForm(formInicial); }}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleGuardar}
            disabled={guardando}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {guardando ? "Guardando..." : "Guardar proveedor"}
          </button>
        </div>
      </Modal>

      {/* Modal editar */}
      <Modal
        abierto={modalEditar}
        onCerrar={() => setModalEditar(false)}
        titulo={`Editar — ${proveedorSel?.nombre}`}
        ancho="max-w-xl"
      >
        {camposFormulario}
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setModalEditar(false)}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleEditar}
            disabled={guardando}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </Modal>
    </Layout>
  );
}