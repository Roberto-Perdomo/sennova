import {
  Home, Users, MessageSquare, Settings, Filter, ChevronRight, LayoutDashboard,
} from "lucide-react";

export default function Sidebar({ proyectos, proyectoActivo, onInicio, onProyecto }) {
  return (
    <aside className="flex shrink-0">
      {/* Barra de íconos */}
      <div className="flex w-14 flex-col items-center gap-3 border-r border-slate-100 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white">
          S
        </div>
        <p className="mt-3 text-[10px] font-medium uppercase text-slate-400">Main</p>
        <button onClick={onInicio} className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
          <Home className="h-4 w-4" />
        </button>
        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-50">
          <Users className="h-4 w-4" />
        </button>
        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-50">
          <MessageSquare className="h-4 w-4" />
        </button>
        <p className="mt-3 text-[10px] font-medium uppercase text-slate-400">Others</p>
        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-50">
          <Settings className="h-4 w-4" />
        </button>
      </div>

      {/* Panel de proyectos */}
      <div className="w-56 border-r border-slate-100 p-4">
        <h2 className="mb-4 font-semibold text-slate-800">Sennova</h2>
        <button className="mb-4 flex items-center gap-2 text-sm text-slate-500">
          <Filter className="h-4 w-4" /> Filtrar
        </button>
        <p className="mb-2 text-sm font-medium text-slate-700">Proyectos</p>
        <ul className="space-y-1">
          {proyectos.map((p) => (
            <li key={p.id}>
              <button
                onClick={() => onProyecto(p)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${
                  proyectoActivo === p.id
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <LayoutDashboard className="h-4 w-4 shrink-0 text-violet-600" />
                <span className="truncate">{p.nombre}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}