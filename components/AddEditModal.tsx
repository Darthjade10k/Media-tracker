import React, { useState, useEffect } from 'react';
import { X, Loader2, Search, Trash2, Image as ImageIcon, Tag, Save, Sparkles, ChevronDown } from 'lucide-react';
import { MediaItem, MediaType, MediaStatus, MediaSearchResult } from '../types';
import { searchMedia } from '../services/geminiService';
import { MEDIA_TYPES_LIST } from '../constants';
import { ImageSelectionModal } from './ImageSelectionModal';
import { GenreSelectionModal } from './GenreSelectionModal';

interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<MediaItem, 'id' | 'lastUpdated' | 'userId'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  initialData?: MediaItem;
}

const DEFAULT_FORM_DATA: Omit<MediaItem, 'id' | 'userId' | 'lastUpdated'> = {
  title: '',
  type: MediaType.MOVIE,
  status: MediaStatus.WATCH_LATER,
  currentProgress: 0,
  totalProgress: 1,
  unit: 'units',
  rating: 0,
  imageUrl: '',
  summary: '',
  review: '',
  genres: [],
  customFields: []
};

export const AddEditModal: React.FC<AddEditModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  onDelete, 
  initialData 
}) => {
  // Form State
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Search / AI State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<MediaSearchResult[]>([]);
  const [searchError, setSearchError] = useState('');
  
  // Sub-Modals
  const [showImageModal, setShowImageModal] = useState(false);
  const [showGenreModal, setShowGenreModal] = useState(false);

  // Initialize data when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
            title: initialData.title,
            type: initialData.type,
            customTypeName: initialData.customTypeName,
            status: initialData.status,
            currentProgress: initialData.currentProgress,
            totalProgress: initialData.totalProgress,
            unit: initialData.unit,
            rating: initialData.rating,
            imageUrl: initialData.imageUrl,
            summary: initialData.summary,
            review: initialData.review,
            genres: initialData.genres || [],
            customFields: initialData.customFields || []
        });
      } else {
        setFormData(DEFAULT_FORM_DATA);
      }
      // Reset search
      setSearchQuery('');
      setSearchResults([]);
      setSearchError('');
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error("Failed to save:", error);
      alert("Failed to save item. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (initialData?.id) {
      // The parent component (App.tsx) handles confirmation and state updates
      await onDelete(initialData.id);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setSearchError('');
    setSearchResults([]);

    try {
      const { results } = await searchMedia(searchQuery);
      if (results.length === 0) {
        setSearchError('No results found. Try a different query.');
      } else {
        setSearchResults(results);
      }
    } catch (err: any) {
        setSearchError(err.message || 'Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const applySearchResult = (result: MediaSearchResult) => {
    setFormData(prev => ({
      ...prev,
      title: result.title,
      type: result.type as MediaType,
      totalProgress: result.totalProgress,
      unit: result.unit,
      summary: result.summary,
      imageUrl: result.imageUrl || prev.imageUrl,
    }));
    setSearchResults([]); 
    setSearchQuery('');
  };

  // Helper to safely update total progress and ensure current doesn't exceed it
  const handleTotalProgressChange = (newTotal: number) => {
    const validTotal = Math.max(1, newTotal);
    setFormData(prev => ({
      ...prev,
      totalProgress: validTotal,
      currentProgress: Math.min(prev.currentProgress, validTotal)
    }));
  };

  // Helper to safely update current progress
  const handleCurrentProgressChange = (newCurrent: number) => {
    // Clamp between 0 and Total
    const validCurrent = Math.min(Math.max(0, newCurrent), formData.totalProgress);
    setFormData(prev => ({
      ...prev,
      currentProgress: validCurrent
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface w-full max-w-2xl rounded-2xl border border-border shadow-2xl flex flex-col h-[90vh] md:h-auto md:max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-border flex justify-between items-center bg-background/50 rounded-t-2xl shrink-0">
          <h2 className="text-xl font-bold text-text">
            {initialData ? 'Edit Media' : 'Add New Media'}
          </h2>
          <button onClick={onClose} className="text-text-muted hover:text-text p-2 hover:bg-surface-hover rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
          
          {/* AI Search Section (Only in Add Mode or if explicitly wanted) */}
          <div className="space-y-3">
             <div className="flex justify-between items-baseline">
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                  <Sparkles size={14} className="text-primary" /> Auto-fill with AI
                </label>
             </div>
             
             <div className="flex gap-2">
               <div className="relative flex-1">
                 <input 
                   type="text" 
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
                   placeholder="Type movie, game, or book name..."
                   className="w-full bg-background border border-border rounded-xl py-3 pl-10 pr-4 text-sm text-text focus:ring-2 focus:ring-primary outline-none"
                 />
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
               </div>
               <button 
                 type="button"
                 onClick={handleSearch}
                 disabled={isSearching || !searchQuery.trim()}
                 className="bg-surface hover:bg-surface-hover border border-border text-text font-medium px-4 rounded-xl transition-colors disabled:opacity-50"
               >
                 {isSearching ? <Loader2 size={20} className="animate-spin" /> : 'Search'}
               </button>
             </div>

             {/* Search Results */}
             {searchError && (
               <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                 {searchError}
               </div>
             )}
             
             {searchResults.length > 0 && (
               <div className="space-y-2 animate-fade-in bg-background/50 p-2 rounded-xl border border-border">
                 <p className="text-xs text-text-muted px-2">Found matches:</p>
                 {searchResults.map((result, idx) => (
                   <button
                     key={idx}
                     type="button"
                     onClick={() => applySearchResult(result)}
                     className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-surface border border-transparent hover:border-border transition-all text-left group"
                   >
                     <div className="w-10 h-14 bg-surface-hover rounded shrink-0 overflow-hidden">
                       {result.imageUrl ? (
                         <img src={result.imageUrl} alt="" className="w-full h-full object-cover" />
                       ) : (
                         <div className="w-full h-full flex items-center justify-center text-text-muted"><ImageIcon size={14}/></div>
                       )}
                     </div>
                     <div className="min-w-0">
                       <div className="font-bold text-text text-sm truncate group-hover:text-primary transition-colors">{result.title}</div>
                       <div className="text-xs text-text-muted flex gap-2">
                         <span>{result.type}</span>
                         <span>•</span>
                         <span>{result.year || 'Unknown Year'}</span>
                       </div>
                     </div>
                     <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-xs bg-primary text-white px-2 py-1 rounded-full">Select</span>
                     </div>
                   </button>
                 ))}
               </div>
             )}
          </div>

          <div className="h-px bg-border w-full"></div>

          {/* Main Form */}
          <form id="mediaForm" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Title */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Title <span className="text-red-400">*</span></label>
              <input 
                type="text" 
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-primary outline-none font-medium"
                placeholder="Enter title..."
              />
            </div>

            {/* Type & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="space-y-2">
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Type</label>
                  <div className="relative">
                    <select 
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value as MediaType})}
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 text-text appearance-none focus:ring-2 focus:ring-primary outline-none"
                    >
                      {MEDIA_TYPES_LIST.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                  </div>
                  {formData.type === MediaType.OTHER && (
                     <input 
                       type="text"
                       value={formData.customTypeName || ''}
                       onChange={(e) => setFormData({...formData, customTypeName: e.target.value})}
                       placeholder="Specify Type (e.g. Podcast)"
                       className="w-full bg-background border border-border rounded-xl px-4 py-2 text-text-sm focus:ring-2 focus:ring-primary outline-none mt-2"
                     />
                  )}
               </div>

               <div className="space-y-2">
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Status</label>
                  <div className="relative">
                    <select 
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value as MediaStatus})}
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 text-text appearance-none focus:ring-2 focus:ring-primary outline-none"
                    >
                      {Object.values(MediaStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                  </div>
               </div>
            </div>

            {/* Progress Section */}
            <div className="bg-background/50 rounded-xl p-4 border border-border space-y-4">
                <div className="flex justify-between items-center">
                   <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Progress</label>
                   <span className="text-xs text-primary font-medium">
                     {Math.round((formData.currentProgress / (formData.totalProgress || 1)) * 100)}%
                   </span>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                   <div className="col-span-1">
                      <label className="block text-[10px] text-text-muted mb-1">Current</label>
                      <input 
                        type="number" 
                        min="0"
                        max={formData.totalProgress}
                        value={formData.currentProgress}
                        onChange={(e) => handleCurrentProgressChange(parseInt(e.target.value) || 0)}
                        className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-text text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                   </div>
                   <div className="col-span-1">
                      <label className="block text-[10px] text-text-muted mb-1">Total</label>
                      <input 
                        type="number" 
                        min="1"
                        value={formData.totalProgress}
                        onChange={(e) => handleTotalProgressChange(parseInt(e.target.value) || 1)}
                        className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-text text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                   </div>
                   <div className="col-span-1">
                      <label className="block text-[10px] text-text-muted mb-1">Unit</label>
                      <input 
                        type="text" 
                        value={formData.unit}
                        onChange={(e) => setFormData({...formData, unit: e.target.value})}
                        className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-text text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                   </div>
                </div>
                
                <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-primary transition-all duration-500" 
                     style={{ width: `${Math.min(100, (formData.currentProgress / (formData.totalProgress || 1)) * 100)}%` }}
                   ></div>
                </div>
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider flex justify-between">
                <span>Rating</span>
                <span className="text-yellow-400">{formData.rating > 0 ? `${formData.rating}/10` : 'Unrated'}</span>
              </label>
              <input 
                type="range" 
                min="0" 
                max="10" 
                step="0.5"
                value={formData.rating}
                onChange={(e) => setFormData({...formData, rating: parseFloat(e.target.value)})}
                className="w-full accent-primary h-2 bg-background rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-text-muted">
                <span>0</span>
                <span>5</span>
                <span>10</span>
              </div>
            </div>

            {/* Extras: Image & Genre */}
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button" 
                onClick={() => setShowImageModal(true)}
                className="flex items-center gap-3 p-3 rounded-xl bg-background border border-border hover:border-primary transition-colors text-left"
              >
                <div className="w-12 h-16 bg-surface rounded overflow-hidden shrink-0 border border-border">
                   {formData.imageUrl ? (
                     <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center text-text-muted"><ImageIcon size={16}/></div>
                   )}
                </div>
                <div className="min-w-0">
                   <div className="text-sm font-bold text-text truncate">Cover Image</div>
                   <div className="text-xs text-text-muted truncate">{formData.imageUrl ? 'Change' : 'Add Image'}</div>
                </div>
              </button>

              <button 
                type="button" 
                onClick={() => setShowGenreModal(true)}
                className="flex items-center gap-3 p-3 rounded-xl bg-background border border-border hover:border-primary transition-colors text-left"
              >
                 <div className="w-12 h-16 flex items-center justify-center bg-surface rounded shrink-0 border border-border text-primary">
                    <Tag size={20} />
                 </div>
                 <div className="min-w-0">
                   <div className="text-sm font-bold text-text truncate">Genres</div>
                   <div className="text-xs text-text-muted truncate">
                      {formData.genres && formData.genres.length > 0 
                        ? `${formData.genres.length} selected` 
                        : 'Add Genres'}
                   </div>
                </div>
              </button>
            </div>

            {/* Summary */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Summary</label>
              <textarea 
                value={formData.summary || ''}
                onChange={(e) => setFormData({...formData, summary: e.target.value})}
                placeholder="Brief plot summary..."
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-text text-sm focus:ring-2 focus:ring-primary outline-none min-h-[100px] resize-none"
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border bg-background/50 rounded-b-2xl flex justify-between items-center shrink-0">
           <div>
             {initialData && (
                <button 
                  type="button" 
                  onClick={handleDelete}
                  className="p-2.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  title="Delete Item"
                >
                  <Trash2 size={20} />
                </button>
             )}
           </div>
           <div className="flex gap-3">
              <button 
                type="button" 
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-text-muted hover:bg-surface hover:text-text transition-colors font-medium"
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="mediaForm"
                disabled={isSubmitting || !formData.title.trim()}
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold shadow-lg shadow-primary/20 transition-all hover:scale-105 flex items-center gap-2"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {initialData ? 'Save Changes' : 'Add to Library'}
              </button>
           </div>
        </div>

      </div>

      {/* Sub Modals */}
      <ImageSelectionModal 
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        title={formData.title}
        type={formData.type}
        currentImageUrl={formData.imageUrl}
        onSave={(url) => setFormData({...formData, imageUrl: url})}
      />
      
      <GenreSelectionModal 
        isOpen={showGenreModal}
        onClose={() => setShowGenreModal(false)}
        selectedGenres={formData.genres || []}
        onSave={(genres) => setFormData({...formData, genres})}
      />
    </div>
  );
};