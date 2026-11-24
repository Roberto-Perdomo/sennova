const TABS = [
  ["todos", "Todos"],
  ["carpeta", "Carpetas"],
  ["board", "Boards"],
  ["documento", "Documentos"],
];

export default function Pestanas({ activa, onCambiar, conteos }) {
  return (
    <div className="mb-4 flex gap-5 border-b border-slate-200 text-sm">
      {TABS.map(([id, etiqueta]) => (
        <button
          key={id}
          onClick={() => onCambiar(id)}
          className={`-mb-px border-b-2 pb-2 ${
            activa === id
              ? "border-indigo-600 font-medium text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          {etiqueta}
          <span className="ml-1 text-xs text-slate-400">{conteos?.[id] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}