import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/apiConfig";

function ListaPeliculas({ peliculas, cargarPeliculas }) {

    const { token } = useAuth();
    const [fotosUrl, setFotosUrl] = useState({});

    // EDITAR
    const [editando, setEditando] = useState(null);
    const [titulo, setTitulo] = useState("");
    const [director, setDirector] = useState("");
    const [archivo, setArchivo] = useState(null);

    // ELIMINAR
    const eliminarPelicula = async (id) => {
        const ok = window.confirm("¿Eliminar película?");
        if (!ok) return;

        await fetch(`${API_BASE_URL}/auth/peliculas/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        cargarPeliculas();
    };

    // ABRIR EDITAR
    const abrirEditar = (p) => {
        setEditando(p);
        setTitulo(p.titulo);
        setDirector(p.director);
        setArchivo(null);
    };

    // ACTUALIZAR
    const actualizar = async () => {
        const formData = new FormData();
        formData.append("titulo", titulo);
        formData.append("director", director);

        if (archivo) {
            formData.append("file", archivo);
        }

        await fetch(`${API_BASE_URL}/auth/peliculas/${editando.id}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        setEditando(null);
        cargarPeliculas();
    };

    // CARGAR FOTOS
    useEffect(() => {
        const cargarFotos = async () => {
            const temp = {};

            for (const p of peliculas) {
                const res = await fetch(
                    `${API_BASE_URL}/auth/peliculas/${p.id}/foto`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                if (res.ok) {
                    const blob = await res.blob();
                    temp[p.id] = URL.createObjectURL(blob);
                }
            }

            setFotosUrl(temp);
        };

        if (peliculas.length > 0) cargarFotos();
    }, [peliculas, token]);

    return (
        <>
            {/* =========================
                GRID
            ========================= */}
            <div className="peliculas-grid">

                {peliculas.map((p) => (
                    <div className="pelicula-card" key={p.id}>

                        {fotosUrl[p.id] && (
                            <img src={fotosUrl[p.id]} alt="pelicula" />
                        )}

                        <div className="pelicula-info">
                            <p><strong>{p.titulo}</strong></p>
                            <p>{p.director}</p>
                        </div>

                        <div className="pelicula-buttons">
                            <button
                                className="btn-edit"
                                onClick={() => abrirEditar(p)}
                            >
                                Editar
                            </button>

                            <button
                                className="btn-delete"
                                onClick={() => eliminarPelicula(p.id)}
                            >
                                Eliminar
                            </button>
                        </div>

                    </div>
                ))}

            </div>

            {/* =========================
                MODAL (FUERA DEL GRID)
            ========================= */}
            {editando && (
                <div className="modal-bg">

                    <div className="modal-form">

                        <h3>Editar Película</h3>

                        <input
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                            placeholder="Título"
                        />

                        <input
                            value={director}
                            onChange={(e) => setDirector(e.target.value)}
                            placeholder="Director"
                        />

                        <input
                            type="file"
                            onChange={(e) => setArchivo(e.target.files[0])}
                        />

                        <div className="modal-actions">

                            <button
                                className="btn-cancel"
                                onClick={() => setEditando(null)}
                            >
                                Cancelar
                            </button>

                            <button
                                className="btn-save"
                                onClick={actualizar}
                            >
                                Guardar
                            </button>

                        </div>

                    </div>

                </div>
            )}
        </>
    );
}

export default ListaPeliculas;