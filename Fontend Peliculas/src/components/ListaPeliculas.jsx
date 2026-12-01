import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/apiConfig";

const GENEROS_EDICION = ["Acción", "Superhéroes", "Terror", "Drama", "Sci-Fi", "Comedia", "Animación", "General"];

function getYouTubeEmbedUrl(url) {
    if (!url) return null;
    try {
        const parsed = new URL(url.trim());
        let videoId = "";
        if (parsed.hostname.includes("youtu.be")) {
            videoId = parsed.pathname.slice(1);
        } else if (parsed.pathname.includes("/embed/")) {
            videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
        } else if (parsed.pathname.includes("/shorts/")) {
            videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] || "";
        } else {
            videoId = parsed.searchParams.get("v") || "";
        }
        return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    } catch {
        return null;
    }
}

function ListaPeliculas({
    peliculas,
    fotosUrl,
    loading,
    cargarPeliculas,
    onNotify,
    detalleExternoId,
    onCerrarDetalleExterno,
}) {
    const { token, user } = useAuth();

    const [detalle, setDetalle] = useState(null);
    const [verTrailer, setVerTrailer] = useState(false);
    const [confirmarEliminar, setConfirmarEliminar] = useState(null);

    const [editando, setEditando] = useState(null);
    const [titulo, setTitulo] = useState("");
    const [director, setDirector] = useState("");
    const [anio, setAnio] = useState(2024);
    const [genero, setGenero] = useState("General");
    const [calificacion, setCalificacion] = useState(5.0);
    const [sinopsis, setSinopsis] = useState("");
    const [trailerUrl, setTrailerUrl] = useState("");
    const [archivo, setArchivo] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const detalleActivo = useMemo(() => {
        if (detalle) return detalle;
        if (detalleExternoId) {
            return peliculas.find((p) => p.id === detalleExternoId) || null;
        }
        return null;
    }, [detalle, detalleExternoId, peliculas]);

    const cerrarDetalle = () => {
        setDetalle(null);
        setVerTrailer(false);
        if (onCerrarDetalleExterno) onCerrarDetalleExterno();
    };

    const previewEditUrl = useMemo(() => {
        if (!archivo) return null;
        return URL.createObjectURL(archivo);
    }, [archivo]);

    useEffect(() => {
        return () => {
            if (previewEditUrl) URL.revokeObjectURL(previewEditUrl);
        };
    }, [previewEditUrl]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                if (confirmarEliminar) setConfirmarEliminar(null);
                else if (editando) setEditando(null);
                else if (detalleActivo) cerrarDetalle();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    });

    const puedeModificar = (p) => {
        if (!user) return false;
        if (user.rol === "ADMIN" || user.rol === "ROLE_ADMIN") return true;
        return !p.creadoPor || p.creadoPor === user.username;
    };

    const toggleFavorito = async (e, p) => {
        e.stopPropagation();
        try {
            const res = await fetch(`${API_BASE_URL}/auth/peliculas/${p.id}/favorito`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) throw new Error("No se pudo actualizar favorito");
            const data = await res.json();
            if (onNotify) {
                onNotify(
                    data.esFavorita ? "Añadida a favoritas ❤️" : "Quitada de favoritas",
                    "success"
                );
            }
            cargarPeliculas();
        } catch (err) {
            if (onNotify) onNotify(err.message, "error");
        }
    };

    const eliminarPelicula = async () => {
        if (!confirmarEliminar) return;
        setSubmitting(true);
        try {
            const res = await fetch(
                `${API_BASE_URL}/auth/peliculas/${confirmarEliminar.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || "Error al eliminar película");
            }

            if (onNotify) onNotify("Película eliminada correctamente", "success");
            setConfirmarEliminar(null);
            cargarPeliculas();
        } catch (err) {
            if (onNotify) onNotify(err.message, "error");
        } finally {
            setSubmitting(false);
        }
    };

    const abrirEditar = (e, p) => {
        e.stopPropagation();
        setEditando(p);
        setTitulo(p.titulo);
        setDirector(p.director);
        setAnio(p.anio || 2024);
        setGenero(p.genero || "General");
        setCalificacion(p.calificacion || 5.0);
        setSinopsis(p.sinopsis || "");
        setTrailerUrl(p.trailerUrl || "");
        setArchivo(null);
    };

    const actualizar = async (e) => {
        e.preventDefault();
        if (!titulo.trim() || !director.trim()) {
            if (onNotify) onNotify("El título y el director son obligatorios", "error");
            return;
        }

        const formData = new FormData();
        formData.append("titulo", titulo.trim());
        formData.append("director", director.trim());
        formData.append("anio", String(anio || 2024));
        formData.append("genero", genero);
        formData.append("calificacion", String(calificacion));
        formData.append("sinopsis", sinopsis.trim());
        formData.append("trailerUrl", trailerUrl.trim());
        if (archivo) {
            formData.append("file", archivo);
        }

        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE_URL}/auth/peliculas/${editando.id}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || "Error al actualizar película");
            }

            if (onNotify) onNotify("Película actualizada ✨", "success");
            setEditando(null);
            cargarPeliculas();
        } catch (err) {
            if (onNotify) onNotify(err.message, "error");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="peliculas-grid">
                {[1, 2, 3, 4].map((n) => (
                    <div className="pelicula-skeleton" key={n} />
                ))}
            </div>
        );
    }

    if (peliculas.length === 0) {
        return (
            <div className="empty-catalog">
                <span>🎞️</span>
                <p>No se encontraron películas con esos filtros.</p>
            </div>
        );
    }

    return (
        <>
            <div className="peliculas-grid">
                {peliculas.map((p) => (
                    <div
                        className="pelicula-card"
                        key={p.id}
                        onClick={() => setDetalle(p)}
                    >
                        <div className="poster-wrapper">
                            {fotosUrl[p.id] ? (
                                <img src={fotosUrl[p.id]} alt={p.titulo} />
                            ) : (
                                <div className="poster-fallback">🎬</div>
                            )}

                            <span className="card-rating-badge">
                                ⭐ {(p.calificacion || 5).toFixed(1)}
                            </span>

                            <button
                                type="button"
                                className={`card-fav-btn ${p.esFavorita ? "is-fav" : ""}`}
                                onClick={(e) => toggleFavorito(e, p)}
                                aria-label="Marcar como favorita"
                            >
                                {p.esFavorita ? "❤️" : "🤍"}
                            </button>

                            <div className="card-hover-overlay">
                                <button
                                    type="button"
                                    className="overlay-btn view"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDetalle(p);
                                    }}
                                >
                                    Ver detalle
                                </button>
                                {puedeModificar(p) && (
                                    <div className="overlay-admin-row">
                                        <button
                                            type="button"
                                            className="btn-edit"
                                            onClick={(e) => abrirEditar(e, p)}
                                        >
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-delete"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setConfirmarEliminar(p);
                                            }}
                                        >
                                            Eliminar
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pelicula-info">
                            <h3>{p.titulo}</h3>
                            <p className="pelicula-sub">
                                {p.director} · {p.anio || 2024}
                            </p>
                            <span className="genre-chip">{p.genero || "General"}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* MODAL DETALLE */}
            {detalleActivo && (
                <div
                    className="modal-bg"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) cerrarDetalle();
                    }}
                >
                    <div className="modal-form modal-detail">
                        <button
                            type="button"
                            className="modal-close"
                            onClick={cerrarDetalle}
                            aria-label="Cerrar"
                        >
                            ✕
                        </button>
                        <div className="detail-layout">
                            <div className="detail-poster">
                                {fotosUrl[detalleActivo.id] ? (
                                    <img
                                        src={fotosUrl[detalleActivo.id]}
                                        alt={detalleActivo.titulo}
                                    />
                                ) : (
                                    <div className="poster-fallback">🎬</div>
                                )}
                            </div>
                            <div className="detail-body">
                                <span className="genre-chip">
                                    {detalleActivo.genero || "General"}
                                </span>
                                <h2>{detalleActivo.titulo}</h2>
                                <p className="detail-meta">
                                    Dirigida por <strong>{detalleActivo.director}</strong> ·{" "}
                                    {detalleActivo.anio || 2024}
                                </p>
                                <div className="detail-rating">
                                    ⭐ {(detalleActivo.calificacion || 5).toFixed(1)} / 5.0
                                </div>
                                <p className="detail-sinopsis">
                                    {detalleActivo.sinopsis ||
                                        "Sin sinopsis registrada para esta película."}
                                </p>
                                {detalleActivo.creadoPor && (
                                    <p className="detail-author">
                                        Agregada por @{detalleActivo.creadoPor}
                                    </p>
                                )}
                                <div className="detail-actions">
                                    <button
                                        type="button"
                                        className="btn-save"
                                        onClick={(e) => toggleFavorito(e, detalleActivo)}
                                    >
                                        {detalleActivo.esFavorita
                                            ? "❤️ Quitar de favoritas"
                                            : "🤍 Añadir a favoritas"}
                                    </button>
                                    {getYouTubeEmbedUrl(detalleActivo.trailerUrl) ? (
                                        <button
                                            type="button"
                                            className="btn-trailer"
                                            onClick={() => setVerTrailer((prev) => !prev)}
                                        >
                                            {verTrailer ? "✕ Ocultar tráiler" : "▶ Ver tráiler"}
                                        </button>
                                    ) : (
                                        <a
                                            className="btn-trailer-search"
                                            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${detalleActivo.titulo} trailer`)}`}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            🔍 Buscar tráiler en YouTube
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                        {verTrailer && getYouTubeEmbedUrl(detalleActivo.trailerUrl) && (
                            <div className="trailer-box">
                                <iframe
                                    src={getYouTubeEmbedUrl(detalleActivo.trailerUrl)}
                                    title={`Tráiler de ${detalleActivo.titulo}`}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* MODAL EDITAR */}
            {editando && (
                <div
                    className="modal-bg"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setEditando(null);
                    }}
                >
                    <div className="modal-form modal-lg">
                        <button
                            type="button"
                            className="modal-close"
                            onClick={() => setEditando(null)}
                            aria-label="Cerrar"
                        >
                            ✕
                        </button>
                        <form onSubmit={actualizar} className="modal-inner">
                            <h3>✏️ Editar Película</h3>

                            <div className="modal-split">
                                <div className="modal-fields">
                                    <label>Título *</label>
                                    <input
                                        value={titulo}
                                        onChange={(e) => setTitulo(e.target.value)}
                                        placeholder="Título"
                                        disabled={submitting}
                                    />

                                    <label>Director *</label>
                                    <input
                                        value={director}
                                        onChange={(e) => setDirector(e.target.value)}
                                        placeholder="Director"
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
                                                {GENEROS_EDICION.map((g) => (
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

                                    <label>Cambiar póster (opcional)</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setArchivo(e.target.files[0] || null)}
                                        disabled={submitting}
                                    />
                                </div>

                                <div className="poster-preview-box">
                                    {previewEditUrl || fotosUrl[editando.id] ? (
                                        <img
                                            src={previewEditUrl || fotosUrl[editando.id]}
                                            alt="Vista previa"
                                        />
                                    ) : (
                                        <div className="poster-placeholder">
                                            <span>🖼️</span>
                                            <p>Sin imagen</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setEditando(null)}
                                    disabled={submitting}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn-save"
                                    disabled={submitting}
                                >
                                    {submitting ? "Guardando..." : "Guardar cambios"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL CONFIRMAR ELIMINACION */}
            {confirmarEliminar && (
                <div
                    className="modal-bg"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setConfirmarEliminar(null);
                    }}
                >
                    <div className="modal-form modal-confirm">
                        <h3>¿Eliminar película?</h3>
                        <p className="confirm-text">
                            Estás a punto de eliminar{" "}
                            <strong>{confirmarEliminar.titulo}</strong>. Esta acción no se puede
                            deshacer.
                        </p>
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn-cancel"
                                onClick={() => setConfirmarEliminar(null)}
                                disabled={submitting}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="btn-delete"
                                style={{ flex: 1 }}
                                onClick={eliminarPelicula}
                                disabled={submitting}
                            >
                                {submitting ? "Eliminando..." : "Sí, eliminar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default ListaPeliculas;
