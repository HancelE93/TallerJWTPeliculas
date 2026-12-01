# 🎬 CineVault — Catálogo de Películas con Autenticación JWT

Aplicación **Full Stack** para la gestión de un catálogo de películas con autenticación **stateless mediante JWT**, control de roles (`USER` / `ADMIN`), sistema de favoritos por usuario y almacenamiento de carátulas en **PostgreSQL (`bytea`)**.

### 🌐 Demo en Vivo
* **Frontend (Vercel):** https://cinevault-peliculas.vercel.app
* **API & Swagger UI (Render):** https://cinevault-api-izb8.onrender.com/swagger-ui.html
* *(Nota: el backend en plan gratuito de Render puede tardar ~30–50s en despertar tras inactividad.)*

---

## 📸 Capturas de Pantalla

| Login | Catálogo y Destacada |
| :---: | :---: |
| ![Login](docs/screenshots/login.jpg) | ![Hero y Filtros](docs/screenshots/hero.jpg) |

| Grilla de Pósters | Detalle y Tráiler |
| :---: | :---: |
| ![Catálogo](docs/screenshots/catalogo.jpg) | ![Detalle](docs/screenshots/detalle.jpg) |

---

## ✨ Características principales

### 🔐 Seguridad y Autenticación (Backend)
* **Spring Security + JWT (`com.auth0:java-jwt`):** Autenticación stateless con expiración configurable y filtro personalizado (`JwtAuthenticationFilter`).
* **Hash de contraseñas:** Encriptación con **BCrypt** en el registro y login.
* **Blacklist de tokens:** Invalidación activa de tokens al cerrar sesión (`POST /auth/logout`).
* **Control de roles y propiedad:** El registro público asigna rol `USER`; solo el creador de una película o un `ADMIN` puede editarla o eliminarla.
* **Documentación interactiva:** Swagger UI disponible en `/swagger-ui.html`.

### 🎨 Interfaz Moderna (Frontend)
* **Catálogo estilo streaming:** Hero banner destacado, tarjetas de póster (`2:3`) con calificación, chip de género y hover overlay.
* **Búsqueda y filtros en tiempo real:** Filtro por título/director, píldoras por género y filtro de **Favoritas ❤️**.
* **Modales avanzados:** Vista de detalle, preview de póster al crear/editar, confirmación de eliminación y cierre con `Esc`.
* **Experiencia de usuario:** Navbar persistente con avatar, notificaciones toast, skeletons de carga y botón **"Entrar como Usuario Demo"** en el Login.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 4, Spring Security, Spring Data JPA, Hibernate, BCrypt, Java JWT, SpringDoc OpenAPI |
| **Base de Datos** | PostgreSQL (`bytea` para imágenes) |
| **Frontend** | React 19, Vite, React Router DOM, CSS3 (Glassmorphism + Responsive Grid) |

---

## 📁 Estructura del Repositorio

```text
TallerJWT/
├── Backend Peliculas/          # API REST Spring Boot
│   ├── src/main/java/com/krakedev/taller_jwt/
│   │   ├── config/             # OpenApiConfig, DemoDataInitializer
│   │   ├── controller/         # AuthController, PeliculaController
│   │   ├── dto/                # PeliculaResponse
│   │   ├── entidad/            # Usuario, Pelicula, Favorito
│   │   ├── repository/         # JPA Repositories
│   │   ├── security/           # SecurityConfig, JwtAuthenticationFilter
│   │   └── services/           # UsuarioService, TokenBlackListService
│   └── src/test/               # Tests unitarios (JwtUtilTest)
└── Fontend Peliculas/          # SPA React + Vite
    └── src/
        ├── components/         # Navbar, ListaPeliculas, ProtectedRoute
        ├── config/             # apiConfig.js
        ├── context/            # AuthContext.jsx
        └── pages/              # Login, Registrar, Perfil, GestionPeliculas
```

---

## 🚀 Cómo ejecutar en local

### Requisitos previos
* Java 21+
* Node.js 18+
* PostgreSQL con una base de datos llamada `JWT_db`

### 1. Backend (Spring Boot)
```powershell
cd "Backend Peliculas"
$env:DB_PASSWORD="tu_contraseña_de_postgres"
.\mvnw.cmd spring-boot:run
```
* API disponible en `http://localhost:8080`
* Swagger UI en `http://localhost:8080/swagger-ui.html`

### 2. Frontend (React + Vite)
```powershell
cd "Fontend Peliculas"
npm install
npm run dev
```
* App disponible en `http://localhost:5173`

---

## 👤 Credenciales Demo (pre-cargadas al iniciar)
| Rol | Usuario | Contraseña |
| :--- | :--- | :--- |
| `USER` | `demo` | `demo1234` |
| `ADMIN` | `admin` | `admin1234` |

---

## 🔌 Endpoints principales

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/auth/registrar` | Registro de usuario (`USER`) |
| `POST` | `/auth/login` | Autenticación y generación de JWT |
| `GET` | `/auth/perfil` | Datos del usuario autenticado |
| `POST` | `/auth/logout` | Invalida el JWT actual |
| `GET` | `/auth/peliculas` | Lista películas con estado de favorita |
| `POST` | `/auth/peliculas/registrar` | Crea película (`multipart/form-data`) |
| `GET` | `/auth/peliculas/{id}/foto` | Obtiene el póster en bytes |
| `PUT` | `/auth/peliculas/{id}` | Edita película (creador o `ADMIN`) |
| `DELETE` | `/auth/peliculas/{id}` | Elimina película (creador o `ADMIN`) |
| `POST` | `/auth/peliculas/{id}/favorito` | Alterna favorita para el usuario |
