
import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { Plus, LayoutGrid, Search, WifiOff, Loader2, ArrowUp, ArrowDown, ArrowUpDown, List, Grid3x3, Grid2x2, Maximize2 } from 'lucide-react';
import { MediaItem, MediaType, MediaStatus, SortField, SortDirection, ViewMode } from './types';
import { MediaCard } from './components/MediaCard';
import { AddEditModal } from './components/AddEditModal';
import { StatsChart } from './components/StatsChart';
import { dbService } from './services/db';

const App: React.FC = () => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter State
  const [activeTab, setActiveTab] = useState<MediaType | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<MediaStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sort & View State
  const [sortField, setSortField] = useState<SortField>('lastUpdated');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid-md');

  // UI State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | undefined>(undefined);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Load from IndexedDB on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedItems = await dbService.getAll();
        setItems(storedItems);
      } catch (err) {
        console.error("Failed to load data from IndexedDB", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleAddItem = async (newItem: Omit<MediaItem, 'id' | 'lastUpdated'>) => {
    const item: MediaItem = {
      ...newItem,
      id: crypto.randomUUID(),
      lastUpdated: Date.now()
    };
    
    // Optimistic UI update
    setItems(prev => [item, ...prev]);
    
    // Persist to DB
    try {
      await dbService.add(item);
    } catch (e) {
      console.error("Failed to save item", e);
    }
  };

  const handleEditItem = async (updatedFields: Omit<MediaItem, 'id' | 'lastUpdated'>) => {
    if (!editingItem) return;
    
    const updatedItem = { ...editingItem, ...updatedFields, lastUpdated: Date.now() };
    
    // Optimistic UI update
    setItems(prev => prev.map(item => 
      item.id === editingItem.id ? updatedItem : item
    ));
    setEditingItem(undefined);
    
    // Persist
    await dbService.update(updatedItem);
  };

  const handleDeleteItem = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      // Optimistic UI update
      setItems(prev => prev.filter(item => item.id !== id));
      
      // Persist
      await dbService.delete(id);
    }
  };

  const handleProgressUpdate = async (id: string, newProgress: number) => {
    const itemToUpdate = items.find(i => i.id === id);
    if (!itemToUpdate) return;

    const updatedItem = { ...itemToUpdate, currentProgress: newProgress, lastUpdated: Date.now() };
    
    // Auto-update status
    if (newProgress >= updatedItem.totalProgress && updatedItem.status !== MediaStatus.COMPLETED) {
      updatedItem.status = MediaStatus.COMPLETED;
    } else if (newProgress > 0 && newProgress < updatedItem.totalProgress && updatedItem.status === MediaStatus.BACKLOG) {
      updatedItem.status = MediaStatus.IN_PROGRESS;
    }

    // Optimistic UI update
    setItems(prev => prev.map(item => item.id === id ? updatedItem : item));

    // Persist
    await dbService.update(updatedItem);
  };

  const openEditModal = (item: MediaItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setEditingItem(undefined);
    setIsModalOpen(true);
  };

  // Filter and Sort Logic
  const processedItems = useMemo(() => {
    // 1. Filter
    let result = items.filter(item => {
      const matchesTab = activeTab === 'All' || item.type === activeTab;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch && matchesStatus;
    });

    // 2. Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
        case 'rating':
          cmp = a.rating - b.rating;
          break;
        case 'progress':
          const pctA = a.totalProgress > 0 ? a.currentProgress / a.totalProgress : 0;
          const pctB = b.totalProgress > 0 ? b.currentProgress / b.totalProgress : 0;
          cmp = pctA - pctB;
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
        case 'lastUpdated':
        default:
          cmp = a.lastUpdated - b.lastUpdated;
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [items, activeTab, searchQuery, statusFilter, sortField, sortDirection]);

  // Derived stats for header
  const inProgressCount = items.filter(i => i.status === MediaStatus.IN_PROGRESS).length;
  const completedCount = items.filter(i => i.status === MediaStatus.COMPLETED).length;

  const getGridClass = () => {
    switch(viewMode) {
      case 'list': return 'flex flex-col gap-3';
      case 'grid-sm': return 'grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4';
      case 'grid-lg': return 'grid grid-cols-1 md:grid-cols-2 gap-8';
      case 'grid-md': 
      default: return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="animate-spin text-blue-500" />
          <p>Loading your library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] pb-24 text-slate-200">
      
      {/* Offline Banner */}
      {isOffline && (
        <div className="bg-amber-600/90 backdrop-blur-sm text-white text-center text-xs py-1.5 sticky top-0 z-50 flex items-center justify-center gap-2">
          <WifiOff size={14} />
          <span>You are offline. Tracking works locally, but Search is disabled.</span>
        </div>
      )}

      {/* Header */}
      <header className={`sticky ${isOffline ? 'top-8' : 'top-0'} z-30 bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-800 transition-all duration-300`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                MediaTrack AI
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {inProgressCount} active • {completedCount} completed
              </p>
            </div>
            <button 
              onClick={openAddModal}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 shadow-lg shadow-blue-900/30 transition-all hover:scale-105"
            >
              <Plus size={24} />
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text" 
                placeholder="Search your library..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-slate-500"
              />
            </div>

            {/* Type Filters */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {['All', ...Object.values(MediaType).filter(t => t !== 'All')].map((type) => (
                <button
                  key={type}
                  onClick={() => setActiveTab(type as any)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    activeTab === type 
                      ? 'bg-slate-200 text-slate-900' 
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Toolbar: Status, View, Sort */}
            <div className="flex flex-col sm:flex-row gap-3">
               
               {/* Status Filters */}
               <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {['All', ...Object.values(MediaStatus)].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                        statusFilter === status 
                          ? 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/50' 
                          : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
               </div>

              {/* Controls Divider (Hidden on mobile) */}
              <div className="hidden sm:block h-8 w-px bg-slate-700 shrink-0"></div>

              <div className="flex justify-between sm:justify-end gap-2 items-center flex-1">
                 
                 {/* View Modes */}
                 <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`} title="List View"><List size={14}/></button>
                    <button onClick={() => setViewMode('grid-sm')} className={`p-1.5 rounded ${viewMode === 'grid-sm' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`} title="Small Icons"><Grid2x2 size={14}/></button>
                    <button onClick={() => setViewMode('grid-md')} className={`p-1.5 rounded ${viewMode === 'grid-md' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`} title="Medium Icons"><Grid3x3 size={14}/></button>
                    <button onClick={() => setViewMode('grid-lg')} className={`p-1.5 rounded ${viewMode === 'grid-lg' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`} title="Large Icons"><Maximize2 size={14}/></button>
                 </div>

                 {/* Sort Controls */}
                 <div className="flex gap-2 items-center">
                    <div className="relative">
                        <select 
                          value={sortField} 
                          onChange={(e) => setSortField(e.target.value as SortField)}
                          className="appearance-none bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700 rounded-lg pl-3 pr-8 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                          <option value="lastUpdated">Recent</option>
                          <option value="title">Title</option>
                          <option value="rating">Rating</option>
                          <option value="progress">Progress</option>
                          <option value="type">Type</option>
                        </select>
                        <ArrowUpDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>

                    <button 
                      onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')}
                      className="p-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                      title={sortDirection === 'asc' ? 'Ascending' : 'Descending'}
                    >
                      {sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                    </button>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-8">
        
        {/* Stats Section (only on 'All' tab and if items exist) */}
        {activeTab === 'All' && items.length > 0 && !searchQuery && statusFilter === 'All' && (
          <section className="animate-fade-in">
             <StatsChart items={items} />
          </section>
        )}

        {/* Media Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-300">
              {activeTab === 'All' ? 'Your Library' : `${activeTab}s`}
            </h2>
            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-md">
              {processedItems.length} items
            </span>
          </div>
          
          {processedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-600 text-center">
              <LayoutGrid size={48} strokeWidth={1.5} className="mb-4 opacity-50" />
              <p className="text-lg font-medium mb-1">Nothing here yet</p>
              <p className="text-sm">
                {items.length > 0 ? "No items match your filters." : "Tap the + button to start tracking your media."}
              </p>
            </div>
          ) : (
            <div className={getGridClass()}>
              {processedItems.map(item => (
                <MediaCard 
                  key={item.id} 
                  item={item} 
                  viewMode={viewMode}
                  onEdit={openEditModal} 
                  onDelete={handleDeleteItem}
                  onProgressUpdate={handleProgressUpdate}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <AddEditModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={editingItem ? handleEditItem : handleAddItem}
        initialData={editingItem}
      />
    </div>
  );
};

// Root Rendering
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}

export default App;
