import { useState } from "react";
import { API_BASE_URL } from "../config/apiConfig";
import { useNavigate, Link } from "react-router-dom";

import registerImg from "../assets/registro.jpg";

function Registrar() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const manejarSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMensaje("");

        if (!username.trim() || !password.trim()) {
            setError("Debes ingresar usuario y contraseña");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/registrar`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: username.trim(), password }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.error || "Error al registrar usuario");
            }

            setMensaje("Cuenta creada correctamente. Redirigiendo...");

            setTimeout(() => {
                navigate("/login");
            }, 1400);
        } catch (err) {
            setError(err.message || "Error al conectar con el servidor");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-left">
                <div className="logo">⚡ CINEVAULT · JWT</div>

                <h2>Crear Cuenta</h2>
                <p className="subtitle">Regístrate gratis para armar tu colección</p>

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

                    {mensaje && <p className="success">{mensaje}</p>}
                    {error && <p className="error">{error}</p>}

                    <button type="submit" className="btn-auth-primary" disabled={loading}>
                        {loading ? "Registrando..." : "Registrarse"}
                    </button>
                </form>

                <p className="switch">
                    ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                </p>
            </div>

            <div className="auth-right">
                <img src={registerImg} alt="Registro de usuario" />
            </div>
        </div>
    );
}

export default Registrar;
