import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Upload, Save, Image as ImageIcon } from 'lucide-react';

interface ImageSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: string;
  currentImageUrl?: string;
  onSave: (url: string) => void;
}

export const ImageSelectionModal: React.FC<ImageSelectionModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  type, 
  currentImageUrl, 
  onSave 
}) => {
  const [url, setUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setUrl(currentImageUrl || '');
    }
  }, [isOpen, currentImageUrl]);

  const handleGoogleImageSearch = () => {
    const query = `${title || ''} ${type || ''} cover art`;
    window.open(`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`, '_blank');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (limit to ~2MB to prevent DB issues)
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please select an image under 2MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(url);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-border flex justify-between items-center bg-background/50">
          <h3 className="text-lg font-bold text-text flex items-center gap-2">
            <ImageIcon size={20} className="text-primary"/> Select Image
          </h3>
          <button onClick={onClose} className="text-text-muted hover:text-text p-1 hover:bg-surface-hover rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Actions */}
          <div className="space-y-3">
            <p className="text-xs text-text-muted uppercase font-bold tracking-wider">1. Find Image</p>
            <button 
              type="button"
              onClick={handleGoogleImageSearch}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-background hover:bg-surface-hover border border-border hover:border-primary/50 transition-all text-text text-sm font-medium group"
            >
              <div className="p-2 bg-primary/10 rounded-full text-primary group-hover:scale-110 transition-transform">
                <Search size={18} />
              </div>
              <div className="text-left">
                <div className="font-semibold">Search Google Images</div>
                <div className="text-xs text-text-muted">Open new tab to find cover art</div>
              </div>
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileSelect}
            />
            
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-background hover:bg-surface-hover border border-border hover:border-primary/50 transition-all text-text text-sm font-medium group"
            >
              <div className="p-2 bg-emerald-500/10 rounded-full text-emerald-500 group-hover:scale-110 transition-transform">
                <Upload size={18} />
              </div>
              <div className="text-left">
                <div className="font-semibold">Upload from Device</div>
                <div className="text-xs text-text-muted">Choose a local image file</div>
              </div>
            </button>
          </div>

          <div className="h-px bg-border w-full"></div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="space-y-4">
             <div className="space-y-2">
                <p className="text-xs text-text-muted uppercase font-bold tracking-wider">2. Verify / Paste URL</p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Image URL or Base64 data..."
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-text text-sm focus:ring-2 focus:ring-primary outline-none"
                    autoFocus
                  />
                </div>
             </div>

             {/* Preview */}
             {url && (
               <div className="w-full aspect-video sm:aspect-[2/1] bg-black/20 rounded-lg overflow-hidden border border-border relative group">
                  <img 
                    src={url} 
                    alt="Preview" 
                    className="w-full h-full object-contain"
                    onError={(e) => (e.currentTarget.style.display = 'none')} 
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-text-muted text-xs pointer-events-none -z-10">
                    Loading preview...
                  </div>
               </div>
             )}

             <button 
                type="submit"
                className="w-full py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-medium shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Save Image
              </button>
          </form>
        </div>
      </div>
    </div>
  );
};