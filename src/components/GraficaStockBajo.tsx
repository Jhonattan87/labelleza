import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { Producto } from "../types";

interface Props {
  alertas: Producto[];
}

const colorBarra: Record<string, string> = {
  agotado: "#ef4444",
  critico: "#f97316",
  bajo:    "#eab308",
};

const labelEstado: Record<string, string> = {
  agotado: "Agotado",
  critico: "Crítico",
  bajo:    "Bajo",
};

export default function GraficaStockBajo({ alertas }: Props) {
  if (alertas.length === 0) return null;

  const datos = alertas.map((p) => ({
    nombre: p.nombre.length > 18 ? p.nombre.substring(0, 18) + "…" : p.nombre,
    nombreCompleto: p.nombre,
    stockActual: p.stockActual,
    stockMinimo: p.stockMinimo,
    estado: p.estadoStock ?? "bajo",
  }));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-700">Productos con stock bajo</h2>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-yellow-400 inline-block" />
            Bajo
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block" />
            Crítico
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" />
            Agotado
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={Math.max(datos.length * 44, 120)}>
        <BarChart
          data={datos}
          layout="vertical"
          margin={{ top: 0, right: 40, left: 8, bottom: 0 }}
        >
          <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="nombre"
            width={140}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            formatter={(value: number, _name: string, props: any) => [
              `${value} uds`,
              props.payload.nombreCompleto,
            ]}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs shadow-md">
                  <p className="font-semibold text-gray-800 mb-1">{d.nombreCompleto}</p>
                  <p className="text-gray-600">
                    Stock actual:{" "}
                    <span className="font-medium" style={{ color: colorBarra[d.estado] }}>
                      {d.stockActual} uds
                    </span>
                  </p>
                  <p className="text-gray-500">Stock mínimo: {d.stockMinimo} uds</p>
                  <p className="mt-1">
                    <span
                      className="px-1.5 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: colorBarra[d.estado] + "20",
                        color: colorBarra[d.estado],
                      }}
                    >
                      {labelEstado[d.estado]}
                    </span>
                  </p>
                </div>
              );
            }}
          />
          <Bar dataKey="stockActual" radius={[0, 4, 4, 0]} maxBarSize={22}>
            {datos.map((entry, index) => (
              <Cell key={index} fill={colorBarra[entry.estado]} />
            ))}
          </Bar>
          {datos.map((entry, index) =>
            entry.stockMinimo > 0 ? (
              <ReferenceLine
                key={index}
                x={entry.stockMinimo}
                stroke="#94a3b8"
                strokeDasharray="3 3"
              />
            ) : null
          )}
        </BarChart>
      </ResponsiveContainer>

      <p className="text-xs text-gray-400 mt-3 text-center">
        La línea punteada indica el stock mínimo configurado
      </p>
    </div>
  );
}
