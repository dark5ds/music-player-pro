markdown
# Dark5ds Pro Music Player 🎵

A professional-grade, database-driven music streaming engine designed for high-performance hosting on Ubuntu servers. Featuring real-time synchronization for live streamers via the **BroadcastChannel API**.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![PHP Version](https://img.shields.io/badge/php-8.2-777BB4.svg)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?logo=docker&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-003545?logo=mariadb&logoColor=white)

## 🚀 Overview

Dark5ds Pro Player is a full-stack music streaming application rebuilt from a simple file-reader into a robust, scalable, and database-driven platform. It is specifically optimized for dedicated servers and designed with the streaming community in mind, allowing real-time synchronization between the player and an OBS-ready widget.

## ✨ Key Features

*   **🎼 Database-Driven Management:** Full CRUD operations for tracks, playlists, and favorites using MariaDB.
*   **📡 OBS Synchronization:** Built-in **BroadcastChannel API** integration. A dedicated, lightweight `widget.html` allows streamers to display real-time "Now Playing" info in OBS with zero latency.
*   **🔍 Instant Search:** High-performance AJAX-based search for tracks and artists.
*   **🎨 Modern UI/UX:** Responsive and beautiful interface built with **Tailwind CSS** and **Lucide Icons**, featuring a "Glassmorphism" design language.
*   **🌗 Dynamic Theming:** Easily switch between themes (e.g., Dark5ds, Ocean) via CSS Variables.
*   **🐳 Containerized Deployment:** Fully dockerized environment for consistent deployment on Ubuntu/Linux servers.

## 🛠 Tech Stack

### Frontend
*   **HTML5 & CSS3:** Custom modern styling with Tailwind CSS.
*   **Vanilla JavaScript (ES6+):** High-performance, no-framework logic for maximum speed.
*   **Lucide Icons:** Lightweight, beautiful iconography.
*   **BroadcastChannel API:** Real-time cross-tab communication.

### Backend
*   **PHP 8.2:** RESTful API architecture.
*   **MariaDB:** Relational database for metadata and user collections.
*   **Apache:** Robust web server.

### Infrastructure
*   **Docker & Docker Compose:** Orchestration of the entire stack.
*   **CLI Scanner:** PHP-based indexing script to automatically catalog local `.mp3` files.

## 📂 Architecture & Folder Structure

The project follows a clean separation of concerns:

```text
.
├── docker-compose.yml      # Docker orchestration
├── music/                  # Mounted volume for MP3 files
├── src/
│   ├── api/                # RESTful API endpoints (Backend)
│   ├── cli/                # CLI scripts for database indexing
│   ├── config/             # Database connection and core settings
│   ├── core/               # Core business logic (Internal)
│   ├── public/             # Web Root (The application)
│   │   ├── api/            # API proxy/entry points
│   │   ├── assets/         # CSS and JS files
│   │   ├── index.html      # Main Player Interface
│   │   ├── player.js       # Main Frontend Logic
│   │   ├── style.css       # Custom styling
│   │   └── widget.html     # OBS Overlay Widget
│   └── vendor/             # Composer dependencies
└── data/                   # Persistent database volumes
```

🚀 Getting Started
Prerequisites
Docker
Docker Compose
Installation
Clone the repository:

bash
git clone https://github.com/your-username/dark5ds-pro-player.git
cd dark5ds-pro-player
Prepare your music:
Place your .mp3 files into the /music directory.

Launch the stack:

bash
docker-compose up -d
Index your music:
Run the scanner to populate the database:

bash
docker-compose exec php-apache php /var/www/html/src/cli/scanner.php
Access the player:
Open http://localhost:8080 in your browser.

📡 API Endpoints (Developer Reference)
Method	Endpoint	Description
GET	/api/tracks.php	Retrieve all tracks or search via ?search=name
GET	/api/favorites.php	Retrieve user favorites
POST	/api/favorites.php	Add a track to favorites
DELETE	/api/favorites.php	Remove a track from favorites
GET	/api/playlists.php	Retrieve all playlists and their tracks
POST	/api/playlists.php	Create playlist or add track (action=create or action=add_track)
DELETE	/api/playlists.php	Remove track from playlist
🗺 Roadmap
 Database integration & REST API
 OBS Widget synchronization
 Search functionality
 Queue Management (Up Next)
 User Accounts & Cloud Sync
 Audio Visualizer (Web Audio API)
📄 License
Distributed under the MIT License. See LICENSE for more information.
