export interface Book {
  id: string;
  title: string;
  author: string;
  rating: number; // 0-50 (35 would be 3.5)
  cover_url?: string;
}

export interface SearchQuery {
    title?: string,
    author?: string,
    limit?: number,
}

export interface SearchResponse {
  id: string;
  title: string;
  author: string;
  year?: string;
  cover_id?: number;
  added: boolean; // it exists on db
}
