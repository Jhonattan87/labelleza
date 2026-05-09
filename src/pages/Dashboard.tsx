import { useState } from "react";
import Layout from "../components/Layout";
import AlertaStock from "../components/AlertaStock";
import { useProductos } from "../hooks/useProductos";
import { useVentas } from "../hooks/useVentas";
import { useAuth } from "../context/AuthContext";
import seedDatabase from "../firebase/seed";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  TrendingUp,
  ShoppingCart,
  AlertTriangle,
  Package,
  DollarSign,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

export default function Dashboard() {
  const { productos, alertasActivas } = useProductos();
  const { ventas, totalVentasHoy, margenHoy } = useVentas();
  const { usuario } = useAuth();
  const [cargandoSeed, setCargandoSeed] = useState(false);

  const handleSeed = async () => {
    if (!window.confirm("¿Eliminar todos los datos actuales y cargar datos de prueba? Esta acción no se puede deshacer.")) return;
    setCargandoSeed(true);
    try {
      await seedDatabase();
      toast.success("Datos de prueba cargados correctamente");
    } catch {
      toast.error("Error al cargar datos de prueba");
    } finally {
      setCargandoSeed(false);
    }
  };

  // Ventas de los últimos 7 días para la gráfica
  const ventasUltimos7Dias = () => {
    const dias: Record<string, { ventas: number; margen: number }> = {};

    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      const key = fecha.toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "short",
      });
      dias[key] = { ventas: 0, margen: 0 };
    }

    ventas
      .filter((v) => v.estado === "completada")
      .forEach((v) => {
        if (!v.creadoEn) return;
        const fecha = new Date((v.creadoEn as any).seconds * 1000);
        const key = fecha.toLocaleDateString("es-CO", {
          day: "2-digit",
          month: "short",
        });
        if (dias[key] !== undefined) {
          dias[key].ventas += v.total;
          dias[key].margen += v.margenTotal;
        }
      });

    return Object.entries(dias).map(([fecha, datos]) => ({
      fecha,
      ventas: datos.ventas,
      margen: datos.margen,
    }));
  };

  // Top 5 productos más vendidos
  const topProductos = () => {
    const conteo: Record<string, { nombre: string; unidades: number; total: number }> = {};

    ventas
      .filter((v) => v.estado === "completada")
      .forEach((v) => {
        v.items.forEach((item) => {
          if (!conteo[item.productoId]) {
            conteo[item.productoId] = {
              nombre: item.nombreProducto,
              unidades: 0,
              total: 0,
            };
          }
          conteo[item.productoId].unidades += item.cantidad;
          conteo[item.productoId].total    += item.subtotal;
        });
      });

    return Object.values(conteo)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  };

  const kpis = [
    {
      label: "Ventas hoy",
      value: ventas.filter((v) => {
        if (!v.creadoEn) return false;
        const fecha = new Date((v.creadoEn as any).seconds * 1000);
        return (
          fecha.toDateString() === new Date().toDateString() &&
          v.estado === "completada"
        );
      }).length,
      icon: ShoppingCart,
      color: "bg-blue-50 text-blue-600",
      formato: "numero",
    },
    {
      label: "Ingresos hoy",
      value: totalVentasHoy,
      icon: DollarSign,
      color: "bg-green-50 text-green-600",
      formato: "pesos",
    },
    {
      label: "Margen hoy",
      value: margenHoy,
      icon: TrendingUp,
      color: "bg-pink-50 text-pink-600",
      formato: "pesos",
    },
    {
      label: "Alertas stock",
      value: alertasActivas.length,
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600",
      formato: "numero",
    },
    {
      label: "Total productos",
      value: productos.length,
      icon: Package,
      color: "bg-purple-50 text-purple-600",
      formato: "numero",
    },
  ];

  const formatearValor = (value: number, formato: string) => {
    if (formato === "pesos") {
      return `$${value.toLocaleString("es-CO")}`;
    }
    return value.toString();
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Título */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Resumen general del negocio</p>
          </div>
          {usuario?.rol === "administrador" && (
            <button
              onClick={handleSeed}
              disabled={cargandoSeed}
              className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600 border border-gray-200 hover:border-gray-300 px-3 py-1.5 rounded-xl transition-colors disabled:opacity-50"
            >
              <RefreshCw size={13} className={cargandoSeed ? "animate-spin" : ""} />
              {cargandoSeed ? "Cargando..." : "Recargar datos de prueba"}
            </button>
          )}
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
          {kpis.map(({ label, value, icon: Icon, color, formato }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-gray-100 p-5"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}
              >
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {formatearValor(value, formato)}
              </p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Alertas de stock */}
        <AlertaStock alertas={alertasActivas} />

        {/* Gráficas */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
          {/* Ventas últimos 7 días */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-700 mb-4">
              Ventas últimos 7 días
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={ventasUltimos7Dias()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) =>
  typeof value === "number"
    ? `$${value.toLocaleString("es-CO")}`
    : value
}
                />
                <Line
                  type="monotone"
                  dataKey="ventas"
                  stroke="#ec4899"
                  strokeWidth={2}
                  dot={false}
                  name="Ventas"
                />
                <Line
                  type="monotone"
                  dataKey="margen"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  name="Margen"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top productos */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-700 mb-4">
              Top 5 productos más vendidos
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topProductos()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="nombre"
                  tick={{ fontSize: 10 }}
                  interval={0}
                  tickFormatter={(v: string) =>
                    v.length > 12 ? v.substring(0, 12) + "..." : v
                  }
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) =>
  typeof value === "number"
    ? `$${value.toLocaleString("es-CO")}`
    : value
}
                />
                <Bar dataKey="total" fill="#ec4899" radius={[4, 4, 0, 0]} name="Total ventas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabla resumen stock crítico */}
        {alertasActivas.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-700 mb-4">
              Detalle stock crítico
            </h2>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 rounded-xl">
                <tr>
                  {["Producto", "SKU", "Stock actual", "Stock mínimo", "Estado"].map(
                    (h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide first:rounded-l-xl last:rounded-r-xl"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {alertasActivas.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {p.nombre}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      {p.sku}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-700">
                      {p.stockActual}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.stockMinimo}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                          p.estadoStock === "agotado"
                            ? "bg-red-100 text-red-700"
                            : p.estadoStock === "critico"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {p.estadoStock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}