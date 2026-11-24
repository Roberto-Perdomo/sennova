import { Search, Bell } from "lucide-react";

export default function Topbar({ busqueda, onBusqueda }) {
  return (
    <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
      <div className="flex w-72 items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
          placeholder="Buscar..."
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>
      <div className="flex items-center gap-4">
        <Bell className="h-4 w-4 text-slate-500" />
        <div className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-600">
            U
          </span>
          <span className="text-sm text-slate-700">Usuario Prueba</span>
        </div>
      </div>
    </header>
  );
}