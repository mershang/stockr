# Stockr — E-commerce Inventory Manager

Full-stack inventory management app built with React + TypeScript, Node.js + Express, and MongoDB.

## Project structure

```
stockr/
├── backend/
│   ├── src/
│   │   ├── models/Product.ts              # Mongoose model + IProduct interface
│   │   ├── routes/products.ts             # Express router
│   │   ├── controllers/product.controller.ts
│   │   ├── db.ts                          # MongoDB connection
│   │   ├── seed.ts                        # Seed script
│   │   └── index.ts                       # App entry point
│   ├── Dockerfile
│   ├── tsconfig.json
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MetricCards.tsx
│   │   │   ├── ProductModal.tsx
│   │   │   └── ProductTable.tsx
│   │   ├── hooks/useProducts.ts           # React Query hooks
│   │   ├── types/product.ts               # Shared IProduct type + DTOs
│   │   ├── api.ts                         # Axios client
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
└── docker-compose.yml
```

## REST API

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/products               | List products (filterable) |
| GET    | /api/products/:id           | Get single product       |
| POST   | /api/products               | Create product           |
| PUT    | /api/products/:id           | Full update              |
| PATCH  | /api/products/:id/stock     | Adjust stock via delta   |
| DELETE | /api/products/:id           | Delete product           |

### Query params for GET /api/products

| Param    | Example            | Description                        |
|----------|--------------------|------------------------------------|
| search   | ?search=keyboard   | Filter by name (case-insensitive)  |
| category | ?category=Tools    | Filter by category                 |
| status   | ?status=low-stock  | Filter by computed status          |
| page     | ?page=2            | Pagination (default: 1)            |
| limit    | ?limit=10          | Page size (default: 20)            |

## Running locally

### 1. Start MongoDB

**macOS (Homebrew)**

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian**

```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

**Windows** — download the installer from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community), run it, then start the service via Services or:

```powershell
net start MongoDB
```

Verify MongoDB is running:

```bash
mongosh
# should connect to mongodb://localhost:27017 with no errors
```

You don't need to create the `stockr` database manually — MongoDB creates it automatically on first write.

### 2. Start the backend

```bash
cd backend
npm install
npm run dev             # starts with ts-node-dev hot reload
```

The API will be available at http://localhost:4000.

Seed the database with sample products (optional but recommended):

```bash
npx ts-node src/seed.ts
```

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app will be available at http://localhost:5173. Vite proxies `/api` requests to the backend automatically so no CORS setup is needed.

### MongoDB Atlas (cloud alternative)

If you'd rather use a hosted database instead of running MongoDB locally:

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Under **Network Access**, add your IP address
3. Under **Database Access**, create a user with read/write permissions
4. Copy your connection string and update `backend/.env`:

```
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/stockr
```

## Key design decisions

**Virtual `status` field** — Stock status is derived at read time via a Mongoose virtual so it's never stale in the database. The virtual is exposed via `toJSON` and `toObject` transforms.

**`$inc` for stock adjustments** — The `PATCH /stock` endpoint uses MongoDB's `$inc` operator for atomic delta updates, avoiding read-modify-write race conditions.

**React Query** — All server state (fetching, caching, invalidation) lives in `useProducts.ts`. Components stay stateless with respect to remote data.

**Vite proxy** — In development, `/api` requests are proxied to the Express server so there are no CORS issues and no need to configure `VITE_API_URL`.
