const USUARIO_ID = 1; // provisional, hasta que hagamos el login

async function enviar(url, opciones) {
  const res = await fetch(url, opciones);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`);
  return data;
}

const JSON_HEADERS = { "Content-Type": "application/json" };

export async function obtenerExplorer(params = {}) {
  const limpios = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  return enviar(`/api/explorer?${new URLSearchParams(limpios)}`);
}

export const crearProyecto = (nombre) =>
  enviar("/api/proyectos", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ nombre, estado: "activo", creado_por: USUARIO_ID }),
  });

export const crearCarpeta = ({ nombre, proyecto_id, carpeta_padre_id }) =>
  enviar("/api/carpetas", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({
      nombre,
      proyecto_id,
      carpeta_padre_id: carpeta_padre_id ?? null,
      creado_por: USUARIO_ID,
    }),
  });

export const subirArchivo = ({ archivo, proyecto_id, carpeta_id }) => {
  const form = new FormData();
  form.append("archivo", archivo);
  form.append("proyecto_id", proyecto_id);
  if (carpeta_id) form.append("carpeta_id", carpeta_id);
  form.append("subido_por", USUARIO_ID);
  return enviar("/api/archivos", { method: "POST", body: form });
};

// despligue de  carpetas para que se muestren en forma de arbol
export async function obtenerCarpetas(params = {}) {
  const limpios = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  return enviar(`/api/carpetas?${new URLSearchParams(limpios)}`);
}

export const eliminarProyecto = (id) =>
  enviar(`/api/proyectos/${id}`, { method: "DELETE" });
// segmento para eliminar una parte de las carpetas
export const eliminarCarpeta = (id) =>
  enviar(`/api/carpetas/${id}`, { method: "DELETE" });  
export const eliminarArchivo = (id) =>
  enviar(`/api/archivos/${id}`, { method: "DELETE" });


