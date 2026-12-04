import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AssetCategory, StartupAsset } from '../types';
import { X, FolderLock, Check } from 'lucide-react';

interface EditAssetModalProps {
  asset: StartupAsset | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditAssetModal: React.FC<EditAssetModalProps> = ({ asset, isOpen, onClose }) => {
  const { updateAsset, profiles, currentUser } = useApp();
  const [title, setTitle] = useState(asset?.title || '');
  const [category, setCategory] = useState<AssetCategory>(asset?.category || 'pitch_deck');
  const [tags, setTags] = useState((asset?.tags || []).join(', '));
  const [externalUrl, setExternalUrl] = useState(asset?.external_url || '');
  const [visibleTo, setVisibleTo] = useState<'team' | 'selected'>(asset?.visible_to || 'team');
  const [allowed, setAllowed] = useState<string[]>(asset?.allowed_member_ids || []);

  if (!isOpen || !asset) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    updateAsset(asset.id, {
      title: title.trim(),
      category,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      external_url: externalUrl.trim() || undefined,
      visible_to: visibleTo,
      allowed_member_ids: visibleTo === 'selected' ? allowed : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
      <div className="relative w-full max-w-md glass-dropdown p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] flex items-center justify-center">
              <FolderLock className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-[#191919] dark:text-white">Edit asset</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[#5F5E5B] hover:text-[#191919]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} className="field w-full px-3 py-2 text-xs" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value as AssetCategory)} className="field w-full px-3 py-2 text-xs">
                {(['pitch_deck', 'legal', 'brand', 'product', 'links', 'other'] as AssetCategory[]).map(c => (
                  <option key={c} value={c}>{c.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Tags</label>
              <input value={tags} onChange={e => setTags(e.target.value)} placeholder="comma separated" className="field w-full px-3 py-2 text-xs" />
            </div>
          </div>

          {asset.asset_type === 'link' && (
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Link URL</label>
              <input value={externalUrl} onChange={e => setExternalUrl(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Who can see this</span>
            <div className="flex items-center gap-2">
              {(['team', 'selected'] as const).map(option => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setVisibleTo(option)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    visibleTo === option
                      ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border-[#C9E5DA]'
                      : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                  }`}
                >
                  {option === 'team' ? 'Whole team' : 'Selected people'}
                </button>
              ))}
            </div>
            {visibleTo === 'selected' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profiles.filter(p => p.id !== currentUser.id).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAllowed(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id])}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border ${
                      allowed.includes(p.id)
                        ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                        : 'border-[#E7E7E4] text-[#5F5E5B]'
                    }`}
                  >
                    @{p.full_name.split(' ')[0]}
                    {allowed.includes(p.id) && <Check className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
            <button type="button" onClick={onClose} className="px-3.5 py-1.5 text-xs text-[#5F5E5B] hover:text-[#191919]">Cancel</button>
            <button type="submit" className="btn-press px-4 py-1.5 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};
