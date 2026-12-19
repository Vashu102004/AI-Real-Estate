# 🏡 EstateIQ – AI-Powered Real Estate Management Platform

EstateIQ is a full-stack, role-based real estate web application built with **React, Tailwind CSS, Node.js, Express, MongoDB**, and **Google Gemini AI**. It supports complete **Buy, Rent, Commercial, Land/Plot, and PG** workflows with dedicated portals for **Buyers/Tenants**, **Property Owners**, and **Admins**.

---

## 📌 System Architecture Overview

```text
React + Tailwind (frontend/)
   │
   ├── AuthContext + apiRequest (Authorization: Bearer <JWT>)
   │
   ▼
Express REST API (backend/server.js)
   ├── /api/auth        ──► JWT Login, User/Owner Signup, /me Verification
   ├── /api/users       ──► Profile, Change Password, Favourites
   ├── /api/properties  ──► Public Search/Filter/Pagination + Owner CRUD & Stats
   ├── /api/enquiries   ──► Send Enquiry + User/Owner/Admin Enquiry Tracking
   ├── /api/admin       ──► Approvals, Users, Properties, Platform Analytics
   ├── /api/upload      ──► Cloudinary Upload (or local /uploads fallback)
   └── /api/ai          ──► Gemini AI Description, Smart Search, Recommendations, Compare & Chat
   │
   ▼
MongoDB (User, Property, Enquiry) + Cloudinary + Google Gemini API + Google Maps Embed
```

---

## 🔄 End-to-End Platform Workflows

1. **Owner Lists a Property**:
   - Owner registers with `role: "owner"` (or logs in) → opens `/owner/dashboard` → clicks **Add Property** (`/owner/properties/new`).
   - Uploads photos (`POST /api/upload/images`), optionally clicks **Generate with AI** (`POST /api/ai/generate-description`), and submits (`POST /api/properties`).
   - Property is saved in MongoDB with `status: "Pending"` and `availabilityStatus: "Available"`.
2. **Admin Reviews & Approves**:
   - Admin logs in → opens `/admin` → reviews **Pending Approvals** → clicks **Approve** (`PUT /api/admin/properties/:id/approve`) or **Reject**.
3. **Buyer / Tenant Discovers & Enquires**:
   - Approved listings appear on `/properties` (`GET /api/properties` with filters, sorting & pagination) and via **AI Smart Search** (`POST /api/ai/smart-search`).
   - User opens `/properties/:id` → checks specs, **Google Maps** location, saves to **Favourites** (`POST /api/users/favourites/:propertyId`), compares 2–3 properties (`POST /api/ai/compare`), or sends an **Enquiry** (`POST /api/enquiries`).
4. **Owner & User Track Progress**:
   - Owner views enquiries on `/owner/dashboard`, updates enquiry status (`New` → `Contacted` → `Closed`), and toggles property availability (`Available` / `Sold` / `Rented`).
   - User tracks saved properties, sent enquiries, AI recommendations, and profile settings on `/dashboard`.

---

## 📁 Complete Project Structure (Where Everything Lives)

### Backend (`backend/`)
| Path | Responsibility |
| :--- | :--- |
| `backend/server.js` | Express app entry point: configures CORS, JSON body limit (`25mb`), `/uploads` static serving, mounts all API routes, 404 & global error handlers, and connects MongoDB before listening. |
| `backend/config/db.js` | Connects Mongoose to `MONGO_URI`. |
| `backend/models/User.js` | User schema (`name`, `email`, `password`, `phone`, `city`, `role` [`user`, `owner`, `admin`], `favourites`, `isActive`). |
| `backend/models/Property.js` | Property schema (`title`, `description`, `propertyType`, `listingType`, `price`, `city`, `location`, `area`, `bedrooms`, `bathrooms`, `furnishing`, `parking`, `nearbyHighlight`, `coordinates`, `amenities`, `images`, `owner`, `availabilityStatus`, `status`). |
| `backend/models/Enquiry.js` | Enquiry schema (`propertyId`, `userId`, `propertyTitle`, `name`, `email`, `phone`, `message`, `status` [`New`, `Contacted`, `Closed`]). |
| `backend/middleware/authMiddleware.js` | Verifies JWT `Bearer` token, loads live user from MongoDB (so role updates/blocks take effect immediately), normalizes `role`, and exports `optionalAuthMiddleware`. |
| `backend/middleware/roleMiddleware.js` | Reusable `authorizeRoles(...roles)` middleware for route-level RBAC. |
| `backend/middleware/adminMiddleware.js` | Admin-only guard built on `authorizeRoles('admin')`. |
| `backend/controllers/authController.js` | Handles `registerUser` (`user`/`owner` only), `loginUser`, `getMe`, and dev-only `resetPassword`. |
| `backend/controllers/userController.js` | Handles `getProfile`, `updateProfile`, `changePassword`, `getFavourites`, and `toggleFavourite`. |
| `backend/controllers/propertyController.js` | Handles `addProperty`, `getMyProperties`, `getMySingleProperty`, `getOwnerStats`, `getAllProperties` (search, filters, sorting, pagination), `getSingleProperty`, `updateProperty`, `updatePropertyAvailability`, and `deleteProperty`. |
| `backend/controllers/enquiryController.js` | Handles `createEnquiry`, `getMyEnquiries`, `getEnquiries` (owner/admin), `updateEnquiryStatus`, and `deleteEnquiry`. |
| `backend/controllers/adminController.js` | Handles `getAdminStats` (KPIs + analytics), `getAllPropertiesAdmin`, `getPendingProperties`, `approveProperty`, `rejectProperty`, `deletePropertyAdmin`, `getAllUsers`, `updateUserAdmin`, and `deleteUserAdmin`. |
| `backend/controllers/uploadController.js` | Validates image MIME/size and uploads via Cloudinary signed REST API when configured, or falls back to saving locally in `backend/uploads/`. |
| `backend/controllers/aiController.js` | Powers 5 AI endpoints via Google Gemini REST API (`GEMINI_API_KEY`) with grounded deterministic fallbacks if no API key is provided. |
| `backend/routes/*.js` | Express route definitions (`authRoutes`, `userRoutes`, `propertyRoutes`, `enquiryRoutes`, `adminRoutes`, `uploadRoutes`, `aiRoutes`). |

### Frontend (`frontend/src/`)
| Path | Responsibility |
| :--- | :--- |
| `frontend/src/App.jsx` | Root router wrapping the app in `AuthProvider`, `Navbar`, `Footer`, `AIChatbot`, and `ProtectedRoute` role guards. |
| `frontend/src/services/api.js` | Centralized `apiRequest()` helper using `VITE_API_URL` and automatically attaching `Authorization: Bearer <token>`. |
| `frontend/src/context/AuthContext.jsx` | Manages persistent JWT auth state, current `user`, login/register/logout, and synced/guest `favourites`. |
| `frontend/src/utils/propertyMapper.js` | `formatINR()` and `normalizeProperty()` so live MongoDB records and sample demo properties share one unified shape. |
| `frontend/src/components/common/Navbar.jsx` | Responsive header with role-aware dashboard links, Saved badge, List Property shortcut, and Sign In / Logout controls. |
| `frontend/src/components/common/ProtectedRoute.jsx` | Guards `/dashboard`, `/enquiries`, `/owner/*`, and `/admin` routes by authentication & role. |
| `frontend/src/components/common/AIChatbot.jsx` | Floating EstateIQ AI Assistant widget connected to `POST /api/ai/chat` with clickable property links. |
| `frontend/src/components/property/PropertyCard.jsx` | Reusable listing card with Save, Compare, Price, Specs, and View Details actions. |
| `frontend/src/components/property/CompareModal.jsx` | Side-by-side comparison modal calling `POST /api/ai/compare` with AI verdict & best-value badges. |
| `frontend/src/components/property/EnquiryForm.jsx` | Property enquiry form connected to `POST /api/enquiries` (auto-fills logged-in user details). |
| `frontend/src/components/property/PlotCalculator.jsx` | Deterministic plot area & unit converter (`sq. ft.`, `sq. yd.`, `acre`, `sq. m.`). |
| `frontend/src/pages/HomePage.jsx` | Landing page with Hero Smart Search, category filters, featured listings, AI/Maps showcase, Plot Calculator, and Role Portals overview. |
| `frontend/src/pages/PropertiesPage.jsx` | Full exploration page with advanced filters, sorting, pagination, AI Smart Search, and Compare bar (falls back to `demoProperties.js` when no live DB listings match). |
| `frontend/src/pages/PropertyDetailsPage.jsx` | Multi-image gallery, specs, amenities, embedded Google Maps + directions link, owner info, and Enquiry form. |
| `frontend/src/pages/LoginPage.jsx` & `RegisterPage.jsx` | Role-aware authentication pages (`Buyer / Tenant` and `Property Owner`). |
| `frontend/src/pages/OwnerDashboard.jsx` & `PropertyFormPage.jsx` | Owner Studio: KPIs, My Properties, availability toggle, add/edit forms with image upload & AI description, and received enquiries. |
| `frontend/src/pages/AdminDashboard.jsx` | Admin Console: KPIs, Pending Approvals, All Properties, Manage Users, Enquiries, and Reports & Analytics charts. |
| `frontend/src/pages/UserDashboard.jsx`, `FavouritesPage.jsx`, `EnquiriesPage.jsx` | User Portal: AI Recommendations, Saved Favourites, My Enquiries tracker, Profile & Password settings. |

---

## 🔌 Complete Backend API Reference

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a `user` or `owner` account |
| `POST` | `/api/auth/login` | Public | Login and receive JWT + user profile |
| `GET` | `/api/auth/me` | Authenticated | Verify current token & fetch live DB user/role |

### Users (`/api/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/profile` | Authenticated | Get logged-in user's profile |
| `PUT` | `/api/users/profile` | Authenticated | Update name, phone, and city |
| `PUT` | `/api/users/change-password` | Authenticated | Change password with current password check |
| `GET` | `/api/users/favourites` | Authenticated | Get user's saved approved properties |
| `POST` | `/api/users/favourites/:propertyId` | Authenticated | Add/remove a property from favourites |

### Properties (`/api/properties`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/properties` | Public | Search, filter, sort & paginate `Approved` listings |
| `GET` | `/api/properties/:id` | Public | Get single `Approved` property details |
| `GET` | `/api/properties/my/stats` | `owner` | Owner dashboard KPI statistics |
| `GET` | `/api/properties/my` | `owner` | List all properties owned by current owner |
| `GET` | `/api/properties/my/:id` | `owner` | Get single owned property (any approval status) |
| `POST` | `/api/properties` | `owner` | Create new property (`status: "Pending"`) |
| `PUT` | `/api/properties/:id` | `owner` | Update owned property (resets to `Pending`) |
| `PATCH` | `/api/properties/:id/status` | `owner` | Update `availabilityStatus` (`Available`/`Sold`/`Rented`) |
| `DELETE` | `/api/properties/:id` | `owner` or `admin` | Delete property and its associated enquiries |

### Enquiries (`/api/enquiries`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/enquiries` | Public / Auth | Submit enquiry (stores `userId` when authenticated) |
| `GET` | `/api/enquiries/my` | Authenticated | Fetch enquiries submitted by current user |
| `GET` | `/api/enquiries` | `owner` or `admin` | Owner sees own property enquiries; Admin sees all |
| `PUT` | `/api/enquiries/:id` | `owner` or `admin` | Update status (`New`, `Contacted`, `Closed`) |
| `DELETE` | `/api/enquiries/:id` | `owner` or `admin` | Delete enquiry |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | `admin` | Platform totals, property type breakdown & top cities |
| `GET` | `/api/admin/properties` | `admin` | List all properties across all statuses |
| `GET` | `/api/admin/properties/pending` | `admin` | List properties awaiting approval |
| `PUT` | `/api/admin/properties/:id/approve` | `admin` | Approve a property |
| `PUT` | `/api/admin/properties/:id/reject` | `admin` | Reject a property |
| `DELETE` | `/api/admin/properties/:id` | `admin` | Delete any property |
| `GET` | `/api/admin/users` | `admin` | List all registered users & owners |
| `PATCH` | `/api/admin/users/:id` | `admin` | Update user role or active/blocked status |
| `DELETE` | `/api/admin/users/:id` | `admin` | Delete user account |

### Upload & AI (`/api/upload`, `/api/ai`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/upload/images` | `owner` or `admin` | Upload up to 6 images (Cloudinary or local `/uploads`) |
| `POST` | `/api/ai/generate-description` | `owner` or `admin` | Generate factual property description from specs |
| `POST` | `/api/ai/smart-search` | Public | Parse natural language query into filters + matching listings |
| `POST` | `/api/ai/recommendations` | Public / Auth | Rank approved listings by buyer preferences |
| `POST` | `/api/ai/compare` | Public | Side-by-side comparison & summary for 2–3 properties |
| `POST` | `/api/ai/chat` | Public | Grounded AI assistant answering property queries |

---

## ⚙️ Environment Variables

### `backend/.env` (see [backend/.env.example](file:///c:/Users/pvash/Desktop/AI-Real-Estate/backend/.env.example))
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/estateiq
JWT_SECRET=your_strong_secret_key
NODE_ENV=development

# Optional: enables live Google Gemini AI responses (grounded fallback works without it)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

# Optional: enables Cloudinary cloud image storage (local /uploads works without it)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### `frontend/.env` (see [frontend/.env.example](file:///c:/Users/pvash/Desktop/AI-Real-Estate/frontend/.env.example))
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Local Setup & Running

### 1. Start MongoDB & Backend
```bash
cd backend
npm install
# Ensure backend/.env is configured with MONGO_URI and JWT_SECRET
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

### 3. Production Build Check
```bash
cd frontend
npm run build
```

> **Creating an Admin Account**: Public `/api/auth/register` intentionally restricts signups to `user` and `owner` roles for security. To promote a user to `admin`, update their `role` field to `"admin"` in MongoDB Compass/Atlas (or via an existing Admin on `/admin` → **Manage Users**).

---

## 🌐 Deployment Guide
- **Database**: Create a free cluster on **MongoDB Atlas** and set its connection string as `MONGO_URI`.
- **Backend (Render)**: Deploy the `backend/` directory as a Web Service (`npm install` / `npm start`) with `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `GEMINI_API_KEY`, and `CLOUDINARY_*` configured.
- **Frontend (Vercel)**: Deploy the `frontend/` directory (`vercel.json` is already configured for React Router SPA rewrites) and set `VITE_API_URL` to your deployed backend URL (e.g., `https://your-api.onrender.com/api`).

---

## 👨‍💻 Developer

**Vashu Patel**
Integrated MCA Student | Full Stack Developer
