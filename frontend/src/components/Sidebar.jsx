import { useEffect, useState } from "react";
import {
  Home, Users, MessageSquare, Settings, Filter,
  ChevronRight, LayoutDashboard, Folder,
} from "lucide-react";
import { obtenerCarpetas } from "../api";

// Lista de carpetas de un nivel (se carga solo cuando se despliega)
function Rama({ proyectoId, padreId, nivel, ruta, onCarpeta, recarga }) {
  const [carpetas, setCarpetas] = useState(null);

  useEffect(() => {
    obtenerCarpetas({ proyecto_id: proyectoId, padre_id: padreId ?? "raiz" })
      .then(setCarpetas)
      .catch(() => setCarpetas([]));
  }, [proyectoId, padreId, recarga]);

  const sangria = { paddingLeft: nivel * 14 + 8 };

  if (!carpetas) {
    return <p style={sangria} className="py-1 text-xs text-slate-400">Cargando…</p>;
  }
  if (carpetas.length === 0) {
    return <p style={sangria} className="py-1 text-xs text-slate-400">Sin carpetas</p>;
  }

  return (
    <ul>
      {carpetas.map((c) => (
        <NodoCarpeta
          key={c.id}
          carpeta={c}
          nivel={nivel}
          ruta={ruta}
          onCarpeta={onCarpeta}
          recarga={recarga}
        />
      ))}
    </ul>
  );
}

function NodoCarpeta({ carpeta, nivel, ruta, onCarpeta, recarga }) {
  const [abierto, setAbierto] = useState(false);
  const activa = ruta.carpeta_id === carpeta.id;

  return (
    <li>
      <div
        style={{ paddingLeft: nivel * 14 }}
        className={`flex items-center rounded-lg ${
          activa ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
        }`}
      >
        <button onClick={() => setAbierto((a) => !a)} className="p-1.5" aria-label="Desplegar">
          <ChevronRight
            className={`h-3.5 w-3.5 transition-transform ${abierto ? "rotate-90" : ""}`}
          />
        </button>
        <button
          onClick={() => onCarpeta(carpeta)}
          className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-2 text-left text-sm"
        >
          <Folder className="h-4 w-4 shrink-0 text-indigo-400" />
          <span className="truncate">{carpeta.nombre}</span>
        </button>
      </div>

      {abierto && (
        <Rama
          proyectoId={carpeta.proyecto_id}
          padreId={carpeta.id}
          nivel={nivel + 1}
          ruta={ruta}
          onCarpeta={onCarpeta}
          recarga={recarga}
        />
      )}
    </li>
  );
}

function NodoProyecto({ proyecto, ruta, onProyecto, onCarpeta, recarga }) {
  const [abierto, setAbierto] = useState(false);
  const activo = ruta.proyecto_id === proyecto.id && !ruta.carpeta_id;

  return (
    <li>
      <div
        className={`flex items-center rounded-lg ${
          activo ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
        }`}
      >
        <button onClick={() => setAbierto((a) => !a)} className="p-1.5" aria-label="Desplegar">
          <ChevronRight
            className={`h-3.5 w-3.5 transition-transform ${abierto ? "rotate-90" : ""}`}
          />
        </button>
        <button
          onClick={() => onProyecto(proyecto)}
          className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-2 text-left text-sm"
        >
          <LayoutDashboard className="h-4 w-4 shrink-0 text-violet-600" />
          <span className="truncate">{proyecto.nombre}</span>
        </button>
      </div>

      {abierto && (
        <Rama
          proyectoId={proyecto.id}
          padreId={null}
          nivel={1}
          ruta={ruta}
          onCarpeta={onCarpeta}
          recarga={recarga}
        />
      )}
    </li>
  );
}

export default function Sidebar({ proyectos, ruta, recarga, onInicio, onProyecto, onCarpeta }) {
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

      {/* Panel de proyectos y carpetas */}
      <div className="w-56 overflow-y-auto border-r border-slate-100 p-4">
        <h2 className="mb-4 font-semibold text-slate-800">Sennova</h2>
        <button className="mb-4 flex items-center gap-2 text-sm text-slate-500">
          <Filter className="h-4 w-4" /> Filtrar
        </button>
        <p className="mb-2 text-sm font-medium text-slate-700">Proyectos</p>
        <ul className="space-y-0.5">
          {proyectos.map((p) => (
            <NodoProyecto
              key={p.id}
              proyecto={p}
              ruta={ruta}
              onProyecto={onProyecto}
              onCarpeta={onCarpeta}
              recarga={recarga}
            />
          ))}
        </ul>
      </div>
    </aside>
  );
}