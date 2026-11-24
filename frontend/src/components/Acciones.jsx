import { useRef } from "react";
import { FolderPlus, LayoutDashboard, Upload } from "lucide-react";

function Boton({ Icono, color, onClick, disabled, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={disabled ? "Abre un proyecto primero" : undefined}
      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Icono className={`h-4 w-4 ${color}`} /> {children}
    </button>
  );
}

export default function Acciones({
  dentroDeProyecto,
  onNuevaCarpeta,
  onNuevoBoard,
  onSubirArchivo,
}) {
  const inputRef = useRef(null);

  return (
    <div className="mb-5 grid grid-cols-3 gap-3">
      <Boton Icono={FolderPlus} color="text-indigo-500" onClick={onNuevaCarpeta}>
        Nueva carpeta
      </Boton>
      <Boton Icono={LayoutDashboard} color="text-violet-600" onClick={onNuevoBoard}>
        Nuevo board
      </Boton>
      <Boton
        Icono={Upload}
        color="text-sky-500"
        onClick={() => inputRef.current.click()}
        disabled={!dentroDeProyecto}
      >
        Subir archivo
      </Boton>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const archivo = e.target.files[0];
          if (archivo) onSubirArchivo(archivo);
          e.target.value = "";
        }}
      />
    </div>
  );
}