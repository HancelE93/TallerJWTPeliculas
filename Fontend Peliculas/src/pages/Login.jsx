import { useState } from "react";
import { API_BASE_URL } from "../config/apiConfig";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import loginImg from "../assets/1.png";

function Login() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();
    const { login } = useAuth();

    const manejarSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error("Usuario o contraseña incorrectos");
            }

            login(data.token);
            navigate("/perfil");

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="login-page">
         <div className="auth-container">

            {/* IZQUIERDA */}
            <div className="auth-left">

                <div className="logo">🔐 JWT SYSTEM</div>

                <h2>Welcome Back</h2>
                <p className="subtitle">Inicia sesión para continuar</p>

                <form className="auth-form" onSubmit={manejarSubmit}>

                    <input
                        type="text"
                        placeholder="Usuario"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <input
                        type="password"
                        placeholder="Contraseña"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p className="error">{error}</p>}

                    <button type="submit">Ingresar</button>

                </form>

                <p className="switch">
                    ¿No tienes cuenta? <Link to="/registrar">Registrarse</Link>
                </p>

            </div>

            {/* DERECHA */}
            <div className="auth-right">

                <div className="right-content">

                    <h2>Bienvenido al sistema</h2>

                    <p className="subtitle-right">
                        Sistema de autenticación JWT para gestión segura de usuarios.
                    </p>

                    <p className="subtitle-right small">
                        🔐 Acceso protegido · Registro seguro · Control de roles
                    </p>

                    <img src={loginImg} alt="login illustration" />

                </div>

            </div>

         </div>
        </div>
    );
}

export default Login;