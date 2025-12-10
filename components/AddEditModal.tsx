
import React, { useState, useEffect } from 'react';
import { X, Sparkles, Loader2, Search, Check, WifiOff, Plus, Trash2 } from 'lucide-react';
import { MediaItem, MediaType, MediaStatus, MediaSearchResult, CustomField } from '../types';
import { searchMedia } from '../services/geminiService';
import { PLACEHOLDERS } from '../constants';

interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<MediaItem, 'id' | 'lastUpdated'>) => void;
  initialData?: MediaItem;
}

export const AddEditModal: React.FC<AddEditModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<Partial<MediaItem>>({
    title: '',
    type: MediaType.MOVIE,
    status: MediaStatus.BACKLOG,
    currentProgress: 0,
    totalProgress: 1,
    unit: 'hours',
    rating: 0,
    imageUrl: '',
    summary: '',
    customFields: []
  });
  
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorAi, setErrorAi] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<MediaSearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleStatusChange = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        customFields: initialData.customFields || []
      });
      setSearchResults([]);
      setShowResults(false);
    } else {
      // Reset form
      setFormData({
        title: '',
        type: MediaType.MOVIE,
        status: MediaStatus.BACKLOG,
        currentProgress: 0,
        totalProgress: 1,
        unit: 'hours',
        rating: 0,
        imageUrl: '',
        summary: '',
        customFields: []
      });
      setSearchResults([]);
      setShowResults(false);
    }
    setErrorAi(null);
  }, [initialData, isOpen]);

  const handleSearch = async () => {
    if (isOffline) {
      setErrorAi("Internet required for search.");
      return;
    }
    if (!formData.title) {
      setErrorAi("Please enter a title first");
      return;
    }
    setLoadingAi(true);
    setErrorAi(null);
    setSearchResults([]);
    setShowResults(false);

    try {
      const results = await searchMedia(formData.title);
      if (results && results.length > 0) {
        setSearchResults(results);
        setShowResults(true);
      } else {
        setErrorAi("No matches found. Try refining the title.");
      }
    } catch (e) {
      setErrorAi("Failed to fetch data. Please try again.");
    } finally {
      setLoadingAi(false);
    }
  };

  const selectResult = (result: MediaSearchResult) => {
    setFormData(prev => ({
      ...prev,
      title: result.title,
      type: result.type as MediaType,
      totalProgress: result.totalProgress,
      unit: result.unit,
      summary: result.summary,
      imageUrl: result.imageUrl || prev.imageUrl || PLACEHOLDERS[result.type as string] || ''
    }));
    setShowResults(false);
  };

  const addCustomField = () => {
    const newField: CustomField = {
      id: crypto.randomUUID(),
      name: '',
      value: ''
    };
    setFormData(prev => ({
      ...prev,
      customFields: [...(prev.customFields || []), newField]
    }));
  };

  const updateCustomField = (id: string, key: keyof CustomField, value: string) => {
    setFormData(prev => ({
      ...prev,
      customFields: prev.customFields?.map(f => 
        f.id === id ? { ...f, [key]: value } : f
      )
    }));
  };

  const removeCustomField = (id: string) => {
    setFormData(prev => ({
      ...prev,
      customFields: prev.customFields?.filter(f => f.id !== id)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && formData.type) {
      onSave(formData as Omit<MediaItem, 'id' | 'lastUpdated'>);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-800 w-full max-w-lg rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
          <h2 className="text-xl font-bold text-white">
            {initialData ? 'Edit Media' : 'Add New Media'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 custom-scrollbar">
          <form id="mediaForm" onSubmit={handleSubmit} className="space-y-5">
            
            {/* Title & Auto-fill */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Title</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g. Breaking Bad"
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  required
                />
                <button 
                  type="button"
                  onClick={handleSearch}
                  disabled={loadingAi || !formData.title || isOffline}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-lg shadow-indigo-900/20"
                  title={isOffline ? "Unavailable offline" : "Search online databases"}
                >
                  {loadingAi ? <Loader2 className="animate-spin" size={18} /> : (isOffline ? <WifiOff size={18} /> : <Search size={18} />)}
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>
              {errorAi && <p className="text-red-400 text-xs mt-1">{errorAi}</p>}
            </div>

            {/* Search Results */}
            {showResults && searchResults.length > 0 && (
              <div className="bg-slate-900/80 rounded-xl border border-slate-700 overflow-hidden animate-fade-in mb-2">
                <div className="p-3 bg-slate-950/50 text-xs font-semibold text-slate-400 uppercase tracking-wider flex justify-between items-center">
                  <span>Select a match</span>
                  <button onClick={() => setShowResults(false)} className="text-slate-500 hover:text-white"><X size={14}/></button>
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {searchResults.map((result, idx) => (
                    <div 
                      key={idx}
                      onClick={() => selectResult(result)}
                      className="p-3 border-b border-slate-800 hover:bg-indigo-900/20 cursor-pointer transition-colors flex gap-3 items-center group"
                    >
                      <div className="w-10 h-14 bg-slate-800 rounded overflow-hidden flex-shrink-0">
                        {result.imageUrl ? (
                          <img src={result.imageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600">?</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2">
                          <h4 className="font-semibold text-sm text-slate-200 truncate">{result.title}</h4>
                          {result.year && <span className="text-xs text-slate-500">({result.year})</span>}
                        </div>
                        <p className="text-xs text-slate-400">{result.type} • {result.totalProgress} {result.unit}</p>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 text-indigo-400">
                        <Check size={16} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Type & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Type</label>
                <select 
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value as MediaType})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {Object.values(MediaType).filter(t => t !== MediaType.ALL).map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Status</label>
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as MediaStatus})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {Object.values(MediaStatus).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Progress */}
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tracking</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs text-slate-400">Current</label>
                  <input 
                    type="number" 
                    min="0"
                    value={formData.currentProgress}
                    onChange={e => setFormData({...formData, currentProgress: parseInt(e.target.value) || 0})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-center focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs text-slate-400">Total</label>
                  <input 
                    type="number" 
                    min="1"
                    value={formData.totalProgress}
                    onChange={e => setFormData({...formData, totalProgress: parseInt(e.target.value) || 1})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-center focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs text-slate-400">Unit (e.g. Episodes)</label>
                <input 
                  type="text" 
                  value={formData.unit}
                  onChange={e => setFormData({...formData, unit: e.target.value})}
                  placeholder="episodes, pages, etc."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Custom Fields */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-slate-300">Custom Fields</label>
                <button 
                  type="button" 
                  onClick={addCustomField}
                  className="text-xs flex items-center gap-1 text-blue-400 hover:text-blue-300"
                >
                  <Plus size={12} /> Add Field
                </button>
              </div>
              <div className="space-y-2">
                {formData.customFields?.map(field => (
                  <div key={field.id} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Label (e.g. Platform)"
                      value={field.name}
                      onChange={e => updateCustomField(field.id, 'name', e.target.value)}
                      className="w-1/3 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <input 
                      type="text" 
                      placeholder="Value (e.g. Steam)"
                      value={field.value}
                      onChange={e => updateCustomField(field.id, 'value', e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <button 
                      type="button"
                      onClick={() => removeCustomField(field.id)}
                      className="text-slate-500 hover:text-red-400 p-2"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {(!formData.customFields || formData.customFields.length === 0) && (
                   <p className="text-xs text-slate-600 italic">No custom fields added (e.g. Platform, Genre, Author)</p>
                )}
              </div>
            </div>

            {/* Rating & Image */}
            <div className="space-y-4">
               <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Rating (0-10)</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" 
                    min="0" 
                    max="10" 
                    step="0.5"
                    value={formData.rating}
                    onChange={e => setFormData({...formData, rating: parseFloat(e.target.value)})}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <span className="text-yellow-400 font-bold min-w-[2rem] text-right">{formData.rating}</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Image URL</label>
                <div className="flex gap-2 items-center">
                    <input 
                    type="text" 
                    value={formData.imageUrl}
                    onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                    placeholder="https://..."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    {formData.imageUrl && (
                        <img src={formData.imageUrl} alt="Preview" className="w-10 h-10 object-cover rounded-md border border-slate-600" />
                    )}
                </div>
              </div>

               <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Summary</label>
                <textarea 
                  value={formData.summary}
                  onChange={e => setFormData({...formData, summary: e.target.value})}
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>
            </div>

          </form>
        </div>

        <div className="p-5 border-t border-slate-700 bg-slate-900/50 flex justify-end gap-3">
          <button 
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors font-medium"
          >
            Cancel
          </button>
          <button 
            type="submit"
            form="mediaForm"
            className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-lg shadow-blue-900/20 transition-all hover:scale-105"
          >
            {initialData ? 'Save Changes' : 'Add to Library'}
          </button>
        </div>
      </div>
    </div>
  );
};
