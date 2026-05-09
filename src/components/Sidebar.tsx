import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard, Package, ShoppingCart, RotateCcw,
  Truck, Users, ClipboardList, LogOut, X,
} from "lucide-react";

interface MenuItem {
  to: string;
  icon: React.ElementType;
  label: string;
  roles?: string[];
}

interface Props {
  onCerrar: () => void;
}

const menuItems: MenuItem[] = [
  { to: "/",             icon: LayoutDashboard, label: "Dashboard",    roles: ["administrador", "vendedor"] },
  { to: "/inventario",   icon: Package,         label: "Inventario" },
  { to: "/ventas",       icon: ShoppingCart,    label: "Ventas",       roles: ["administrador", "vendedor"] },
  { to: "/devoluciones", icon: RotateCcw,       label: "Devoluciones" },
  { to: "/proveedores",  icon: Truck,           label: "Proveedores" },
  { to: "/compras",      icon: ClipboardList,   label: "Compras",      roles: ["administrador", "vendedor"] },
  { to: "/usuarios",     icon: Users,           label: "Usuarios",     roles: ["administrador"] },
];

export default function Sidebar({ onCerrar }: Props) {
  const { usuario, logout } = useAuth();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">LB</span>
          </div>
          <div>
            <p className="font-bold text-gray-800 text-sm">LaBelleza</p>
            <p className="text-xs text-gray-400">Sistema de inventario</p>
          </div>
        </div>
        {/* Botón cerrar en móvil */}
        <button
          onClick={onCerrar}
          className="p-1.5 hover:bg-gray-100 rounded-lg lg:hidden"
        >
          <X size={16} className="text-gray-500" />
        </button>
      </div>

      {/* Menú */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems
          .filter((item) => !item.roles || item.roles.includes(usuario?.rol ?? ""))
          .map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={onCerrar}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  isActive
                    ? "bg-pink-50 text-pink-700 font-medium"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
      </nav>

      {/* Usuario */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-pink-600 text-xs font-bold">
              {usuario?.nombre?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-700 truncate">
              {usuario?.nombre}
            </p>
            <p className="text-xs text-gray-400 capitalize">{usuario?.rol}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={16} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}