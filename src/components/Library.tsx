import { useLibrary } from '../hooks/useLibrary';
import { StarHalf, Trash2, Download, Upload, Search as SearchIcon, X, Edit3, Plus, Save, Image } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Book } from '../types';

export const Library = () => {
  const { books, addBookMutation, updateBookMutation, removeBookMutation, exportLibrary, importLibrary } = useLibrary();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredBooks, setFilteredBooks] = useState(books);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add book modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [addTitle, setAddTitle] = useState('');
  const [addAuthor, setAddAuthor] = useState('');
  const [addRating, setAddRating] = useState(0);

  // Edit book modal state
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editRating, setEditRating] = useState(0);

  useEffect(() => { reloadBooks(); }, [books]);

  const reloadBooks = () => {
    if (searchTerm === '') {
      setFilteredBooks(books);
    } else {
      setFilteredBooks(books.filter(b => 
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        b.author.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    }
  };

  const openAddModal = () => {
    setAddTitle('');
    setAddAuthor('');
    setAddRating(0);
    setShowAddModal(true);
  };

  const handleAddBook = () => {
    if (!addTitle.trim() || !addAuthor.trim()) return;
    addBookMutation.mutate({
      id: '',
      title: addTitle.trim(),
      author: addAuthor.trim(),
      rating: addRating,
      cover_url: '',
    });
    setShowAddModal(false);
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditRating(book.rating);
  };

  const handleSaveEdit = () => {
    if (!editingBook || !editTitle.trim() || !editAuthor.trim()) return;
    updateBookMutation.mutate({
      id: editingBook.id,
      book: {
        id: editingBook.id,
        title: editTitle.trim(),
        author: editAuthor.trim(),
        rating: editRating,
        cover_url: editingBook.cover_url,
      },
    });
    setEditingBook(null);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    reloadBooks();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      importLibrary(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-10 gap-y-4 gap-x-2 md:gap-x-4 justify-between items-center">
        <h2 className="col-span-10 text-2xl font-bold">My Library</h2>
        <button onClick={() => fileInputRef.current?.click()} className="col-span-3 px-0 md:px-4 flex justify-center items-center space-x-2 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
          <Upload size={18} />
          <span>Import</span>
        </button>
        <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleImport} />
        <button onClick={exportLibrary} className="col-span-3 px-0 md:px-4 flex justify-center items-center space-x-2 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
          <Download size={18} />
          <span>Export</span>
        </button>
        <button onClick={openAddModal} className="col-span-4 flex justify-center items-center space-x-2 px-4 py-2 bg-indigo-600 text-white border border-indigo-600 rounded-lg hover:bg-indigo-700">
          <Plus size={18} />
          <span>Add Book</span>
        </button>
      </div>

      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search your library..."
          value={searchTerm}
          onChange={handleSearch}
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Desktop: table layout */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hidden md:block">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Title</th>
              <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Author</th>
              <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Rating</th>
              <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.map((book) => (
              <tr key={book.id} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                <td className="p-4">
                  <div className="flex items-center space-x-3">
                    {book.cover_url ? (
                      <img 
                        src={book.cover_url} 
                        alt={book.title} 
                        className="w-10 h-14 object-cover rounded shadow-sm" 
                      />
                    ) : (
                      <div className="w-10 h-14 object-cover rounded shadow-sm flex items-center justify-center text-gray-400 bg-gray-600">
                        <span className="text-4xl"><Image size={18} /></span>
                      </div>
                    )}
                    <span className="font-medium text-gray-900 dark:text-gray-100">{book.title}</span>
                  </div>
                </td>
                <td className="p-4 text-gray-600 dark:text-gray-400">{book.author}</td>
                <td className="p-4">
                  <div className="flex space-x-1">
                    {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((star) => (
                      <span className={`${star <= (book.rating || 0) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'} ${star % 10 == 0 ? 'rating-star-half' : ''} transition-transform`}>
                        <StarHalf size={18} fill={star <= (book.rating || 0) ? 'currentColor' : 'none'} />
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end space-x-1">
                    <button 
                      onClick={() => openEditModal(book)}
                      className="p-2 text-gray-400 hover:text-indigo-500 transition-colors"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button 
                      onClick={() => removeBookMutation.mutate(book.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: card layout */}
      <div className="md:hidden space-y-3">
        {filteredBooks.map((book) => (
          <div key={book.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-4">
            {book.cover_url ? (
              <img 
                src={book.cover_url} 
                alt={book.title} 
                className="w-12 h-18 object-cover rounded shadow-sm" 
              />
            ) : (
              <div className="w-12 h-18 object-cover rounded shadow-sm flex items-center justify-center text-gray-400 bg-gray-600">
                <span className="text-4xl"><Image size={18} /></span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">{book.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{book.author}</p>
              <div className="flex flow-row-reverse">
                <div className="flex items-center gap-1 mt-1">
                  {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((star) => (
                    <span key={star} className={`${star <= (book.rating || 0) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'} ${star % 10 == 0 ? 'rating-star-half' : ''}`}>
                      <StarHalf size={14} fill={star <= (book.rating || 0) ? 'currentColor' : 'none'} />
                    </span>
                  ))}
                </div>
                <div className="flex-1"></div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => openEditModal(book)}
                    className="p-2 text-gray-400 hover:text-indigo-500 transition-colors"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button 
                    onClick={() => removeBookMutation.mutate(book.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredBooks.length === 0 && (
        <div className="p-8 text-center text-gray-500 dark:text-gray-400">
          No books in your library. Go to Search to add some!
        </div>
      )}

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Add Book</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  value={addTitle}
                  onChange={(e) => setAddTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
                  placeholder="Book title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Author</label>
                <input
                  type="text"
                  value={addAuthor}
                  onChange={(e) => setAddAuthor(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
                  placeholder="Author name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating</label>
                <div className="flex items-center">
                  <select
                    value={addRating}
                    onChange={(e) => setAddRating(Number(e.target.value))}
                    className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
                  >
                    <option value={0}>0</option>
                    {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((r) => (
                      <option key={r} value={r}>{r/10}</option>
                    ))}
                  </select>
                  <span className="pl-2">/</span>
                  <span className="pl-2">5 Stars</span>
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddBook}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Save size={18} />
                  <span>Add Book</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Book Modal */}
      {editingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Edit Book</h3>
              <button onClick={() => setEditingBook(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
                  placeholder="Book title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Author</label>
                <input
                  type="text"
                  value={editAuthor}
                  onChange={(e) => setEditAuthor(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
                  placeholder="Author name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating</label>
                <div className="flex items-center">
                  <select
                    value={editRating}
                    onChange={(e) => setEditRating(Number(e.target.value))}
                    className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100"
                  >
                    <option value={0}>0</option>
                    {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((r) => (
                      <option key={r} value={r}>{r/10}</option>
                    ))}
                  </select>
                  <span className="pl-2">/</span>
                  <span className="pl-2">5 Stars</span>
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setEditingBook(null)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Save size={18} />
                  <span>Save</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
