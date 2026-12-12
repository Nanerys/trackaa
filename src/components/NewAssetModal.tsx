import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AssetCategory, AssetType } from '../types';
import { uploadStartupFile } from '../lib/storage';
import { X, FolderLock, Upload, Link as LinkIcon, FileText, Tag } from 'lucide-react';

interface NewAssetModalProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const NewAssetModal: React.FC<NewAssetModalProps> = ({ projectId, isOpen, onClose }) => {
  const { addAsset, currentUser, profiles } = useApp();

  const [assetType, setAssetType] = useState<AssetType>('file');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AssetCategory>('pitch_deck');
  const [externalUrl, setExternalUrl] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState<number | undefined>(undefined);
  const [fileExtension, setFileExtension] = useState<string | undefined>(undefined);
  const [tagsInput, setTagsInput] = useState('');
  const [visibleTo, setVisibleTo] = useState<'team' | 'selected'>('team');
  const [allowedMembers, setAllowedMembers] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileSize(file.size);
    setFileExtension(file.name.split('.').pop()?.toUpperCase() || 'FILE');
    setUploadError('');
    setUploading(true);
    try {
      setFileUrl(await uploadStartupFile(projectId, file));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not upload the file.');
      setFileUrl('');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    addAsset({
      project_id: projectId,
      title: title.trim(),
      category,
      asset_type: assetType,
      file_url: assetType === 'file' ? fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' : undefined,
      external_url: assetType === 'link' ? externalUrl.trim() : undefined,
      file_size: fileSize,
      file_extension: fileExtension,
      tags: tags.length > 0 ? tags : undefined,
      created_by: currentUser.id,
      visible_to: visibleTo,
      allowed_member_ids: visibleTo === 'selected' ? allowedMembers : undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
      <div className="relative w-full max-w-md glass-dropdown rounded-3xl p-6 shadow-2xl border border-black/10 dark:border-white/15 animate-slide-up">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
              <FolderLock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">Store in Assets Vault</h2>
              <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Preserve critical startup artifacts & documents</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#5F5E5B] dark:text-[#9B9B99] hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Type Toggle: File vs External Link */}
        <div className="mt-4 flex p-1 rounded-xl bg-[#F1F1EF] dark:bg-[#262626] border border-[#E7E7E4] dark:border-[#303030]">
          <button
            type="button"
            onClick={() => setAssetType('file')}
            className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              assetType === 'file'
                ? 'bg-white dark:bg-white/15 text-[#191919] dark:text-white shadow-sm'
                : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Document</span>
          </button>
          <button
            type="button"
            onClick={() => setAssetType('link')}
            className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              assetType === 'link'
                ? 'bg-white dark:bg-white/15 text-[#191919] dark:text-white shadow-sm'
                : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>External Link</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
              Asset Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Pitch Deck Oct 2026, SAFE Agreement, Figma Mockup"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
              Asset Category
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as AssetCategory)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
            >
              <option value="pitch_deck">Pitch Deck & Investor Materials</option>
              <option value="legal">Legal & Compliance (SAFE, Incorporation)</option>
              <option value="brand">Brand, Logos & Design Kit</option>
              <option value="product">Product Specs, PRDs & Architecture</option>
              <option value="links">Essential Hyperlinks & Hubs</option>
              <option value="other">Other Documents</option>
            </select>
          </div>

          {assetType === 'file' ? (
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Select File (PDF, PNG, SVG, ZIP, DOCX)
              </label>
              <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-trackaa-green/60 bg-[#F1F1EF] dark:bg-[#262626] cursor-pointer text-center">
                <Upload className="w-5 h-5 text-[#5F5E5B] dark:text-[#9B9B99] mb-1" />
                <span className="text-xs font-medium text-[#37352F] dark:text-[#C4C4C2]">
                  {fileName ? fileName : 'Choose a file or drop here'}
                </span>
                <span className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-0.5">Up to 25MB</span>
                <input
                  type="file"
                  onChange={handleFilePick}
                  className="hidden"
                />
              </label>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Resource Destination URL *
              </label>
              <div className="relative">
                <input
                  type="url"
                  required
                  placeholder="https://notion.so/..., https://figma.com/..."
                  value={externalUrl}
                  onChange={e => setExternalUrl(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                />
                <LinkIcon className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-2.5 top-2.5" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
              Tags (comma separated)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g., SAFE, Seed, Delaware, Design"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
              />
              <Tag className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-2.5 top-2.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1.5">
              Who can see this
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleTo('team')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  visibleTo === 'team'
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border-[#C9E5DA]'
                    : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                }`}
              >
                Whole team
              </button>
              <button
                type="button"
                onClick={() => setVisibleTo('selected')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  visibleTo === 'selected'
                    ? 'navy-soft text-[#2F4D7A] dark:text-[#A8C0E0] border-[#CBD6E6]'
                    : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                }`}
              >
                Selected people
              </button>
            </div>
            {visibleTo === 'selected' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profiles.filter(p => p.id !== currentUser.id).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setAllowedMembers(prev =>
                        prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id]
                      )
                    }
                    className={`px-2 py-1 rounded-md text-[10px] font-medium border ${
                      allowedMembers.includes(p.id)
                        ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                        : 'bg-white dark:bg-[#202020] text-[#5F5E5B] dark:text-[#B8B8B6] border-[#E7E7E4] dark:border-[#303030]'
                    }`}
                  >
                    @{p.full_name.split(' ')[0]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {uploadError && <p className="mt-3 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">{uploadError}</p>}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-4 py-1.5 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-colors disabled:opacity-60"
            >
              {uploading ? 'Uploading…' : 'Save Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
