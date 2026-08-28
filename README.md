# API EV03 - Transacciones

Proyecto **independiente y nuevo** creado para la evidencia GA7-220501096-AA5-EV03.
No tiene ninguna conexión con el proyecto Mi Dinero+ real ni con su base de datos.

## Requisitos
- Node.js instalado
- MySQL / MySQL Workbench instalado

## Instalación

1. Instala las dependencias:
   ```
   npm install
   ```

2. Crea el archivo `.env` copiando `.env.example`:
   ```
   cp .env.example .env
   ```
   Windows (PowerShell):
   ```
   copy .env.example .env
   ```

3. Edita `.env` con tus datos reales de MySQL local (usuario, contraseña) y
   genera un `JWT_SECRET` propio de al menos 32 caracteres.

4. Abre MySQL Workbench, conéctate a tu servidor local, y ejecuta el
   contenido completo de `schema.sql`. Esto crea la base de datos nueva
   `ev03_transacciones` con sus 3 tablas.

5. Levanta el servidor:
   ```
   npm run dev
   ```
   (o `npm start` si no tienes nodemon instalado)

6. Deberías ver en consola:
   ```
   🚀 API EV03 - Transacciones corriendo en http://localhost:4000
   ✅ Conexión a MySQL exitosa - Base de datos: ev03_transacciones
   ```

## Endpoints disponibles

### Autenticación
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registra un usuario nuevo |
| POST | `/api/auth/login` | Inicia sesión y devuelve un token JWT |

### Transacciones (requieren header `Authorization: Bearer <token>`)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/transactions` | Lista todas las transacciones del usuario autenticado |
| GET | `/api/transactions/:id` | Obtiene una transacción específica |
| POST | `/api/transactions` | Crea una nueva transacción |
| PUT | `/api/transactions/:id` | Actualiza una transacción existente (incluye tipo) |
| DELETE | `/api/transactions/:id` | Elimina (borrado lógico) una transacción |

## Flujo de prueba recomendado (Postman)

1. `POST /api/auth/register` con `full_name`, `email`, `password` (mín. 8 caracteres)
2. `POST /api/auth/login` con el mismo `email`/`password` → copia el `token` de la respuesta
3. En cada request de transacciones, agrega header:
   `Authorization: Bearer <token copiado>`
4. `POST /api/transactions` con body de ejemplo:
   ```json
   {
     "transaction_type": "expense",
     "amount_cop": 50000,
     "transaction_date": "2026-08-27",
     "description": "Compra de mercado",
     "category_code": "food"
   }
   ```
