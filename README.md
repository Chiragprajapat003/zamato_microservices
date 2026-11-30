# Zamato Microservices

A small food ordering backend built as three independent Node.js services. An Express API gateway routes client requests to the user/order service and restaurant service. The services use PostgreSQL and MongoDB for their data, and RabbitMQ to publish and consume order events.

## Services

| Service | Default port | Responsibilities | Data and messaging |
| --- | ---: | --- | --- |
| API gateway (`api-gateway`) | `4000` | Health check and routes requests to backend services | Express, HTTP proxy |
| User and order (`services/user-order-service`) | `5001` | User registration and login, JWT-protected order creation and management | PostgreSQL, RabbitMQ publisher |
| Restaurant (`services/restaurant-service`) | `5002` | Create and browse restaurants and their food items; consume order events | MongoDB, RabbitMQ consumer |

The order service stores each order and publishes an `order.created` or `order.cancelled` event to the durable `order_events` queue. The restaurant service consumes these events and currently logs their details.

## Prerequisites

- Node.js and npm
- A PostgreSQL database
- A MongoDB database
- A RabbitMQ broker

All three services load configuration from a `.env` file in their working directory. Create or update the following files with values for your environment; do not commit real credentials.

`api-gateway/.env`:

```env
PORT=4000
USER_ORDER_SERVICE_URL=http://localhost:5001
RESTAURANT_SERVICE_URL=http://localhost:5002
```

`services/user-order-service/.env`:

```env
PORT=5001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=zamato
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=replace_with_a_long_random_secret
RABBITMQ_URL=amqp://localhost
```

`services/restaurant-service/.env`:

```env
PORT=5002
MONGO_URI=mongodb://localhost:27017/zamato
RABBITMQ_URL=amqp://localhost
```

The user/order service creates its `users` and `orders` tables when it connects to PostgreSQL. Restaurant and food documents are stored in MongoDB.

## Install and run

Install dependencies in each service directory:

```bash
cd api-gateway && npm install
cd ../services/user-order-service && npm install
cd ../restaurant-service && npm install
```

Start PostgreSQL, MongoDB, and RabbitMQ, then start each Node.js service from its own directory in a separate terminal:

```bash
node src/server.js
```

Run that command from `services/user-order-service`, `services/restaurant-service`, and `api-gateway`. Start the backend services before the gateway. Each service must be started from its own directory so `dotenv` finds that service's `.env` file.

The packages also define `npm start` and `npm run dev` scripts, both of which invoke `nodemon`.

## API overview

Use the gateway at `http://localhost:4000`. Backend services also expose their routes directly on ports `5001` and `5002`.

| Method | Gateway path | Description | Authentication |
| --- | --- | --- | --- |
| `GET` | `/health` | Gateway health check | No |
| `POST` | `/api/auth/register` | Register with `name`, `email`, and `password` | No |
| `POST` | `/api/auth/login` | Log in with `email` and `password`; returns a JWT | No |
| `POST` | `/api/orders` | Create an order with `restaurantId`, `items` (non-empty array), `totalAmount`, and `deliveryAddress` | Bearer token |
| `GET` | `/api/orders` | List the current user's orders | Bearer token |
| `GET` | `/api/orders/:id` | Get one of the current user's orders | Bearer token |
| `PATCH` | `/api/orders/:id/cancel` | Cancel a `PLACED` order | Bearer token |
| `GET` | `/api/restaurants` | List restaurants | No |
| `GET` | `/api/restaurants/:id` | Get a restaurant | No |
| `POST` | `/api/restaurants` | Create a restaurant with `name` and `address` | No |
| `GET` | `/api/restaurants/:restaurantId/foods` | List food items for a restaurant | No |
| `POST` | `/api/restaurants/:restaurantId/foods` | Add food with `name` and `price` | No |

For protected order routes, send `Authorization: Bearer <token>` using the token returned by login. Tokens expire after one day.

## Project layout

```text
zamato_microservices/
|-- api-gateway/
|   `-- src/server.js
`-- services/
    |-- user-order-service/
    |   `-- src/
    |       |-- config/       # PostgreSQL connection and table setup
    |       |-- controllers/  # Authentication and order handlers
    |       |-- middleware/   # JWT authentication
    |       |-- rabbitmq/     # Connection and order event publisher
    |       `-- routes/
    `-- restaurant-service/
        `-- src/
            |-- config/       # MongoDB connection
            |-- controllers/  # Restaurant and food handlers
            |-- models/       # Mongoose models
            |-- rabbitmq/     # Connection and order event consumer
            `-- routes/
```
