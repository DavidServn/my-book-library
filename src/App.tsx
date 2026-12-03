import { useState, useEffect } from 'react';
import { useStore } from './store';
import { Library } from './components/Library';
import { Search } from './components/Search';
import { Prompt } from './components/Prompt';
import { Search as SearchIcon, Sparkles, Moon, Sun, Menu, BookText, BookOpenText } from 'lucide-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LocalStorageKeys } from './consts';
import { Toaster } from 'sonner';
import './App.css';

const queryClient = new QueryClient()

function App() {
  const { theme, setTheme, sidebarOpen, setSidebarOpen } = useStore();
  const [activeTab, setActiveTab] = useState<'library' | 'search' | 'prompt'>('library');

  useEffect(() => {
    // Clear search on mount
    localStorage.removeItem(LocalStorageKeys.SEARCH_QUERY);
    localStorage.removeItem(LocalStorageKeys.SEARCH_RESULTS);
  }, []); 

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="bottom-right" richColors />
      <div className={`h-screen flex bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200`}>
        {/* Sidebar - hidden on mobile, visible on desktop */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-15'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300 hidden md:flex`}>
          <div className="p-4 flex items-center justify-between">
            {sidebarOpen && <span className="flex items-center"><BookText size={20} /><h1 className="text-l font-bold pl-2">My Book Library</h1></span>}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
              <Menu size={20} />
            </button>
          </div>
          
          <nav className="flex-1 p-2 space-y-2">
            <NavItem icon={<BookOpenText size={20} />} label="Library" active={activeTab === 'library'} onClick={() => setActiveTab('library')} collapsed={!sidebarOpen} />
            <NavItem icon={<SearchIcon size={20} />} label="Search" active={activeTab === 'search'} onClick={() => setActiveTab('search')} collapsed={!sidebarOpen} />
            <NavItem icon={<Sparkles size={20} />} label="Prompt" active={activeTab === 'prompt'} onClick={() => setActiveTab('prompt')} collapsed={!sidebarOpen} />
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button onClick={toggleTheme} className="flex items-center space-x-2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 w-full">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              {sidebarOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Header */}
        <header className="md:hidden nav-top fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center justify-between">
          <span className="flex items-center"><BookText size={20} /><h1 className="text-l font-bold pl-2">My Book Library</h1></span>
          <div className="flex items-center space-x-2">
            <button onClick={toggleTheme} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden nav-bottom fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-around py-2">
          <button 
            onClick={() => setActiveTab('library')} 
            className={`flex flex-col items-center p-2 ${activeTab === 'library' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400'}`}
          >
            <BookOpenText size={20} />
            <span className="text-xs">Library</span>
          </button>
          <button 
            onClick={() => setActiveTab('search')} 
            className={`flex flex-col items-center p-2 ${activeTab === 'search' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400'}`}
          >
            <SearchIcon size={20} />
            <span className="text-xs">Search</span>
          </button>
          <button 
            onClick={() => setActiveTab('prompt')} 
            className={`flex flex-col items-center p-2 ${activeTab === 'prompt' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400'}`}
          >
            <Sparkles size={20} />
            <span className="text-xs">Prompt</span>
          </button>
        </nav>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="px-6 pt-16 pb-20 md:p-6 max-w-7xl mx-auto">
            {activeTab === 'library' && <Library />}
            {activeTab === 'search' && <Search />}
            {activeTab === 'prompt' && <Prompt />}
          </div>
        </main>
      </div>
    </QueryClientProvider>
  );
}

const NavItem = ({ icon, label, active, onClick, collapsed }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
      active 
        ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' 
        : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
    }`}
  >
    {icon}
    {!collapsed && <span className="font-medium">{label}</span>}
  </button>
);

export default App;
