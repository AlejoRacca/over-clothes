# 🛍️ Over Clothes

**E-commerce full stack de indumentaria con asistente virtual impulsado por IA.**

Over Clothes es una tienda online con arquitectura cliente-servidor desacoplada: una SPA en **React** que consume una **API REST en Django**. Incluye autenticación con **JWT**, carrito persistente, checkout con control de stock y un **chatbot con Google Gemini** que entiende consultas en lenguaje natural (por ejemplo, *"busco pantalones de mujer hasta 50000"*) y filtra el catálogo en tiempo real, sin recargar la página.

![Catálogo de Over Clothes](docs/img/catalogo.png)

---

## ✨ Funcionalidades

- **Catálogo dinámico** con filtros por categoría, género y precio.
- **Asistente virtual con IA:** Gemini interpreta el pedido del usuario y devuelve un JSON estructurado que actualiza los filtros al instante.
- **Autenticación JWT** (access y refresh tokens) y rutas privadas protegidas en el backend.
- **Carrito persistente** en `localStorage`: se mantiene aunque se recargue la página.
- **Detalle de producto** con galería de varias imágenes.
- **Checkout** con datos de envío, pago por transferencia o efectivo, validaciones y descuento de stock en el servidor.
- **Diseño responsive** con estética *Glassmorphism* y menú hamburguesa en móviles.

<p align="center">
  <img src="docs/img/chatbot.png" alt="Asistente virtual Over Bot" width="300">
</p>

---

## 🧰 Tecnologías

| Capa | Tecnologías |
|---|---|
| **Frontend** | React · Vite · React Router DOM · Axios · CSS3 (Glassmorphism) |
| **Backend** | Python · Django · Django REST Framework · SimpleJWT · django-cors-headers |
| **Base de datos** | SQLite (desarrollo) · preparado para PostgreSQL |
| **IA** | Google GenAI SDK · `gemini-2.5-flash` |

---

## 🏗️ Arquitectura

El frontend (`localhost:5173`) se comunica con el backend (`localhost:8000`) solo mediante peticiones HTTP con JSON. La clave de la API de Gemini y la validación definitiva del stock quedan siempre en el servidor.

<p align="center">
  <img src="docs/img/arquitectura.png" alt="Diagrama de arquitectura" width="600">
</p>

### Modelo de datos

`Categoria` · `Producto` · `ProductoImagen` (1:N con Producto) · `Usuario` · `Orden`

<details>
<summary>Ver diagrama entidad-relación</summary>
<p align="center"><img src="docs/img/der.png" alt="Diagrama entidad-relación" width="550"></p>
</details>

---

## 📁 Estructura

```text
over-clothes/
├── Back/                   # Servidor Django + DRF
│   ├── api/
│   │   ├── models.py       # Modelos (ORM)
│   │   ├── views.py        # Endpoints REST y lógica del chatbot
│   │   ├── serializers.py  # Serializadores (incluye imágenes anidadas)
│   │   └── urls.py         # Rutas /api/v1/...
│   └── manage.py
├── Front/                  # Cliente React + Vite
│   └── src/
│       ├── components/     # ChatBot, Checkout, CartSidebar, HamburgerMenu, ProductDetail
│       ├── App.jsx
│       └── index.css
└── docs/                   # Informe técnico e imágenes
```

---

## ⚙️ Cómo ejecutarlo

### Requisitos
- Python 3.10 o superior
- Node.js 18 o superior
- Una API key de Google Gemini ([obtener aquí](https://aistudio.google.com/apikey))

### 1. Backend

```bash
cd Back
python -m venv venv
# Windows: venv\Scripts\activate   |   Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # y completar GEMINI_API_KEY
python manage.py migrate
python manage.py loaddata fixtures/productos.json   # datos de ejemplo
python manage.py runserver
```

### 2. Frontend

```bash
cd Front
npm install
npm run dev
```

Abrir **http://localhost:5173**.

---

## 🗺️ Próximas mejoras

- [ ] Migrar el estado global de `useState` a Zustand o Redux.
- [ ] Integrar pagos con MercadoPago o Stripe.
- [ ] Contenerizar con Docker y desplegar online.

---

## 👥 Autores

| | |
|---|---|
| **Alejo Racca** | [@AlejoRacca](https://github.com/AlejoRacca) |
| **Agustín Cesano** | [@Agucesano](https://github.com/Agucesano) |

Proyecto desarrollado en 2025 en la carrera de Ingeniería en Computación de la Universidad Nacional de Rafaela (UNRaf).
📄 [Informe técnico completo](docs/informe-over-clothes.pdf)
