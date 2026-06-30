import { useState } from "react";
import { API_BASE_URL } from "../config/apiConfig";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import registerImg from "../assets/registro.jpg"; // 👈 usa otra imagen

function Registrar() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rol, setRol] = useState("USUARIO");

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const navigate = useNavigate();
    const { login } = useAuth();

    const manejarSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_BASE_URL}/auth/registrar`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password, rol }),
            });

            if (!response.ok) {
                const text = await response.text();
                throw new Error(text);
            }

            setMensaje("Usuario creado correctamente");

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-container">

            {/* IZQUIERDA FORM */}
            <div className="auth-left">

                <div className="logo">⚡ JWT SYSTEM</div>

                <h2>Create Account</h2>
                <p className="subtitle">Regístrate para empezar</p>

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

                    <select value={rol} onChange={(e) => setRol(e.target.value)}>
                        <option value="USUARIO">USUARIO</option>
                        <option value="ADMIN">ADMIN</option>
                    </select>

                    {mensaje && <p className="success">{mensaje}</p>}
                    {error && <p className="error">{error}</p>}

                    <button type="submit">Registrarse</button>

                </form>

                <p className="switch">
                    ¿Ya tienes cuenta? <Link to="/login">Login</Link>
                </p>

            </div>

            {/* DERECHA IMAGEN */}
            <div className="auth-right">
                <img src={registerImg} alt="register" />
            </div>

        </div>
    );
}

export default Registrar;