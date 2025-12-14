import React, { useState, useEffect, useMemo, useRef } from 'react';
import { LayoutGrid, Search, WifiOff, Loader2, ArrowUp, ArrowDown, ArrowUpDown, List, Grid3x3, Grid2x2, Maximize2, Plus, BarChart3 } from 'lucide-react';
import { App as CapacitorApp } from '@capacitor/app';
import { MediaItem, MediaType, MediaStatus, SortField, SortDirection, ViewMode, UserProfile, AppTheme } from './types';
import { MediaCard } from './components/MediaCard';
import { AddEditModal } from './components/AddEditModal';
import { SettingsModal } from './components/SettingsModal';
import { StatsChart } from './components/StatsChart';
import { ReviewModal } from './components/ReviewModal';
import { ImageSelectionModal } from './components/ImageSelectionModal';
import { dbService } from './services/db';
import { MEDIA_TYPES_LIST } from './constants';

const DEFAULT_THEME_COLORS = {
  bg: '#0f172a',
  surface: '#1e293b',
  surfaceHover: '#334155',
  border: '#334155',
  text: '#f1f5f9',
  textMuted: '#94a3b8',
  primary: '#2563eb',
  primaryHover: '#1d4ed8',
};

const App: React.FC = () => {
  // User & Theme State
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  // Data State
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
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [showStats, setShowStats] = useState(false);
  
  const [editingItem, setEditingItem] = useState<MediaItem | undefined>(undefined);
  const [reviewingItem, setReviewingItem] = useState<MediaItem | null>(null);
  const [imageModalItem, setImageModalItem] = useState<MediaItem | null>(null); // State for quick image update
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Keep ref of modal states for Back Button Listener
  const modalStateRef = useRef({ isAddModalOpen, isSettingsOpen, isReviewModalOpen, imageModalItem });

  useEffect(() => {
    modalStateRef.current = { isAddModalOpen, isSettingsOpen, isReviewModalOpen, imageModalItem };
  }, [isAddModalOpen, isSettingsOpen, isReviewModalOpen, imageModalItem]);

  // --- INITIALIZATION ---

  // 1. Initialize Users, Theme, and Back Button
  useEffect(() => {
    const initApp = async () => {
      try {
        // DB Init
        const storedUsers = await dbService.getAllUsers();
        if (storedUsers.length === 0) {
          const defaultUser: UserProfile = {
            id: crypto.randomUUID(),
            name: 'My Library',
            themeId: 'default-dark'
          };
          await dbService.saveUser(defaultUser);
          setUsers([defaultUser]);
          setCurrentUser(defaultUser);
        } else {
          setUsers(storedUsers);
          setCurrentUser(storedUsers[0]);
        }
      } catch (e) {
        console.error("Failed to init app:", e);
      }
    };
    initApp();

    // Hardware Back Button Listener
    const backButtonListener = CapacitorApp.addListener('backButton', () => {
        const state = modalStateRef.current;
        if (state.imageModalItem) {
            setImageModalItem(null);
        } else if (state.isReviewModalOpen) {
            setIsReviewModalOpen(false);
        } else if (state.isAddModalOpen) {
            setIsAddModalOpen(false);
        } else if (state.isSettingsOpen) {
            setIsSettingsOpen(false);
        } else {
            CapacitorApp.exitApp();
        }
    });

    return () => {
        backButtonListener.then(handler => handler.remove());
    };
  }, []);

  // 2. Load Data when Current User Changes
  useEffect(() => {
    if (!currentUser) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        const storedItems = await dbService.getAllItems(currentUser.id);
        
        // MIGRATION: Handle legacy items without userId (assign them to current user)
        const itemsToUpdate: MediaItem[] = [];
        const validItems = storedItems.map(item => {
           let needsUpdate = false;
           // Status Migration
           if ((item.status as any) === 'Backlog') { item.status = MediaStatus.WATCH_LATER; needsUpdate = true; }
           if ((item.status as any) === 'In Progress') { item.status = MediaStatus.WATCHING; needsUpdate = true; }
           
           // User Migration
           if (!item.userId) {
             item.userId = currentUser.id;
             needsUpdate = true;
           }
           
           if (needsUpdate) itemsToUpdate.push(item);
           return item;
        });

        if (itemsToUpdate.length > 0) {
          itemsToUpdate.forEach(item => dbService.updateItem(item));
        }

        setItems(validItems);
      } catch (err) {
        console.error("Failed to load user data", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [currentUser?.id]);

  // 3. Apply Theme to CSS Variables
  useEffect(() => {
    if (!currentUser) return;
    
    const root = document.documentElement;
    // Helper to find preset colors if custom is missing
    let colors = currentUser.customTheme?.colors;
    
    if (!colors) {
      if (currentUser.themeId === 'default-dark') colors = DEFAULT_THEME_COLORS;
      else if (currentUser.themeId === 'forest-dark') colors = { ...DEFAULT_THEME_COLORS, bg: '#052e16', surface: '#14532d', primary: '#10b981' }; 
      else colors = DEFAULT_THEME_COLORS;
    }

    if (colors) {
      root.style.setProperty('--bg-color', colors.bg);
      root.style.setProperty('--surface-color', colors.surface);
      root.style.setProperty('--surface-hover-color', colors.surfaceHover);
      root.style.setProperty('--border-color', colors.border);
      root.style.setProperty('--text-color', colors.text);
      root.style.setProperty('--text-muted-color', colors.textMuted);
      root.style.setProperty('--primary-color', colors.primary);
      root.style.setProperty('--primary-hover-color', colors.primaryHover);
    }
  }, [currentUser]);

  // Offline listener
  useEffect(() => {
    const handleStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);


  // --- HANDLERS ---

  const handleSwitchUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const handleCreateUser = async (name: string) => {
    const newUser: UserProfile = {
      id: crypto.randomUUID(),
      name,
      themeId: 'default-dark'
    };
    await dbService.saveUser(newUser);
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
  };

  const handleDeleteUser = async (id: string) => {
    if (users.length <= 1) {
      alert("Cannot delete the only user.");
      return;
    }
    if (confirm("Delete user and all their data?")) {
      await dbService.deleteUser(id);
      const remaining = users.filter(u => u.id !== id);
      setUsers(remaining);
      if (currentUser?.id === id) {
        setCurrentUser(remaining[0]);
      }
    }
  };

  const handleUpdateTheme = async (theme: AppTheme) => {
    if (!currentUser) return;
    const updatedUser = { 
      ...currentUser, 
      themeId: theme.id,
      customTheme: theme.id === 'custom' ? theme : undefined 
    };
    if (theme.id !== 'custom') {
        updatedUser.customTheme = theme;
    }

    setCurrentUser(updatedUser);
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    await dbService.saveUser(updatedUser);
  };

  const handleAddItem = async (newItemData: Omit<MediaItem, 'id' | 'lastUpdated' | 'userId'>) => {
    if (!currentUser) return;
    const item: MediaItem = {
      ...newItemData,
      id: crypto.randomUUID(),
      userId: currentUser.id,
      lastUpdated: Date.now()
    };
    setItems([item, ...items]);
    await dbService.addItem(item);
  };

  const handleImportData = async (importedItems: Partial<MediaItem>[]) => {
    if (!currentUser) throw new Error("No active user profile.");
    
    // Process imported items to ensure they are valid and assigned to current user
    const processedItems: MediaItem[] = importedItems.map(item => ({
      id: crypto.randomUUID(),
      userId: currentUser.id,
      title: item.title || 'Untitled',
      type: item.type || MediaType.OTHER,
      status: item.status || MediaStatus.WATCH_LATER,
      currentProgress: item.currentProgress || 0,
      totalProgress: item.totalProgress || 1,
      unit: item.unit || 'units',
      rating: item.rating || 0,
      summary: item.summary || '',
      review: item.review || '',
      imageUrl: '', 
      lastUpdated: Date.now()
    }));

    // Batch add to DB
    for (const item of processedItems) {
      await dbService.addItem(item);
    }
    
    setItems(prev => [...processedItems, ...prev]);
  };

  const handleEditItem = (item: MediaItem) => {
    setEditingItem(item);
    setIsAddModalOpen(true);
  };

  const handleSaveItem = async (itemData: Omit<MediaItem, 'id' | 'lastUpdated' | 'userId'>) => {
    if (editingItem) {
      const updatedItem = {
        ...editingItem,
        ...itemData,
        lastUpdated: Date.now()
      };
      setItems(items.map(i => i.id === updatedItem.id ? updatedItem : i));
      await dbService.updateItem(updatedItem);
    } else {
      await handleAddItem(itemData);
    }
    setEditingItem(undefined);
  };

  const handleDeleteItem = async (id: string) => {
    // Optimistic Update
    const previousItems = [...items];
    setItems(items.filter(i => i.id !== id));
    setIsAddModalOpen(false); 

    try {
      await dbService.deleteItem(id);
    } catch (error) {
      console.error("Delete failed:", error);
      // Rollback
      setItems(previousItems);
      alert("Failed to delete item.");
    }
  };

  const handleProgressUpdate = async (id: string, newProgress: number) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    // Auto-update status if completed
    let newStatus = item.status;
    if (newProgress >= item.totalProgress && item.status !== MediaStatus.COMPLETED) {
      newStatus = MediaStatus.COMPLETED;
    } else if (newProgress < item.totalProgress && item.status === MediaStatus.COMPLETED) {
      newStatus = MediaStatus.WATCHING;
    } else if (newProgress > 0 && item.status === MediaStatus.WATCH_LATER) {
      newStatus = MediaStatus.WATCHING;
    }

    const updatedItem = { ...item, currentProgress: newProgress, status: newStatus, lastUpdated: Date.now() };
    setItems(items.map(i => i.id === id ? updatedItem : i));
    await dbService.updateItem(updatedItem);
  };

  // Review Handlers
  const handleReview = (item: MediaItem) => {
    setReviewingItem(item);
    setIsReviewModalOpen(true);
  };

  const handleSaveReview = async (id: string, reviewText: string) => {
    const item = items.find(i => i.id === id);
    if (item) {
      const updatedItem = { ...item, review: reviewText, lastUpdated: Date.now() };
      setItems(items.map(i => i.id === id ? updatedItem : i));
      await dbService.updateItem(updatedItem);
    }
  };

  // Image Handlers
  const handleImageEdit = (item: MediaItem) => {
    setImageModalItem(item);
  };

  const handleSaveImage = async (url: string) => {
    if (imageModalItem) {
      const updatedItem = { ...imageModalItem, imageUrl: url, lastUpdated: Date.now() };
      setItems(items.map(i => i.id === imageModalItem.id ? updatedItem : i));
      await dbService.updateItem(updatedItem);
      setImageModalItem(null);
    }
  };

  // --- SORT & FILTER LOGIC ---
  const filteredAndSortedItems = useMemo(() => {
    let result = items;

    // Filter by Tab (Type)
    if (activeTab !== 'All') {
      result = result.filter(i => i.type === activeTab);
    }

    // Filter by Status
    if (statusFilter !== 'All') {
      result = result.filter(i => i.status === statusFilter);
    }

    // Filter by Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i => 
        i.title.toLowerCase().includes(q) || 
        i.type.toLowerCase().includes(q) ||
        i.genres?.some(g => g.toLowerCase().includes(q))
      );
    }

    // Sort
    return result.sort((a, b) => {
      let valA: any;
      let valB: any;

      if (sortField === 'progress') {
          // Progress is a calculation, not a direct field
          valA = (a.currentProgress / (a.totalProgress || 1));
          valB = (b.currentProgress / (b.totalProgress || 1));
      } else {
          // Explicit cast to keyof MediaItem, logic guarantees field exists except for 'progress' which is handled above
          valA = a[sortField as keyof MediaItem];
          valB = b[sortField as keyof MediaItem];
      }

      // Handle undefined/nulls safely
      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [items, activeTab, statusFilter, searchQuery, sortField, sortDirection]);

  // Toggle sort direction
  const toggleSort = () => {
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  // --- RENDER ---

  if (!currentUser) return <div className="min-h-screen bg-background flex items-center justify-center text-text"><Loader2 className="animate-spin mr-2"/> Loading...</div>;

  return (
    <div className="min-h-screen bg-background text-text font-sans transition-colors duration-300 pb-20 md:pb-0">
      
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md border-b border-border shadow-sm pt-[env(safe-area-inset-top)]">
         <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex justify-between items-center mb-3">
               <div className="flex items-center gap-2">
                 <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/20">
                   M
                 </div>
                 <h1 className="text-xl font-bold tracking-tight text-text">MediaTrack <span className="text-primary">AI</span></h1>
               </div>

               <div className="flex items-center gap-2">
                  {isOffline && (
                    <div className="text-amber-500 bg-amber-500/10 px-2 py-1 rounded text-xs font-bold flex items-center gap-1 animate-pulse">
                       <WifiOff size={14} /> <span className="hidden sm:inline">Offline</span>
                    </div>
                  )}
                  
                  <button 
                    onClick={() => setShowStats(!showStats)}
                    className={`p-2 rounded-lg transition-colors ${showStats ? 'bg-primary/10 text-primary' : 'text-text-muted hover:bg-surface hover:text-text'}`}
                    title="Toggle Stats"
                  >
                    <BarChart3 size={20} />
                  </button>

                  <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-purple-500 p-0.5 shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                    title="Settings & Profile"
                  >
                     <div className="w-full h-full rounded-full bg-surface flex items-center justify-center text-xs font-bold text-text">
                        {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
                     </div>
                  </button>
               </div>
            </div>

            {/* Stats Panel */}
            {showStats && (
              <div className="mb-4 animate-fade-in">
                 <StatsChart items={items} />
              </div>
            )}
            
            {/* SEARCH & FILTERS BAR */}
            <div className="space-y-3">
               <div className="flex gap-2">
                 <div className="relative flex-1">
                   <input 
                     type="text" 
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     placeholder="Search library..."
                     className="w-full bg-surface/50 border border-border rounded-lg py-2 pl-9 pr-4 text-sm text-text focus:ring-1 focus:ring-primary outline-none"
                   />
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                 </div>
                 
                 <div className="flex bg-surface/50 border border-border rounded-lg p-0.5">
                    <button 
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text'}`}
                    >
                       <List size={16} />
                    </button>
                    <button 
                      onClick={() => setViewMode('grid-sm')}
                      className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid-sm' ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text'}`}
                    >
                       <Grid3x3 size={16} />
                    </button>
                    <button 
                      onClick={() => setViewMode('grid-md')}
                      className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid-md' ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text'}`}
                    >
                       <Grid2x2 size={16} />
                    </button>
                    <button 
                      onClick={() => setViewMode('grid-lg')}
                      className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid-lg' ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text'}`}
                    >
                       <Maximize2 size={16} />
                    </button>
                 </div>
               </div>

               {/* Type Tabs */}
               <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                  <button 
                    onClick={() => setActiveTab('All')}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'All' ? 'bg-primary text-white' : 'bg-surface border border-border text-text-muted hover:text-text'}`}
                  >
                    All Types
                  </button>
                  {MEDIA_TYPES_LIST.map(type => (
                    <button 
                      key={type}
                      onClick={() => setActiveTab(type)}
                      className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === type ? 'bg-primary text-white' : 'bg-surface border border-border text-text-muted hover:text-text'}`}
                    >
                      {type}
                    </button>
                  ))}
               </div>

               {/* Sort & Status Row */}
               <div className="flex justify-between items-center text-xs text-text-muted">
                  <div className="flex items-center gap-2 overflow-x-auto">
                     <select 
                       value={statusFilter}
                       onChange={(e) => setStatusFilter(e.target.value as MediaStatus | 'All')}
                       className="bg-transparent border-none text-text font-medium focus:ring-0 cursor-pointer"
                     >
                       <option value="All">All Status</option>
                       {Object.values(MediaStatus).map(s => <option key={s} value={s}>{s}</option>)}
                     </select>
                     <div className="w-px h-3 bg-border mx-1"></div>
                     <span className="opacity-70">{filteredAndSortedItems.length} items</span>
                  </div>

                  <div className="flex items-center gap-2">
                     <span className="hidden sm:inline">Sort by:</span>
                     <select 
                       value={sortField}
                       onChange={(e) => setSortField(e.target.value as SortField)}
                       className="bg-transparent border-none text-text font-medium focus:ring-0 cursor-pointer text-right"
                     >
                        <option value="lastUpdated">Recent</option>
                        <option value="title">Title</option>
                        <option value="rating">Rating</option>
                        <option value="progress">Progress</option>
                     </select>
                     <button onClick={toggleSort} className="p-1 hover:text-text">
                        {sortDirection === 'desc' ? <ArrowDown size={14}/> : <ArrowUp size={14}/>}
                     </button>
                  </div>
               </div>
            </div>
         </div>
      </header>

      {/* MEDIA GRID */}
      <main className="max-w-7xl mx-auto px-4 py-6">
         {filteredAndSortedItems.length > 0 ? (
           <div className={`grid gap-4 ${
             viewMode === 'list' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' :
             viewMode === 'grid-sm' ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8' :
             viewMode === 'grid-md' ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5' :
             'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
           }`}>
              {filteredAndSortedItems.map(item => (
                <MediaCard 
                  key={item.id} 
                  item={item} 
                  viewMode={viewMode}
                  onEdit={handleEditItem}
                  onDelete={handleDeleteItem}
                  onProgressUpdate={handleProgressUpdate}
                  onReview={handleReview}
                  onImageEdit={handleImageEdit}
                />
              ))}
           </div>
         ) : (
           <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
             <div className="bg-surface p-4 rounded-full mb-4">
               <LayoutGrid size={48} className="text-text-muted" />
             </div>
             <h3 className="text-lg font-bold text-text mb-2">No items found</h3>
             <p className="text-text-muted max-w-xs">
               {searchQuery ? `No matches for "${searchQuery}"` : "Your library is empty. Add some movies, games, or books to get started!"}
             </p>
             {!searchQuery && (
               <button 
                 onClick={() => { setEditingItem(undefined); setIsAddModalOpen(true); }}
                 className="mt-6 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors"
               >
                 Add First Item
               </button>
             )}
           </div>
         )}
      </main>

      {/* Floating Add Button (Mobile & Desktop) */}
      <button 
        onClick={() => { setEditingItem(undefined); setIsAddModalOpen(true); }}
        className="fixed right-6 z-40 bg-primary hover:bg-primary-hover text-white p-4 rounded-full shadow-lg shadow-primary/30 transition-transform hover:scale-110 active:scale-95"
        style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
      >
        <Plus size={24} />
      </button>

      {/* MODALS */}
      <AddEditModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveItem}
        onDelete={(id) => handleDeleteItem(id)}
        initialData={editingItem}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        users={users}
        currentUser={currentUser}
        items={items}
        onSwitchUser={handleSwitchUser}
        onCreateUser={handleCreateUser}
        onDeleteUser={handleDeleteUser}
        onUpdateTheme={handleUpdateTheme}
        onImportData={handleImportData}
      />

      <ReviewModal 
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSave={handleSaveReview}
        item={reviewingItem}
      />

      {imageModalItem && (
        <ImageSelectionModal 
           isOpen={!!imageModalItem}
           onClose={() => setImageModalItem(null)}
           title={imageModalItem.title}
           type={imageModalItem.type}
           currentImageUrl={imageModalItem.imageUrl}
           onSave={handleSaveImage}
        />
      )}
    </div>
  );
};

export default App;