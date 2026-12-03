import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { obtenerExplorer, crearProyecto, crearCarpeta, subirArchivo, eliminarProyecto, eliminarArchivo,  eliminarCarpeta } from "./api";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Acciones from "./components/Acciones";
import Pestanas from "./components/Pestanas";
import ItemCard from "./components/ItemCard";
import NombreModal from "./components/NombreModal";

const RAIZ = { proyecto_id: null, carpeta_id: null };

export default function App() {
  const [ruta, setRuta] = useState(RAIZ);
  const [pila, setPila] = useState([]); // para el botón "Atrás"
  const [tipo, setTipo] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [data, setData] = useState(null);
  const [proyectos, setProyectos] = useState([]);
  const [favoritos, setFavoritos] = useState(new Set());
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null); // null | "carpeta" | "board"
  const [recarga, setRecarga] = useState(0);

  const refrescar = () => setRecarga((n) => n + 1);

  // Lista de proyectos para la barra lateral
  useEffect(() => {
    obtenerExplorer({ tipo: "board", limit: 100 })
      .then((r) => setProyectos(r.items))
      .catch(() => {});
  }, [recarga]);

  // Contenido de la pantalla principal
  useEffect(() => {
    let cancelado = false;
    const t = setTimeout(
      () => {
        obtenerExplorer({ ...ruta, tipo, q: busqueda })
          .then((r) => {
            if (cancelado) return;
            setData(r);
            setError(null);
          })
          .catch((e) => !cancelado && setError(e.message));
      },
      busqueda ? 300 : 0
    );
    return () => {
      cancelado = true;
      clearTimeout(t);
    };
  }, [ruta, tipo, busqueda, recarga]);

  const irA = (nueva) => {
    setPila((p) => [...p, ruta]);
    setRuta(nueva);
  };

  const abrir = (item) => {
    if (item.tipo === "board") irA({ proyecto_id: item.id, carpeta_id: null });
    else if (item.tipo === "carpeta") irA({ proyecto_id: item.proyecto_id, carpeta_id: item.id });
    else window.open(`/api/archivos/${item.id}/descargar`);
  };

  const atras = () => {
    setRuta(pila[pila.length - 1]);
    setPila((p) => p.slice(0, -1));
  };

  const inicio = () => {
    setRuta(RAIZ);
    setPila([]);
  };

  const alternarFavorito = (item) => {
    const clave = `${item.tipo}-${item.id}`;
    setFavoritos((prev) => {
      const nuevo = new Set(prev);
      nuevo.has(clave) ? nuevo.delete(clave) : nuevo.add(clave);
      return nuevo;
    });
  };

  // Crear carpeta o board desde la ventanita
  const guardarNombre = async (nombre) => {
    if (modal === "board") {
      await crearProyecto(nombre);
    } else {
      await crearCarpeta({
        nombre,
        proyecto_id: ruta.proyecto_id,
        carpeta_padre_id: ruta.carpeta_id,
      });
    }
    refrescar();
  };

  const subir = async (archivo) => {
    try {
      await subirArchivo({
        archivo,
        proyecto_id: ruta.proyecto_id,
        carpeta_id: ruta.carpeta_id,
      });
      refrescar();
    } catch (e) {
      setError(e.message);
    }
  };

 // aqui se pega el eliminar en app,jsx  despues del subir
const eliminar = async (item) => {
  const mensajes = {
    carpeta: `¿Eliminar la carpeta "${item.nombre}"?`,
    board: `¿Eliminar el board "${item.nombre}"?`,
    documento: `¿Mover "${item.nombre}" a la papelera?`,
  };
  if (!window.confirm(mensajes[item.tipo])) return;

  const acciones = {
    carpeta: eliminarCarpeta,
    board: eliminarProyecto,
    documento: eliminarArchivo,
  };

  try {
    await acciones[item.tipo](item.id);
    setError(null);
    refrescar();
  } catch (e) {
    setError(e.message);
  }
};
  

  return (
    <div className="h-screen bg-slate-100 p-6">
      <div className="flex h-full overflow-hidden rounded-2xl bg-white shadow">
            <Sidebar
              proyectos={proyectos}
              ruta={ruta}
              recarga={recarga}
              onInicio={inicio}
              onProyecto={(p) => {
                setPila([]);
                setRuta({ proyecto_id: p.id, carpeta_id: null });
              }}
              onCarpeta={(c) => {
                setPila([]);
                setRuta({ proyecto_id: c.proyecto_id, carpeta_id: c.id });
              }}
            />

        <main className="flex min-w-0 flex-1 flex-col">
          <Topbar busqueda={busqueda} onBusqueda={setBusqueda} />

          <div className="flex-1 overflow-y-auto bg-slate-50 p-5">
                <Acciones
                  dentroDeProyecto={Boolean(ruta.proyecto_id)}
                  onNuevaCarpeta={() => setModal("carpeta")}
                  onNuevoBoard={() => setModal("board")}
                  onSubirArchivo={subir}
                />

            {pila.length > 0 && (
              <button
                onClick={atras}
                className="mb-3 flex items-center gap-1 text-sm text-indigo-600"
              >
                <ArrowLeft className="h-4 w-4" /> Atrás
              </button>
            )}

            <Pestanas activa={tipo} onCambiar={setTipo} conteos={data?.conteos} />

            {error && <p className="mb-3 text-red-600">Error: {error}</p>}
            {data && data.items.length === 0 && (
              <p className="text-sm text-slate-500">No hay elementos aquí todavía.</p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data?.items.map((item) => (
                <ItemCard
                  key={`${item.tipo}-${item.id}`}
                  item={item}
                  favorito={favoritos.has(`${item.tipo}-${item.id}`)}
                  onFavorito={alternarFavorito}
                  onAbrir={abrir}
                  onEliminar={eliminar}
                />
              ))}
            </div>
          </div>
        </main>
      </div>

      {modal && (
        <NombreModal
          titulo={modal === "board" ? "Nuevo board" : "Nueva carpeta"}
          onConfirmar={guardarNombre}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  );
}