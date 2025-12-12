
import React, { useState, useEffect } from 'react';
import { X, Save, NotebookPen } from 'lucide-react';
import { MediaItem } from '../types';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, reviewText: string) => void;
  item: MediaItem | null;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, onSave, item }) => {
  const [review, setReview] = useState('');

  useEffect(() => {
    if (item) {
      setReview(item.review || '');
    } else {
      setReview('');
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const handleSave = () => {
    onSave(item.id, review);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface w-full max-w-2xl rounded-2xl border border-border shadow-2xl flex flex-col h-[80vh] md:h-[600px]">
        {/* Header */}
        <div className="p-5 border-b border-border flex justify-between items-center bg-background/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <NotebookPen size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-text truncate max-w-[200px] sm:max-w-md">
                Review: {item.title}
              </h2>
              <p className="text-xs text-text-muted">Write your thoughts, critique, or notes.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text transition-colors p-2 hover:bg-surface-hover rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* Notepad Area */}
        <div className="flex-1 p-0 relative bg-background">
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Start writing your review here..."
            className="w-full h-full p-6 bg-transparent text-text resize-none focus:outline-none text-base leading-relaxed custom-scrollbar font-mono sm:font-sans"
            spellCheck={false}
          />
          {review.length === 0 && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-10">
              <NotebookPen size={120} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border bg-background/50 rounded-b-2xl flex justify-between items-center">
          <div className="text-xs text-text-muted italic">
            {review.length} characters
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-text-muted hover:bg-surface hover:text-text transition-colors font-medium"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-medium shadow-lg shadow-primary/20 transition-all hover:scale-105 flex items-center gap-2"
            >
              <Save size={18} />
              Save Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
