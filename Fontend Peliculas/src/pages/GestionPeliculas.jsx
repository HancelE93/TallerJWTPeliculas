import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import ListaPeliculas from "../components/ListaPeliculas";

const GENEROS = ["Todas", "Acción", "Superhéroes", "Terror", "Drama", "Sci-Fi", "Comedia", "Animación", "General"];

function GestionPeliculas() {
    const [titulo, setTitulo] = useState("");
    const [director, setDirector] = useState("");
    const [anio, setAnio] = useState(new Date().getFullYear());
    const [genero, setGenero] = useState("Acción");
    const [calificacion, setCalificacion] = useState(5.0);
    const [sinopsis, setSinopsis] = useState("");
    const [trailerUrl, setTrailerUrl] = useState("");
    const [archivo, setArchivo] = useState(null);

    const [listaPeliculas, setListaPeliculas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [busqueda, setBusqueda] = useState("");
    const [generoActivo, setGeneroActivo] = useState("Todas");
    const [soloFavoritas, setSoloFavoritas] = useState(false);

    const [mostrarModal, setMostrarModal] = useState(false);
    const [peliculaDestacadaId, setPeliculaDestacadaId] = useState(null);
    const [fotosUrl, setFotosUrl] = useState({});
    const [toast, setToast] = useState(null);

    const navigate = useNavigate();
    const { token, logout } = useAuth();

    const mostrarToast = useCallback((message, type = "success") => {
        setToast({ message, type });
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 3200);
        return () => clearTimeout(timer);
    }, [toast]);

    const previewUrl = useMemo(() => {
        if (!archivo) return null;
        return URL.createObjectURL(archivo);
    }, [archivo]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const cargarPeliculas = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/peliculas`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.status === 401 || res.status === 403) {
                logout();
                navigate("/login");
                return;
            }

            if (!res.ok) throw new Error("Error al cargar películas");

            const data = await res.json();
            setListaPeliculas(data);
        } catch (error) {
            mostrarToast(error.message, "error");
        }
    }, [token, logout, navigate, mostrarToast]);

    useEffect(() => {
        let activo = true;
        fetch(`${API_BASE_URL}/auth/peliculas`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then(async (res) => {
                if (!activo) return;
                if (res.status === 401 || res.status === 403) {
                    logout();
                    navigate("/login");
                    return;
                }
                if (!res.ok) throw new Error("Error al cargar películas");
                const data = await res.json();
                if (activo) setListaPeliculas(data);
            })
            .catch((error) => {
                if (activo) mostrarToast(error.message, "error");
            })
            .finally(() => {
                if (activo) setLoading(false);
            });

        return () => {
            activo = false;
        };
    }, [token, logout, navigate, mostrarToast]);

    useEffect(() => {
        let cancelado = false;
        const urlsCreadas = [];

        const cargarFotos = async () => {
            if (listaPeliculas.length === 0) {
                setFotosUrl({});
                return;
            }

            const temp = {};
            for (const p of listaPeliculas) {
                try {
                    const res = await fetch(`${API_BASE_URL}/auth/peliculas/${p.id}/foto`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    if (res.ok) {
                        const blob = await res.blob();
                        const objectUrl = URL.createObjectURL(blob);
                        urlsCreadas.push(objectUrl);
                        temp[p.id] = objectUrl;
                    }
                } catch {
                    // Ignorar fallo individual de póster
                }
            }

            if (!cancelado) {
                setFotosUrl(temp);
            }
        };

        cargarFotos();

        return () => {
            cancelado = true;
            urlsCreadas.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [listaPeliculas, token]);

    const cerrarModal = useCallback(() => {
        setMostrarModal(false);
        setTitulo("");
        setDirector("");
        setAnio(new Date().getFullYear());
        setGenero("Acción");
        setCalificacion(5.0);
        setSinopsis("");
        setTrailerUrl("");
        setArchivo(null);
    }, []);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape" && mostrarModal) {
                cerrarModal();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mostrarModal, cerrarModal]);

    const manejarSubmit = async (e) => {
        e.preventDefault();

        if (!titulo.trim() || !director.trim()) {
            mostrarToast("El título y el director son obligatorios", "error");
            return;
        }

        if (!archivo) {
            mostrarToast("Debes seleccionar una imagen de póster", "error");
            return;
        }

        const formData = new FormData();
        formData.append("file", archivo);
        formData.append("titulo", titulo.trim());
        formData.append("director", director.trim());
        formData.append("anio", String(anio || 2024));
        formData.append("genero", genero);
        formData.append("calificacion", String(calificacion));
        formData.append("sinopsis", sinopsis.trim());
        formData.append("trailerUrl", trailerUrl.trim());

        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE_URL}/auth/peliculas/registrar`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (res.status === 401 || res.status === 403) {
                logout();
                navigate("/login");
                return;
            }

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || "Error al registrar película");
            }

            mostrarToast("Película agregada al catálogo 🎬", "success");
            cerrarModal();
            cargarPeliculas();
        } catch (error) {
            mostrarToast(error.message, "error");
        } finally {
            setSubmitting(false);
        }
    };

    const peliculasFiltradas = useMemo(() => {
        const q = busqueda.trim().toLowerCase();
        return listaPeliculas.filter((p) => {
            const coincideTexto =
                !q ||
                p.titulo.toLowerCase().includes(q) ||
                p.director.toLowerCase().includes(q);
            const coincideGenero =
                generoActivo === "Todas" ||
                (p.genero || "General").toLowerCase() === generoActivo.toLowerCase();
            const coincideFav = !soloFavoritas || p.esFavorita;
            return coincideTexto && coincideGenero && coincideFav;
        });
    }, [listaPeliculas, busqueda, generoActivo, soloFavoritas]);

    const totalFavoritas = useMemo(
        () => listaPeliculas.filter((p) => p.esFavorita).length,
        [listaPeliculas]
    );

    const generosUnicos = useMemo(() => {
        const set = new Set(listaPeliculas.map((p) => p.genero || "General"));
        return set.size;
    }, [listaPeliculas]);

    const peliculaDestacada = useMemo(() => {
        if (listaPeliculas.length === 0) return null;
        return [...listaPeliculas].sort(
            (a, b) => (b.calificacion || 0) - (a.calificacion || 0)
        )[0];
    }, [listaPeliculas]);

    return (
        <>
            <Navbar />
            <div className="peliculas-page">
                {/* HERO DESTACADA */}
                {peliculaDestacada && (
                    <section className="hero-banner">
                        {fotosUrl[peliculaDestacada.id] && (
                            <img
                                src={fotosUrl[peliculaDestacada.id]}
                                alt=""
                                className="hero-backdrop"
                            />
                        )}
                        <div className="hero-overlay" />
                        <div className="hero-content">
                            <span className="hero-badge">⭐ Destacada del catálogo</span>
                            <h1>{peliculaDestacada.titulo}</h1>
                            <p className="hero-meta">
                                {peliculaDestacada.director} · {peliculaDestacada.anio || 2024} ·{" "}
                                {peliculaDestacada.genero || "General"} · ⭐{" "}
                                {(peliculaDestacada.calificacion || 5).toFixed(1)}
                            </p>
                            {peliculaDestacada.sinopsis && (
                                <p className="hero-sinopsis">{peliculaDestacada.sinopsis}</p>
                            )}
                            <div className="hero-actions">
                                <button
                                    className="btn-hero-primary"
                                    onClick={() => setPeliculaDestacadaId(peliculaDestacada.id)}
                                >
                                    Ver detalles
                                </button>
                                <button
                                    className="btn-nueva"
                                    onClick={() => setMostrarModal(true)}
                                >
                                    + Nueva película
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* HEADER + KPIs */}
                <div className="catalog-toolbar">
                    <div className="kpi-grid">
                        <div className="kpi-card">
                            <span className="kpi-value">{listaPeliculas.length}</span>
                            <span className="kpi-label">Películas</span>
                        </div>
                        <div className="kpi-card">
                            <span className="kpi-value">{totalFavoritas}</span>
                            <span className="kpi-label">Favoritas ❤️</span>
                        </div>
                        <div className="kpi-card">
                            <span className="kpi-value">{generosUnicos}</span>
                            <span className="kpi-label">Géneros</span>
                        </div>
                    </div>

                    {!peliculaDestacada && (
                        <button className="btn-nueva" onClick={() => setMostrarModal(true)}>
                            + Nueva película
                        </button>
                    )}
                </div>

                {/* BUSCADOR Y FILTROS */}
                <div className="filters-bar">
                    <div className="search-box">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Buscar por título o director..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="genre-pills">
                        {GENEROS.map((g) => (
                            <button
                                key={g}
                                type="button"
                                className={`pill-btn ${generoActivo === g ? "active" : ""}`}
                                onClick={() => setGeneroActivo(g)}
                            >
                                {g}
                            </button>
                        ))}
                        <button
                            type="button"
                            className={`pill-btn fav-pill ${soloFavoritas ? "active" : ""}`}
                            onClick={() => setSoloFavoritas((prev) => !prev)}
                        >
                            ❤️ Favoritas
                        </button>
                    </div>
                </div>

                {/* LISTA */}
                <ListaPeliculas
                    peliculas={peliculasFiltradas}
                    fotosUrl={fotosUrl}
                    loading={loading}
                    cargarPeliculas={cargarPeliculas}
                    onNotify={mostrarToast}
                    detalleExternoId={peliculaDestacadaId}
                    onCerrarDetalleExterno={() => setPeliculaDestacadaId(null)}
                />

                {/* MODAL CREAR */}
                {mostrarModal && (
                    <div
                        className="modal-bg"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) cerrarModal();
                        }}
                    >
                        <div className="modal-form modal-lg">
                            <button
                                type="button"
                                className="modal-close"
                                onClick={cerrarModal}
                                aria-label="Cerrar"
                            >
                                ✕
                            </button>
                            <form onSubmit={manejarSubmit} className="modal-inner">
                                <h3>🎬 Registrar Película</h3>

                                <div className="modal-split">
                                    <div className="modal-fields">
                                        <label>Título *</label>
                                        <input
                                            type="text"
                                            value={titulo}
                                            onChange={(e) => setTitulo(e.target.value)}
                                            placeholder="Ej. Interstellar"
                                            disabled={submitting}
                                        />

                                        <label>Director *</label>
                                        <input
                                            type="text"
                                            value={director}
                                            onChange={(e) => setDirector(e.target.value)}
                                            placeholder="Ej. Christopher Nolan"
                                            disabled={submitting}
                                        />

                                        <div className="form-row-3">
                                            <div>
                                                <label>Año</label>
                                                <input
                                                    type="number"
                                                    min="1900"
                                                    max="2030"
                                                    value={anio}
                                                    onChange={(e) => setAnio(Number(e.target.value))}
                                                    disabled={submitting}
                                                />
                                            </div>
                                            <div>
                                                <label>Género</label>
                                                <select
                                                    value={genero}
                                                    onChange={(e) => setGenero(e.target.value)}
                                                    disabled={submitting}
                                                >
                                                    {GENEROS.filter((g) => g !== "Todas").map((g) => (
                                                        <option key={g} value={g}>
                                                            {g}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label>Nota (1-5)</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="5"
                                                    step="0.5"
                                                    value={calificacion}
                                                    onChange={(e) =>
                                                        setCalificacion(Number(e.target.value))
                                                    }
                                                    disabled={submitting}
                                                />
                                            </div>
                                        </div>

                                        <label>Sinopsis</label>
                                        <textarea
                                            rows="3"
                                            value={sinopsis}
                                            onChange={(e) => setSinopsis(e.target.value)}
                                            placeholder="Breve descripción de la película..."
                                            disabled={submitting}
                                        />

                                        <label>Tráiler de YouTube (opcional)</label>
                                        <input
                                            type="url"
                                            value={trailerUrl}
                                            onChange={(e) => setTrailerUrl(e.target.value)}
                                            placeholder="https://www.youtube.com/watch?v=..."
                                            disabled={submitting}
                                        />

                                        <label>Póster *</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setArchivo(e.target.files[0] || null)}
                                            disabled={submitting}
                                        />
                                    </div>

                                    <div className="poster-preview-box">
                                        {previewUrl ? (
                                            <img src={previewUrl} alt="Vista previa del póster" />
                                        ) : (
                                            <div className="poster-placeholder">
                                                <span>🖼️</span>
                                                <p>Vista previa</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="btn-cancel"
                                        onClick={cerrarModal}
                                        disabled={submitting}
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn-save"
                                        disabled={submitting}
                                    >
                                        {submitting ? "Guardando..." : "Guardar Película"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* TOAST */}
                {toast && (
                    <div className={`toast-notification ${toast.type}`}>
                        {toast.message}
                    </div>
                )}
            </div>
        </>
    );
}

export default GestionPeliculas;
