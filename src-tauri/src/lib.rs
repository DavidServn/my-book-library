mod db;
mod models;
use db::{add_book, get_all_books, init_db, remove_book, search_local, update_book};
use models::{Book, ImportData, SearchQuery, SearchResponse};
use regex::Regex;
use std::sync::Mutex;
use tauri::{Manager, State};
use tauri_plugin_http::reqwest;

struct AppState {
    conn: Mutex<db::Connection>,
}

#[tauri::command]
fn get_library(state: State<AppState>) -> Result<Vec<Book>, String> {
    let conn = state.conn.lock().unwrap();
    get_all_books(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
fn search_local_library(state: State<AppState>, query: String) -> Result<Vec<Book>, String> {
    let conn = state.conn.lock().unwrap();
    search_local(&conn, &query).map_err(|e| e.to_string())
}

#[tauri::command]
fn add_book_to_library(state: State<AppState>, mut book: Book) -> Result<(), String> {
    let conn = state.conn.lock().unwrap();

    if book.id.is_empty() {
        book.id = get_book_id(&book.title, &book.author);
    }

    add_book(&conn, &book).map_err(|e| e.to_string())
}

#[tauri::command]
fn update_book_in_library(
    state: State<AppState>,
    id: String,
    mut book: Book,
) -> Result<(), String> {
    let conn = state.conn.lock().unwrap();
    book.id = get_book_id(&book.title, &book.author);
    update_book(&conn, &id, &book).map_err(|e| e.to_string())
}

#[tauri::command]
fn remove_book_from_library(state: State<AppState>, id: String) -> Result<(), String> {
    let conn = state.conn.lock().unwrap();
    remove_book(&conn, &id).map_err(|e| e.to_string())
}

#[tauri::command]
async fn search_open_library(
    state: State<'_, AppState>,
    query: SearchQuery,
) -> Result<Vec<SearchResponse>, String> {
    let mut results = Vec::new();
    
    let url = if let Some(title) = &query.title && let Some(author) = &query.author {
        format!("https://openlibrary.org/search.json?title={}&author={}&limit={}", title, author, query.limit.unwrap_or(10))
    } else if let Some(title) = &query.title {
        format!("https://openlibrary.org/search.json?title={}&limit={}", title, query.limit.unwrap_or(10))
    } else if let Some(author) = &query.author {
        format!("https://openlibrary.org/search.json?author={}&limit={}", author, query.limit.unwrap_or(10))
    } else {
        String::new()
    };

    if String::is_empty(&url) {
        return Ok(results);
    }

    let lib = get_library(state).unwrap_or(vec![]);

    let client = reqwest::Client::new();
    match client.get(&url).send().await {
        Ok(response) => {
            let json: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;
            let docs = json["docs"].as_array();

            if let Some(itr) = docs {
                for doc in itr {
                    let title = doc["title"].as_str().unwrap_or("").trim().to_string();
                    let author = doc["author_name"]
                        .as_array()
                        .map(|a| {
                            a.iter()
                                .filter_map(|v| v.as_str())
                                .map(|s| s.trim())
                                .collect::<Vec<&str>>()
                        })
                        .unwrap_or_default()
                        .join(", ");
                    let mut year = doc["first_publish_year"].as_i64().unwrap_or(0).to_string();
                    let cover_id = doc["cover_i"].as_i64();
                    let id = get_book_id(&title, &author);
                    let added = lib.iter().any(|b| b.id == id);

                    if year == "0" {
                        year = String::new();
                    }

                    results.push(SearchResponse {
                        id,
                        title,
                        author,
                        year,
                        cover_id,
                        added,
                    });
                }
            }
            Ok(results)
        }
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
fn export_library(state: State<AppState>) -> Result<serde_json::Value, String> {
    let conn = state.conn.lock().unwrap();
    let books = get_all_books(&conn).map_err(|e| e.to_string())?;
    serde_json::to_value(ImportData { books }).map_err(|e| e.to_string())
}

#[tauri::command]
fn import_library(state: State<AppState>, data: serde_json::Value) -> Result<(), String> {
    let conn = state.conn.lock().unwrap();
    let lib = get_all_books(&conn)
        .map_err(|e| e.to_string())
        .unwrap_or(vec![]);
    let import_data: ImportData = serde_json::from_value(data).map_err(|e| e.to_string())?;

    for mut book in import_data.books {
        book.id = get_book_id(&book.title, &book.author);

        if lib.iter().any(|b| b.id == book.id) {
            // Book already exists, update details
            update_book(&conn, &book.id, &book).map_err(|e| e.to_string())?;
        } else {
            add_book(&conn, &book).map_err(|e| e.to_string())?;
        }
    }

    Ok(())
}

#[tauri::command]
fn generate_recommendation_prompt(
    state: State<AppState>,
    mode: String,
    genre_filter: Option<String>,
) -> Result<String, String> {
    let conn = state.conn.lock().unwrap();
    let books = get_all_books(&conn).map_err(|e| e.to_string())?;

    let mut prompt = String::from("Based on my library, please recommend books.\n\n");

    if mode == "similar" {
        prompt.push_str("I want to find books similar to my current taste.\n\n");
    } else {
        prompt.push_str("I want to explore a new genre or expand my taste.\n\n");
    }

    if let Some(genre) = genre_filter {
        prompt.push_str(&format!("Restriction: {} only.\n\n", genre));
    }

    prompt.push_str(
        "Also return a list of books from my library that you couldn't find information about.\n\n",
    );

    prompt.push_str("Here is my library data with a 5 star rating:\n");
    for book in &books {
        prompt.push_str(&format!(
            "- {} by {}, Rating: {:?}\n",
            book.title,
            book.author,
            book.rating as f64 / 10.0
        ));
    }

    Ok(prompt)
}

fn get_book_id(title: &str, author: &str) -> String {
    let re = Regex::new("[^a-zA-Z0-9]").unwrap();
    let title = re.replace_all(title, "-").to_lowercase();
    let author = re.replace_all(author, "-").to_lowercase();
    format!("{}_{}", title, author)
}

#[tauri::command]
fn save_library_json(state: State<AppState>) -> Result<String, String> {
    let conn = state.conn.lock().unwrap();
    let books = get_all_books(&conn).map_err(|e| e.to_string())?;
    serde_json::to_string_pretty(&ImportData { books }).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let conn = init_db(app.handle()).unwrap();
            app.manage(AppState {
                conn: Mutex::new(conn),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_library,
            search_local_library,
            add_book_to_library,
            update_book_in_library,
            remove_book_from_library,
            search_open_library,
            export_library,
            import_library,
            generate_recommendation_prompt,
            save_library_json,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
