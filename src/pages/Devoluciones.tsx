import { useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useDevoluciones } from "../hooks/useDevoluciones";
import { useVentas } from "../hooks/useVentas";
import { useProductos } from "../hooks/useProductos";
import { DevolucionForm, ItemDevolucion, EstadoDevolucion } from "../types";
import { Plus, Search } from "lucide-react";
import toast from "react-hot-toast";

const badgeEstado: Record<EstadoDevolucion, string> = {
  pendiente: "bg-yellow-100 text-yellow-700",
  aprobada:  "bg-green-100 text-green-700",
  rechazada: "bg-red-100 text-red-700",
};

export default function Devoluciones() {
  const { devoluciones, loading, registrarDevolucion, actualizarEstado } = useDevoluciones();
  const { ventas } = useVentas();
  const { productos } = useProductos();

  const [modalNuevo, setModalNuevo]       = useState(false);
  const [modalDetalle, setModalDetalle]   = useState(false);
  const [devolucionSel, setDevolucionSel] = useState<any>(null);
  const [busqueda, setBusqueda]           = useState("");

  // Formulario
  const [ventaId, setVentaId]         = useState("");
  const [motivo, setMotivo]           = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [items, setItems]             = useState<ItemDevolucion[]>([]);

  const motivosDevolucion = [
    "Producto defectuoso",
    "Producto vencido",
    "Error en el pedido",
    "Cliente no satisfecho",
    "Producto incompleto",
    "Otro",
  ];

  // Cuando selecciona una venta, carga sus items
  const handleSeleccionarVenta = (id: string) => {
    setVentaId(id);
    const venta = ventas.find((v) => v.id === id);
    if (!venta) return;
    setItems(
      venta.items.map((item) => ({
        productoId:          item.productoId,
        nombreProducto:      item.nombreProducto,
        cantidad:            0,
        motivoProducto:      "",
        reingresoInventario: true,
      }))
    );
  };

  const actualizarItem = (
    productoId: string,
    campo: keyof ItemDevolucion,
    valor: any
  ) => {
    setItems(
      items.map((i) =>
        i.productoId === productoId ? { ...i, [campo]: valor } : i
      )
    );
  };

  const limpiarFormulario = () => {
    setVentaId("");
    setMotivo("");
    setDescripcion("");
    setItems([]);
  };

  const handleRegistrar = async () => {
    if (!ventaId) {
      toast.error("Selecciona una venta");
      return;
    }
    if (!motivo) {
      toast.error("Selecciona el motivo de la devolución");
      return;
    }
    const itemsValidos = items.filter((i) => i.cantidad > 0);
    if (itemsValidos.length === 0) {
      toast.error("Ingresa la cantidad a devolver de al menos un producto");
      return;
    }

    const venta = ventas.find((v) => v.id === ventaId);
    const form: DevolucionForm = {
      ventaId,
      numeroVenta:   venta?.numeroVenta,
      usuarioId:     "",
      motivo,
      descripcion,
      items:         itemsValidos,
      estado:        "pendiente",
      montoDevuelto: 0,
    };

    await registrarDevolucion(form);
    setModalNuevo(false);
    limpiarFormulario();
  };

  const handleAprobar = async (id: string) => {
    await actualizarEstado(id, "aprobada", "reembolso", 0);
  };

  const handleRechazar = async (id: string) => {
    await actualizarEstado(id, "rechazada");
  };

  const devolucionesFiltradas = devoluciones.filter(
    (d) =>
      (d.numeroVenta ?? "").toLowerCase().includes(busqueda.toLowerCase()) ||
      d.motivo.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Devoluciones</h1>
            <p className="text-gray-500 text-sm">
              {devoluciones.length} devoluciones registradas
            </p>
          </div>
          <button
            onClick={() => setModalNuevo(true)}
            className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={18} />
            Nueva devolución
          </button>
        </div>

        {/* Buscador */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por número de venta o motivo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["N° Venta", "Motivo", "Productos", "Estado", "Fecha", "Acciones"].map(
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
                  <td colSpan={6} className="text-center py-12 text-gray-400">
                    Cargando devoluciones...
                  </td>
                </tr>
              ) : devolucionesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400">
                    No hay devoluciones registradas
                  </td>
                </tr>
              ) : (
                devolucionesFiltradas.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-pink-600 font-medium">
                      {d.numeroVenta ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{d.motivo}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {d.items.length} producto(s)
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                          badgeEstado[d.estado]
                        }`}
                      >
                        {d.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {d.creadoEn
                        ? new Date((d.creadoEn as any).seconds * 1000).toLocaleDateString("es-CO")
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setDevolucionSel(d); setModalDetalle(true); }}
                          className="text-xs text-pink-600 hover:text-pink-800 font-medium"
                        >
                          Ver
                        </button>
                        {d.estado === "pendiente" && (
                          <>
                            <button
                              onClick={() => handleAprobar(d.id)}
                              className="text-xs text-green-600 hover:text-green-800 font-medium"
                            >
                              Aprobar
                            </button>
                            <button
                              onClick={() => handleRechazar(d.id)}
                              className="text-xs text-red-500 hover:text-red-700 font-medium"
                            >
                              Rechazar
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

      {/* Modal nueva devolución */}
      <Modal
        abierto={modalNuevo}
        onCerrar={() => { setModalNuevo(false); limpiarFormulario(); }}
        titulo="Nueva devolución"
        ancho="max-w-2xl"
      >
        <div className="space-y-4">
          {/* Seleccionar venta */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Venta a devolver *
            </label>
            <select
              value={ventaId}
              onChange={(e) => handleSeleccionarVenta(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
            >
              <option value="">Seleccionar venta...</option>
              {ventas
                .filter((v) => v.estado === "completada")
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.numeroVenta} —{" "}
                    {v.clienteNombre ?? "Cliente general"} —{" "}
                    ${v.total.toLocaleString("es-CO")}
                  </option>
                ))}
            </select>
          </div>

          {/* Motivo */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Motivo *
            </label>
            <select
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white"
            >
              <option value="">Seleccionar motivo...</option>
              {motivosDevolucion.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Descripción adicional
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 resize-none"
              placeholder="Detalles adicionales de la devolución"
            />
          </div>

          {/* Items de la venta */}
          {items.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-600 mb-2">
                Productos a devolver
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div
                    key={item.productoId}
                    className="bg-gray-50 rounded-xl p-3 space-y-2"
                  >
                    <p className="text-sm font-medium text-gray-800">
                      {item.nombreProducto}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs text-gray-500">
                          Cantidad a devolver
                        </label>
                        <input
                          type="number"
                          value={item.cantidad}
                          onChange={(e) =>
                            actualizarItem(
                              item.productoId,
                              "cantidad",
                              Number(e.target.value)
                            )
                          }
                          className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 mt-1"
                          min={0}
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <label className="flex items-center gap-2 text-xs text-gray-600 mb-1.5">
                          <input
                            type="checkbox"
                            checked={item.reingresoInventario}
                            onChange={(e) =>
                              actualizarItem(
                                item.productoId,
                                "reingresoInventario",
                                e.target.checked
                              )
                            }
                            className="rounded"
                          />
                          Reingresa al inventario
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => { setModalNuevo(false); limpiarFormulario(); }}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleRegistrar}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Registrar devolución
          </button>
        </div>
      </Modal>

      {/* Modal detalle */}
      <Modal
        abierto={modalDetalle}
        onCerrar={() => { setModalDetalle(false); setDevolucionSel(null); }}
        titulo={`Devolución — ${devolucionSel?.numeroVenta}`}
      >
        {devolucionSel && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-400 text-xs">Motivo</p>
                <p className="font-medium text-gray-800">{devolucionSel.motivo}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Estado</p>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    badgeEstado[devolucionSel.estado as EstadoDevolucion]
                  }`}
                >
                  {devolucionSel.estado}
                </span>
              </div>
              {devolucionSel.descripcion && (
                <div className="col-span-2">
                  <p className="text-gray-400 text-xs">Descripción</p>
                  <p className="text-gray-700">{devolucionSel.descripcion}</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
  <div className="overflow-x-auto">
    <table className="w-full text-sm min-w-[650px]">
                <thead className="bg-gray-50">
                  <tr>
                    {["Producto", "Cantidad", "Reingreso"].map((h) => (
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
                  {devolucionSel.items.map((item: ItemDevolucion, i: number) => (
                    <tr key={i}>
                      <td className="px-3 py-2 text-gray-800">
                        {item.nombreProducto}
                      </td>
                      <td className="px-3 py-2 text-gray-600">{item.cantidad}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            item.reingresoInventario
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {item.reingresoInventario ? "Sí" : "No"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}