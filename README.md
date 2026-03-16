# StoreBuilder - E-Commerce Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Prisma-5.0-2D3748?style=for-the-badge&logo=prisma" alt="Prisma">
  <img src="https://img.shields.io/badge/TailwindCSS-3.0-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS">
</p>

<p align="center">
  A modern, full-stack e-commerce store builder platform built with Next.js 14, Prisma, and TypeScript. Create beautiful online stores in minutes with powerful product management, secure authentication, and an intuitive dashboard.
</p>

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Pricing Plans](#pricing-plans)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### Core Functionality

| Feature | Description |
|---------|-------------|
| **Multi-store Support** | Create and manage multiple stores from a single account with subdomain/custom domain support |
| **Product Management** | Add products with variants, categories, inventory tracking, and multiple images |
| **Customer Management** | Track customers and their complete order history |
| **Order Processing** | Full order lifecycle management with status tracking (PENDING → PROCESSING → SHIPPED → DELIVERED) |
| **Shopping Cart** | Persistent cart with local storage using Zustand state management |
| **Category Management** | Organize products into categories with slug-based URLs |
| **Theme Support** | Multiple themes with customizable configurations |

### Authentication & Security

| Feature | Description |
|---------|-------------|
| **NextAuth.js v5** | Secure authentication with credentials provider |
| **Password Security** | Bcrypt hashing with strong password requirements (8+ chars, uppercase, lowercase, number) |
| **Role-based Access** | OWNER, ADMIN, and STAFF roles with granular permissions |
| **Protected Routes** | Server-side authentication checks on all dashboard routes |

### User Interface

| Feature | Description |
|---------|-------------|
| **Modern Dashboard** | Real-time analytics, sales overview, and low stock alerts |
| **Public Storefront** | Beautiful, responsive customer-facing store pages |
| **Product Catalog** | Category filtering, search, and featured products |
| **Responsive Design** | Mobile-first approach with Tailwind CSS |
| **Admin Panel** | Full-featured admin with database management tools |

---

## Tech Stack

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │   React 18  │  │    Next.js  │  │   Tailwind  │  │   Zustand │ │
│  │             │  │     14      │  │      CSS    │  │           │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                         Backend Layer                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  NextAuth   │  │    Prisma   │  │     Zod     │  │  React   │ │
│  │     v5      │  │     ORM     │  │  Validators │  │  Hook    │ │
│  │             │  │             │  │             │  │  Form    │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                         Database Layer                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │
│  │   MySQL    │  │   Stripe    │  │     Axios   │               │
│  │             │  │  (Payments) │  │ (HTTP Client│               │
│  └─────────────┘  └─────────────┘  └─────────────┘               │
└─────────────────────────────────────────────────────────────────────┘
```

| Category | Technology |
|----------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5.x |
| Database | MySQL 8.0+ (required) |
| ORM | Prisma 5.x |
| Authentication | NextAuth.js v5 |
| Styling | Tailwind CSS 3.x |
| State Management | Zustand 5.x |
| Form Handling | React Hook Form |
| Validation | Zod |
| HTTP Client | Axios |
| Testing | Jest + Testing Library |
| Icons | Lucide React |

---

## Project Structure

```
storebuilder/
├── prisma/                        # Database Layer
│   ├── schema.prisma              # Database schema (MySQL)
│   ├── seed.ts                    # Database seeding
│   └── init-admin.ts              # Admin initialization
│
├── src/                           # Source Code
│   ├── app/                       # Next.js App Router
│   │   ├── (auth)/               # Authentication routes
│   │   │   ├── login/           # Login page
│   │   │   └── register/        # Registration page
│   │   │
│   │   ├── (dashboard)/          # Admin dashboard routes
│   │   │   ├── products/        # Product management
│   │   │   │   ├── page.tsx     # Product list
│   │   │   │   └── [productId]/ # Product detail/edit
│   │   │   ├── orders/          # Order management
│   │   │   │   ├── page.tsx      # Order list
│   │   │   │   └── [orderId]/   # Order detail
│   │   │   ├── customers/       # Customer management
│   │   │   │   ├── page.tsx      # Customer list
│   │   │   │   └── [customerId]/# Customer detail
│   │   │   ├── categories/      # Category management
│   │   │   ├── settings/        # Store settings
│   │   │   └── page.tsx         # Dashboard overview
│   │   │
│   │   ├── (store)/              # Public store routes
│   │   │   └── [storeSlug]/     # Store subdomain
│   │   │       ├── page.tsx     # Store homepage
│   │   │       ├── products/    # Product listing
│   │   │       ├── cart/        # Shopping cart
│   │   │       └── checkout/    # Checkout flow
│   │   │
│   │   ├── admin/                # Admin panel
│   │   │   ├── database/        # Database management
│   │   │   └── stores/          # Store management
│   │   │
│   │   ├── api/                 # API Routes (REST)
│   │   │   ├── auth/            # Authentication API
│   │   │   ├── products/        # Product CRUD
│   │   │   ├── stores/          # Store management
│   │   │   ├── orders/          # Order processing
│   │   │   ├── customers/       # Customer management
│   │   │   └── categories/      # Category management
│   │   │
│   │   ├── create-store/         # Store creation wizard
│   │   └── page.tsx             # Landing page
│   │
│   ├── components/               # React Components
│   │   ├── ui/                  # Reusable UI components
│   │   │   ├── button.tsx       # Button component
│   │   │   ├── input.tsx        # Input component
│   │   │   ├── card.tsx         # Card component
│   │   │   ├── dialog.tsx       # Dialog component
│   │   │   └── ...             # Other UI components
│   │   │
│   │   ├── layout/              # Layout components
│   │   │   ├── header.tsx       # Header
│   │   │   ├── sidebar.tsx      # Sidebar
│   │   │   └── footer.tsx       # Footer
│   │   │
│   │   └── store/               # Store components
│   │       ├── product-card.tsx # Product card
│   │       ├── cart.tsx         # Cart component
│   │       └── ...             # Store components
│   │
│   ├── lib/                     # Libraries
│   │   ├── auth/               # NextAuth configuration
│   │   │   └── index.ts        # Auth configuration
│   │   │
│   │   ├── db/                 # Database client
│   │   │   └── index.ts        # Prisma client
│   │   │
│   │   ├── utils/              # Utility functions
│   │   │   ├── index.ts        # Core utilities
│   │   │   ├── cn.ts           # Class name utility
│   │   │   └── format.ts       # Formatting utilities
│   │   │
│   │   └── validators/         # Zod validation schemas
│   │       ├── index.ts        # All validators
│   │       ├── auth.ts         # Auth validators
│   │       ├── product.ts      # Product validators
│   │       └── store.ts        # Store validators
│   │
│   ├── store/                   # Zustand Stores
│   │   ├── cart.ts             # Shopping cart state
│   │   ├── ui.ts               # UI state
│   │   └── index.ts            # Store exports
│   │
│   ├── types/                   # TypeScript Types
│   │   └── index.ts            # Type definitions
│   │
│   └── __tests__/               # Test Files
│       ├── store/              # Store tests
│       │   └── cart.test.ts   # Cart tests
│       └── lib/               # Library tests
│           ├── utils.test.ts  # Utils tests
│           └── validators.test.ts # Validator tests
│
├── public/                      # Static Assets
│   ├── images/                 # Images
│   ├── icons/                  # Icons
│   └── favicon.ico            # Favicon
│
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── tailwind.config.js          # Tailwind config
├── next.config.js              # Next.js config
├── jest.config.ts              # Jest config
├── .env.example               # Environment variables template
└── README.md                  # This file
```

---

## Getting Started

### Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.0+ (required) |

> **Important:** This project requires MySQL 8.0+ database. SQLite is not supported.

---

## MySQL Setup Guide

### Local MySQL Installation

#### Windows (Using MySQL Installer)
1. Download MySQL Installer from [mysql.com](https://dev.mysql.com/downloads/installer/)
2. Run the installer and choose "Developer Default"
3. Set a root password during setup
4. Complete the installation
5. Create a database:
   ```bash
   mysql -u root -p
   CREATE DATABASE storebuilder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   EXIT;
   ```

#### macOS (Using Homebrew)
```bash
brew install mysql
brew services start mysql
mysql -u root
CREATE DATABASE storebuilder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
sudo mysql
CREATE DATABASE storebuilder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### Cloud MySQL Services

| Service | Setup |
|---------|-------|
| **Railway** | Create MySQL template, get connection string |
| **Render** | Create MySQL service, get connection string |
| **Clever Cloud** | Create MySQL addon |
| **PlanetScale** | Create database, get connection string |
| **AWS RDS** | Launch MySQL instance, configure security group |
| **Google Cloud SQL** | Create MySQL instance, enable connections |

### MySQL Connection String Format

```
mysql://username:password@host:port/database?sslaccept=strict
```

Example for local:
```
mysql://root:password@localhost:3306/storebuilder
```

Example for Railway:
```
mysql://username:password@host.railway.app:port/storebuilder?sslaccept=strict
```

### Troubleshooting MySQL Connection

1. **Can't connect to MySQL server**
   - Check if MySQL service is running
   - Verify the port (default 3306)

2. **Authentication failed**
   - Verify username and password
   - Check if user has access to the database

3. **Database doesn't exist**
   - Create the database first

4. **SSL issues**
   - Add `?sslaccept=strict` to connection string for cloud databases

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd storebuilder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up MySQL Database**
   ```bash
   # Create a new MySQL database
   mysql -u root -p -e "CREATE DATABASE storebuilder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your MySQL configuration:
   ```env
   # Database (MySQL 8.0+)
   DATABASE_URL="mysql://root:password@localhost:3306/storebuilder"
   
   # For hosted MySQL (e.g., Railway, Render, CloudSQL)
   DATABASE_URL="mysql://username:password@host:3306/database_name?sslaccept=strict"
   
   # Authentication (Generate with: openssl rand -base64 32)
   AUTH_SECRET="your-super-secret-key-change-in-production"
   
   # App URLs
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   NEXT_PUBLIC_BASE_DOMAIN="localhost:3000"
   
   # Optional: Stripe
   STRIPE_SECRET_KEY="sk_test_..."
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
   STRIPE_WEBHOOK_SECRET="whsec_..."
   ```

  5. **Generate Prisma Client & Push Schema**
     ```bash
     # Generate Prisma client
     npm run db:generate
     
     # Push schema to MySQL database
     npm run db:push
     ```

  6. **Seed the database (Optional)**
     ```bash
     npm run db:seed
     ```

  7. **Start the development server**
     ```bash
     npm run dev
     ```

  8. **Open your browser**
     Navigate to [http://localhost:3000](http://localhost:3000)

### Demo Account

After seeding the database, use these credentials:
- **Email:** `admin@storebuilder.com`
- **Password:** `admin123`

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type checking |
| `npm run test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to MySQL database |
| `npm run db:migrate` | Run database migrations |
| `npm run db:migrate:prod` | Deploy migrations to production |
| `npm run db:studio` | Open Prisma Studio (dev only) |
| `npm run db:seed` | Seed database with sample data |

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐
│    Store    │       │    Plan     │
├─────────────┤       ├─────────────┤
│ id          │       │ id          │
│ name        │◄──────│ name        │
│ slug        │  1:N  │ price       │
│ subdomain   │       │ features    │
│ customDomain│       └─────────────┘
│ ...         │
└──────┬──────┘
       │
       │ 1:N
       ▼
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  ┌──────────┐    ┌────────────┐    ┌──────────┐            │
│  │  User    │    │  Category  │    │ Product  │            │
│  ├──────────┤    ├────────────┤    ├──────────┤            │
│  │ id       │    │ id         │    │ id       │            │
│  │ email    │    │ name       │    │ name     │            │
│  │ role     │    │ slug       │    │ price    │            │
│  │ storeId  │    │ storeId    │    │ storeId  │            │
│  └──────────┘    └────────────┘    │ categoryId│           │
│                                    │ ...      │            │
│                                    └────┬─────┘            │
│                                         │                  │
│                                         │ 1:N              │
│                                         ▼                  │
│                                    ┌────────────┐          │
│                                    │   Order    │          │
│  ┌──────────┐                      ├────────────┤          │
│  │ Customer │         1:N         │ id         │          │
│  ├──────────┤◄────────────────────│ status     │          │
│  │ id       │                      │ total      │          │
│  │ email    │                      │ customerId │          │
│  │ storeId  │                      │ storeId    │          │
│  └────┬─────┘                      └─────┬──────┘          │
│       │                                    │                │
│       │                                    │ 1:N            │
│       │                                    ▼                │
│       │                              ┌──────────┐          │
│       └─────────────────────────────│OrderItem │          │
│                                     ├──────────┤          │
│                                     │ quantity │          │
│                                     │ price    │          │
│                                     │ productId│          │
│                                     │ orderId  │          │
│                                     └──────────┘          │
│                                                              │
└──────────────────────────────────────────────────────────────┘

┌─────────────┐       ┌─────────────┐
│   Theme     │       │  Payment    │
├─────────────┤       ├─────────────┤
│ id          │       │ id          │
│ name        │       │ amount      │
│ slug        │       │ status      │
│ config      │       │ orderId     │
│ storeId     │       └─────────────┘
└─────────────┘
```

### Core Models

| Model | Description |
|-------|-------------|
| **Store** | E-commerce store with subdomain/custom domain, pricing plan, tax settings |
| **User** | User accounts with role-based access (OWNER, ADMIN, STAFF) |
| **Product** | Products with variants, pricing, inventory, images, and metadata |
| **Category** | Product categorization with unique slugs per store |
| **Customer** | Customer profiles with contact information |
| **Order** | Orders with items, status, payment tracking |
| **OrderItem** | Individual items in an order with quantity and price |
| **Payment** | Payment records linked to orders |
| **Theme** | Store theming configuration |
| **Plan** | Subscription plans with pricing and features |

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/[...nextauth]` | NextAuth endpoints (login, logout, session) |

### Stores

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stores` | List user's stores |
| POST | `/api/stores` | Create new store |
| GET | `/api/stores/:storeId` | Get store details |
| PUT | `/api/stores/:storeId` | Update store |
| DELETE | `/api/stores/:storeId` | Delete store |

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (paginated, searchable) |
| POST | `/api/products` | Create product |
| GET | `/api/products/:productId` | Get product details |
| PUT | `/api/products/:productId` | Update product |
| DELETE | `/api/products/:productId` | Delete product |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/:categoryId` | Update category |
| DELETE | `/api/categories/:categoryId` | Delete category |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List orders |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/:orderId` | Get order details |
| PUT | `/api/orders/:orderId` | Update order status |

### Customers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | List customers |
| POST | `/api/customers` | Create customer |
| GET | `/api/customers/:customerId` | Get customer details |
| PUT | `/api/customers/:customerId` | Update customer |

---

## Testing

### Test Coverage

The project includes comprehensive unit tests covering:

#### Cart Store Tests (`src/__tests__/store/cart.test.ts`)
- ✅ Adding items to cart
- ✅ Updating quantities
- ✅ Removing items
- ✅ Clearing cart
- ✅ Calculating subtotals and totals
- ✅ Handling product variants

#### Validators Tests (`src/__tests__/lib/validators.test.ts`)
- ✅ User registration validation
- ✅ Login validation
- ✅ Store creation validation
- ✅ Product creation validation

#### Utils Tests (`src/__tests__/lib/utils.test.ts`)
- ✅ Slug generation
- ✅ Price formatting (INR, USD, EUR, GBP)
- ✅ Order number generation
- ✅ Email validation
- ✅ Password validation
- ✅ String manipulation (truncate, capitalize)

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Results

```
Test Suites: 3 passed, 3 total
Tests:       45 passed, 45 total
```

---

## Environment Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `DATABASE_URL` | MySQL connection string | Yes | `mysql://root:password@localhost:3306/storebuilder` |
| `AUTH_SECRET` | NextAuth secret key | Yes | `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | Application URL | Yes | `http://localhost:3000` |
| `NEXT_PUBLIC_BASE_DOMAIN` | Base domain for stores | Yes | `localhost:3000` |
| `ADMIN_EMAIL` | Admin login email | Yes | `admin@storebuilder.com` |
| `ADMIN_PASSWORD` | Admin password (bcrypt hashed) | Yes | `$2b$10$...` |
| `ADMIN_NAME` | Admin display name | No | `Super Admin` |
| `STRIPE_SECRET_KEY` | Stripe API secret | Optional | `sk_test_...` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Optional | `pk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Optional | `whsec_...` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Optional | - |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Optional | - |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Optional | - |

---

## Deployment

### Deployment Options

#### 1. Vercel (Recommended)
```bash
# Deploy to Vercel
npm i -g vercel
vercel
```

#### 2. Render
```bash
# Deploy using render.yaml
render deploy
```

#### 3. Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

#### 4. Railway
```bash
# Install Railway CLI
npm i -g @railway/cli
railway login
railway init
railway up
```

### Production Checklist

- [ ] Set up MySQL 8.0+ database
- [ ] Configure environment variables with MySQL connection string
- [ ] Run `npm run db:migrate:prod` to deploy schema
- [ ] Set up Stripe (optional)
- [ ] Configure custom domain
- [ ] Set up SSL/HTTPS
- [ ] Configure email service (optional)
- [ ] Set up monitoring (Sentry, etc.)

---

## Pricing Plans

The platform supports three pricing tiers:

| Feature | Starter | Growth | Scale |
|---------|---------|--------|-------|
| **Price** | $19/mo | $49/mo | $99/mo |
| **Products** | 100 | 1,000 | Unlimited |
| **Storage** | 1GB | 5GB | 20GB |
| **Analytics** | Basic | Advanced | Full Suite |
| **Support** | Email | Priority | 24/7 Phone |
| **Transaction Fee** | 1% | None | None |
| **Custom Domain** | ❌ | ✅ | ✅ |
| **API Access** | ❌ | ✅ | ✅ |
| **White Label** | ❌ | ❌ | ✅ |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow existing code conventions
- Write tests for new features
- Update documentation for changes

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Support

For support, please:
1. Check the [documentation](#getting-started)
2. Search existing [issues](https://github.com/your-repo/issues)
3. Open a new [issue](https://github.com/your-repo/issues/new)

---

<p align="center">
  Made with ❤️ by StoreBuilder Team
</p>
