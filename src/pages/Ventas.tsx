import { useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useVentas } from "../hooks/useVentas";
import { useProductos } from "../hooks/useProductos";
import { ItemVenta, MetodoPago } from "../types";
import { Plus, Search, ShoppingCart, X } from "lucide-react";
import toast from "react-hot-toast";

const metodosPago: MetodoPago[] = [
  "efectivo",
  "tarjeta",
  "transferencia",
  "nequi",
];

export default function Ventas() {
  const { ventas, loading, registrarVenta, anularVenta } = useVentas();
  const { productos } = useProductos();

  const [modalNuevo, setModalNuevo]     = useState(false);
  const [modalDetalle, setModalDetalle] = useState(false);
  const [guardando, setGuardando]       = useState(false);
  const [ventaSel, setVentaSel]         = useState<any>(null);
  const [busqueda, setBusqueda]         = useState("");
  const [busquedaProd, setBusquedaProd] = useState("");

  // Formulario nueva venta
  const [clienteNombre, setClienteNombre]     = useState("");
  const [clienteDocumento, setClienteDocumento] = useState("");
  const [metodoPago, setMetodoPago]           = useState<MetodoPago>("efectivo");
  const [descuento, setDescuento]             = useState(0);
  const [notas, setNotas]                     = useState("");
  const [carrito, setCarrito]                 = useState<ItemVenta[]>([]);

  // Productos filtrados para buscar
  const productosBusqueda = productos.filter(
    (p) =>
      p.activo &&
      p.stockActual > 0 &&
      (p.nombre.toLowerCase().includes(busquedaProd.toLowerCase()) ||
        p.sku.toLowerCase().includes(busquedaProd.toLowerCase()))
  );

  // Ventas filtradas
  const ventasFiltradas = ventas.filter(
    (v) =>
      v.numeroVenta.toLowerCase().includes(busqueda.toLowerCase()) ||
      (v.clienteNombre ?? "").toLowerCase().includes(busqueda.toLowerCase())
  );

  // Agregar producto al carrito
  const agregarAlCarrito = (productoId: string) => {
    const producto = productos.find((p) => p.id === productoId);
    if (!producto) return;

    const enCarrito = carrito.find((i) => i.productoId === productoId);
    if (enCarrito) {
      if (enCarrito.cantidad >= producto.stockActual) {
        toast.error("No hay suficiente stock");
        return;
      }
      setCarrito(
        carrito.map((i) =>
          i.productoId === productoId
            ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precioUnitario }
            : i
        )
      );
    } else {
      setCarrito([
        ...carrito,
        {
          productoId:       producto.id,
          nombreProducto:   producto.nombre,
          cantidad:         1,
          precioUnitario:   producto.precioVenta,
          precioCompra:     producto.precioCompra,
          descuento:        0,
          subtotal:         producto.precioVenta,
        },
      ]);
    }
    setBusquedaProd("");
  };

  const quitarDelCarrito = (productoId: string) => {
    setCarrito(carrito.filter((i) => i.productoId !== productoId));
  };

  const cambiarCantidad = (productoId: string, cantidad: number) => {
    if (cantidad <= 0) {
      quitarDelCarrito(productoId);
      return;
    }
    const producto = productos.find((p) => p.id === productoId);
    if (producto && cantidad > producto.stockActual) {
      toast.error("No hay suficiente stock");
      return;
    }
    setCarrito(
      carrito.map((i) =>
        i.productoId === productoId
          ? { ...i, cantidad, subtotal: cantidad * i.precioUnitario }
          : i
      )
    );
  };

  const subtotal = carrito.reduce((acc, i) => acc + i.subtotal, 0);
  const total    = subtotal - descuento;

  const limpiarFormulario = () => {
    setCarrito([]);
    setClienteNombre("");
    setClienteDocumento("");
    setMetodoPago("efectivo");
    setDescuento(0);
    setNotas("");
    setBusquedaProd("");
  };

  const handleRegistrarVenta = async () => {
    if (carrito.length === 0) {
      toast.error("Agrega al menos un producto");
      return;
    }
    if (total <= 0) {
      toast.error("El total no puede ser cero");
      return;
    }
    setGuardando(true);
    await registrarVenta({
      clienteNombre,
      clienteDocumento,
      items:      carrito,
      subtotal,
      descuento,
      total,
      metodoPago,
      estado:     "completada",
      notas,
    });
    setGuardando(false);
    setModalNuevo(false);
    limpiarFormulario();
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Ventas</h1>
            <p className="text-gray-500 text-sm">{ventas.length} ventas registradas</p>
          </div>
          <button
            onClick={() => setModalNuevo(true)}
            className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={18} />
            Nueva venta
          </button>
        </div>

        {/* Buscador */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por número de venta o cliente..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
        </div>

        {/* Tabla ventas */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
           <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[750px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["N° Venta", "Cliente", "Vendedor", "Total", "Margen", "Método pago", "Estado", "Fecha", "Acciones"].map(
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
                    Cargando ventas...
                  </td>
                </tr>
              ) : ventasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-gray-400">
                    No hay ventas registradas
                  </td>
                </tr>
              ) : (
                ventasFiltradas.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-pink-600 font-medium">
                      {v.numeroVenta}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {v.clienteNombre ?? "Cliente general"}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{v.vendedor}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      ${v.total.toLocaleString("es-CO")}
                    </td>
                    <td className="px-4 py-3 text-green-600 font-medium">
                      ${v.margenTotal.toLocaleString("es-CO")}
                    </td>
                    <td className="px-4 py-3 text-gray-500 capitalize">
                      {v.metodoPago}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          v.estado === "completada"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {v.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {v.creadoEn
                        ? new Date((v.creadoEn as any).seconds * 1000).toLocaleDateString("es-CO")
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setVentaSel(v); setModalDetalle(true); }}
                          className="text-xs text-pink-600 hover:text-pink-800 font-medium"
                        >
                          Ver
                        </button>
                        {v.estado === "completada" && (
                          <button
                            onClick={() => anularVenta(v.id)}
                            className="text-xs text-red-500 hover:text-red-700 font-medium"
                          >
                            Anular
                          </button>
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

      {/* Modal nueva venta */}
      <Modal
        abierto={modalNuevo}
        onCerrar={() => { setModalNuevo(false); limpiarFormulario(); }}
        titulo="Nueva venta"
        ancho="max-w-3xl"
      >
        <div className="grid grid-cols-2 gap-6">
          {/* Columna izquierda — productos */}
          <div className="space-y-4">
            <p className="text-sm font-medium text-gray-700">Buscar producto</p>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Nombre o SKU..."
                value={busquedaProd}
                onChange={(e) => setBusquedaProd(e.target.value)}
                className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
              />
            </div>

            {/* Lista de productos encontrados */}
            {busquedaProd && (
              <div className="border border-gray-100 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                {productosBusqueda.length === 0 ? (
                  <p className="text-sm text-gray-400 p-3 text-center">
                    No se encontraron productos
                  </p>
                ) : (
                  productosBusqueda.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => agregarAlCarrito(p.id)}
                      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-pink-50 transition-colors text-left border-b border-gray-50 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-800">{p.nombre}</p>
                        <p className="text-xs text-gray-400">{p.sku} — Stock: {p.stockActual}</p>
                      </div>
                      <span className="text-sm font-semibold text-pink-600">
                        ${p.precioVenta.toLocaleString("es-CO")}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Carrito */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">
                Carrito ({carrito.length})
              </p>
              {carrito.length === 0 ? (
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center">
                  <ShoppingCart size={24} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">
                    Busca y agrega productos
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {carrito.map((item) => (
                    <div
                      key={item.productoId}
                      className="flex items-center gap-2 bg-gray-50 rounded-xl p-2.5"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 truncate">
                          {item.nombreProducto}
                        </p>
                        <p className="text-xs text-gray-400">
                          ${item.precioUnitario.toLocaleString("es-CO")} c/u
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => cambiarCantidad(item.productoId, item.cantidad - 1)}
                          className="w-6 h-6 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-bold flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">
                          {item.cantidad}
                        </span>
                        <button
                          onClick={() => cambiarCantidad(item.productoId, item.cantidad + 1)}
                          className="w-6 h-6 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-bold flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-pink-600 w-20 text-right">
                        ${item.subtotal.toLocaleString("es-CO")}
                      </span>
                      <button
                        onClick={() => quitarDelCarrito(item.productoId)}
                        className="p-1 hover:bg-red-50 rounded-lg"
                      >
                        <X size={12} className="text-red-400" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Columna derecha — datos cliente y resumen */}
          <div className="space-y-4">
            <p className="text-sm font-medium text-gray-700">Datos del cliente</p>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Nombre del cliente
              </label>
              <input
                type="text"
                value={clienteNombre}
                onChange={(e) => setClienteNombre(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
                placeholder="Cliente general"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Documento
              </label>
              <input
                type="text"
                value={clienteDocumento}
                onChange={(e) => setClienteDocumento(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
                placeholder="CC / NIT"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Método de pago
              </label>
              <select
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value as MetodoPago)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 bg-white capitalize"
              >
                {metodosPago.map((m) => (
                  <option key={m} value={m} className="capitalize">{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Descuento ($)
              </label>
              <input
                type="number"
                value={descuento}
                onChange={(e) => setDescuento(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
                min={0}
                max={subtotal}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Notas
              </label>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 resize-none"
                placeholder="Observaciones opcionales"
              />
            </div>

            {/* Resumen */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Descuento</span>
                <span className="text-red-500">-${descuento.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-800 border-t border-gray-200 pt-2">
                <span>Total</span>
                <span className="text-pink-600">${total.toLocaleString("es-CO")}</span>
              </div>
            </div>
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
            onClick={handleRegistrarVenta}
            disabled={guardando}
            className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {guardando ? "Registrando..." : `Registrar venta — $${total.toLocaleString("es-CO")}`}
          </button>
        </div>
      </Modal>

      {/* Modal detalle venta */}
      <Modal
        abierto={modalDetalle}
        onCerrar={() => { setModalDetalle(false); setVentaSel(null); }}
        titulo={`Detalle — ${ventaSel?.numeroVenta}`}
      >
        {ventaSel && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-400 text-xs">Cliente</p>
                <p className="font-medium text-gray-800">
                  {ventaSel.clienteNombre ?? "Cliente general"}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Vendedor</p>
                <p className="font-medium text-gray-800">{ventaSel.vendedor}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Método de pago</p>
                <p className="font-medium text-gray-800 capitalize">{ventaSel.metodoPago}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Estado</p>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    ventaSel.estado === "completada"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {ventaSel.estado}
                </span>
              </div>
            </div>

            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["Producto", "Cant.", "Precio", "Subtotal"].map((h) => (
                      <th key={h} className="text-left px-3 py-2 text-xs font-medium text-gray-500">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {ventaSel.items.map((item: ItemVenta, i: number) => (
                    <tr key={i}>
                      <td className="px-3 py-2 text-gray-800">{item.nombreProducto}</td>
                      <td className="px-3 py-2 text-gray-600">{item.cantidad}</td>
                      <td className="px-3 py-2 text-gray-600">
                        ${item.precioUnitario.toLocaleString("es-CO")}
                      </td>
                      <td className="px-3 py-2 font-medium text-gray-800">
                        ${item.subtotal.toLocaleString("es-CO")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-1.5">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${ventaSel.subtotal.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Descuento</span>
                <span>-${ventaSel.descuento.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between text-sm text-green-600 font-medium">
                <span>Margen</span>
                <span>${ventaSel.margenTotal.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-800 border-t border-gray-200 pt-2">
                <span>Total</span>
                <span className="text-pink-600">
                  ${ventaSel.total.toLocaleString("es-CO")}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}