import { useState } from "react";

export default function NombreModal({ titulo, proyectos, onConfirmar, onCerrar }) {
  const [nombre, setNombre] = useState("");
  const [proyectoId, setProyectoId] = useState(proyectos?.[0]?.id ?? "");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const sinProyecto = proyectos && !proyectoId;

  const enviar = async (e) => {
    e.preventDefault();
    if (!nombre.trim() || sinProyecto) return;
    setEnviando(true);
    try {
      await onConfirmar(nombre.trim(), proyectoId);
      onCerrar();
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-10 flex items-center justify-center bg-black/30"
      onClick={onCerrar}
    >
      <form
        onSubmit={enviar}
        onClick={(e) => e.stopPropagation()}
        className="w-96 rounded-xl bg-white p-5 shadow-xl"
      >
        <h2 className="mb-3 font-semibold text-slate-800">{titulo}</h2>
        <input
          autoFocus
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
        />
        {proyectos && (
          <>
            <label className="mb-1 mt-3 block text-xs text-slate-500">Proyecto</label>
            <select
              value={proyectoId}
              onChange={(e) => setProyectoId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
            >
              {proyectos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
            {proyectos.length === 0 && (
              <p className="mt-2 text-sm text-slate-500">
                Primero crea un board (proyecto).
              </p>
            )}
          </>
        )}
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={enviando || !nombre.trim() || sinProyecto}
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm text-white disabled:opacity-50"
          >
            Crear
          </button>
        </div>
      </form>
    </div>
  );
}