# 🚀 DigiMart — Digital Product Marketplace

### Discover • Create • Sell • Grow

**DigiMart** is a modern digital product marketplace designed to connect digital creators, sellers, and buyers in one platform. It provides a convenient environment where users can discover, purchase, sell, and manage digital products through a seamless online experience.

From digital templates and UI kits to creative resources and downloadable assets, DigiMart aims to make digital commerce simple, accessible, and efficient.

<p align="center">
  <a href="https://digimart-silk.vercel.app/">
    🌐 Live Website
  </a> •
  <a href="https://serverbackenddigimart.vercel.app/">
    ⚙️ Backend API
  </a> •
  <a href="https://github.com/Rumi-Parvez/digimartfrontend">
    💻 Frontend Repository
  </a> •
  <a href="https://github.com/Rumi-Parvez/digimartbackend">
    🔧 Backend Repository
  </a>
</p>

---

# 🌍 1. About DigiMart

DigiMart is built to simplify the process of buying and selling digital products.

The platform brings digital creators and customers together with dedicated experiences for different user roles. It combines product discovery, digital asset management, secure purchasing, and user dashboards in one integrated marketplace.

### 🎯 Our Mission

To create a convenient digital marketplace where creators can share and sell their digital work while buyers can easily discover and access valuable digital resources.

### ✨ What Makes DigiMart Different?

- 🛍️ A dedicated marketplace for digital products.
- 👥 Separate experiences for buyers, sellers, and administrators.
- 🔐 Authentication and role-based access control.
- 📦 Digital product management and file delivery.
- 💳 Integrated purchasing and payment workflows.
- ⭐ Product ratings and customer reviews.
- ❤️ Wishlist and shopping cart functionality.
- 🤖 AI-powered assistance through Darwin.
- 📱 Responsive interface for different screen sizes.

---

# 🛍️ 2. Explore the Platform

DigiMart provides different features and experiences depending on the user's role.

## 👤 For Buyers

Buyers can explore the marketplace and manage their digital purchases.

**Marketplace Experience**
- Browse digital products.
- Explore product categories.
- Search and discover products.
- View detailed product information.
- Preview available product images.
- Check pricing, file formats, and product descriptions.

**Shopping Experience**
- Add products to the shopping cart.
- Save products to the wishlist.
- Compare available products.
- Complete product purchases.
- Access purchased digital assets.
- Download eligible products.

**Personal Dashboard**
- Manage personal profile information.
- View purchase history.
- Track orders.
- Access available downloads.
- Manage saved products.
- Submit product reviews.

## 🏪 For Sellers

DigiMart allows digital creators to participate in the marketplace and manage their products.

**Seller Onboarding**
- Apply for seller access.
- Submit seller application information.
- Access seller features after approval.

**Product Management**
- Create digital products.
- Add product names and descriptions.
- Select product categories.
- Configure pricing.
- Add thumbnails and preview images.
- Upload digital product files.
- Manage published products.

**Seller Dashboard**
- Manage product listings.
- Monitor sales information.
- Review product activities.
- Manage seller profile information.

## 🛡️ For Administrators

Administrators have access to platform management features according to their assigned permissions.

**Platform Management**
- Manage platform users.
- Review seller applications.
- Manage products and categories.
- Monitor orders and transactions.
- Manage platform content.
- Review marketplace activities.
- Access administrative dashboard information.

---

# 🤖 3. Meet Darwin — DigiMart AI Assistant

**Darwin Watterson**, commonly known as **Darwin**, is the official AI assistant of DigiMart.

Darwin is designed to provide helpful information, answer platform-related questions, and guide users through different marketplace features.

### 🧠 Darwin's Capabilities

- Answer common DigiMart questions.
- Explain platform features and workflows.
- Guide buyers through purchasing and downloading products.
- Help sellers understand product management.
- Assist users with platform navigation.
- Provide relevant information based on authorized backend data.
- Answer general worldwide knowledge questions.
- Support conversational interactions.

### 🔐 Role-Based AI Access

Darwin follows the platform's role-based permission system.

| User Role | AI Access |
|---|---|
| Guest | Public information and general knowledge |
| Buyer | Buyer-related information and public content |
| Seller | Seller-related information and public content |
| Admin | Authorized platform-wide information |

Darwin uses Google Gemini as its primary AI provider, with support for other configured AI providers where available.

**Created by:** Rumi Parvez  
**AI Assistant:** Darwin Watterson  
**Platform:** DigiMart

---

# 🏗️ 4. Project Overview

DigiMart is developed using a separated frontend and backend architecture.

This repository contains the **DigiMart Frontend**, which is responsible for the application's user interface, navigation, page rendering, authentication experience, dashboards, and backend API communication.

| Project Information | Details |
|---|---|
| Project Name | DigiMart |
| Project Type | Digital Product Marketplace |
| Frontend Framework | Next.js |
| UI Library | React |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| Authentication | Better Auth |
| Data Fetching | TanStack React Query |
| API Communication | Axios |
| Backend | Node.js + Express.js |
| Database | MongoDB |
| File Storage | Supabase Storage |
| Deployment | Vercel |

## 🌐 Live Deployment

| Service | Link |
|---|---|
| 🌍 Frontend Website | https://digimart-silk.vercel.app/ |
| ⚙️ Backend API | https://serverbackenddigimart.vercel.app/ |
| 💻 Frontend Repository | https://github.com/Rumi-Parvez/digimartfrontend |
| 🔧 Backend Repository | https://github.com/Rumi-Parvez/digimartbackend |

---

# ⚡ 5. Technology Stack

## 🎨 Frontend Technologies

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| React | Component-based user interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive styling |
| TanStack React Query | Server-state and API data management |
| Better Auth | Authentication and session management |
| Axios | HTTP requests and API communication |
| Lucide React | Icons |
| Sonner | Toast notifications |
| Framer Motion | Interface animations |

## ⚙️ Backend Technologies

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Better Auth | Authentication integration |
| Supabase Storage | Digital asset storage |
| Payment Gateway | Payment processing |
| REST API | Frontend and backend communication |

---

# 📁 6. Project Folder Structure

The project follows the Next.js App Router architecture and organizes application pages, reusable components, utilities, and assets into separate directories.

```text
digimartfrontend/
│
├── .next/                          # Next.js generated build files
├── node_modules/                   # Installed dependencies
│
├── public/                         # Public static resources
│
├── src/
│   │
│   ├── app/                        # Application routes
│   │   │
│   │   ├── about/                  # About DigiMart
│   │   ├── api/                    # Next.js API routes
│   │   ├── become-seller/          # Seller onboarding
│   │   ├── blog/                   # Blog pages
│   │   ├── buyer-guide/            # Buyer documentation
│   │   ├── careers/                # Career information
│   │   ├── cart/                   # Shopping cart
│   │   ├── categories/             # Product categories
│   │   ├── chat/                   # AI chat interface
│   │   ├── checkout/               # Checkout experience
│   │   ├── compare/                # Product comparison
│   │   ├── contact/                # Contact page
│   │   ├── cookies/                # Cookie policy
│   │   ├── copyright/              # Copyright information
│   │   ├── creators/               # Creator profiles
│   │   ├── dashboard/              # Role-based dashboards
│   │   ├── faq/                    # Frequently asked questions
│   │   ├── features/               # Platform features
│   │   ├── help/                   # Help center
│   │   ├── licenses/               # License information
│   │   ├── login/                  # Login page
│   │   ├── partnerships/           # Partnership information
│   │   ├── payment/                # Payment pages
│   │   ├── press/                  # Press information
│   │   ├── privacy-policy/         # Privacy policy
│   │   ├── products/               # Product marketplace
│   │   ├── profile/                # User profile
│   │   ├── refund-policy/          # Refund policy
│   │   ├── register/               # Registration
│   │   ├── seller-guide/           # Seller documentation
│   │   ├── signin/                 # Sign-in page
│   │   ├── signup/                 # Sign-up page
│   │   ├── terms/                  # Terms and conditions
│   │   ├── test/                   # Testing pages
│   │   ├── unauthorized/           # Unauthorized access page
│   │   ├── use-cases/              # Platform use cases
│   │   │
│   │   ├── error.tsx               # Global error handling
│   │   ├── globals.css             # Global styles
│   │   ├── layout.tsx              # Root application layout
│   │   ├── loading.tsx             # Loading UI
│   │   ├── not-found.tsx           # 404 page
│   │   ├── page.tsx                # Homepage
│   │   ├── robots.ts               # Robots configuration
│   │   └── sitemap.ts              # Sitemap generation
│   │
│   ├── assets/                     # Local images and assets
│   │
│   ├── components/                 # Reusable UI components
│   │
│   ├── data/                       # Static application data
│   │
│   ├── hooks/                      # Custom React hooks
│   │
│   ├── lib/                        # API clients and utilities
│   │
│   └── proxy.ts                    # Request proxy configuration
│
├── .env                            # Local environment configuration
├── .env.example                    # Environment template
├── .gitignore                      # Git ignored files
├── AGENTS.md                       # AI coding agent instructions
├── components.json                 # UI component configuration
├── eslint.config.mjs               # ESLint configuration
├── next-env.d.ts                   # Next.js TypeScript definitions
├── next.config.ts                  # Next.js configuration
├── package.json                    # Project dependencies and scripts
├── package-lock.json               # Dependency lock file
├── README.md                       # Project documentation
├── tsconfig.json                   # TypeScript configuration
└── tsconfig.tsbuildinfo             # TypeScript build information
```

---

# 💻 7. Getting Started

Follow these steps to run DigiMart Frontend locally.

## 📋 Prerequisites

Make sure you have installed:

- Node.js (LTS version recommended)
- npm
- Git
- A code editor such as VS Code
- Access to the DigiMart backend API
- MongoDB configuration required by the authentication setup

## Step 1 — Clone the Repository

```bash
git clone https://github.com/Rumi-Parvez/digimartfrontend.git
cd digimartfrontend
```

## Step 2 — Install Dependencies

```bash
npm install
```

## Step 3 — Configure Environment Variables

Create a `.env` file in the root directory.

Copy the example environment file:

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS**

```bash
cp .env.example .env
```

Configure the required values inside `.env`.

## Step 4 — Start Development Server

```bash
npm run dev
```

## Step 5 — Open the Application

Visit:

```text
http://localhost:3000
```

Your local DigiMart frontend should now be available.

---

# 🔑 8. Environment Variables

DigiMart uses environment variables to configure authentication, database connectivity, API communication, and optional social authentication providers.

### `.env.example`

```env
# ==========================================
# DATABASE CONFIGURATION
# ==========================================

MONGODB_CLIENT_URL=mongodb://127.0.0.1:27017
DATABASE_NAME=DigiMart_DB


# ==========================================
# BETTER AUTH CONFIGURATION
# ==========================================

BETTER_AUTH_SECRET=replace-with-the-same-secret-as-the-backend
BETTER_AUTH_URL=http://localhost:3000
AUTH_ALLOWED_HOSTS=localhost:3000


# ==========================================
# BACKEND API CONFIGURATION
# ==========================================

BACKEND_API_URL=http://localhost:5000/api/v1


# ==========================================
# GOOGLE OAUTH CONFIGURATION
# ==========================================

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=


# ==========================================
# GITHUB OAUTH CONFIGURATION
# ==========================================

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

### 📖 Environment Variable Reference

| Variable | Description |
|---|---|
| `MONGODB_CLIENT_URL` | MongoDB connection URL |
| `DATABASE_NAME` | Application database name |
| `BETTER_AUTH_SECRET` | Authentication secret shared where required |
| `BETTER_AUTH_URL` | Frontend authentication base URL |
| `AUTH_ALLOWED_HOSTS` | Allowed authentication hosts |
| `BACKEND_API_URL` | Express backend API base URL |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret |

### 🔒 Security Guidelines

- Never upload `.env` to GitHub.
- Keep private credentials out of browser-accessible code.
- Do not expose database credentials to frontend components.
- Configure production environment variables separately.
- Use secure secrets for production authentication.
- Ensure OAuth callback URLs match the configured application domains.

**Important:** If MongoDB and Better Auth are accessed through server-side Next.js code, keep the related credentials server-only. The backend should independently enforce its database and authorization rules.

---

# 📦 9. Available NPM Commands

Use the following commands during development.

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Generate production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Start Production Server

```bash
npm run start
```

### Code Quality Check

```bash
npm run lint
```

---

# 🔄 10. Application Architecture

DigiMart uses a frontend-backend architecture where the frontend communicates with the Express backend through REST APIs.

```text
                       👤 USERS
                          |
                          ▼
                🌐 DIGIMART FRONTEND
                     (Next.js)
                          |
             ┌────────────┴────────────┐
             │                        │
             ▼                        ▼
       🔐 BETTER AUTH             📡 API CLIENT
             │                        │
             │                        ▼
             │                 ⚙️ EXPRESS API
             │                        |
             │             ┌──────────┼──────────┐
             │             │          │          │
             │             ▼          ▼          ▼
             │          🍃 MongoDB  📦 Supabase  💳 Payment
             │                      Storage      Gateway
             │
             ▼
          USER SESSION
```

### Frontend Responsibilities

- Render application pages.
- Handle user interactions.
- Manage client-side navigation.
- Display products and marketplace information.
- Handle authentication experiences.
- Communicate with backend APIs.
- Display loading, success, and error states.
- Provide responsive dashboards.

### Backend Responsibilities

- Handle business logic.
- Validate incoming requests.
- Authenticate users.
- Enforce role-based permissions.
- Manage products and categories.
- Manage orders and payments.
- Handle file access and downloads.
- Communicate with the database.

### Storage Responsibilities

Supabase Storage is used for digital asset storage. Private assets should be accessed through authorized backend-controlled download workflows.

---

# 🔐 11. Role-Based Access Control

DigiMart supports different user roles with separate access permissions.

| Role | Access |
|---|---|
| Guest | Public pages and marketplace information |
| Buyer | Buyer dashboard, purchases, wishlist, cart, downloads |
| Seller | Seller dashboard and seller-related management |
| Admin | Authorized administrative platform management |

### Access Control Principles

- Users should only access information permitted for their role.
- Buyer information must remain private.
- Sellers must not access other sellers' private information.
- Administrative access must be verified on the backend.
- Frontend route restrictions must never replace backend authorization.

---

# 🧩 12. Main Application Modules

| Module | Responsibility |
|---|---|
| Authentication | User registration, login, sessions |
| Marketplace | Product discovery and browsing |
| Products | Product information and previews |
| Categories | Product organization |
| Cart | Shopping cart management |
| Wishlist | Saved products |
| Checkout | Purchase workflow |
| Payments | Payment processing |
| Dashboard | Role-based user dashboards |
| Creators | Seller and creator profiles |
| Reviews | Product feedback |
| Chat | Darwin AI assistant |
| Help Center | User guidance and support |
| Policies | Legal and platform information |

---

# 🛠️ 13. Development Guide

For developers who want to contribute to or extend the project, use the following directory guide.

### Working with Pages

Location:

```text
src/app/
```

Each directory generally represents a Next.js application route.

Example:

```text
src/app/products/
src/app/dashboard/
src/app/cart/
src/app/chat/
```

### Working with Components

Location:

```text
src/components/
```

Use this directory for reusable interface elements, layouts, forms, buttons, and shared UI features.

### Working with Hooks

Location:

```text
src/hooks/
```

Use custom hooks to organize reusable React logic and application state behavior.

### Working with API and Utilities

Location:

```text
src/lib/
```

This directory contains shared application utilities and API-related configurations.

### Working with Static Data

Location:

```text
src/data/
```

Use this directory for reusable static information and predefined application data.

### Styling

Global styling:

```text
src/app/globals.css
```

Use Tailwind CSS for component-level styling and responsive layouts.

---

# 🚀 14. Deployment Guide

DigiMart Frontend is deployed on Vercel.

### Production Configuration

Set the following production values in your Vercel environment configuration:

```env
BACKEND_API_URL=https://serverbackenddigimart.vercel.app/api/v1

BETTER_AUTH_URL=https://digimart-silk.vercel.app

AUTH_ALLOWED_HOSTS=digimart-silk.vercel.app
```

Configure the remaining required environment variables according to your authentication and application setup.

### Deployment Steps

1. Push the latest source code to GitHub.
2. Import the frontend repository into Vercel.
3. Configure the environment variables.
4. Verify the production backend URL.
5. Deploy the application.
6. Test authentication and important application workflows.

### Post-Deployment Checklist

- [ ] Homepage loads correctly.
- [ ] Authentication works.
- [ ] Product pages load correctly.
- [ ] Buyer dashboard works.
- [ ] Seller dashboard works.
- [ ] Admin dashboard permissions work.
- [ ] Cart and wishlist work.
- [ ] Checkout and payment workflows work.
- [ ] Digital downloads work.
- [ ] Darwin AI chat works.
- [ ] Mobile layouts work correctly.

---

# 🧪 15. Testing and Quality Assurance

Before deploying new changes, verify the important application workflows.

### Functional Testing

- User registration and login.
- Product browsing and search.
- Product details and previews.
- Shopping cart operations.
- Wishlist operations.
- Checkout and payment.
- Digital product downloads.
- Dashboard navigation.
- Role-based permissions.
- AI chat interactions.

### Build and Code Quality

```bash
npm run lint
npm run build
```

Resolve any errors before deployment.

---

# 🔒 16. Security and Best Practices

Security is an important part of DigiMart's architecture.

- Use backend-side authorization for protected resources.
- Validate API requests.
- Keep private credentials server-side.
- Use secure authentication sessions.
- Protect private digital files.
- Avoid exposing sensitive user information.
- Handle API errors safely.
- Use environment variables for secrets.
- Keep dependencies updated.
- Follow consistent TypeScript conventions.

---

# 🤝 17. Contribution Guidelines

Contributions and improvements are welcome.

### Suggested Workflow

1. Fork the repository.
2. Clone your fork.
3. Create a feature branch.
4. Make your changes.
5. Test your implementation.
6. Commit your changes.
7. Push your branch.
8. Open a Pull Request.

Example:

```bash
git checkout -b feature/your-feature

git add .

git commit -m "feat: add your feature"

git push origin feature/your-feature
```

Please keep changes organized and avoid introducing unrelated modifications.

---

# 👨‍💻 18. Developer Information

## Rumi Parvez

**Full-Stack Web Developer | Software Engineering Enthusiast**

DigiMart is created and developed by **Rumi Parvez**, with a focus on building modern web applications, practical digital products, and user-friendly software solutions.

### Developer Skills

- Frontend Development
- Backend Development
- Full-Stack Web Development
- JavaScript & TypeScript
- React.js & Next.js
- Node.js & Express.js
- MongoDB
- REST API Development
- Authentication & Authorization
- Responsive UI Development

### Connect With Me

| Platform | Profile |
|---|---|
| 🐙 GitHub | https://github.com/Rumi-Parvez |
| 💼 LinkedIn | https://linkedin.com/in/rumi-parvez-dev |
| 🌐 Portfolio | https://rumiparvez.openyhool.com |
| ▶️ YouTube | https://www.youtube.com/@Rumi_Parvez |

---

# 📂 19. Related Repositories

Explore the complete DigiMart project:

- 💻 [DigiMart Frontend Repository](https://github.com/Rumi-Parvez/digimartfrontend)
- ⚙️ [DigiMart Backend Repository](https://github.com/Rumi-Parvez/digimartbackend)

---

# 📜 20. License and Usage

DigiMart is developed as a digital marketplace project.

Please refer to the repository's license and applicable project policies before copying, redistributing, or commercially using the source code.

---

<p align="center">

## 🌟 DigiMart

### Empowering the Digital Marketplace.

**Discover • Create • Sell • Grow**

Made with ❤️ by **Rumi Parvez**

</p>