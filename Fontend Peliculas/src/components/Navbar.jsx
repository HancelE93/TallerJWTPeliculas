import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/apiConfig";

function Navbar() {
    const { token, user, logout } = useAuth();
    const navigate = useNavigate();

    const iniciales = (user?.username || "U").slice(0, 2).toUpperCase();

    const manejarLogout = async () => {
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

    return (
        <header className="top-navbar">
            <div className="navbar-inner">
                <NavLink to="/gestion" className="navbar-brand">
                    <span className="brand-icon">🎬</span>
                    <span>CineVault</span>
                </NavLink>

                <nav className="navbar-links">
                    <NavLink
                        to="/gestion"
                        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                    >
                        Catálogo
                    </NavLink>
                    <NavLink
                        to="/perfil"
                        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                    >
                        Mi Perfil
                    </NavLink>
                </nav>

                <div className="navbar-user">
                    <div className="user-chip">
                        <span className="user-avatar">{iniciales}</span>
                        <div className="user-meta">
                            <span className="user-name">{user?.username}</span>
                            <span className="user-role">{user?.rol}</span>
                        </div>
                    </div>

                    <button className="btn-logout-nav" onClick={manejarLogout}>
                        Salir
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Navbar;
