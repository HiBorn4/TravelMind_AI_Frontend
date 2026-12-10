<div align="center">

<!-- LOGO -->
<img src="./auth/assets/logo.png" alt="CityScope Logo" width="120" />

<br/>

# 🌍 CityScope — Smart City Tourism Admin Platform

**A role-based, full-stack admin dashboard for managing city tourism data — built with React, REST APIs, and real-world architecture.**

<br/>

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Axios](https://img.shields.io/badge/Axios-HTTP_Client-5A29E4?style=flat-square&logo=axios&logoColor=white)](https://axios-http.com)
[![React Router](https://img.shields.io/badge/React_Router-v6-CA4245?style=flat-square&logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animations-EF0090?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

<br/>

> A production-grade tourism management system handling cities, attractions, restaurants, accommodations, festivals, and user data — with full RBAC, JWT authentication, and live map integration.

</div>

---

![Demo](public/demo.png)

<!-- 
## 📸 Preview

> 💡 **Screenshot Guide** — see [§ Screenshots & Recordings](#-screenshots--recordings) for what to capture.

| Super Admin Dashboard | City Admin Panel | Login Screen |
|:---:|:---:|:---:|
| ![Dashboard](./docs/screenshots/dashboard.png) | ![City Admin](./docs/screenshots/city-admin.png) | ![Login](./docs/screenshots/login.png) |

> 📹 **[Watch Demo Walkthrough](#)** ← *(add Loom / YouTube link here)* -->

---

## 🗂️ Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#️-architecture)
- [Project Structure](#-project-structure)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Role-Based Access](#-role-based-access-control)
- [API Reference](#-api-reference)
- [Screenshots & Recordings](#-screenshots--recordings)
- [Deployment](#-deployment)
- [Roadmap](#-roadmap)

---

## 🧭 Overview

**CityScope** is a multi-role admin platform built for a tourism management company operating across multiple European cities. It powers the backend operations for a public-facing mobile/web travel app — letting platform operators and city-level managers independently control their data.

The system supports two distinct admin tiers with isolated dashboards, permissions, and data scopes — all secured with JWT-based auth and automatic token refresh/expiry handling.

**Real-world highlights:**
- Live deployed at `api.vladai.eu` — production REST API
- Dual admin hierarchy: **Super Admin** (platform-wide) + **City Admin** (city-scoped)
- Full CRUD across 8+ entity types with image uploads (`multipart/form-data`)
- Interactive city maps using geo-coordinates
- Lazy-loaded routes for optimal performance
- Persistent auth state via `localStorage` with role validation on init

---

## ✨ Key Features

### 🔐 Authentication & Security
- JWT Bearer token auth with `Authorization` header injection via Axios interceptors
- Auto-redirect on `401 Unauthorized` — token cleared, user sent to login
- Role-validated session restore on app boot from `localStorage`
- Protected routes enforce role access (`super_admin` / `city_admin`)

### 🧑‍💼 Super Admin Panel
| Module | Capabilities |
|--------|-------------|
| **Cities** | Create, edit, delete, view map, manage city details |
| **City Admins** | Create accounts, toggle active/inactive, view managed content |
| **Users** | Browse all app users, view itineraries per user |
| **Itineraries** | View user-generated travel plans + interactive map view |
| **Accommodations** | Full CRUD with search, filter by city/category/price |
| **Restaurants** | Full CRUD with status toggling |
| **Tourist Attractions** | Full CRUD + status management |
| **Helpful Things** | Local tips, emergency services, transport info |
| **Festivals & Events** | Event scheduling with ticket info |
| **Categories** | Taxonomy management for content classification |
| **User Suggestions** | Review community-submitted place suggestions |
| **User Reviews** | Moderate reviews across the platform |
| **User Favorites** | Analyze saved/favorited items |

### 🏙️ City Admin Panel
| Module | Capabilities |
|--------|-------------|
| **My City** | Edit city profile and details |
| **Accommodations** | Manage hotels/hostels for their city |
| **Restaurants** | Manage dining listings |
| **Tourist Attractions** | Manage local sights |
| **Helpful Things** | Add local tips |
| **Festivals** | Schedule city-specific events |
| **City Map** | Interactive geo-map of their city |
| **Image Manager** | Upload and manage media assets |
| **User Suggestions** | Review suggestions specific to their city |

### ⚡ Performance & UX
- All page components are **lazy-loaded** via `React.lazy` + `Suspense`
- Animated loading spinner during route transitions
- `ScrollToTop` component resets scroll on navigation
- Framer Motion animations on auth pages
- Responsive sidebar navigation per admin role

---

## 🏛️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CITYSCOPE FRONTEND                        │
│                     React 18 + Vite + Tailwind                   │
└──────────────────────────────┬──────────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
   ┌──────▼──────┐    ┌────────▼────────┐    ┌──────▼──────┐
   │  Auth Layer  │    │  Super Admin    │    │  City Admin  │
   │  AdminLogin  │    │   Dashboard     │    │  Dashboard   │
   │  JWT + RBAC  │    │  /sadmin/*      │    │ /cityAdmin/* │
   └──────┬───────┘    └────────┬────────┘    └──────┬───────┘
          │                    │                     │
          └────────────────────┼─────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │    Axios Instance    │
                    │  Bearer JWT Inject   │
                    │  401/500 Interceptor │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │  REST API Backend   │
                    │  api.vladai.eu/api  │
                    └──────────┬──────────┘
                               │
         ┌─────────────────────┼────────────────────┐
         │                     │                    │
   ┌─────▼──────┐    ┌─────────▼──────┐    ┌───────▼───────┐
   │  Cities &  │    │ Accommodations  │    │   Users &     │
   │ City Admins│    │  Restaurants    │    │  Itineraries  │
   │  Festivals │    │  Attractions    │    │  Suggestions  │
   └────────────┘    └────────────────┘    └───────────────┘
```

---

## 📁 Project Structure

```
src/
├── API/                          # Axios config + service modules
│   ├── axiosInstance.js          # Base instance, interceptors, auth injection
│   ├── constants.js              # API base URL
│   ├── sAdminService.js          # Super Admin API calls (cities, users, etc.)
│   └── cityAdminService.js       # City Admin API calls (local CRUD)
│
├── auth/
│   ├── AdminLogin.jsx            # Shared login page (routes by role post-login)
│   └── assets/                  # Login page visuals (logo, side image)
│
├── context/
│   └── GlobalContext.jsx         # Auth state (user, token, role) via React Context
│
├── components/
│   ├── ProtectedRoute.jsx        # Role-based route guard
│   └── AuthRedirect.jsx          # Redirects logged-in users away from login
│
├── GlobalComponents/
│   ├── SuperAdminSidebar/        # Sidebar nav for super_admin
│   ├── CityAdminSidebar/         # Sidebar nav for city_admin
│   ├── ScrollToTop/              # Auto-scroll reset on route change
│   └── assets/                  # Shared icons (dashboard, users, logout)
│
├── Layout/
│   ├── AdminLayout.jsx           # Shell layout for /sadmin routes
│   └── CityAdminLayout.jsx       # Shell layout for /cityAdmin routes
│
├── admin/Pages/                  # Super Admin page components
│   ├── Dashboard/
│   ├── Users/
│   ├── UserItineraries/
│   ├── CityAdmins/
│   ├── Cities/
│   ├── Accommodations/
│   ├── Restaurants/
│   ├── TouristAttractions/
│   ├── HelpfulThings/
│   ├── Festivals/
│   ├── Categories/
│   ├── UserSuggestins/
│   ├── Reviews/
│   └── Favorites/
│
├── CityAdmin/Pages/              # City Admin page components
│   ├── Dashboard/
│   ├── MyCity/
│   ├── Accommodations/
│   ├── Restaurants/
│   ├── TouristAttractions/
│   ├── HelpfulThings/
│   ├── Festivals/
│   ├── CityMap/
│   ├── AddIImage.jsx/
│   └── UserSuggestions/
│
├── pages/
│   └── NotFound.jsx              # 404 catch-all
│
├── services/
│   └── festivalService.js        # Festival-specific service layer
│
├── App.jsx                       # Root router (all routes defined here)
├── main.jsx                      # App entry point
├── App.css                       # Global styles
└── index.css                     # Tailwind base imports
```

---

## 🧰 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | React 18 | Component-based UI |
| **Build Tool** | Vite | Lightning-fast dev & build |
| **Routing** | React Router v6 | Nested, protected, lazy routes |
| **HTTP Client** | Axios | API calls + interceptors |
| **Styling** | Tailwind CSS | Utility-first responsive design |
| **Animations** | Framer Motion | Page + component animations |
| **State** | React Context API | Global auth state management |
| **Icons** | React Icons | UI iconography |
| **Maps** | *(geo integration)* | City/itinerary map views |
| **Auth** | JWT Bearer Token | Stateless, role-scoped auth |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** or **yarn**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/hiborn4/TravelMind_AI_Frontend.git
cd cityscope-admin

# 2. Install dependencies
npm install

# 3. Configure environment (see below)
cp .env.example .env

# 4. Start development server
npm run dev
```

The app will be running at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview   # Preview the production build locally
```

---

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
# API Base URL
VITE_API_BASE_URL=https://api.vladai.eu/api/

# Optional: override for local backend development
# VITE_API_BASE_URL=http://localhost:3001/api/
```

> ⚠️ **Note:** The `BASE_URL` is currently defined in `API/constants.js`. To make it fully environment-driven, update the constant to read from `import.meta.env.VITE_API_BASE_URL`.

---

## 🔒 Role-Based Access Control

The application implements a two-tier RBAC system:

```
                       ┌──────────────────────┐
                       │      Admin Login      │
                       └──────────┬───────────┘
                                  │
              ┌───────────────────┴──────────────────┐
              │                                       │
   ┌──────────▼──────────┐               ┌────────────▼────────┐
   │    super_admin       │               │     city_admin       │
   │   Route: /sadmin/*   │               │  Route: /cityAdmin/* │
   │                      │               │                      │
   │  - All cities        │               │  - Own city only     │
   │  - All users         │               │  - Own listings      │
   │  - All city admins   │               │  - Own festivals     │
   │  - Platform config   │               │  - Own map           │
   └──────────────────────┘               └──────────────────────┘
```

**Key Implementation Files:**
- `components/ProtectedRoute.jsx` — Validates role before rendering routes
- `components/AuthRedirect.jsx` — Prevents logged-in users hitting login page
- `context/GlobalContext.jsx` — Persists and validates auth state on app load
- `API/axiosInstance.js` — Injects JWT + handles `401` auto-logout

---

## 📡 API Reference

Base URL: `https://api.vladai.eu/api/`

All authenticated endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

### Super Admin Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/admin/login` | Authenticate admin |
| `GET` | `/admin/logout` | Invalidate session |
| `GET/POST` | `/admin/cities` | List / create cities |
| `GET/PUT/DELETE` | `/admin/cities/:id` | Read / update / delete city |
| `GET` | `/admin/cities/:id/details` | City map & detail data |
| `GET/POST` | `/admin/city-admins` | List / create city admins |
| `PUT/DELETE` | `/admin/city-admin/:id` | Update / delete city admin |
| `GET` | `/admin/city-admin/:id/toggle-active` | Toggle admin status |
| `GET/POST` | `/admin/accommodations` | List / create accommodations |
| `GET/PUT/DELETE` | `/admin/accommodations/:id` | CRUD accommodation |
| `GET/POST` | `/admin/restaurants` | List / create restaurants |
| `GET/POST` | `/admin/touristic-attractions` | List / create attractions |
| `GET/POST` | `/admin/categories` | List / create categories |
| `GET/POST` | `/admin/helpful-things` | List / create helpful things |

### City Admin Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/cities/my-city` | Get assigned city |
| `PUT` | `/admin/cities/update/:id` | Update city info |
| `GET/POST` | `/admin/accommodations` | City-scoped accommodations |
| `PATCH` | `/admin/accommodations/:id/toggle-status` | Toggle visibility |
| `GET/POST` | `/admin/restaurants` | City-scoped restaurants |
| `GET/POST` | `/admin/touristic-attractions` | City-scoped attractions |
| `PATCH` | `/admin/touristic-attractions/:id/toggle-status` | Toggle visibility |
| `GET/POST` | `/admin/helpful-things` | Local tips & info |

> 📘 **Full API docs:** *(link to Postman collection or Swagger here)*

---

## 📷 Screenshots & Recordings

### What to Capture

#### 📸 Screenshots (static)
| Screen | What to Show | Filename |
|--------|-------------|----------|
| Login Page | Full page with logo + side image | `docs/screenshots/login.png` |
| Super Admin Dashboard | Stats/overview cards visible | `docs/screenshots/dashboard.png` |
| Cities List | Table with city entries + actions | `docs/screenshots/cities.png` |
| City Detail + Map | Interactive map rendered | `docs/screenshots/city-map.png` |
| City Admin Panel | Dashboard with sidebar | `docs/screenshots/city-admin.png` |
| User Itineraries | List with user info | `docs/screenshots/itineraries.png` |
| 404 Page | Custom not-found screen | `docs/screenshots/404.png` |

#### 📁 Create the folder structure:
```bash
mkdir -p docs/screenshots docs/recordings
```

#### 🎥 Screen Recordings (for GIFs / demo video)
1. **Login flow** — Enter credentials → redirect to correct role dashboard
2. **City CRUD** — Create a city, add details, view on map
3. **Role switching** — Show both Super Admin and City Admin interfaces
4. **Image upload** — Add an accommodation with images
5. **Lazy loading** — Observe fast route transitions + spinner

#### 🛠️ Recommended Tools
| Tool | Use | Cost |
|------|-----|------|
| [Loom](https://loom.com) | Screen recording + share link | Free |
| [Kap](https://getkap.co) (macOS) | GIF screen capture | Free |
| [ScreenToGif](https://www.screentogif.com) (Windows) | Animated GIFs | Free |
| [ShareX](https://getsharex.com) (Windows) | Full recording suite | Free |
| [CleanShot X](https://cleanshot.com) (macOS) | Professional screenshots | Paid |

#### Tips for Great Screenshots
- Use a browser width of **1440px** for consistent captures
- Clear browser cache and use **incognito** for clean UI state
- Record at **1080p** or higher
- Trim recordings to under **60 seconds** for GIFs

---

## ☁️ Deployment

### Frontend — Vercel *(Recommended — Free Tier)*

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variable in Vercel dashboard:
# VITE_API_BASE_URL = https://api.vladai.eu/api/
```

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Alternative: Netlify

```bash
npm run build
# Drag & drop the /dist folder to netlify.com/drop
```

> 💡 **Note:** Since this is an admin panel for a production system, deployment is only meaningful alongside access to the live backend API. The frontend on its own serves as a portfolio demonstration — link to the live admin panel if the client permits.

---

## 🗺️ Roadmap

> Items marked ✅ are shipped; 🚧 are in progress or planned.

- ✅ JWT auth with role-based routing
- ✅ Super Admin + City Admin dual dashboards
- ✅ Full CRUD for cities, accommodations, restaurants, attractions
- ✅ Interactive city maps
- ✅ User itinerary viewer
- ✅ Festival & event management
- ✅ Image upload support (`multipart/form-data`)
- ✅ Lazy-loaded routes with loading states
- 🚧 Dark / light mode toggle
- 🚧 Analytics charts on dashboard (usage stats, popular cities)
- 🚧 Notification system for new user suggestions
- 🚧 Export data to CSV / Excel
- 🚧 Audit log for admin actions

---

## 🧑‍💻 Developer Notes

### Naming Conventions (Cleanup Opportunities)

The codebase has some legacy naming to be aware of:
- `Restaurents` / `Restaurents` → should be `Restaurants` *(typo carried through multiple files)*
- `CtyAdmin` prefix → inconsistent; prefer `CityAdmin`
- `AddIImage.jsx` → should be `AddImage.jsx`
- Some routes use kebab-case, others PascalCase — would benefit from standardization

### Code Architecture Decisions
- **No Redux** — React Context is sufficient for the auth state scope here
- **Lazy loading all pages** — avoids large initial bundle, especially important with 40+ pages
- **Two separate service files** — `sAdminService.js` vs `cityAdminService.js` clearly separates permissions at the API call layer
- **Interceptors for auth** — centralizes token injection rather than per-request headers

---

## 📄 License

This project was developed as a client engagement. All source code, design assets, and implementation details are proprietary and subject to NDA. This repository is shared for portfolio demonstration purposes only.

---

<div align="center">

**Built with ☕ and precision by [HiBorn4](https://github.com/HiBorn4)**

*Full-stack freelancer · React · Node.js · AI/ML enthusiast*

[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-black?style=flat-square)](https://aryanshirke.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=flat-square&logo=linkedin)](https://linkedin.com/in/aryan-shirke)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=flat-square&logo=github)](https://github.com/hiborn4)

</div>