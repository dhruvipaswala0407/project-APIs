<div align="center">

# ✨ Style & Inspiration Hub (Project APIs)

**An interactive, API-driven fashion & mood-board web application built with Vanilla JavaScript.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Site-2ea44f?style=for-the-badge&logo=github)](https://dhruvipaswala0407.github.io/project-APIs/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)]()
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)]()
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)]()

</div>

---

## 📖 Overview

**Project APIs** is a multi-page web application designed to demonstrate clean modular architecture, asynchronous API integration, and dynamic DOM manipulation without relying on heavy frontend frameworks. Users can explore curated collections, interact with an AI/rule-based styling assistant, organize custom inspiration boards, and toggle seamlessly between Light and Dark themes.

---

## 🎥 Project Walkthrough & Demo

> *Tip: Drag and drop your recorded experience video directly into your GitHub README editor to automatically generate an embedded player link, or replace the link below with your hosted video URL.*

- 🌐 **Live Application:** [https://dhruvipaswala0407.github.io/project-APIs/](https://dhruvipaswala0407.github.io/project-APIs/)
- 🎬 **Video Walkthrough:** `[Add your GitHub video asset URL or YouTube/Drive link here]`

---

## ✨ Key Features

- **Dynamic API Integration:** Fetches, parses, and renders real-time external data smoothly with proper error handling and loading states.
- **Interactive Stylist (`stylist.html`):** Helps users discover outfit pairings and style recommendations dynamically.
- **Custom Inspiration Boards (`boards.html`):** Allows users to save, organize, and manage their favorite items across sessions.
- **Theme Switcher (`theme.js`):** Built-in Dark/Light mode toggle with persistent user preference via `localStorage`.
- **Modular & Responsive UI:** Clean separation of global and page-specific stylesheets ensuring a smooth experience across desktop and mobile screens.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Structure** | HTML5 (Semantic Markup) | Multi-page layout (`index.html`, `boards.html`, `stylist.html`) |
| **Styling** | CSS3 (Custom Properties, Flexbox/Grid) | Modular styling (`style.css` for global theme, `pages.css` for sub-views) |
| **Logic & APIs** | Vanilla JavaScript (ES6+, Fetch API) | Modular scripts separated by feature responsibility |
| **Deployment** | GitHub Pages | Continuous static hosting |

---

## 📂 Project Structure & File Breakdown

The codebase is organized cleanly using a modular architecture so each file has a single, clear responsibility:

```text
project-APIs/
├── index.html          # Main landing page & primary feed
├── api.doc             # API endpoints & reference documentation
├── css/
│   ├── style.css       # Core design system, variables, navbar, & global layout
│   └── pages.css       # Dedicated styling for Boards and Stylist sub-pages
├── js/
│   ├── config.js       # API keys, base URLs, and environment constants
│   ├── shared.js       # Reusable utility functions, DOM helpers, & shared UI state
│   ├── theme.js        # Dark/Light mode toggle logic & localStorage persistence
│   ├── app.js          # Core application logic, API fetching, & main feed rendering
│   ├── boards.js       # Logic for creating, saving, and managing user boards
│   └── stylist.js      # Interactive styling engine & recommendation logic
└── pages/
    ├── boards.html     # Saved collections & mood-board view
    └── stylist.html    # Interactive style assistant view
```

---

## ⚙️ How It Works (Under the Hood)

1. **Configuration (`js/config.js`):** Centralizes API endpoints and configuration keys so they aren't hardcoded across multiple scripts.
2. **Data Fetching (`js/app.js`):** Uses modern `async/await` with the `Fetch API` to retrieve external data and dynamically inject cards into the DOM.
3. **State & Storage (`js/shared.js` & `js/boards.js`):** Utilizes browser `localStorage` to persist saved board items and user preferences across page navigation (`index.html` $\leftrightarrow$ `pages/`).
4. **Theming (`js/theme.js`):** Dynamically updates CSS root variables (`data-theme`) to switch color palettes instantaneously.

---

## 🚀 Getting Started Locally

To run this project on your local machine:

1. **Clone the repository**
   ```bash
   git clone https://github.com/dhruvipaswala0407/project-APIs.git
   ```
2. **Navigate to the project directory**
   ```bash
   cd project-APIs
   ```
3. **Launch the app**
   - Open `index.html` directly in your browser, **or**
   - Use the **Live Server** extension in VS Code for the best development experience.
   - 

---

## 👩‍💻 Author

**Dhruvi Paswala**  
- GitHub: [@dhruvipaswala0407](https://github.com/dhruvipaswala0407)
- Live Project: [project-APIs](https://dhruvipaswala0407.github.io/project-APIs/)
