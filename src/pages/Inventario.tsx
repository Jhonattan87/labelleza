import { useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import GraficaStockBajo from "../components/GraficaStockBajo";
import { useProductos } from "../hooks/useProductos";
import { useProveedores } from "../hooks/useProveedores";
import { useAuth } from "../context/AuthContext";
import { ProductoForm, EstadoStock } from "../types";
import { Plus, Search, Pencil, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

const badgeEstado: Record<EstadoStock, string> = {
  normal:  "bg-green-100 text-green-700",
  bajo:    "bg-yellow-100 text-yellow-700",
  critico: "bg-orange-100 text-orange-700",
  agotado: "bg-red-100 text-red-700",
};

const productoInicial: ProductoForm = {
  sku:          "",
  nombre:       "",
  descripcion:  "",
  categoria:    "",
  proveedorId:  "",
  proveedor:    "",
  precioCompra: 0,
  precioVenta:  0,
  stockActual:  0,
  stockMinimo:  5,
  stockMaximo:  100,
  unidadMedida: "unidad",
  activo:       true,
};

export default function Inventario() {
  const { productos, loading, alertasActivas, agregarProducto, actualizarProducto, actualizarStockMinimo } = useProductos();
  const { proveedores } = useProveedores();
  const { usuario } = useAuth();
  const soloLectura = usuario?.rol === "vendedor";

  const [busqueda, setBusqueda]           = useState("");
  const [modalNuevo, setModalNuevo]       = useState(false);
  const [modalEditar, setModalEditar]     = useState(false);
  const [modalStock, setModalStock]       = useState(false);
  const [productoSel, setProductoSel]     = useState<any>(null);
  const [form, setForm]                   = useState<ProductoForm>(productoInicial);
  const [stockMin, setStockMin]           = useState(0);
  const [stockMax, setStockMax]           = useState(0);
  const [filtroEstado, setFiltroEstado]   = useState<string>("todos");
  const [guardando, setGuardando]         = useState(false);

  const categorias = [
    "Cabello", "Piel facial", "Cuerpo", "Uñas", "Maquillaje", "Fragancias",
  ];

  const productosFiltrados = productos.filter((p) => {
    const coincideBusqueda =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.sku.toLowerCase().includes(busqueda.toLowerCase());
    const coincideEstado =
      filtroEstado === "todos" || p.estadoStock === filtroEstado;
    return coincideBusqueda && coincideEstado && p.activo;
  });

  const handleGuardar = async () => {
    if (!form.nombre || !form.sku || !form.categoria) {
      toast.error("Nombre, SKU y categoría son obligatorios");
      return;
    }
    setGuardando(true);
    await agregarProducto(form);
    setGuardando(false);
    setModalNuevo(false);
    setForm(productoInicial);
  };

  const handleEditar = async () => {
    if (!productoSel) return;
    setGuardando(true);
    await actualizarProducto(productoSel.id, form);
    setGuardando(false);
    setModalEditar(false);
  };

  const handleActualizarStock = async () => {
    if (!productoSel) return;
    setGuardando(true);
    await actualizarStockMinimo(productoSel.id, stockMin, stockMax);
    setGuardando(false);
    setModalStock(false);
  };

  const abrirEditar = (producto: any) => {
    setProductoSel(producto);
    setForm({
      sku:          producto.sku,
      nombre:       producto.nombre,
      descripcion:  producto.descripcion ?? "",
      categoria:    producto.categoria,
      proveedorId:  producto.proveedorId ?? "",
      proveedor:    producto.proveedor ?? "",
      precioCompra: producto.precioCompra,
      precioVenta:  producto.precioVenta,
      stockActual:  producto.stockActual,
      stockMinimo:  producto.stockMinimo,
      stockMaximo:  producto.stockMaximo,
      unidadMedida: producto.unidadMedida,
      activo:       producto.activo,
    });
    setModalEditar(true);
  };

  const abrirStock = (producto: any) => {
    setProductoSel(producto);
    setStockMin(producto.stockMinimo);
    setStockMax(producto.stockMaximo);
    setModalStock(true);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Inventario</h1>
            <p className="text-gray-500 text-sm">
              {productos.filter((p) => p.activo).length} productos registrados
            </p>
          </div>
          {!soloLectura && (
            <button
              onClick={() => setModalNuevo(true)}
              className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              <Plus size={18} />
              Nuevo producto
            </button>
          )}
        </div>

        {/* Gráfica stock bajo */}
        <GraficaStockBajo alertas={alertasActivas} />

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Buscar por nombre o SKU..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
            />
          </div>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
          >
            <option value="todos">Todos los estados</option>
            <option value="normal">Normal</option>
            <option value="bajo">Stock bajo</option>
            <option value="critico">Stock crítico</option>
            <option value="agotado">Agotado</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["SKU", "Producto", "Categoría", "Proveedor", "Stock", "Precio venta", "Margen", "Estado", "Acciones"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-gray-400">
                    Cargando productos...
                  </td>
                </tr>
              ) : productosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-gray-400">
                    No se encontraron productos
                  </td>
                </tr>
              ) : (
                productosFiltrados.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      {p.sku}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800 max-w-48 truncate">
                      {p.nombre}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.categoria}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {p.proveedor ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-700">
                      {p.stockActual}
                      <span className="text-xs text-gray-400 font-normal ml-1">
                        / mín {p.stockMinimo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      ${p.precioVenta.toLocaleString("es-CO")}
                    </td>
                    <td className="px-4 py-3 text-green-600 font-medium">
                      {p.margen}%
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                          badgeEstado[p.estadoStock ?? "normal"]
                        }`}
                      >
                        {p.estadoStock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!soloLectura && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => abrirEditar(p)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Editar producto"
                          >
                            <Pencil size={14} className="text-gray-500" />
                          </button>
                          <button
                            onClick={() => abrirStock(p)}
                            className="p-1.5 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Configurar alertas de stock"
                          >
                            <AlertTriangle size={14} className="text-amber-500" />
                          </button>
                        </div>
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

      {/* Modal nuevo producto */}
      <Modal
        abierto={modalNuevo}
        onCerrar={() => { setModalNuevo(false); setForm(productoInicial); }}
        titulo="Nuevo producto"
        ancho="max-w-2xl"
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nombre del producto *
            </label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              placeholder="Ej: Tinte capilar rubio ceniza 60g"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              SKU *
            </label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              placeholder="Ej: CAB-001"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Categoría *
            </label>
            <select
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
            >
              <option value="">Seleccionar...</option>
              {categorias.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Proveedor
            </label>
            <select
              value={form.proveedorId}
              onChange={(e) => {
                const prov = proveedores.find((p) => p.id === e.target.value);
                setForm({
                  ...form,
                  proveedorId: e.target.value,
                  proveedor: prov?.nombre ?? "",
                });
              }}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
            >
              <option value="">Sin proveedor</option>
              {proveedores.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Unidad de medida
            </label>
            <select
              value={form.unidadMedida}
              onChange={(e) => setForm({ ...form, unidadMedida: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
            >
              <option value="unidad">Unidad</option>
              <option value="ml">Mililitros (ml)</option>
              <option value="g">Gramos (g)</option>
              <option value="kg">Kilogramos (kg)</option>
              <option value="caja">Caja</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Precio de compra ($)
            </label>
            <input
              type="number"
              value={form.precioCompra}
              onChange={(e) => setForm({ ...form, precioCompra: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              min={0}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Precio de venta ($)
            </label>
            <input
              type="number"
              value={form.precioVenta}
              onChange={(e) => setForm({ ...form, precioVenta: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              min={0}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Stock actual
            </label>
            <input
              type="number"
              value={form.stockActual}
              onChange={(e) => setForm({ ...form, stockActual: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              min={0}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Stock mínimo (alerta)
            </label>
            <input
              type="number"
              value={form.stockMinimo}
              onChange={(e) => setForm({ ...form, stockMinimo: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              min={0}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Stock máximo
            </label>
            <input
              type="number"
              value={form.stockMaximo}
              onChange={(e) => setForm({ ...form, stockMaximo: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              min={0}
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Descripción
            </label>
            <textarea
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 resize-none"
              placeholder="Descripción opcional del producto"
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => { setModalNuevo(false); setForm(productoInicial); }}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleGuardar}
            disabled={guardando}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {guardando ? "Guardando..." : "Guardar producto"}
          </button>
        </div>
      </Modal>

      {/* Modal editar producto */}
      <Modal
        abierto={modalEditar}
        onCerrar={() => setModalEditar(false)}
        titulo="Editar producto"
        ancho="max-w-2xl"
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nombre del producto
            </label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Precio de compra ($)
            </label>
            <input
              type="number"
              value={form.precioCompra}
              onChange={(e) => setForm({ ...form, precioCompra: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Precio de venta ($)
            </label>
            <input
              type="number"
              value={form.precioVenta}
              onChange={(e) => setForm({ ...form, precioVenta: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Stock actual
            </label>
            <input
              type="number"
              value={form.stockActual}
              onChange={(e) => setForm({ ...form, stockActual: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Categoría
            </label>
            <select
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
            >
              {categorias.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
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

      {/* Modal configurar stock mínimo */}
      <Modal
        abierto={modalStock}
        onCerrar={() => setModalStock(false)}
        titulo={`Alertas de stock — ${productoSel?.nombre}`}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Define los umbrales de alerta para este producto. El sistema te
            avisará cuando el stock baje del mínimo.
          </p>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Stock mínimo (alerta crítica)
            </label>
            <input
              type="number"
              value={stockMin}
              onChange={(e) => setStockMin(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              min={0}
            />
            <p className="text-xs text-gray-400 mt-1">
              Se mostrará alerta cuando el stock sea igual o menor a este valor
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Stock máximo (capacidad)
            </label>
            <input
              type="number"
              value={stockMax}
              onChange={(e) => setStockMax(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              min={0}
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setModalStock(false)}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleActualizarStock}
            disabled={guardando}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {guardando ? "Guardando..." : "Guardar alertas"}
          </button>
        </div>
      </Modal>
    </Layout>
  );
}