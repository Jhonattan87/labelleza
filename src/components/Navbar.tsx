import { useAuth } from "../context/AuthContext";
import { Bell, Menu } from "lucide-react";
import { useProductos } from "../hooks/useProductos";

interface Props {
  onAbrirSidebar: () => void;
}

export default function Navbar({ onAbrirSidebar }: Props) {
  const { usuario } = useAuth();
  const { alertasActivas } = useProductos();

  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        {/* Botón hamburguesa solo en móvil */}
        <button
          onClick={onAbrirSidebar}
          className="p-2 rounded-xl hover:bg-gray-50 transition-colors lg:hidden"
        >
          <Menu size={20} className="text-gray-600" />
        </button>

        {/* Saludo */}
        <div>
          <p className="text-xs text-gray-400 hidden sm:block">
            Bienvenido de nuevo
          </p>
          <p className="font-semibold text-gray-800 text-sm">
            {usuario?.nombre}
          </p>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Campana */}
        <div className="relative">
          <button className="p-2 rounded-xl hover:bg-gray-50 transition-colors">
            <Bell size={20} className="text-gray-500" />
          </button>
          {alertasActivas.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
              {alertasActivas.length}
            </span>
          )}
        </div>

        {/* Badge rol */}
        <span className="bg-pink-100 text-pink-700 text-xs font-medium px-2 sm:px-3 py-1 rounded-full capitalize hidden sm:block">
          {usuario?.rol}
        </span>
      </div>
    </header>
  );
}