use crate::models::Book;
pub use rusqlite::Connection;
use rusqlite::{params, Result};
use tauri::Manager;

pub fn get_db_path(app: &tauri::AppHandle) -> String {
    let app_dir = app.path().app_data_dir().unwrap();
    std::fs::create_dir_all(&app_dir).expect("Failed to create app data directory");
    app_dir.join("library.db").to_str().unwrap().to_string()
}

pub fn init_db(app: &tauri::AppHandle) -> Result<Connection> {
    let path = get_db_path(app);
    let conn = Connection::open(path)?;

    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS books (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            cover_url TEXT,
            rating INTEGER NOT NULL DEFAULT 0
        );",
    )?;

    Ok(conn)
}

pub fn get_all_books(conn: &Connection) -> Result<Vec<Book>> {
    let mut stmt = conn.prepare("SELECT * FROM books ORDER BY author ASC, title ASC")?;
    let books = stmt.query_map([], |row| {
        Ok(Book {
            id: row.get(0)?,
            title: row.get(1)?,
            author: row.get(2)?,
            cover_url: row.get(3)?,
            rating: row.get(4)?,
        })
    })?;

    let mut results = Vec::new();
    for book in books {
        results.push(book?);
    }
    Ok(results)
}

pub fn add_book(conn: &Connection, book: &Book) -> Result<()> {
    conn.execute(
        "INSERT OR IGNORE INTO books (id, title, author, cover_url, rating) VALUES (?1, ?2, ?3, ?4, ?5)",
        params![&book.id, &book.title, &book.author, &book.cover_url, &book.rating],
    )?;
    Ok(())
}

pub fn update_book(conn: &Connection, id: &str, book: &Book) -> Result<()> {
    conn.execute(
        "UPDATE books SET id = ?1, title = ?2, author = ?3, rating = ?4 WHERE id = ?5",
        params![book.id, book.title, book.author, book.rating, id],
    )?;
    Ok(())
}

pub fn remove_book(conn: &Connection, id: &str) -> Result<()> {
    conn.execute("DELETE FROM books WHERE id = ?1", params![id])?;
    Ok(())
}

pub fn search_local(conn: &Connection, query: &str) -> Result<Vec<Book>> {
    let term = format!("%{}%", query);
    let mut stmt = conn.prepare(
        "SELECT * FROM books WHERE title LIKE ?1 OR author LIKE ?1 ORDER BY author DESC, title DESC"
    )?;

    let books = stmt.query_map([term], |row| {
        Ok(Book {
            id: row.get(0)?,
            title: row.get(1)?,
            author: row.get(2)?,
            cover_url: row.get(3)?,
            rating: row.get(4)?,
        })
    })?;

    let mut results = Vec::new();
    for book in books {
        results.push(book?);
    }
    Ok(results)
}
