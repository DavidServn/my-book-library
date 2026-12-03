import { useState, useEffect } from 'react';
import { useLibrary } from '../hooks/useLibrary';
import { Book as BookIcon, Plus, User } from 'lucide-react';
import { Book, SearchQuery, SearchResponse } from '../types';
import { LocalStorageKeys } from '../consts';

export const Search = () => {
  const { searchOpenLibrary, addBookMutation } = useLibrary();
  const [query, setQuery] = useState<SearchQuery>(() => {
    const saved = localStorage.getItem(LocalStorageKeys.SEARCH_QUERY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Ignore corrupted storage data
      }
    }
    return { query: '', limit: 10 };
  });
  const [results, setResults] = useState<SearchResponse[]>(() => {
    const saved = localStorage.getItem(LocalStorageKeys.SEARCH_RESULTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Ignore corrupted storage data
      }
    }
    return [];
  });
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    // Persist search query across navigation
    localStorage.setItem(LocalStorageKeys.SEARCH_QUERY, JSON.stringify(query));
  }, [query]);

  useEffect(() => {
    // Persist search results across navigation
    localStorage.setItem(LocalStorageKeys.SEARCH_RESULTS, JSON.stringify(results));
  }, [results]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!query.title?.trim()) {
      query.title = undefined;
    }
    if (!query.author?.trim()) {
      query.author = undefined;
    }
    if (query.limit && query.limit <= 0) {
      query.limit = undefined;
    }

    setIsSearching(true);
    try {
      const data = await searchOpenLibrary(query);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAdd = async (result: SearchResponse) => {
    const book: Book = {
      id: result.id,
      title: result.title,
      author: result.author || '',
      rating: 0,
      cover_url: result.cover_id ? `https://covers.openlibrary.org/b/id/${result.cover_id}-M.jpg` : '',
    };
    
    addBookMutation.mutate(book, {
      onSuccess: () => {
        // Properly update state to mark the book as added
        setResults(prev => prev.map(r => r.id === result.id ? { ...r, added: true } : r));
      },
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Search for Books</h2>
      
      <form onSubmit={handleSearch} className="grid grid-cols-4 md:grid-cols-6 gap-4">
        <div className="relative col-span-4 md:col-span-2">
          <BookIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={query.title}
            onChange={(e) => setQuery({ title: e.target.value, author: query.author, limit: query.limit })}
            placeholder="Title"
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="relative col-span-3 md:col-span-2">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={query.author}
            onChange={(e) => setQuery({ title: query.title, author: e.target.value, limit: query.limit })}
            placeholder="Author"
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={query.limit}
          onChange={(e) => setQuery({ title: query.title, author: query.author, limit: Number(e.target.value) })}
          className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
        >
          {[10, 25, 50, 100].map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <button 
          type="submit"
          disabled={isSearching}
          className="col-span-4 md:col-span-1 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Desktop: layout */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 hidden md:grid">
        {results.map((result, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex flex-col">
            <div className="aspect-[2/3] bg-gray-100 dark:bg-gray-700 rounded-lg mb-4 overflow-hidden relative">
              {result.cover_id ? (
                <img 
                  src={`https://covers.openlibrary.org/b/id/${result.cover_id}-M.jpg`} 
                  alt={result.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <span className="text-4xl">📖</span>
                </div>
              )}
            </div>
            <h3 className="font-bold text-lg mb-1 line-clamp-2">{result.title}</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-2">{result.author || 'Unknown Author'}</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">{result.year}</p>
            <button 
              onClick={() => handleAdd(result)}
              className={(result.added ? "bg-green-600 hover:bg-green-700" : "bg-indigo-600 hover:bg-indigo-700") + "mt-auto w-full py-2 text-white rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"}
            >
              { result.added ? (<></>) : (<Plus size={18} />) }
              <span>{ result.added ? "Added" : "Add to Library"}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Mobile: card layout */}
      <div className="md:hidden space-y-3">
        {results.map((result, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-4">
            {result.cover_id ? (
              <img 
                src={`https://covers.openlibrary.org/b/id/${result.cover_id}-M.jpg`} 
                alt={result.title}
                className="w-12 h-18 object-cover rounded shadow-sm"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
              ) : (
                <div className="w-12 h-18 flex items-center justify-center text-gray-400">
                  <span className="text-4xl">📖</span>
                </div>
              )}
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">{result.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{result.author || 'Unknown Author'}</p>
              <div className="flex flow-row-reverse">
                <div className="flex gap-1 mt-1">
                  <p className="text-sm text-gray-500 dark:text-gray-500 truncate">{result.year}</p>
                </div>
                <div className="flex-1"></div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => handleAdd(result)}
                    className={(result.added ? "bg-green-600 hover:bg-green-700" : "bg-indigo-600 hover:bg-indigo-700") + "mt-auto w-32 p-1 text-white rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"}
                  >
                    { result.added ? (<></>) : (<Plus size={16} />) }
                    <span className='text-sm'>{ result.added ? "Added" : "Add to Library"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
