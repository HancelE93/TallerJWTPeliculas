import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/apiConfig";

function Perfil() {
    const [datosPerfil, setDatosPerfil] = useState(null);
    const [erro, setError] = useState('');

    const { token, logout } = useAuth();

    const navigate = useNavigate();

    useEffect(() => {
        const cargarPerfil = async () => {

            try {

                const response = await fetch(`${API_BASE_URL}/auth/perfil`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('No se puedo cargar Perfil, inice sesion nuevamente');
                }

                const datos = await response.json();

                console.log("PERFIL COMPLETO:", datos);
                console.log("STATUS:", datos.status);

                setDatosPerfil(datos);

            } catch (error) {
                setError(error.message);
            }
        };

        cargarPerfil();
    }, [token]);

    const manejarLogOut = async () => {

        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

        } catch (error) {
            console.log('Error de red al intentar revocar el token');
        }

        logout();
        navigate('/login');
    };

    const isActive =
        String(datosPerfil?.status).toLowerCase() === "activo" ||
        datosPerfil?.status === true ||
        datosPerfil?.status === 1;

    return (
        <div className="perfil-container">

            <div className="perfil-card">

                <h2 className="perfil-title">👤 Perfil de Usuario</h2>

                <div className="perfil-body">

                    {erro && <p className="perfil-error">{erro}</p>}

                    {datosPerfil && (
                        <div className="perfil-info">

                            <p><strong>Mensaje:</strong> {datosPerfil.Mensaje}</p>
                            <p><strong>Usuario:</strong> {datosPerfil.Usuario}</p>
                            <p><strong>Rol:</strong> {datosPerfil.rol_detectado}</p>
                            <p>
                                <strong>Status:</strong>{" "}
                                <span className={isActive ? "badge-ok" : "badge-off"}>
                                    {isActive ? "Activo" : "Inactivo"}
                                </span>
                            </p>

                        </div>
                    )}

                </div>

                <div className="perfil-actions">

                    <button className="btn-secondary" onClick={manejarLogOut}>
                        Cerrar Sesión
                    </button>

                    <button className="btn-primary" onClick={() => navigate("/gestion")}>
                        Gestionar Películas
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Perfil;