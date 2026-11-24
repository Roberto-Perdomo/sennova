import { Star, MoreVertical } from "lucide-react";
import { TIPOS } from "../tipos.jsx";

const COLORES = [
  "bg-orange-100 text-orange-600",
  "bg-purple-100 text-purple-600",
  "bg-emerald-100 text-emerald-600",
  "bg-sky-100 text-sky-600",
  "bg-amber-100 text-amber-600",
];

const formatearBytes = (b) => {
  if (b < 1024) return `${b} B`;
  if (b < 1024 ** 2) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 ** 2).toFixed(1)} MB`;
};

const detalle = (item) =>
  item.tipo === "documento"
    ? formatearBytes(item.tamano)
    : `${item.total_elementos} ${item.total_elementos === 1 ? "elemento" : "elementos"}`;

export default function ItemCard({ item, favorito, onFavorito, onAbrir }) {
  const { etiqueta, Icono, color } = TIPOS[item.tipo];

  return (
    <div
      onClick={() => onAbrir(item)}
      className="cursor-pointer rounded-xl border border-slate-200 bg-white p-3 transition hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavorito(item);
          }}
          aria-label="Favorito"
        >
          <Star
            className={`h-4 w-4 ${favorito ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
          />
        </button>
        <button onClick={(e) => e.stopPropagation()} className="text-slate-400">
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="flex h-28 items-center justify-center">
        <Icono className={`h-16 w-16 ${color}`} fill="currentColor" stroke="white" strokeWidth={1.5} />
      </div>

      <div className="flex items-end justify-between border-t border-slate-100 pt-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-800">{item.nombre}</p>
          <p className="text-xs text-slate-500">
            {etiqueta} · {detalle(item)}
          </p>
        </div>
        <div className="flex gap-1">
          {item.miembros?.slice(0, 3).map((m, i) => (
            <span
              key={m.id}
              title={m.nombre}
              className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-semibold ${COLORES[i % COLORES.length]}`}
            >
              {m.nombre[0].toUpperCase()}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}