import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";
import ListaPeliculas from "../components/ListaPeliculas";

function GestionPeliculas() {

    const [titulo, setTitulo] = useState("");
    const [director, setDirector] = useState("");
    const [archivo, setArchivo] = useState(null);

    const [listaPeliculas, setListaPeliculas] = useState([]);
    const [errorMsg, setErrorMsg] = useState("");
    const [succesMsg, setSuccesMsg] = useState("");

    const [mostrarModal, setMostrarModal] = useState(false);

    const navigate = useNavigate();
    const { token } = useAuth();

    // =========================
    // CARGAR PELICULAS
    // =========================
    const cargarPeliculas = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/peliculas`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) throw new Error("Error al cargar películas");

            const data = await res.json();
            setListaPeliculas(data);

        } catch (error) {
            setErrorMsg(error.message);
        }
    }, [token]);

    useEffect(() => {
        cargarPeliculas();
    }, [cargarPeliculas]);

    // =========================
    // ARCHIVO
    // =========================
    const manejarArchivo = (e) => {
        setArchivo(e.target.files[0]);
    };

    // =========================
    // REGISTRAR
    // =========================
    const manejarSubmit = async (e) => {
        e.preventDefault();

        setErrorMsg("");
        setSuccesMsg("");

        if (!archivo) {
            setErrorMsg("Debes seleccionar una imagen");
            return;
        }

        const formData = new FormData();
        formData.append("file", archivo);
        formData.append("titulo", titulo);
        formData.append("director", director);

        try {
            const res = await fetch(`${API_BASE_URL}/auth/peliculas/registrar`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (!res.ok) throw new Error("Error al registrar película");

            setSuccesMsg("Película registrada 🎬");

            setTitulo("");
            setDirector("");
            setArchivo(null);

            setMostrarModal(false);

            cargarPeliculas();

        } catch (error) {
            setErrorMsg(error.message);
        }
    };

    return (
        <div className="peliculas-page">

            {/* HEADER */}
            <div className="header-peliculas">

                <div className="header-texto">
                    <h1>🎬 Gestión de Películas</h1>
                    <p>Administra tu catálogo de películas</p>
                    <p>Total: {listaPeliculas.length}</p>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>

                    <button
                        className="btn-nueva"
                        onClick={() => setMostrarModal(true)}
                    >
                        + Nueva película
                    </button>

                    <button
                        className="btn-volver"
                        onClick={() => navigate("/perfil")}
                    >
                        ← Volver
                    </button>

                </div>

            </div>

            {/* MENSAJES */}
            {errorMsg && <p style={{ color: "red" }}>{errorMsg}</p>}
            {succesMsg && <p style={{ color: "lightgreen" }}>{succesMsg}</p>}

            {/* LISTA */}
            <ListaPeliculas
                peliculas={listaPeliculas}
                cargarPeliculas={cargarPeliculas}
            />

            {/* =========================
                MODAL (CORRECTO)
            ========================= */}
            {mostrarModal && (
                <div className="modal-bg">

                    <div className="modal-form">

                        <form onSubmit={manejarSubmit} className="modal-inner">

                            <h3>Registrar Película</h3>

                            <label>Título</label>
                            <input
                                type="text"
                                value={titulo}
                                onChange={(e) => setTitulo(e.target.value)}
                            />

                            <label>Director</label>
                            <input
                                type="text"
                                value={director}
                                onChange={(e) => setDirector(e.target.value)}
                            />

                            <label>Imagen</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={manejarArchivo}
                            />

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setMostrarModal(false)}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn-save"
                                >
                                    Guardar
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default GestionPeliculas;