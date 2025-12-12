import React, { useState } from 'react';
import { Edit2, Trash2, Plus, Minus, NotebookPen, AlignLeft, MessageSquareText, Image as ImageIcon, Tag } from 'lucide-react';
import { MediaItem, MediaType, MediaStatus, ViewMode } from '../types';
import { PLACEHOLDERS } from '../constants';

interface MediaCardProps {
  item: MediaItem;
  viewMode: ViewMode;
  onEdit: (item: MediaItem) => void;
  onDelete: (id: string) => void;
  onProgressUpdate: (id: string, newProgress: number) => void;
  onReview: (item: MediaItem) => void;
  onImageEdit: (item: MediaItem) => void;
}

export const MediaCard: React.FC<MediaCardProps> = ({ item, viewMode, onEdit, onDelete, onProgressUpdate, onReview, onImageEdit }) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'review'>('summary');

  const percentage = Math.min(100, Math.max(0, (item.currentProgress / item.totalProgress) * 100));
  const hasReview = item.review && item.review.trim().length > 0;
  
  const getStatusColor = (status: MediaStatus) => {
    switch (status) {
      case MediaStatus.COMPLETED: return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case MediaStatus.WATCHING: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case MediaStatus.ON_HOLD: return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case MediaStatus.WATCH_LATER: return 'text-text-muted bg-text-muted/10 border-text-muted/20';
      default: return 'text-text-muted bg-text-muted/10 border-text-muted/20';
    }
  };

  const increment = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.currentProgress < item.totalProgress) {
      onProgressUpdate(item.id, item.currentProgress + 1);
    }
  };

  const decrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.currentProgress > 0) {
      onProgressUpdate(item.id, item.currentProgress - 1);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(item);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(item.id);
  };

  const handleReview = (e: React.MouseEvent) => {
    e.stopPropagation();
    onReview(item);
  };

  const handleImageEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageEdit(item);
  };

  const isList = viewMode === 'list';
  const isSmall = viewMode === 'grid-sm';
  const isLarge = viewMode === 'grid-lg';

  const displayType = item.type === MediaType.OTHER && item.customTypeName ? item.customTypeName : item.type;
  const statusColorClass = getStatusColor(item.status);

  // --- LIST VIEW ---
  if (isList) {
    return (
      <div className="group bg-surface rounded-lg overflow-hidden shadow-md border border-border flex hover:bg-surface-hover transition-colors h-32 relative">
        <div className="w-20 sm:w-24 shrink-0 h-full relative">
          <img 
            src={item.imageUrl || PLACEHOLDERS[item.type] || PLACEHOLDERS.DEFAULT} 
            alt={item.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
        </div>

        <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
          <div className="flex justify-between items-start">
             <div className="min-w-0 flex-1 mr-2">
                <div className="flex items-center gap-2 mb-1">
                   <h3 className="text-base font-bold text-text truncate">{item.title}</h3>
                   <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border ${statusColorClass.replace('bg-', 'bg-opacity-20 ')}`}>
                    {displayType}
                   </span>
                </div>
                
                {/* Genres & Fields Row */}
                <div className="flex flex-wrap gap-2 mb-1">
                    {item.genres && item.genres.length > 0 && (
                        <div className="flex items-center gap-1">
                            {item.genres.slice(0, 3).map(g => (
                                <span key={g} className="text-[10px] text-text-muted border border-border px-1 rounded flex items-center gap-0.5">
                                    <Tag size={8} /> {g}
                                </span>
                            ))}
                        </div>
                    )}
                    {item.customFields && item.customFields.length > 0 && (
                        <>
                           {item.customFields.slice(0, 2).map(f => (
                             <span key={f.id} className="text-[10px] text-text-muted bg-background/50 px-1.5 rounded">
                               {f.name}: <span className="text-text">{f.value}</span>
                             </span>
                           ))}
                        </>
                    )}
                </div>

                {hasReview && (
                   <p className="text-[10px] text-text-muted line-clamp-1 italic opacity-70">
                     "<span className="text-primary">Review:</span> {item.review}"
                   </p>
                )}
             </div>
             
             {item.rating > 0 && (
                <div className="flex shrink-0 items-center gap-1 text-yellow-400 font-bold text-xs bg-background/50 px-1.5 py-0.5 rounded">
                  ★ {item.rating}
                </div>
             )}
          </div>

          <div className="flex items-end justify-between gap-4">
             <div className="flex-1 max-w-md">
                <div className="flex justify-between text-[10px] text-text-muted mb-1">
                   <span>Progress</span>
                   <span>{item.currentProgress} / {item.totalProgress} {item.unit}</span>
                </div>
                <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      item.status === MediaStatus.COMPLETED ? 'bg-emerald-500' : 'bg-primary'
                    }`} 
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
             </div>

             <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {item.status !== MediaStatus.COMPLETED && (
                  <>
                    <button type="button" onClick={decrement} className="p-1 hover:bg-background rounded text-text-muted hover:text-text"><Minus size={14} /></button>
                    <button type="button" onClick={increment} className="p-1 hover:bg-background rounded text-text-muted hover:text-text"><Plus size={14} /></button>
                  </>
                )}
                <div className="h-4 w-px bg-background mx-1"></div>
                <button 
                  type="button"
                  onClick={handleReview} 
                  className={`p-1 hover:bg-background rounded ${hasReview ? 'text-primary' : 'text-text-muted hover:text-primary'}`}
                  title="Write Review"
                >
                  <NotebookPen size={14} fill={hasReview ? "currentColor" : "none"} fillOpacity={0.3} />
                </button>
                <button 
                  type="button"
                  onClick={handleImageEdit} 
                  className="p-1 hover:bg-background rounded text-text-muted hover:text-text"
                  title="Change Image"
                >
                  <ImageIcon size={14} />
                </button>
                <button type="button" onClick={handleEdit} className="p-1 hover:bg-background rounded text-primary"><Edit2 size={14} /></button>
                <button type="button" onClick={handleDelete} className="p-1 hover:bg-background rounded text-red-400"><Trash2 size={14} /></button>
             </div>
          </div>
        </div>
      </div>
    );
  }

  // --- GRID VIEWS ---
  return (
    <div className={`bg-surface rounded-xl overflow-hidden shadow-lg border border-border flex flex-col transition-transform hover:scale-[1.02] duration-200 ${isSmall ? 'text-sm' : ''}`}>
      <div className={`relative w-full overflow-hidden group ${isSmall ? 'h-32' : isLarge ? 'h-56' : 'h-40'} shrink-0`}>
        <img 
          src={item.imageUrl || PLACEHOLDERS[item.type] || PLACEHOLDERS.DEFAULT} 
          alt={item.title} 
          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-80" />
        
        {/* SMALL GRID: Progress Buttons Overlay */}
        {isSmall && item.status !== MediaStatus.COMPLETED && (
           <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity z-20">
              <button 
                type="button"
                onClick={decrement} 
                className="p-1.5 bg-black/50 hover:bg-primary text-white rounded-full backdrop-blur-md transition-all hover:scale-110 shadow-lg"
                title="Decrease"
              >
                <Minus size={20} />
              </button>
              <button 
                type="button"
                onClick={increment} 
                className="p-1.5 bg-black/50 hover:bg-primary text-white rounded-full backdrop-blur-md transition-all hover:scale-110 shadow-lg"
                title="Increase"
              >
                <Plus size={20} />
              </button>
           </div>
        )}

        {/* SMALL GRID: Bottom Progress Bar */}
        {isSmall && (
             <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/50 z-10">
               <div 
                 className={`h-full ${item.status === MediaStatus.COMPLETED ? 'bg-emerald-500' : 'bg-primary'}`} 
                 style={{ width: `${percentage}%` }}
               />
             </div>
        )}

        <div className={`absolute left-3 right-3 ${isSmall ? 'bottom-2' : 'bottom-3'}`}>
          <div className="flex justify-between items-end">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-1 mb-1.5">
                <span className={`text-[10px] font-bold uppercase tracking-wider backdrop-blur-md px-2 py-0.5 rounded border ${statusColorClass}`}>
                    {displayType}
                </span>
                {!isSmall && item.genres && item.genres.slice(0, 2).map(g => (
                    <span key={g} className="text-[10px] backdrop-blur-md bg-black/40 text-white/90 border border-white/10 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        {g}
                    </span>
                ))}
              </div>
              <h3 className={`${isSmall ? 'text-sm' : isLarge ? 'text-2xl' : 'text-lg'} font-bold text-white leading-tight drop-shadow-md truncate pr-2`}>{item.title}</h3>
            </div>
            {!isSmall && item.rating > 0 && (
              <div className="flex bg-black/60 px-2 py-1 rounded-md backdrop-blur-sm text-yellow-400 font-bold text-sm shrink-0">
                ★ {item.rating}
              </div>
            )}
          </div>
        </div>
        
        {/* Top Right Actions */}
        {!isSmall ? (
          <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
             <button 
              type="button"
              onClick={handleReview} 
              className={`p-2 bg-black/60 rounded-full hover:bg-background backdrop-blur-sm ${hasReview ? 'text-primary' : 'text-text-muted hover:text-text'}`}
              title="Review"
             >
              <NotebookPen size={14} fill={hasReview ? "currentColor" : "none"} />
            </button>
            <button 
              type="button"
              onClick={handleImageEdit} 
              className="p-2 bg-black/60 text-text-muted rounded-full hover:bg-background hover:text-text backdrop-blur-sm"
              title="Change Image"
            >
              <ImageIcon size={14} />
            </button>
            <button type="button" onClick={handleEdit} className="p-2 bg-black/60 text-text-muted rounded-full hover:bg-background hover:text-text backdrop-blur-sm">
              <Edit2 size={14} />
            </button>
            <button type="button" onClick={handleDelete} className="p-2 bg-black/60 text-red-400 rounded-full hover:bg-red-900/50 hover:text-red-200 backdrop-blur-sm">
              <Trash2 size={14} />
            </button>
          </div>
        ) : (
          /* Mobile/Small View Actions - Now includes Delete */
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <button type="button" onClick={handleEdit} className="p-1.5 bg-black/60 text-white rounded-full hover:bg-primary backdrop-blur-sm">
                    <Edit2 size={12} />
                </button>
                <button type="button" onClick={handleDelete} className="p-1.5 bg-black/60 text-red-400 rounded-full hover:bg-red-900/50 hover:text-red-200 backdrop-blur-sm">
                    <Trash2 size={12} />
                </button>
            </div>
        )}
      </div>

      {/* BODY CONTENT (For Medium/Large views) */}
      {!isSmall && (
        <div className="flex flex-col flex-1 bg-surface border-t border-border/50">
          {/* Tabs */}
          <div className="flex border-b border-border/50">
            <button 
               type="button"
               onClick={(e) => { e.preventDefault(); e.stopPropagation(); setActiveTab('summary'); }}
               className={`flex-1 py-2 text-xs font-medium flex items-center justify-center gap-2 transition-colors relative ${activeTab === 'summary' ? 'text-primary bg-surface-hover/30' : 'text-text-muted hover:text-text hover:bg-surface-hover'}`}
            >
               <AlignLeft size={14} /> Summary
               {activeTab === 'summary' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
            </button>
            <div className="w-px bg-border/50"></div>
            <button 
               type="button"
               onClick={(e) => { e.preventDefault(); e.stopPropagation(); setActiveTab('review'); }}
               className={`flex-1 py-2 text-xs font-medium flex items-center justify-center gap-2 transition-colors relative ${activeTab === 'review' ? 'text-primary bg-surface-hover/30' : 'text-text-muted hover:text-text hover:bg-surface-hover'}`}
            >
               <MessageSquareText size={14} /> Review
               {activeTab === 'review' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
            </button>
          </div>

          {/* Content Area */}
          <div className="p-3 flex-1 overflow-y-auto custom-scrollbar text-xs text-text-muted h-[100px] min-h-[100px]">
             {activeTab === 'summary' ? (
                item.summary ? (
                    <p className="leading-relaxed">{item.summary}</p>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-40">
                        <p>No summary available</p>
                    </div>
                )
             ) : (
                item.review ? (
                    <div onClick={handleReview} className="cursor-pointer hover:text-text transition-colors h-full">
                       <p className="leading-relaxed whitespace-pre-wrap font-medium">"{item.review}"</p>
                    </div>
                ) : (
                    <button 
                        type="button"
                        onClick={handleReview}
                        className="w-full h-full border border-dashed border-border rounded-lg flex flex-col items-center justify-center text-text-muted hover:border-primary hover:text-primary transition-all opacity-60 hover:opacity-100"
                    >
                        <NotebookPen size={20} className="mb-1" />
                        <span>Write a review</span>
                    </button>
                )
             )}
          </div>
        </div>
      )}
    </div>
  );
};