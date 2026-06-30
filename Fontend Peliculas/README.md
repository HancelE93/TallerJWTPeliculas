# 🧩 TALLER: CRUD COMPLETO DE IMÁGENES (BLOB) CON SPRING BOOT, REACT Y JWT

## 🎯 Objetivo

Este proyecto consiste en la implementación de un sistema **CRUD completo (Crear, Leer, Actualizar y Eliminar)** de imágenes utilizando:

- ⚙️ Spring Boot (Backend)
- ⚛️ React (Frontend)
- 🔐 JWT (Autenticación)
- 🐘 PostgreSQL (Almacenamiento de imágenes en formato BLOB / bytea)

El sistema permite gestionar elementos de un **tema libre** (ej: películas, mascotas, libros, productos), mostrando los datos en una interfaz moderna basada en **Cards responsivas**.

---

## 📁 ESTRUCTURA DEL PROYECTO

### 🟦 Backend (Spring Boot)

taller_jwt/
├── src/main/java/com/krakedev/taller_jwt/
│ ├── entidades/
│ │ └── Item.java
│ ├── controllers/
│ │ └── ItemController.java
│ └── repositories/
│ └── ItemRepository.java


---

### 🟨 Frontend (React)

mi-proyecto-jwt/
├── src/
│ ├── components/
│ │ └── ListaItems.jsx
│ ├── pages/
│ │ └── GestionItems.jsx
│ ├── App.jsx
│ └── index.css


---

## 🧠 DESARROLLO DEL TALLER

---

## 🟢 PASO 1: Modelado de la entidad (Backend)

Se crea una entidad según el tema elegido (ej: Película, Mascota, Libro o Producto).

### 📌 Atributos obligatorios:

- `id` → Identificador único (Integer, autoincremental)
- `nombre` o `titulo` → Campo descriptivo principal
- `descripcion` o segundo campo textual
- `mimeType` → Tipo de archivo de la imagen (String)
- `foto` → Imagen en formato binario (`bytea` en PostgreSQL)

---

## 🔵 PASO 2: Endpoints del Backend

### ❌ Eliminar elemento

**DELETE /auth/items/{id}**

- Busca el registro por ID
- Elimina el registro si existe
- Retorna `200 OK` si fue exitoso

---

### ✏️ Editar elemento

**PUT /auth/items/{id}**

- Recibe datos por `multipart/form-data`
- Campos editables:
  - textos
  - imagen (opcional)
- Si no se envía nueva imagen:
  - Se conserva la imagen existente en la base de datos

---

## 🟣 PASO 3: Interfaz en React

La interfaz muestra los elementos en un sistema de **Cards responsivas**.

### 📌 Características:

- Grid responsive
- Visualización de imágenes desde Blob (`Object URL`)
- Información textual del elemento
- Botón **Eliminar**
- Botón **Editar**

---

### 🗑️ Eliminación

- Se ejecuta un `fetch DELETE`
- Se actualiza automáticamente la lista

---

## 🟠 Edición (Modal o formulario)

Al hacer clic en **Editar**:

1. Se abre un modal o formulario
2. Se cargan los datos actuales
3. Se permite editar texto e imagen (opcional)
4. Se envía con `FormData` al backend
5. Se cierra el modal y se recarga la lista

---

## 🎨 PASO 4: Diseño de Cards responsivas

Se aplica CSS para lograr una interfaz moderna:

- Bordes redondeados
- Sombras suaves
- Efecto hover
- Grid adaptable (móvil y escritorio)
- Espaciado limpio y profesional

---

## 🚀 RESULTADO FINAL

✔ CRUD completo funcional  
✔ API REST con Spring Boot  
✔ Autenticación JWT  
✔ PostgreSQL con imágenes en `bytea`  
✔ Frontend en React con Cards  
✔ Diseño responsive moderno  
✔ Edición y eliminación dinámica  

---

## 🧠 CONCLUSIÓN

Este proyecto integra el flujo completo de una aplicación full stack:

**Frontend → Backend → Base de datos → Renderizado dinámico**

Permite comprender el manejo de APIs, autenticación, persistencia de datos y diseño de interfaces modernas.

---