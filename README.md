# Laboratorio 14 - Componentes de una aplicación de comercio electrónico

Desarrollo de Aplicaciones Empresariales - Tecsup. Autora: Kiara Alburqueque.

## Backend (Django + DRF)
```bash
cd backend
python -m venv venv && venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations catalog orders
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
Endpoints: `POST /api/auth/login/`, `POST /api/auth/logout/`, `GET /api/auth/me/`,
`GET /api/products/`, `GET|POST /api/orders/` (IsAuthenticated), `GET /api/orders/<id>/`.

## Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

## Tabla servidor / cliente
| Pieza | Servidor (Django) | Cliente (React) |
|---|---|---|
| Base de datos | Category, Product, Order, OrderItem | - |
| Ingreso | LoginView + TokenAuthentication | LoginPage, authService, AuthContext |
| Identidad | MeView, token en Authorization | AuthContext + localStorage, Header |
| Rutas | /api/products, /api/auth, /api/orders | React Router: /, /products/:id, /cart, /login, /orders |
| Protección | IsAuthenticated en pedidos | ProtectedRoute |
| Carrito | - | CartContext (useReducer) + localStorage |
| Total | Calculado en OrderCreateSerializer | Total provisional en CartPage |
| Stock | Descontado en transacción con select_for_update | Solo muestra stock |

## Observaciones
- **Dónde vive el carrito y por qué:** en `CartContext` (estado global de React con `useReducer`),
  envuelto alrededor de toda la app en `main.jsx`, así catálogo, detalle, cabecera y carrito leen la
  misma copia. Se guarda en `localStorage` con un `useEffect`, por eso sobrevive a recargar la página.
  No vive en el servidor porque un visitante sin sesión también debe poder llenar el carrito.
- **Total provisional:** el cliente solo envía ids y cantidades; el servidor toma el precio actual,
  calcula el total y guarda `unit_price` en cada `OrderItem`.
- **Momento del descuento de stock:** se descuenta al crear el pedido para reservar la unidad y no
  vender lo que no existe. La alternativa (descontar al pagar) obligaría a liberar pedidos no pagados.
- **Pedidos simultáneos:** la creación corre en `transaction.atomic()` y bloquea la fila con
  `select_for_update()`, así el segundo pedido de la última unidad espera y recibe
  `400 Stock insuficiente`. En SQLite el bloqueo es por base de datos; en PostgreSQL es por fila.
- **Caso de la última unidad:** primer pedido → `201 Created`, stock queda en 0. Segundo pedido →
  `400 {"detail": "Stock insuficiente para '...'. Disponible: 0."}`; la interfaz muestra ese mensaje
  en rojo en la pantalla del carrito y el carrito no se vacía.
