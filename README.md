# My Book Library

A modern desktop and android application for managing your personal book collection, built with **Tauri + React**.

## Features

- 🔍 Search across your library
- 📖 Manage books data (title, author, rating)
- ⭐ Rate your books
- 💾 Local SQLite database
- 🌐 Import/export library

## Getting Started

### Prerequisites

- __Node.js__ >= 18.x + __npm__
- __Rust__ + [cargo-tauri](https://github.com/tauri-apps/tooling/blob/main/installation/rust/tauri-install)

### Installation

#### 1. Install Frontend Dependencies

```bash
cd my-book-library
npm install
```

#### 2. Set Up Rust Backend

The Tauri application is built with a Rust backend that provides:

- SQLite database operations via `rusqlite`
- File system access plugin
- HTTP server for API communication

```bash
# Make sure a dist folder exists on the root
cd my-book-library
mkdir dist

# Build the rust backend
cd my-book-library/src-tauri
cargo build
```

## 🖥 Running the Application

#### Development Mode

```bash
# Build and run Tauri app in development mode
npm run tauri dev
```

This starts a local HTTP server for API communication, builds Rust components, and opens your desktop application.

#### Production Build

```bash
# Build for production deployment
npm run tauri build
```

The executable will be located in `src-tauri/target/release/my-book-library.exe`.

#### Android Build

Setup your keystore credentials on `src-tauri/gen/android/keystore.properties`.

```bash
# Build android apk
npm run tauri android build -- --apk
```

The apk will be located in `src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release.apk`.