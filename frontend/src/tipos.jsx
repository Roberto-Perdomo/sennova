import { Folder, FileText } from "lucide-react";

const IconoBoard = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} fill="currentColor" aria-hidden="true">
    <rect x="6" y="8" width="52" height="48" rx="7" opacity="0.2" />
    <rect x="13" y="16" width="11" height="24" rx="3" />
    <rect x="26.5" y="16" width="11" height="32" rx="3" />
    <rect x="40" y="16" width="11" height="16" rx="3" />
  </svg>
);

export const TIPOS = {
  carpeta: { etiqueta: "Carpeta", Icono: Folder, color: "text-indigo-400" },
  board: { etiqueta: "Board", Icono: IconoBoard, color: "text-violet-600" },
  documento: { etiqueta: "Documento", Icono: FileText, color: "text-sky-400" },
};