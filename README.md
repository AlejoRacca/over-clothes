# 🛍️ Over Clothes

**E-commerce full stack de indumentaria con asistente virtual impulsado por IA.**

Over Clothes es una tienda online con arquitectura cliente-servidor desacoplada: una SPA en **React** que consume una **API REST en Django REST Framework**. Incluye autenticación con **JWT**, carrito y favoritos, checkout con control de stock y **Over Bot**, un asistente con **Google Gemini** que conoce el catálogo real y responde consultas en lenguaje natural (por ejemplo, *"busco zapatillas de hombre baratas"*), mostrando al instante los productos que coinciden.

![Catálogo de Over Clothes](docs/img/catalogo.png)

---

## ✨ Funcionalidades

- **Catálogo** con filtros por categoría, género y precio, y vista de detalle con galería de imágenes.
- **Asistente virtual con IA (Over Bot):** el backend envía a Gemini el catálogo real de la base de datos; la IA responde en JSON con un mensaje y los IDs de los productos que coinciden, y el frontend filtra la grilla al instante.
- **Registro e inicio de sesión con JWT** (access y refresh tokens). Las contraseñas se guardan hasheadas.
- **API protegida:** cualquiera puede ver el catálogo, pero crear, editar o borrar productos requiere un token válido.
- **Carrito lateral y favoritos.**
- **Checkout** con datos del cliente y de envío, pago por transferencia o efectivo, y **transacción atómica**: si un producto se queda sin stock, no se guarda nada.
- **Panel de administración** de Django con importación y exportación de datos (django-import-export).
- **Docker Compose** para levantar backend y frontend con un solo comando.

<p align="center">
  <img src="docs/img/chatbot.png" alt="Asistente virtual Over Bot" width="300">
</p>

---

## 🧰 Tecnologías

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 18 · Vite · React Router · Axios · CSS3 |
| **Backend** | Python · Django 5 · Django REST Framework · SimpleJWT · django-cors-headers · django-import-export |
| **Base de datos** | SQLite (desarrollo) |
| **IA** | Google GenAI SDK (Gemini) |
| **Infraestructura** | Docker · Docker Compose |

---

## 🏗️ Arquitectura

El frontend se comunica con el backend solo mediante peticiones HTTP con JSON. La clave de la API de Gemini y la validación del stock quedan siempre en el servidor.

<p align="center">
  <img src="docs/img/arquitectura.png" alt="Diagrama de arquitectura" width="600">
</p>

### Endpoints principales (`/api/v1/`)

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `Productos/` | Lista de productos (lectura pública) |
| `POST` `PUT` `DELETE` | `Productos/` | Gestión de productos (requiere JWT) |
| `POST` | `register/` | Registro de usuario |
| `POST` | `token/` · `token/refresh/` | Inicio de sesión y renovación del token |
| `POST` | `checkout/` | Procesa el carrito y genera el pedido |
| `POST` | `chat/` | Consulta al asistente Over Bot |

### Modelo de datos

`Producto` · `ProductoImagen` (galería, 1:N) · `Cliente` · `Pedido` · `ItemPedido` (talle, color, cantidad y precio histórico)

---

## 📁 Estructura

```text
over-clothes/
├── Back/                  # API en Django + DRF
│   ├── api/               # Modelos, serializadores, vistas y rutas
│   ├── mysite/            # Configuración del proyecto
│   ├── seed.py            # Carga productos de ejemplo
│   └── requirements.txt
├── Front/                 # SPA en React + Vite
│   └── src/
│       ├── App.jsx        # Estado global: productos, carrito, favoritos, filtros
│       └── components/    # ShopPage, ProductDetail, CartSidebar, Checkout, ChatBot, LoginModal...
├── docs/                  # Informe técnico e imágenes
└── docker-compose.yml
```

---

## ⚙️ Cómo ejecutarlo

Necesitás una API key de Google Gemini ([obtener aquí](https://aistudio.google.com/apikey)).

### Opción A: con Docker

```bash
cp Back/.env.example Back/.env     # completar GEMINI_API_KEY
docker compose up --build
docker compose exec backend python manage.py migrate
docker compose exec backend python seed.py
```

Frontend: **http://localhost:8081** · API: **http://localhost:8000/api/v1/**

### Opción B: manual

**Backend** (Python 3.10 o superior):

```bash
cd Back
python -m venv venv
# Windows: venv\Scripts\activate   |   Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # completar GEMINI_API_KEY
python manage.py migrate
python seed.py                     # carga productos de ejemplo
python manage.py runserver
```

**Frontend** (Node.js 18 o superior):

```bash
cd Front
npm install
npm run dev
```

Abrir **http://localhost:8080**.

> Para entrar al panel de administración (`/admin`), crear un usuario con `python manage.py createsuperuser`.

---

## 🗺️ Próximas mejoras

- [ ] Guardar el carrito en `localStorage` para que no se pierda al recargar.
- [ ] Centralizar la URL de la API en una variable de entorno de Vite.
- [ ] Integrar pagos con MercadoPago o Stripe.
- [ ] Migrar a PostgreSQL y desplegar online.

---

## 👥 Autores

| | |
|---|---|
| **Alejo Racca** | [@AlejoRacca](https://github.com/AlejoRacca) |
| **Agustín Cesano** | [@Agucesano](https://github.com/Agucesano) |

Proyecto desarrollado en 2025 en la carrera de Ingeniería en Computación de la Universidad Nacional de Rafaela (UNRaf).
📄 [Informe técnico completo](docs/informe-over-clothes.pdf) · 🖼️ Imágenes de productos de ejemplo: [Unsplash](https://unsplash.com).
