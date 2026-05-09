import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Producto } from "../types";

interface Props {
  alertas: Producto[];
}

const CONFIG: Record<string, { color: string; label: string; bg: string; texto: string }> = {
  agotado: { color: "#ef4444", label: "Agotado",  bg: "bg-red-100",    texto: "text-red-700"    },
  critico: { color: "#f97316", label: "Crítico",  bg: "bg-orange-100", texto: "text-orange-700" },
  bajo:    { color: "#eab308", label: "Bajo",     bg: "bg-yellow-100", texto: "text-yellow-700" },
};

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const { name, value, productos } = payload[0].payload;
  const cfg = CONFIG[name];
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-lg text-xs max-w-[180px]">
      <p className="font-semibold text-gray-700 mb-1">
        {cfg.label} — {value} producto{value !== 1 ? "s" : ""}
      </p>
      {productos.map((p: string) => (
        <p key={p} className="text-gray-500 truncate">• {p}</p>
      ))}
    </div>
  );
};

const RADIAN = Math.PI / 180;
const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  if (percent < 0.07) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      fontSize={13} fontWeight={700}>
      {Math.round(percent * 100)}%
    </text>
  );
};

export default function GraficaStockBajo({ alertas }: Props) {
  if (alertas.length === 0) return null;

  const grupos = ["agotado", "critico", "bajo"].reduce<
    { name: string; value: number; color: string; productos: string[] }[]
  >((acc, estado) => {
    const grupo = alertas.filter((p) => p.estadoStock === estado);
    if (grupo.length > 0) {
      acc.push({
        name: estado,
        value: grupo.length,
        color: CONFIG[estado].color,
        productos: grupo.map((p) => p.nombre),
      });
    }
    return acc;
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-semibold text-gray-800">Stock con alerta</h2>
          <p className="text-xs text-gray-400 mt-0.5">{alertas.length} producto{alertas.length !== 1 ? "s" : ""} requieren atención</p>
        </div>
        <div className="flex gap-2">
          {grupos.map(({ name, value }) => (
            <span key={name}
              className={`text-xs px-2.5 py-1 rounded-full font-semibold ${CONFIG[name].bg} ${CONFIG[name].texto}`}>
              {value} {CONFIG[name].label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Dona */}
        <div className="w-52 h-52 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={grupos}
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                labelLine={false}
                label={CustomLabel}
              >
                {grupos.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Centro de la dona — texto superpuesto visualmente con absolute no aplica en SVG,
            así que mostramos el resumen al lado */}
        <div className="flex-1 space-y-3 w-full">
          {grupos.map(({ name, productos }) => {
            const cfg = CONFIG[name];
            return (
              <div key={name}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.color }} />
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{cfg.label}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {productos.map((nombre) => {
                    const prod = alertas.find((p) => p.nombre === nombre)!;
                    return (
                      <span key={nombre}
                        className={`text-xs px-2.5 py-1 rounded-lg font-medium ${cfg.bg} ${cfg.texto}`}>
                        {nombre}
                        <span className="ml-1.5 opacity-70">({prod.stockActual} uds)</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
