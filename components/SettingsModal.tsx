import React, { useState, useRef } from 'react';
import { X, Check, User, Palette, Database, Download, Trash2, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { UserProfile, AppTheme, MediaItem, MediaType, MediaStatus } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserProfile[];
  currentUser: UserProfile | null;
  items: MediaItem[];
  onSwitchUser: (id: string) => void;
  onCreateUser: (name: string) => void;
  onDeleteUser: (id: string) => void;
  onUpdateTheme: (theme: AppTheme) => void;
  onImportData: (items: Partial<MediaItem>[]) => Promise<void>;
}

const THEME_PRESETS = [
  { id: 'default-dark', name: 'Midnight (Default)', colors: { bg: '#0f172a', surface: '#1e293b', surfaceHover: '#334155', border: '#334155', text: '#f1f5f9', textMuted: '#94a3b8', primary: '#2563eb', primaryHover: '#1d4ed8' } },
  { id: 'forest-dark', name: 'Forest', colors: { bg: '#052e16', surface: '#14532d', surfaceHover: '#166534', border: '#14532d', text: '#f0f9ff', textMuted: '#86efac', primary: '#10b981', primaryHover: '#059669' } },
  { id: 'ocean-dark', name: 'Ocean', colors: { bg: '#0c4a6e', surface: '#075985', surfaceHover: '#0369a1', border: '#075985', text: '#f0f9ff', textMuted: '#7dd3fc', primary: '#0ea5e9', primaryHover: '#0284c7' } },
  { id: 'amethyst-dark', name: 'Amethyst', colors: { bg: '#2e1065', surface: '#4c1d95', surfaceHover: '#5b21b6', border: '#4c1d95', text: '#faf5ff', textMuted: '#d8b4fe', primary: '#8b5cf6', primaryHover: '#7c3aed' } },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen, onClose, users, currentUser, items, onSwitchUser, onCreateUser, onDeleteUser, onUpdateTheme, onImportData
}) => {
  const [activeTab, setActiveTab] = useState<'account' | 'appearance' | 'data'>('account');
  const [newUserName, setNewUserName] = useState('');
  
  // Theme State
  const [customColors, setCustomColors] = useState(currentUser?.customTheme?.colors || THEME_PRESETS[0].colors);
  
  // Import State
  const [importStatus, setImportStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [importMsg, setImportMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // --- CSV LOGIC ---
  const handleExport = () => {
    if (!items.length) {
      alert("Library is empty. Nothing to export.");
      return;
    }
    
    try {
      // Headers
      const headers = ['Title', 'Type', 'Status', 'Current Progress', 'Total Progress', 'Unit', 'Rating', 'Review', 'Summary'];
      
      // Rows
      const rows = items.map(item => {
        // Simple CSV escaping
        const escape = (val: any) => `"${String(val || '').replace(/"/g, '""')}"`;
        
        return [
          escape(item.title),
          item.type,
          item.status,
          item.currentProgress,
          item.totalProgress,
          escape(item.unit),
          item.rating,
          escape(item.review),
          escape(item.summary)
        ].join(',');
      });
      
      const csvContent = [headers.join(','), ...rows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `mediatrack_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
      alert("Failed to generate export file. Please try again.");
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus('loading');
    setImportMsg('Reading file...');

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) throw new Error("File is empty");

        const lines = text.split('\n');
        if (lines.length < 2) throw new Error("Invalid CSV format. Header missing.");

        const importedItems: Partial<MediaItem>[] = [];
        let successCount = 0;

        // Skip header (index 0)
        for (let i = 1; i < lines.length; i++) {
           const line = lines[i].trim();
           if (!line) continue;

           // CSV Parse regex to handle quoted commas
           const row = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cell => cell.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));

           if (row.length < 2) continue;

           // Map columns assuming standard export order
           // Title(0), Type(1), Status(2), Cur(3), Tot(4), Unit(5), Rating(6), Review(7), Summary(8)
           const title = row[0];
           
           // Normalize Type
           let type = MediaType.OTHER;
           if (Object.values(MediaType).includes(row[1] as MediaType)) {
             type = row[1] as MediaType;
           }

           // Normalize Status
           let status = MediaStatus.WATCH_LATER;
           if (Object.values(MediaStatus).includes(row[2] as MediaStatus)) {
             status = row[2] as MediaStatus;
           }

           importedItems.push({
             title: title,
             type: type,
             status: status,
             currentProgress: parseInt(row[3]) || 0,
             totalProgress: parseInt(row[4]) || 1,
             unit: row[5] || 'units',
             rating: parseFloat(row[6]) || 0,
             review: row[7] || '',
             summary: row[8] || ''
           });
           successCount++;
        }

        if (successCount === 0) {
            throw new Error("No valid items found in CSV.");
        }

        await onImportData(importedItems);
        
        setImportStatus('success');
        setImportMsg(`Success! Added ${successCount} items to library.`);
        
        // Reset file input
        if (fileInputRef.current) fileInputRef.current.value = '';

      } catch (err: any) {
        console.error(err);
        setImportStatus('error');
        setImportMsg(err.message || "Failed to parse CSV. Check format.");
      }
    };
    
    reader.onerror = () => {
        setImportStatus('error');
        setImportMsg("Failed to read file.");
    };

    reader.readAsText(file);
  };

  // --- THEME LOGIC ---
  const applyPreset = (preset: typeof THEME_PRESETS[0]) => {
      setCustomColors(preset.colors);
      onUpdateTheme({ id: preset.id, name: preset.name, colors: preset.colors });
  };

  const handleColorChange = (key: keyof typeof customColors, value: string) => {
      const newColors = { ...customColors, [key]: value };
      setCustomColors(newColors);
      onUpdateTheme({ id: 'custom', name: 'Custom Theme', colors: newColors });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
       <div className="bg-surface w-full max-w-4xl rounded-2xl border border-border shadow-2xl flex flex-col h-[80vh] overflow-hidden">
          
          {/* Header */}
          <div className="flex border-b border-border h-full">
              <div className="w-1/4 min-w-[150px] p-5 border-r border-border bg-background/50 hidden md:block">
                  <h2 className="text-xl font-bold text-text mb-6">Settings</h2>
                  <nav className="space-y-2">
                      <button onClick={() => setActiveTab('account')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'account' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-muted hover:bg-surface-hover hover:text-text'}`}>
                          <User size={18} /> Account
                      </button>
                      <button onClick={() => setActiveTab('appearance')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'appearance' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-muted hover:bg-surface-hover hover:text-text'}`}>
                          <Palette size={18} /> Appearance
                      </button>
                      <button onClick={() => setActiveTab('data')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'data' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-muted hover:bg-surface-hover hover:text-text'}`}>
                          <Database size={18} /> Data
                      </button>
                  </nav>
              </div>
              
              <div className="flex-1 flex flex-col bg-background min-w-0">
                  <div className="p-4 border-b border-border flex justify-between md:justify-end items-center shrink-0">
                       {/* Mobile Nav */}
                      <div className="flex md:hidden gap-2">
                        <button onClick={() => setActiveTab('account')} className={`p-2 rounded-lg ${activeTab === 'account' ? 'bg-primary text-white' : 'text-text-muted'}`}><User size={20}/></button>
                        <button onClick={() => setActiveTab('appearance')} className={`p-2 rounded-lg ${activeTab === 'appearance' ? 'bg-primary text-white' : 'text-text-muted'}`}><Palette size={20}/></button>
                        <button onClick={() => setActiveTab('data')} className={`p-2 rounded-lg ${activeTab === 'data' ? 'bg-primary text-white' : 'text-text-muted'}`}><Database size={20}/></button>
                      </div>

                      <button onClick={onClose} className="p-2 text-text-muted hover:text-text hover:bg-surface-hover rounded-full transition-colors">
                          <X size={24} />
                      </button>
                  </div>
                  
                  <div className="p-4 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
                      {/* ACCOUNT TAB */}
                      {activeTab === 'account' && (
                          <div className="space-y-8 animate-fade-in">
                              <section>
                                  <h3 className="text-lg font-bold text-text mb-4">Current Profile</h3>
                                  <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-4">
                                      <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-xl">
                                          {currentUser?.name.charAt(0).toUpperCase()}
                                      </div>
                                      <div>
                                          <div className="font-bold text-text">{currentUser?.name}</div>
                                          <div className="text-xs text-text-muted">User ID: {currentUser?.id.slice(0, 8)}...</div>
                                      </div>
                                  </div>
                              </section>

                              <section>
                                  <h3 className="text-lg font-bold text-text mb-4">Switch Profile</h3>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      {users.map(u => (
                                          <button 
                                            key={u.id}
                                            onClick={() => onSwitchUser(u.id)}
                                            className={`p-4 rounded-xl border text-left transition-all ${u.id === currentUser?.id ? 'border-primary bg-primary/5' : 'border-border bg-surface hover:border-primary/50'}`}
                                          >
                                              <div className="font-bold text-text">{u.name}</div>
                                              {u.id === currentUser?.id && <div className="text-xs text-primary mt-1">Active</div>}
                                          </button>
                                      ))}
                                  </div>
                              </section>

                              <section className="pt-4 border-t border-border">
                                  <h3 className="text-lg font-bold text-text mb-4">Create Profile</h3>
                                  <div className="flex gap-2">
                                      <input 
                                        type="text" 
                                        value={newUserName}
                                        onChange={(e) => setNewUserName(e.target.value)}
                                        placeholder="New User Name"
                                        className="flex-1 bg-surface border border-border rounded-lg px-4 py-2 text-text focus:ring-2 focus:ring-primary outline-none"
                                      />
                                      <button 
                                        onClick={() => { if(newUserName) { onCreateUser(newUserName); setNewUserName(''); } }}
                                        disabled={!newUserName}
                                        className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                      >
                                          Create
                                      </button>
                                  </div>
                              </section>

                              {users.length > 1 && (
                                <section className="pt-4 border-t border-border">
                                    <h3 className="text-lg font-bold text-red-400 mb-4">Danger Zone</h3>
                                    <button 
                                        onClick={() => currentUser && onDeleteUser(currentUser.id)}
                                        className="flex items-center gap-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 px-4 py-2 rounded-lg transition-colors border border-red-400/20"
                                    >
                                        <Trash2 size={18} /> Delete Current User
                                    </button>
                                </section>
                              )}
                          </div>
                      )}

                      {/* APPEARANCE TAB */}
                      {activeTab === 'appearance' && (
                          <div className="space-y-8 animate-fade-in">
                              <section>
                                  <h3 className="text-lg font-bold text-text mb-4">Theme Presets</h3>
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                      {THEME_PRESETS.map(preset => (
                                          <button
                                              key={preset.id}
                                              onClick={() => applyPreset(preset)}
                                              className={`relative group rounded-xl overflow-hidden border-2 transition-all ${currentUser?.themeId === preset.id ? 'border-primary scale-105 shadow-xl' : 'border-transparent hover:border-border scale-100'}`}
                                          >
                                              <div className="h-20 w-full" style={{ backgroundColor: preset.colors.bg }}>
                                                  <div className="h-full w-1/2" style={{ backgroundColor: preset.colors.surface }}></div>
                                              </div>
                                              <div className="p-2 bg-surface text-center">
                                                  <span className="text-xs font-bold text-text">{preset.name}</span>
                                              </div>
                                              {currentUser?.themeId === preset.id && (
                                                  <div className="absolute top-2 right-2 bg-primary text-white rounded-full p-1">
                                                      <Check size={12} />
                                                  </div>
                                              )}
                                          </button>
                                      ))}
                                  </div>
                              </section>

                              <section className="pt-4 border-t border-border">
                                  <h3 className="text-lg font-bold text-text mb-4">Custom Colors</h3>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                      <div className="space-y-4">
                                          <div className="flex items-center justify-between">
                                              <label className="text-sm font-medium text-text-muted">Background</label>
                                              <input type="color" value={customColors.bg} onChange={(e) => handleColorChange('bg', e.target.value)} className="h-8 w-14 rounded cursor-pointer bg-transparent" />
                                          </div>
                                          <div className="flex items-center justify-between">
                                              <label className="text-sm font-medium text-text-muted">Surface (Card)</label>
                                              <input type="color" value={customColors.surface} onChange={(e) => handleColorChange('surface', e.target.value)} className="h-8 w-14 rounded cursor-pointer bg-transparent" />
                                          </div>
                                          <div className="flex items-center justify-between">
                                              <label className="text-sm font-medium text-text-muted">Border</label>
                                              <input type="color" value={customColors.border} onChange={(e) => handleColorChange('border', e.target.value)} className="h-8 w-14 rounded cursor-pointer bg-transparent" />
                                          </div>
                                      </div>
                                      <div className="space-y-4">
                                          <div className="flex items-center justify-between">
                                              <label className="text-sm font-medium text-text-muted">Primary Color</label>
                                              <input type="color" value={customColors.primary} onChange={(e) => handleColorChange('primary', e.target.value)} className="h-8 w-14 rounded cursor-pointer bg-transparent" />
                                          </div>
                                          <div className="flex items-center justify-between">
                                              <label className="text-sm font-medium text-text-muted">Text Color</label>
                                              <input type="color" value={customColors.text} onChange={(e) => handleColorChange('text', e.target.value)} className="h-8 w-14 rounded cursor-pointer bg-transparent" />
                                          </div>
                                      </div>
                                  </div>
                              </section>
                          </div>
                      )}

                      {/* DATA TAB */}
                      {activeTab === 'data' && (
                        <div className="space-y-8 animate-fade-in">
                          <section>
                            <h3 className="text-lg font-bold text-text mb-4">Backup & Restore</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Export */}
                              <div className="p-5 bg-surface border border-border rounded-xl flex flex-col items-start gap-4">
                                <div className="p-3 bg-blue-500/10 rounded-full text-blue-500">
                                  <Download size={24} />
                                </div>
                                <div>
                                  <h4 className="font-bold text-text">Export Library</h4>
                                  <p className="text-xs text-text-muted mt-1">Download your library as a CSV file to backup your data.</p>
                                </div>
                                <button 
                                  onClick={handleExport}
                                  className="mt-auto w-full py-2 bg-surface-hover hover:bg-blue-600/10 hover:text-blue-400 border border-border hover:border-blue-500/50 rounded-lg text-sm font-medium transition-all"
                                >
                                  Download CSV
                                </button>
                              </div>

                              {/* Import */}
                              <div className="p-5 bg-surface border border-border rounded-xl flex flex-col items-start gap-4">
                                <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-500">
                                  <Upload size={24} />
                                </div>
                                <div>
                                  <h4 className="font-bold text-text">Import Library</h4>
                                  <p className="text-xs text-text-muted mt-1">Restore from a previously exported CSV file.</p>
                                </div>
                                <input 
                                  type="file" 
                                  accept=".csv" 
                                  ref={fileInputRef}
                                  onChange={handleImportFile}
                                  className="hidden"
                                />
                                <button 
                                  onClick={() => fileInputRef.current?.click()}
                                  className="mt-auto w-full py-2 bg-surface-hover hover:bg-emerald-600/10 hover:text-emerald-400 border border-border hover:border-emerald-500/50 rounded-lg text-sm font-medium transition-all"
                                >
                                  {importStatus === 'loading' ? 'Importing...' : 'Select File'}
                                </button>
                              </div>
                            </div>
                          </section>

                          {/* Import Status Feedback */}
                          {importStatus !== 'idle' && (
                            <section className={`p-4 rounded-xl border flex items-center gap-3 animate-fade-in ${
                                importStatus === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                importStatus === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                'bg-surface border-border text-text-muted'
                            }`}>
                                {importStatus === 'success' ? <CheckCircle size={20} /> : 
                                 importStatus === 'error' ? <AlertCircle size={20} /> :
                                 <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />}
                                <p className="text-sm font-medium">{importMsg}</p>
                            </section>
                          )}
                        </div>
                      )}
                  </div>
              </div>
          </div>
       </div>
    </div>
  );
};