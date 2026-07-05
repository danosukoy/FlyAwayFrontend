# Fly Away - Frontend ✈️

Este es el frontend de la aplicación de reserva de vuelos **Fly Away**, desarrollado con **React (Vite)**, **JavaScript** (ES6+), **React Router** y **Lucide Icons**. Cuenta con un diseño personalizado, responsivo y de alta calidad estética (tema oscuro con efectos de glassmorphism).

---

## Características Implementadas

### Misiones Principales (Must Have)
1. **Registro de Usuarios:** Formulario en `/register` con validaciones de campos en cliente, gestión de errores del backend y redirección automática.
2. **Inicio de Sesión:** Formulario en `/login` que autentica al usuario, guarda el JWT token en `localStorage` y redirige al buscador de vuelos.
3. **Búsqueda de Vuelos:** Filtro en tiempo real por número de vuelo y aerolínea.
4. **Reserva de Vuelos:** Botón para reservar directamente desde la tabla de búsqueda (exclusivo para usuarios autenticados).
5. **Cerrar Sesión y Navegación:** Botón de logout para limpiar la sesión y protección de rutas para evitar accesos no autorizados a la sección de reservas.

### Misiones Secundarias (Nice to Have)
1. **Nombre del Usuario en Pantalla:** Se muestra el nombre completo del usuario activo en la barra de navegación consultando `GET /users/current`.
2. **Filtro por Rango de Fechas:** Buscador extendido con filtros para rango de fechas de salida (`estDepartureTimeFrom` y `estDepartureTimeTo`) usando inputs `datetime-local` adaptados a formato ISO-8601.
3. **Detalle de Reserva (Ticket):** Al realizar una reserva con éxito, se consulta `GET /flights/book/{id}` para abrir un modal con diseño de boleto aéreo detallando la confirmación de la reserva.
4. **Mis Reservas:** Sección protegida `/bookings` donde el usuario puede consultar su historial de reservas guardadas en `localStorage` consultando el backend.

---

## Requisitos Previos

- **Node.js** (v18 o superior recomendado)
- **Backend del proyecto corriendo en `http://localhost:8080`** (puedes iniciarlo en su respectiva carpeta con `./mvnw spring-boot:run`).

---

## Instrucciones de Instalación y Ejecución

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

3. **Acceder a la aplicación:**
   Abre [http://localhost:5173](http://localhost:5173) en tu navegador web.

---

## Estructura del Código

- `src/api.js`: Cliente Axios centralizado con interceptor para adjuntar el token JWT `Bearer` automáticamente.
- `src/components/`:
  - `Navbar.jsx`: Barra de navegación con comportamiento dinámico según el estado de la sesión.
  - `Toast.jsx`: Notificaciones emergentes para alertas de éxito y error.
  - `Modal.jsx`: Modal de confirmación que simula un pase de abordar (boarding pass).
- `src/pages/`:
  - `FlightSearch.jsx`: Buscador de vuelos con inputs de fecha, buscador parcial y acciones de reserva.
  - `Bookings.jsx`: Listado de reservas del usuario cargadas en paralelo.
  - `Login.jsx` & `Register.jsx`: Pantallas de control de acceso y registro de nuevos usuarios.
- `src/index.css`: Sistema de diseño visual personalizado (paleta de colores HSL, tipografías Outfit/Jakarta, diseño responsivo, animaciones).
