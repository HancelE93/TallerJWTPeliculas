import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/apiConfig";

function ListaVehiculos({ vehiculos }) {
    const [fotosUrl, setFotosUrl] = useState({});
    const { token } = useAuth();

    useEffect(() => {
        const urlsCreadas = [];

        const descargarFotos = async () => {
            for (const vehiculo of vehiculos) {
                try {
                    const res = await fetch(
                        `${API_BASE_URL}/auth/vehiculos/${vehiculo.id}/foto`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    if (res.ok) {
                        const blob = await res.blob();
                        const urlLocal = URL.createObjectURL(blob);

                        urlsCreadas.push(urlLocal);

                        setFotosUrl((prev) => ({
                            ...prev,
                            [vehiculo.id]: urlLocal,
                        }));
                    }
                } catch (error) {
                    console.error("Fallo al descargar la foto:", error);
                }
            }
        };

        if (vehiculos.length > 0) {
            descargarFotos();
        }

        return () => {
            urlsCreadas.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [vehiculos, token]);

    return (
        <div>
            <h2>Vehículos Registrados</h2>

            {vehiculos.length === 0 ? (
                <p>No hay vehículos registrados.</p>
            ) : (
                <ul>
                    {vehiculos.map((v) => (
                        <li key={v.id}>
                            <p><strong>Marca:</strong> {v.marca}</p>
                            <p><strong>Modelo:</strong> {v.modelo}</p>
                            <p><strong>Tipo:</strong> {v.mimeType}</p>

                            {fotosUrl[v.id] && (
                                <img
                                    src={fotosUrl[v.id]}
                                    alt="Foto del vehículo"
                                    width="150"
                                />
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default ListaVehiculos;