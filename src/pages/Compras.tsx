import { useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useCompras } from "../hooks/useCompras";
import { useProveedores } from "../hooks/useProveedores";
import { useProductos } from "../hooks/useProductos";
import { OrdenCompraForm, ItemOrden, EstadoOrden } from "../types";
import { Plus, Search, CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";

const badgeEstado: Record<EstadoOrden, string> = {
  pendiente: "bg-yellow-100 text-yellow-700",
  recibida:  "bg-green-100 text-green-700",
  cancelada: "bg-red-100 text-red-700",
};

export default function Compras() {
  const { ordenes, loading, crearOrden, recibirOrden, cancelarOrden } = useCompras();
  const { proveedores } = useProveedores();
  const { productos, alertasActivas } = useProductos();

  const [modalNuevo, setModalNuevo]     = useState(false);
  const [modalRecibir, setModalRecibir] = useState(false);
  const [guardando, setGuardando]       = useState(false);
  const [ordenSel, setOrdenSel]         = useState<any>(null);
  const [busqueda, setBusqueda]         = useState("");

  // Formulario nueva orden
  const [proveedorId, setProveedorId]   = useState("");
  const [fechaEsperada, setFechaEsperada] = useState("");
  const [notas, setNotas]               = useState("");
  const [items, setItems]               = useState<ItemOrden[]>([]);
  const [productoSel, setProductoSel]   = useState("");
  const [cantidad, setCantidad]         = useState(1);
  const [precioUnitario, setPrecioUnitario] = useState(0);

  const ordenesFiltradas = ordenes.filter(
    (o) =>
      o.numeroOrden.toLowerCase().includes(busqueda.toLowerCase()) ||
      (o.proveedorNombre ?? "").toLowerCase().includes(busqueda.toLowerCase())
  );

  const agregarItem = () => {
    const producto = productos.find((p) => p.id === productoSel);
    if (!producto) {
      toast.error("Selecciona un producto");
      return;
    }
    if (cantidad <= 0) {
      toast.error("La cantidad debe ser mayor a 0");
      return;
    }
    if (precioUnitario <= 0) {
      toast.error("El precio debe ser mayor a 0");
      return;
    }
    const yaExiste = items.find((i) => i.productoId === productoSel);
    if (yaExiste) {
      toast.error("El producto ya está en la orden");
      return;
    }
    setItems([
      ...items,
      {
        productoId:         producto.id,
        nombreProducto:     producto.nombre,
        cantidadSolicitada: cantidad,
        cantidadRecibida:   0,
        precioUnitario,
        subtotal:           cantidad * precioUnitario,
      },
    ]);
    setProductoSel("");
    setCantidad(1);
    setPrecioUnitario(0);
  };

  const quitarItem = (productoId: string) => {
    setItems(items.filter((i) => i.productoId !== productoId));
  };

  const total = items.reduce((acc, i) => acc + i.subtotal, 0);

  const limpiarFormulario = () => {
    setProveedorId("");
    setFechaEsperada("");
    setNotas("");
    setItems([]);
    setProductoSel("");
    setCantidad(1);
    setPrecioUnitario(0);
  };

  const handleCrearOrden = async () => {
    if (!proveedorId) {
      toast.error("Selecciona un proveedor");
      return;
    }
    if (items.length === 0) {
      toast.error("Agrega al menos un producto");
      return;
    }
    const proveedor = proveedores.find((p) => p.id === proveedorId);
    const form: OrdenCompraForm = {
      proveedorId,
      proveedorNombre: proveedor?.nombre,
      usuarioId:       "",
      items,
      estado:          "pendiente",
      total,
      notas,
    };
    if (fechaEsperada) {
      (form as any).fechaEsperada = new Date(fechaEsperada);
    }
    setGuardando(true);
    await crearOrden(form);
    setGuardando(false);
    setModalNuevo(false);
    limpiarFormulario();
  };

  const abrirRecibir = (orden: any) => {
    setOrdenSel({
      ...orden,
      items: orden.items.map((i: ItemOrden) => ({
        ...i,
        cantidadRecibida: i.cantidadSolicitada,
      })),
    });
    setModalRecibir(true);
  };

  const actualizarCantidadRecibida = (productoId: string, cantidad: number) => {
    setOrdenSel({
      ...ordenSel,
      items: ordenSel.items.map((i: ItemOrden) =>
        i.productoId === productoId
          ? { ...i, cantidadRecibida: cantidad }
          : i
      ),
    });
  };

  const handleRecibirOrden = async () => {
    if (!ordenSel) return;
    setGuardando(true);
    await recibirOrden(ordenSel.id, ordenSel.items);
    setGuardando(false);
    setModalRecibir(false);
    setOrdenSel(null);
  };

  const handleCancelar = async (id: string) => {
    if (window.confirm("¿Cancelar esta orden de compra?")) {
      await cancelarOrden(id);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Órdenes de compra
            </h1>
            <p className="text-gray-500 text-sm">
              {ordenes.length} órdenes registradas
            </p>
          </div>
          <button
            onClick={() => setModalNuevo(true)}
            className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={18} />
            Nueva orden
          </button>
        </div>

        {/* Alerta productos con stock bajo */}
        {alertasActivas.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm font-medium text-amber-800 mb-2">
              Productos que necesitan reabastecimiento
            </p>
            <div className="flex flex-wrap gap-2">
              {alertasActivas.map((p) => (
                <span
                  key={p.id}
                  className="text-xs bg-white border border-amber-200 text-amber-700 px-2.5 py-1 rounded-full"
                >
                  {p.nombre} — {p.stockActual} uds
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Buscador */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por número de orden o proveedor..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
  <div className="overflow-x-auto">
    <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["N° Orden", "Proveedor", "Productos", "Total", "Estado", "Fecha esperada", "Acciones"].map(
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
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    Cargando órdenes...
                  </td>
                </tr>
              ) : ordenesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    No hay órdenes de compra
                  </td>
                </tr>
              ) : (
                ordenesFiltradas.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-pink-600 font-medium">
                      {o.numeroOrden}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {o.proveedorNombre ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {o.items.length} producto(s)
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      ${o.total.toLocaleString("es-CO")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                          badgeEstado[o.estado]
                        }`}
                      >
                        {o.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {o.fechaEsperada
                        ? new Date((o.fechaEsperada as any).seconds * 1000).toLocaleDateString("es-CO")
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {o.estado === "pendiente" && (
                          <>
                            <button
                              onClick={() => abrirRecibir(o)}
                              className="flex items-center gap-1 text-xs text-green-600 hover:text-green-800 font-medium"
                            >
                              <CheckCircle size={13} />
                              Recibir
                            </button>
                            <button
                              onClick={() => handleCancelar(o.id)}
                              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium"
                            >
                              <XCircle size={13} />
                              Cancelar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>  
        </div>
      </div>

      {/* Modal nueva orden */}
      <Modal
        abierto={modalNuevo}
        onCerrar={() => { setModalNuevo(false); limpiarFormulario(); }}
        titulo="Nueva orden de compra"
        ancho="max-w-2xl"
      >
        <div className="space-y-4">
          {/* Proveedor y fecha */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Proveedor *
              </label>
              <select
                value={proveedorId}
                onChange={(e) => setProveedorId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
              >
                <option value="">Seleccionar...</option>
                {proveedores.filter((p) => p.activo).map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Fecha esperada de entrega
              </label>
              <input
                type="date"
                value={fechaEsperada}
                onChange={(e) => setFechaEsperada(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              />
            </div>
          </div>

          {/* Agregar productos */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <p className="text-xs font-medium text-gray-600">
              Agregar producto a la orden
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-3 sm:col-span-1">
                <select
                  value={productoSel}
                  onChange={(e) => {
                    setProductoSel(e.target.value);
                    const prod = productos.find((p) => p.id === e.target.value);
                    if (prod) setPrecioUnitario(prod.precioCompra);
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
                >
                  <option value="">Seleccionar producto...</option>
                  {productos.filter((p) => p.activo).map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  type="number"
                  value={cantidad}
                  onChange={(e) => setCantidad(Number(e.target.value))}
                  placeholder="Cantidad"
                  min={1}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
                />
              </div>
              <div>
                <input
                  type="number"
                  value={precioUnitario}
                  onChange={(e) => setPrecioUnitario(Number(e.target.value))}
                  placeholder="Precio unitario"
                  min={0}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
                />
              </div>
            </div>
            <button
              onClick={agregarItem}
              className="w-full py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl text-sm font-medium transition-colors"
            >
              + Agregar producto
            </button>
          </div>

          {/* Lista items */}
          {items.length > 0 && (
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["Producto", "Cant.", "Precio", "Subtotal", ""].map((h) => (
                      <th
                        key={h}
                        className="text-left px-3 py-2 text-xs font-medium text-gray-500"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map((item) => (
                    <tr key={item.productoId}>
                      <td className="px-3 py-2 text-gray-800 text-xs">
                        {item.nombreProducto}
                      </td>
                      <td className="px-3 py-2 text-gray-600 text-xs">
                        {item.cantidadSolicitada}
                      </td>
                      <td className="px-3 py-2 text-gray-600 text-xs">
                        ${item.precioUnitario.toLocaleString("es-CO")}
                      </td>
                      <td className="px-3 py-2 font-medium text-gray-800 text-xs">
                        ${item.subtotal.toLocaleString("es-CO")}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => quitarItem(item.productoId)}
                          className="text-red-400 hover:text-red-600 text-xs"
                        >
                          Quitar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between items-center px-3 py-2 bg-gray-50 border-t border-gray-100">
                <span className="text-xs font-medium text-gray-600">Total</span>
                <span className="text-sm font-bold text-gray-800">
                  ${total.toLocaleString("es-CO")}
                </span>
              </div>
            </div>
          )}

          {/* Notas */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Notas
            </label>
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 resize-none"
              placeholder="Instrucciones especiales para el proveedor"
            />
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
            onClick={handleCrearOrden}
            disabled={guardando}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {guardando ? "Creando..." : `Crear orden — $${total.toLocaleString("es-CO")}`}
          </button>
        </div>
      </Modal>

      {/* Modal recibir orden */}
      <Modal
        abierto={modalRecibir}
        onCerrar={() => { setModalRecibir(false); setOrdenSel(null); }}
        titulo={"Recibir orden — " + (ordenSel?.numeroOrden ?? "")}
      >
        {ordenSel && (
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              Confirma las cantidades recibidas. El stock se actualizará
              automáticamente.
            </p>
            <div className="space-y-3">
              {ordenSel.items.map((item: ItemOrden) => (
                <div
                  key={item.productoId}
                  className="flex items-center justify-between bg-gray-50 rounded-xl p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {item.nombreProducto}
                    </p>
                    <p className="text-xs text-gray-400">
                      Solicitado: {item.cantidadSolicitada}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500">Recibido</label>
                    <input
                      type="number"
                      value={item.cantidadRecibida}
                      onChange={(e) =>
                        actualizarCantidadRecibida(
                          item.productoId,
                          Number(e.target.value)
                        )
                      }
                      className="w-20 px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-pink-200"
                      min={0}
                      max={item.cantidadSolicitada}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { setModalRecibir(false); setOrdenSel(null); }}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleRecibirOrden}
                disabled={guardando}
                className="flex-1 py-2.5 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-xl text-sm font-medium transition-colors"
              >
                {guardando ? "Confirmando..." : "Confirmar recepción"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}