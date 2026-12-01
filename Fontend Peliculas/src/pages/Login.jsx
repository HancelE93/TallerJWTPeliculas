import { useState } from "react";
import { API_BASE_URL } from "../config/apiConfig";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import loginImg from "../assets/login-cinema.webp";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { login } = useAuth();

    const iniciarSesion = async (user, pass) => {
        setError("");
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: user.trim(), password: pass }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.error || "Usuario o contraseña incorrectos");
            }

            login(data.token);
            navigate("/gestion");
        } catch (err) {
            setError(err.message || "Error al conectar con el servidor");
        } finally {
            setLoading(false);
        }
    };

    const manejarSubmit = (e) => {
        e.preventDefault();
        if (!username.trim() || !password.trim()) {
            setError("Debes ingresar usuario y contraseña");
            return;
        }
        iniciarSesion(username, password);
    };

    const entrarComoDemo = () => {
        setUsername("demo");
        setPassword("demo1234");
        iniciarSesion("demo", "demo1234");
    };

    return (
        <div className="login-page">
            <div className="auth-container">
                <div className="auth-left">
                    <div className="logo">🎬 CINEVAULT · JWT</div>

                    <h2>Bienvenido</h2>
                    <p className="subtitle">Inicia sesión para gestionar tu catálogo de películas</p>

                    <form className="auth-form" onSubmit={manejarSubmit}>
                        <input
                            type="text"
                            placeholder="Usuario"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            disabled={loading}
                        />

                        <div className="password-field">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Contraseña"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="btn-eye"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label="Mostrar u ocultar contraseña"
                            >
                                {showPassword ? "🙈" : "👁️"}
                            </button>
                        </div>

                        {error && <p className="error">{error}</p>}

                        <button type="submit" className="btn-auth-primary" disabled={loading}>
                            {loading ? "Ingresando..." : "Ingresar"}
                        </button>

                        <button
                            type="button"
                            className="btn-demo"
                            onClick={entrarComoDemo}
                            disabled={loading}
                        >
                            ⚡ Entrar como Usuario Demo
                        </button>
                    </form>

                    <p className="switch">
                        ¿No tienes cuenta? <Link to="/registrar">Registrarse</Link>
                    </p>
                </div>

                <div className="auth-right">
                    <div className="right-content">
                        <h2>Tu catálogo de cine privado</h2>

                        <p className="subtitle-right">
                            Autenticación stateless con JWT, control de roles y almacenamiento de carátulas en PostgreSQL.
                        </p>

                        <p className="subtitle-right small">
                            🔐 Spring Security · ⚛️ React 19 · 🐘 PostgreSQL
                        </p>

                        <img src={loginImg} alt="Ilustración de acceso seguro" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
