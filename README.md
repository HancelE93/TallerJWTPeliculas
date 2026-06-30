# 🔐 JWT Authentication System + CRUD de Imágenes (Spring Boot + React + PostgreSQL)

> Proyecto full stack que combina autenticación JWT con un sistema CRUD completo de imágenes almacenadas en PostgreSQL (bytea), utilizando Spring Boot en el backend y React en el frontend.

# 🚀 OBJETIVO DEL PROYECTO

Este sistema integra dos módulos principales:

- 🔐 Autenticación de usuarios con JWT  
- 🧩 CRUD completo de elementos con imágenes (Blob / bytea)

Permite gestionar registros de un tema libre (películas, mascotas, libros, productos, etc.) con una interfaz moderna en formato Cards responsivas.

# 🛠️ TECNOLOGÍAS UTILIZADAS

## 💻 Frontend
- React ⚛️
- React Router DOM
- Fetch API
- CSS moderno (Responsive UI + Glassmorphism)

## ⚙️ Backend
- Spring Boot 🍃
- Spring Security 🔐
- JWT (JSON Web Token)
- JPA / Hibernate
- PostgreSQL

# 🔐 AUTENTICACIÓN JWT

## 📌 Login

POST /auth/login

{
  "username": "usuario",
  "password": "1234"
}

Respuesta:

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

## 🧾 Registro de usuarios

POST /auth/registrar

{
  "username": "usuario",
  "password": "1234",
  "rol": "USER"
}

## 🛡️ SEGURIDAD

- Spring Security con filtro JWT  
- Rutas protegidas  
- Control de roles (USER / ADMIN)  
- Sesiones stateless  

# 🧩 TALLER: CRUD COMPLETO DE IMÁGENES (BLOB)

# 🎯 OBJETIVO

Implementar un sistema CRUD completo utilizando:

- Spring Boot (Backend)  
- React (Frontend)  
- JWT (Autenticación)  
- PostgreSQL (imágenes en bytea)  

# 📁 ESTRUCTURA DEL PROYECTO

## 🟦 Backend (Spring Boot)

taller_jwt/
├── src/main/java/com/krakedev/taller_jwt/
│   ├── entidades/
│   │   └── Item.java
│   ├── controllers/
│   │   └── ItemController.java
│   └── repositories/
│       └── ItemRepository.java

## 🟨 Frontend (React)

mi-proyecto-jwt/
├── src/
│   ├── components/
│   │   └── ListaItems.jsx
│   ├── pages/
│   │   └── GestionItems.jsx
│   ├── App.jsx
│   └── index.css

# 🧠 DESARROLLO DEL TALLER

# 🟢 PASO 1: MODELADO DE ENTIDAD

Entidad según tema libre (películas, mascotas, libros, productos).

Atributos obligatorios:

- id → Integer autoincremental  
- nombre o titulo  
- descripcion  
- mimeType → tipo de imagen  
- foto → byte[] (PostgreSQL bytea)  

# 🔵 PASO 2: ENDPOINTS DEL BACKEND

DELETE /auth/items/{id}

- Elimina registro por ID  
- Retorna 200 OK si es exitoso  

PUT /auth/items/{id}

- Recibe multipart/form-data  
- Permite editar texto e imagen  
- Si no hay nueva imagen, conserva la anterior  

# 🟣 PASO 3: INTERFAZ EN REACT

- Grid de Cards responsivas  
- Imágenes desde Blob (Object URL)  
- Información del elemento  
- Botón eliminar  
- Botón editar  

ELIMINACIÓN:
- fetch DELETE  
- Actualización automática de lista  

EDICIÓN:
1. Abrir modal o formulario  
2. Precargar datos  
3. Editar texto e imagen  
4. Enviar con FormData  
5. Recargar lista  

# 🎨 PASO 4: DISEÑO UI

- Bordes redondeados  
- Sombras suaves  
- Hover effects  
- Grid responsive  
- Diseño limpio y profesional  

# 🚀 RESULTADO FINAL

✔ CRUD completo  
✔ Autenticación JWT  
✔ Spring Boot API REST  
✔ React frontend moderno  
✔ PostgreSQL con imágenes (bytea)  
✔ Edición y eliminación dinámica  
✔ Diseño responsive  

# 🧠 CONCLUSIÓN

Este proyecto representa una aplicación full stack completa que integra:

Frontend → Backend → Base de datos → Seguridad JWT → UI moderna