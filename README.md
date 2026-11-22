# 📝 ViteBlog — Responsive Blog Website with React & Tailwind CSS

A modern, responsive, and production-ready Blog Web Application built using **React (Vite)** and **Tailwind CSS**. All blog data is dynamically fetched and rendered in real-time from the **JSONPlaceholder REST API**.

---

## 📌 Project Overview & Requirements Checklist

| Requirement | Implementation Detail | Status |
|---|---|:---:|
| **React.js (Vite)** | Scaffolded with Vite 8 + React 19 for blazing-fast development and build performance | ✅ |
| **Tailwind CSS** | Styled using modern Tailwind CSS v4 with fluid responsive utilities and custom animations | ✅ |
| **JSONPlaceholder API** | Connected to `https://jsonplaceholder.typicode.com/posts` via centralized API layer | ✅ |
| **Blog Cards on Home Page** | Beautiful responsive cards displaying cover images, category badges, dates, and read times | ✅ |
| **Title & Description** | Each blog card displays the post's Title and Description directly from API response | ✅ |
| **Details Button** | Every card includes an interactive "Read More" button with hover transitions | ✅ |
| **Full Blog Details View** | Displays complete article title, full body paragraphs, author bio, metadata, and live comments | ✅ |
| **Header & Footer** | Sticky header with search, nav links, and drawer menu; elegant footer with newsletter & links | ✅ |
| **Responsive Design** | 100% responsive across mobile, tablet, and desktop viewports (1-col, 2-col, 3-col grid) | ✅ |
| **Loading & Error Messages** | Animated skeleton loaders during fetch, smart network error detection, and retry without full reloads | ✅ |

---

## 📡 API Integration Details

The application consumes endpoints directly from **JSONPlaceholder**:

1. **Fetch All Blog Posts**:
   - `GET https://jsonplaceholder.typicode.com/posts`
   - Returns 100 posts. Each post's `id`, `title`, and `body` are rendered on the Home Page cards.
2. **Fetch Single Blog Post Details**:
   - `GET https://jsonplaceholder.typicode.com/posts/{id}`
   - Renders the specific blog's full details and content.
3. **Fetch Blog Comments**:
   - `GET https://jsonplaceholder.typicode.com/posts/{id}/comments`
   - Dynamically loads authentic reader comments with commenter name, email, and message.

> **Network Resilience**: Data fetching uses the native `AbortController` API to prevent race conditions during rapid navigation, and manages retry triggers in component state without forcing disruptive full-page browser reloads.

---

## 🚀 Key Features

- **Dynamic Post Cards**: Displays the post's title, formatted excerpt from `post.body`, publication date, read time, and category tags.
- **Dedicated Article Details**: Full-view article page with breadcrumb navigation (`Home > Articles > Post Title`), interactive like counter, link copying with toast notifications, and next/prev post navigation.
- **Live Discussion / Comments**: Comments section fetched from JSONPlaceholder with reader avatars, plus an interactive form to submit comments locally.
- **Instant Search & Filter**: Real-time client-side search by title, excerpt, category, or author.
- **Category Filter & Sorting**: Quick-filter by topics (Technology, Web Dev, React & JS, Design & UI, Cloud & AI, Career Tips) and sort by Newest, Oldest, or Alphabetical.
- **Smart Pagination**: Displays 9 items per page with page numbers and smooth scroll-to-top.
- **Accessible & Clean UI**: Semantic HTML5 elements (`<header>`, `<main>`, `<article>`, `<footer>`), ARIA attributes (`aria-label`, `aria-pressed`, `role`), and keyboard accessibility.
- **Image Error Handling**: Every image incorporates an `onError` fallback to prevent broken images.

---

## 🛠️ Tech Stack

- **Frontend Library**: [React 19](https://react.dev/)
- **Bundler & Tooling**: [Vite 8](https://vite.dev/)
- **CSS Framework**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icon Set**: [Lucide React](https://lucide.dev/)
- **Data Source**: [JSONPlaceholder](https://jsonplaceholder.typicode.com/)

---

## 📂 Project Directory Structure

```text
assignment-on-module-18/
├── public/                 # Static assets & favicon
├── src/
│   ├── api/
│   │   └── posts.js        # Centralized JSONPlaceholder API endpoints
│   ├── components/
│   │   ├── BlogCard.jsx    # Individual blog card with title, excerpt & details button
│   │   ├── BlogDetails.jsx # Full article view with body, author & live comments
│   │   ├── BlogList.jsx    # Blog grid, search/filter logic & pagination
│   │   ├── ErrorMessage.jsx# Error card with network diagnostics & retry button
│   │   ├── Footer.jsx      # Multi-column footer with newsletter form
│   │   ├── Header.jsx      # Sticky navbar with search & mobile drawer
│   │   ├── Hero.jsx        # Banner with stats, search input & category pills
│   │   ├── LoadingSkeleton.jsx # Pulse skeleton loaders for list and details
│   │   └── Pagination.jsx  # Smart pagination controls
│   ├── utils/
│   │   └── blogHelpers.js  # Formatting helpers for paragraphs, dates & metadata
│   ├── App.jsx             # Main application orchestrator & routing state
│   ├── index.css           # Tailwind CSS directives & custom keyframe animations
│   └── main.jsx            # React root DOM entry
├── index.html              # HTML template with metadata & title
├── package.json            # Project dependencies & npm scripts
├── vite.config.js          # Vite configuration with Tailwind CSS plugin
└── README.md               # Complete project documentation
```

---

## 💻 Getting Started Locally

### 1. Clone the repository
```bash
git clone https://github.com/FatihForge/Blog-website-with-React-.git
cd Blog-website-with-React-
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start development server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

### 4. Build for production
```bash
npm run build
```
Generates optimized, minified production assets in the `dist/` directory.

---

## 📄 License
This project was developed as part of the **Module 18 Assignment**. Open-source under the [Apache License 2.0](LICENSE).
