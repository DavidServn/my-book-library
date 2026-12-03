import { invoke } from '@tauri-apps/api/core';
import { save } from '@tauri-apps/plugin-dialog';
import { writeFile } from '@tauri-apps/plugin-fs';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Book, SearchQuery, SearchResponse } from '../types';

export const useLibrary = () => {
  const queryClient = useQueryClient();

  const { data: books = [] } = useQuery({
    queryKey: ['library'],
    queryFn: () => invoke<Book[]>('get_library'),
  });

  const addBookMutation = useMutation({
    mutationFn: (book: Book) => invoke('add_book_to_library', { book }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['library'] }),
  });
  
  const updateBookMutation = useMutation({
    mutationFn: ({ id, book }: { id: string; book: Book; }) =>
      invoke('update_book_in_library', { id, book }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['library'] }),
  });

  const removeBookMutation = useMutation({
    mutationFn: (id: string) => invoke('remove_book_from_library', { id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['library'] }),
  });

  const searchOpenLibrary = async (query: SearchQuery) => {
    return invoke<SearchResponse[]>('search_open_library', { query });
  };

  const searchLocal = async (query: string) => {
    return invoke<Book[]>('search_local_library', { query });
  };

  const exportLibrary = async () => {
    try {
      const jsonData = await invoke<string>('save_library_json');
      const selected = await save({
        filters: [{ name: 'JSON', extensions: ['json'] }],
        defaultPath: 'library_export.json',
      });

      if (selected === null) return; // User cancelled

      const encoder = new TextEncoder();
      await writeFile(selected!, encoder.encode(jsonData));

      toast.success('Library exported successfully');
    } catch {
      toast.error('Failed to export library');
    }
  };

  const importLibrary = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await invoke('import_library', { data });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      toast.success('Library imported successfully');
    } catch {
      toast.error('Failed to import library');
    }
  };

  const generatePrompt = async (mode: string, genre?: string) => {
    return invoke<string>('generate_recommendation_prompt', { mode, genreFilter: genre });
  };

  return {
    books,
    addBookMutation,
    updateBookMutation,
    removeBookMutation,
    searchOpenLibrary,
    searchLocal,
    exportLibrary,
    importLibrary,
    generatePrompt,
  };
};
