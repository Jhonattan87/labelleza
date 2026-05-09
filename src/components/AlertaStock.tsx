import { AlertTriangle } from "lucide-react";
import { Producto } from "../types";

interface Props {
  alertas: Producto[];
}

const badgeColor: Record<string, string> = {
  agotado: "bg-red-100 text-red-700",
  critico: "bg-orange-100 text-orange-700",
  bajo:    "bg-yellow-100 text-yellow-700",
};

export default function AlertaStock({ alertas }: Props) {
  if (alertas.length === 0) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={18} className="text-amber-600" />
        <p className="font-medium text-amber-800 text-sm">
          {alertas.length} producto(s) con stock bajo
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {alertas.map((p) => (
          <span
            key={p.id}
            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              badgeColor[p.estadoStock ?? "bajo"]
            }`}
          >
            {p.nombre} — {p.stockActual} uds
          </span>
        ))}
      </div>
    </div>
  );
}