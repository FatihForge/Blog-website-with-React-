# 📝 ViteBlog — Fullstack RBAC Blog Platform Frontend

A complete, responsive React + Vite + Tailwind CSS frontend built for the **Blog Platform API (RBAC + Security)** (`http://localhost:5001`).

---

## 🌟 Features

### 🌐 Public Discovery & Reading
- **Server-Powered Home Feed**: Paginated published blogs with debounced search (`q`), dynamic categories, tag filtering, featured spotlight filter, and sorting (`-publishedAt`, `publishedAt`, `-views`, `-likesCount`, `-createdAt`) synchronized with URL query parameters.
- **Full Blog Details (`/blogs/:idOrSlug`)**: Markdown rendering (`react-markdown` + `remark-gfm`), read time, view counter, tags, author profile link, shareable URL copy, and live API health status in footer.
- **Public Author Profiles (`/authors/:id`)**: Author bio, role badge, join date, and paginated published blogs.

### 🔐 Security & Authentication
- **JWT Access + Refresh Token Rotation**: Short-lived in-memory access tokens paired with HttpOnly refresh cookies and a single-flight refresh mutex to avoid token-reuse revocation on concurrent requests.
- **Registration & Login**: Live password strength checklist matching backend rules, inline field validation, and `423 Locked` / `429 Rate Limit` handling.
- **Profile & Security Settings (`/profile`)**: Update display name, bio, and avatar URL; change password; revoke all sessions (`logout-all`); deactivate account; or apply to upgrade from Reader (`user`) to **Writer**.

### ❤️ Reader Engagement & Nested Discussion
- **Likes & Bookmarks**: Authenticated optimistic like and bookmark toggles plus a dedicated **Saved Bookmarks (`/bookmarks`)** page.
- **Threaded Comments**: Paginated nested comment tree (`parentComment` replies), inline comment editing (`isEdited` badge), and role/owner-aware deletion.

### ✍️ Writer Studio (`/dashboard`, `/blogs/new`, `/blogs/:id/edit`)
- Manage **Draft**, **Published**, and **Archived** blogs with status tabs, quick publish/archive toggles, live Markdown preview, dynamic tag chips, cover URL preview, and delete confirmation.

### 🛡️ Admin Control Panel (`/admin`)
- **Overview**: Platform metrics (users by role, blogs by status, total comments, categories, pending writer requests, and top viewed blogs).
- **Writer Requests Queue**: Approve or reject user applications to become writers.
- **User Moderation**: Search/filter users, inspect details, update roles, toggle active status, and delete accounts (with self-protection guards).
- **Blog Moderation**: Filter all blogs across statuses and toggle **Featured** promotion flags.
- **Category Manager**: Full Create / Edit / Delete CRUD for blog categories.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite 8, React Router DOM 7, Tailwind CSS v4
- **Markdown**: `react-markdown`, `remark-gfm`
- **Icons**: Lucide React
- **Backend API**: Express 5 + MongoDB + JWT RBAC (`http://localhost:5001/api-docs/`)

---

## 💻 Local Setup

### 1. Ensure Backend Is Running
Start your blog backend on port `5001` (with `http://localhost:5173` allowed in `CORS_ORIGIN` or via the included Vite proxy).

### 2. Install & Run Frontend
```bash
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests automatically to `http://localhost:5001`.

### 3. Production Build
```bash
npm run build
```

---

## 📄 License
Open-source under the [Apache License 2.0](LICENSE).
