
import React, { useState, useEffect } from 'react';
import { X, Plus, Check, Tag } from 'lucide-react';
import { DEFAULT_GENRES } from '../constants';

interface GenreSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGenres: string[];
  onSave: (genres: string[]) => void;
}

export const GenreSelectionModal: React.FC<GenreSelectionModalProps> = ({ 
  isOpen, 
  onClose, 
  selectedGenres, 
  onSave 
}) => {
  const [localSelected, setLocalSelected] = useState<string[]>([]);
  const [customGenre, setCustomGenre] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalSelected([...selectedGenres]);
      setCustomGenre('');
    }
  }, [isOpen, selectedGenres]);

  const toggleGenre = (genre: string) => {
    if (localSelected.includes(genre)) {
      setLocalSelected(localSelected.filter(g => g !== genre));
    } else {
      setLocalSelected([...localSelected, genre]);
    }
  };

  const addCustomGenre = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customGenre.trim();
    if (trimmed && !localSelected.includes(trimmed)) {
      setLocalSelected([...localSelected, trimmed]);
      setCustomGenre('');
    }
  };

  const handleSave = () => {
    onSave(localSelected);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface w-full max-w-lg rounded-xl border border-border shadow-2xl flex flex-col max-h-[85vh]">
        <div className="p-4 border-b border-border flex justify-between items-center bg-background/50 rounded-t-xl">
          <h3 className="text-lg font-bold text-text flex items-center gap-2">
            <Tag size={20} className="text-primary"/> Select Genres
          </h3>
          <button onClick={onClose} className="text-text-muted hover:text-text p-1 hover:bg-surface-hover rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scrollbar flex-1">
          {/* Custom Input */}
          <form onSubmit={addCustomGenre} className="mb-6">
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Add Custom Genre</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={customGenre}
                onChange={(e) => setCustomGenre(e.target.value)}
                placeholder="Type a genre (e.g. Noir)..."
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-text text-sm focus:ring-2 focus:ring-primary outline-none"
              />
              <button 
                type="submit"
                disabled={!customGenre.trim()}
                className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white px-3 py-2 rounded-lg transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
          </form>

          {/* Selected Summary */}
          {localSelected.length > 0 && (
            <div className="mb-6">
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Selected ({localSelected.length})</label>
              <div className="flex flex-wrap gap-2">
                {localSelected.map(genre => (
                  <button 
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className="flex items-center gap-1 bg-primary text-white px-2.5 py-1 rounded-full text-xs font-medium hover:bg-red-500 hover:text-white transition-colors group"
                    title="Click to remove"
                  >
                    {genre}
                    <X size={12} className="opacity-70 group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Predefined List */}
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-3">Popular Genres</label>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_GENRES.map(genre => {
                const isSelected = localSelected.includes(genre);
                return (
                  <button
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all border ${
                      isSelected 
                        ? 'bg-primary border-primary text-white shadow-md shadow-primary/20' 
                        : 'bg-surface border-border text-text-muted hover:text-text hover:border-primary/50'
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border bg-background/50 rounded-b-xl flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-text-muted hover:bg-surface hover:text-text transition-colors font-medium"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-medium shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] flex items-center gap-2"
          >
            <Check size={18} />
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
