# 🔐 JWT Authentication System + React + Spring Boot

> Sistema completo de autenticación con registro de usuarios, login y protección de rutas usando JWT.  
> Proyecto full stack con React + Spring Boot.

---

## 🚀 Tech Stack

**Frontend**
- React ⚛️
- React Router DOM
- Fetch API
- CSS Moderno (Glassmorphism + Responsive UI)

**Backend**
- Spring Boot 🍃
- Spring Security 🔐
- JWT (JSON Web Token)
- JPA / Hibernate
- MySQL

---

## 🎯 Features

✔ Registro de usuarios  
✔ Login con JWT  
✔ Roles (USER / ADMIN)  
✔ Protección de rutas en backend  
✔ Consumo de API REST  
✔ UI moderna tipo SaaS  
✔ Diseño responsive  

---

## 🔐 Autenticación JWT

El sistema genera un token JWT al iniciar sesión:

POST /auth/login

Respuesta:

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

---

## 🧾 Registro de usuarios

Endpoint:

POST /auth/registrar

Body:

{
  "username": "usuario",
  "password": "1234",
  "rol": "USER"
}

---

## 🛡️ Seguridad

- Spring Security configurado con JWT Filter  
- Rutas protegidas por autenticación  
- Control de acceso por roles  
- Stateless session (sin sesiones de servidor)

---

## 🌐 CORS Configuration

Configurado para permitir conexión con React:

configuration.setAllowedOrigins(List.of(
    "http://localhost:5173",
    "http://localhost:5174"
));

---

## 💻 Frontend Features

- Login moderno tipo SaaS  
- Registro con diseño profesional  
- Layout 2 columnas (imagen + formulario)  
- Animaciones suaves de fondo  
- Inputs estilizados  
- Mensajes de éxito y error  
- Totalmente responsive  

---

## 📱 Responsive Design

El sistema se adapta a:

- 📱 Móviles (1 columna)  
- 📟 Tablets (layout ajustado)  
- 💻 Desktop (2 columnas con imagen lateral)

---

## 🧠 Arquitectura del proyecto

Frontend (React)
   ↓
API REST (Spring Boot)
   ↓
JWT Authentication
   ↓
Database (MySQL)

---

## ⚙️ Instalación

### Backend

mvn spring-boot:run

### Frontend

npm install
npm run dev

---

## 🔥 Highlights

Este proyecto implementa un flujo real de autenticación usado en aplicaciones modernas:

- Login seguro con JWT  
- Registro de usuarios dinámico  
- Protección de endpoints  
- Separación clara de frontend y backend  
- UI moderna y profesional  

---

## 🚀 Resultado Final

Un sistema de autenticación completo, escalable y listo para producción básica, con diseño moderno y arquitectura limpia.