# 📝 ViteBlog — Responsive Blog Website with React & Tailwind CSS

A responsive, high-performance Blog Web Application built with **React (Vite)**, styled using **Tailwind CSS**, and connected to the **JSONPlaceholder REST API**.

Repository: [https://github.com/FatihForge/Blog-website-with-React-.git](https://github.com/FatihForge/Blog-website-with-React-.git)

---

## 🌟 Key Features

1. **Modern Home Page**:
   - Displays blog posts in responsive, interactive cards (`grid` layout for mobile, tablet, and desktop).
   - Real-time search filter by title, description, or author.
   - Interactive topic/category filters (Technology, Web Dev, React & JS, Design & UI, Cloud & AI, Career Tips).
   - Sort by Newest, Oldest, or Alphabetical (A-Z).
   - Pagination controls with total article counts and seamless navigation.

2. **Blog Post Cards**:
   - Curated high-resolution image thumbnails.
   - Category badges and post sequence indicator (`#ID`).
   - Publication date & estimated reading time.
   - Formatted title and clean 3-line excerpt body clamp.
   - Author avatar, name, and role.
   - Distinct **Details Button** with smooth hover transitions.

3. **Complete Blog Details View**:
   - Clicking "Details" on any card opens the complete blog view.
   - Breadcrumb navigation (`Home > Articles > Post #{id}`) and "Back to All Articles" button.
   - Full article title and extended body description.
   - High-resolution hero cover image.
   - Quote highlights with author attribution.
   - Quick metadata grid (Post ID, User ID, Category, Comments count).
   - Social sharing (Copy link with instant toast feedback, Twitter, LinkedIn) and interactive like counter.
   - Next & Previous article navigation shortcuts.
   - **Live Comments Section**: Fetches reader comments from `https://jsonplaceholder.typicode.com/posts/{id}/comments` with reader avatars, emails, and comments, plus an interactive "Add Comment" form.

4. **Loading & Error Handling**:
   - Skeleton loading placeholders while data is fetching from the API.
   - Dedicated error component with message and retry button if the request fails or network disconnects.
   - Empty state indicator when search/filter queries yield no results.

5. **Responsive & Polished UI**:
   - Mobile-first design optimized for all screen sizes (mobile, tablet, desktop).
   - Sticky header with brand logo, quick search, navigation links, and mobile drawer menu.
   - Professional multi-column footer with newsletter subscription, tech tags, quick links, and social links.

---

## 🛠️ Tech Stack

- **Framework**: [React.js 19](https://react.dev/)
- **Build Tool**: [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **API**: [JSONPlaceholder Posts API](https://jsonplaceholder.typicode.com/posts)

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/FatihForge/Blog-website-with-React-.git
cd Blog-website-with-React-
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run development server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

### 4. Build for production
```bash
npm run build
```

---

## 📡 API Endpoints Used

- **All Posts**: `https://jsonplaceholder.typicode.com/posts`
- **Single Post**: `https://jsonplaceholder.typicode.com/posts/{id}`
- **Post Comments**: `https://jsonplaceholder.typicode.com/posts/{id}/comments`

---

## 📄 License
This project is open-source and created as part of the Module 18 Assignment.
