import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";
import Navbar from "../components/Navbar";

function Perfil() {
    const [datosPerfil, setDatosPerfil] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const cargarPerfil = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/auth/perfil`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.status === 401 || response.status === 403) {
                    logout();
                    navigate("/login");
                    return;
                }

                if (!response.ok) {
                    throw new Error("No se pudo cargar el perfil. Inicia sesión nuevamente.");
                }

                const datos = await response.json();
                setDatosPerfil(datos);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        cargarPerfil();
    }, [token, logout, navigate]);

    const manejarLogOut = async () => {
        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch {
            // Si falla la red, igual cerramos sesión localmente
        }

        logout();
        navigate("/login");
    };

    const isActive = String(datosPerfil?.status).toLowerCase() === "activo";
    const iniciales = (datosPerfil?.usuario || "U").slice(0, 2).toUpperCase();

    return (
        <>
            <Navbar />
            <div className="perfil-container">
                <div className="perfil-card">
                    <div className="perfil-avatar-lg">{iniciales}</div>
                    <h2 className="perfil-title">Perfil de Usuario</h2>

                    <div className="perfil-body">
                        {loading && <p className="subtitle" style={{ textAlign: "center" }}>Cargando perfil...</p>}
                        {error && <p className="perfil-error">{error}</p>}

                        {datosPerfil && (
                            <div className="perfil-info">
                                <div className="perfil-row">
                                    <span>Usuario</span>
                                    <strong>{datosPerfil.usuario}</strong>
                                </div>
                                <div className="perfil-row">
                                    <span>Rol asignado</span>
                                    <span className="role-pill">{datosPerfil.rol}</span>
                                </div>
                                <div className="perfil-row">
                                    <span>Estado de sesión</span>
                                    <span className={isActive ? "badge-ok" : "badge-off"}>
                                        {isActive ? "● Activo" : "● Inactivo"}
                                    </span>
                                </div>
                                <p className="perfil-msg">{datosPerfil.mensaje}</p>
                            </div>
                        )}
                    </div>

                    <div className="perfil-actions">
                        <button className="btn-secondary" onClick={manejarLogOut}>
                            Cerrar Sesión
                        </button>

                        <button className="btn-primary" onClick={() => navigate("/gestion")}>
                            Ir al Catálogo →
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Perfil;
