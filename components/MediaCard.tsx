
import React from 'react';
import { Edit2, Trash2, Plus, Minus } from 'lucide-react';
import { MediaItem, MediaStatus, ViewMode } from '../types';
import { PLACEHOLDERS } from '../constants';

interface MediaCardProps {
  item: MediaItem;
  viewMode: ViewMode;
  onEdit: (item: MediaItem) => void;
  onDelete: (id: string) => void;
  onProgressUpdate: (id: string, newProgress: number) => void;
}

export const MediaCard: React.FC<MediaCardProps> = ({ item, viewMode, onEdit, onDelete, onProgressUpdate }) => {
  const percentage = Math.min(100, Math.max(0, (item.currentProgress / item.totalProgress) * 100));
  
  const getStatusColor = (status: MediaStatus) => {
    switch (status) {
      case MediaStatus.COMPLETED: return 'text-emerald-400';
      case MediaStatus.IN_PROGRESS: return 'text-amber-400';
      default: return 'text-blue-400';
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

  const isList = viewMode === 'list';
  const isSmall = viewMode === 'grid-sm';
  const isLarge = viewMode === 'grid-lg';

  // --- LIST VIEW ---
  if (isList) {
    return (
      <div className="group bg-slate-800 rounded-lg overflow-hidden shadow-md border border-slate-700 flex hover:bg-slate-750 transition-colors h-28 relative">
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
             <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                   <h3 className="text-base font-bold text-slate-100 truncate">{item.title}</h3>
                   <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-900/50 ${getStatusColor(item.status)}`}>
                    {item.type}
                   </span>
                </div>
                {/* Custom Fields in List View - limit to 2 */}
                {item.customFields && item.customFields.length > 0 && (
                   <div className="flex flex-wrap gap-2 mb-1">
                      {item.customFields.slice(0, 2).map(f => (
                        <span key={f.id} className="text-[10px] text-slate-400 bg-slate-900/30 px-1.5 rounded">
                          {f.name}: <span className="text-slate-300">{f.value}</span>
                        </span>
                      ))}
                   </div>
                )}
             </div>
             
             {item.rating > 0 && (
                <div className="flex shrink-0 items-center gap-1 text-yellow-400 font-bold text-xs bg-slate-900/50 px-1.5 py-0.5 rounded">
                  ★ {item.rating}
                </div>
             )}
          </div>

          <div className="flex items-end justify-between gap-4">
             <div className="flex-1 max-w-md">
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                   <span>Progress</span>
                   <span>{item.currentProgress} / {item.totalProgress} {item.unit}</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      item.status === MediaStatus.COMPLETED ? 'bg-emerald-500' : 'bg-blue-500'
                    }`} 
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
             </div>

             <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {item.status !== MediaStatus.COMPLETED && (
                  <>
                    <button onClick={decrement} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white"><Minus size={14} /></button>
                    <button onClick={increment} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white"><Plus size={14} /></button>
                  </>
                )}
                <div className="h-4 w-px bg-slate-700 mx-1"></div>
                <button onClick={() => onEdit(item)} className="p-1 hover:bg-slate-700 rounded text-blue-400"><Edit2 size={14} /></button>
                <button onClick={() => onDelete(item.id)} className="p-1 hover:bg-slate-700 rounded text-red-400"><Trash2 size={14} /></button>
             </div>
          </div>
        </div>
      </div>
    );
  }

  // --- GRID VIEWS ---
  return (
    <div className={`bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 flex flex-col transition-transform hover:scale-[1.02] duration-200 ${isSmall ? 'text-sm' : ''}`}>
      <div className={`relative w-full overflow-hidden group ${isSmall ? 'h-32' : isLarge ? 'h-64' : 'h-48'}`}>
        <img 
          src={item.imageUrl || PLACEHOLDERS[item.type] || PLACEHOLDERS.DEFAULT} 
          alt={item.title} 
          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-80" />
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex justify-between items-end">
            <div className="min-w-0">
              <span className={`text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 px-2 py-1 rounded-md backdrop-blur-sm ${getStatusColor(item.status)}`}>
                {item.type}
              </span>
              <h3 className={`${isSmall ? 'text-sm' : isLarge ? 'text-2xl' : 'text-xl'} font-bold text-white mt-2 leading-tight drop-shadow-md truncate pr-2`}>{item.title}</h3>
            </div>
            {!isSmall && item.rating > 0 && (
              <div className="flex bg-slate-900/80 px-2 py-1 rounded-md backdrop-blur-sm text-yellow-400 font-bold text-sm shrink-0">
                ★ {item.rating}
              </div>
            )}
          </div>
        </div>
        
        <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(item)} className="p-2 bg-slate-900/80 text-slate-300 rounded-full hover:bg-slate-700 hover:text-white backdrop-blur-sm">
            <Edit2 size={14} />
          </button>
          <button onClick={() => onDelete(item.id)} className="p-2 bg-slate-900/80 text-red-400 rounded-full hover:bg-red-900/50 hover:text-red-200 backdrop-blur-sm">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className={`${isSmall ? 'p-3' : 'p-4'} flex-1 flex flex-col justify-between`}>
        {/* Custom Fields - Show only in Medium/Large */}
        {!isSmall && item.customFields && item.customFields.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {item.customFields.slice(0, 3).map(f => (
                <span key={f.id} className="text-[10px] text-slate-300 bg-slate-700/50 px-1.5 py-0.5 rounded border border-slate-700">
                  {f.name}: {f.value}
                </span>
              ))}
            </div>
        )}

        {!isSmall && item.summary && (
          <p className="text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed">
            {item.summary}
          </p>
        )}

        <div className="space-y-3">
          <div className="flex justify-between text-xs text-slate-400 font-medium">
            <span>Progress</span>
            <span>{item.currentProgress} / {item.totalProgress} {!isSmall && item.unit}</span>
          </div>
          
          <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
            <div 
              className={`h-2.5 rounded-full transition-all duration-500 ${
                item.status === MediaStatus.COMPLETED ? 'bg-emerald-500' : 'bg-blue-500'
              }`} 
              style={{ width: `${percentage}%` }}
            ></div>
          </div>

          {item.status !== MediaStatus.COMPLETED && (
            <div className="flex items-center justify-between pt-2">
              {!isSmall && (
                <span className={`text-xs ${getStatusColor(item.status)} font-medium`}>
                    {percentage.toFixed(0)}%
                </span>
              )}
              <div className={`flex items-center gap-3 ${isSmall ? 'w-full justify-between' : ''}`}>
                 <button 
                  onClick={decrement}
                  disabled={item.currentProgress <= 0}
                  className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded disabled:opacity-30 transition-colors"
                >
                  <Minus size={18} />
                </button>
                <button 
                  onClick={increment}
                  disabled={item.currentProgress >= item.totalProgress}
                  className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded disabled:opacity-30 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
