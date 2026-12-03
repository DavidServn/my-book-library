use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Book {
    pub id: String,
    pub title: String,
    pub author: String,
    pub cover_url: Option<String>,
    pub rating: u8, // 0-50 (35 would be 3.5)
}

#[derive(Serialize, Deserialize, Debug)]
pub struct SearchQuery {
    pub title: Option<String>,
    pub author: Option<String>,
    pub limit: Option<u8>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct SearchResponse {
    pub id: String,
    pub title: String,
    pub author: String,
    pub year: String,
    pub cover_id: Option<i64>,
    pub added: bool, // exists on db
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ImportData {
    pub books: Vec<Book>,
}
