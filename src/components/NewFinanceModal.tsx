import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TransactionType, FinanceCategory } from '../types';
import { uploadStartupFile } from '../lib/storage';
import { X, DollarSign, TrendingUp, TrendingDown, Calendar, Receipt, FileText } from 'lucide-react';

interface NewFinanceModalProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const NewFinanceModal: React.FC<NewFinanceModalProps> = ({ projectId, isOpen, onClose }) => {
  const { addFinance, currentUser } = useApp();

  const [transactionType, setTransactionType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<FinanceCategory>('payroll');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');

  const formatAmount = (value: string) => {
    const [whole, decimal] = value.replace(/,/g, '').split('.');
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decimal === undefined ? grouped : `${grouped}.${decimal}`;
  };

  const handleAmountChange = (value: string) => {
    const cleaned = value.replace(/[^\d.]/g, '');
    setAmount(formatAmount(cleaned));
  };
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      setReceiptUrl(await uploadStartupFile(projectId, file));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not upload the receipt.');
      setReceiptUrl('');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount.replace(/,/g, ''));
    if (isNaN(parsedAmount) || parsedAmount <= 0 || !description.trim()) return;

    addFinance({
      project_id: projectId,
      transaction_type: transactionType,
      category,
      amount: parsedAmount,
      currency,
      transaction_date: transactionDate,
      description: description.trim(),
      receipt_url: receiptUrl || undefined,
      created_by: currentUser.id,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
      <div className="relative w-full max-w-md glass-dropdown rounded-3xl p-6 shadow-2xl border border-black/10 dark:border-white/15 animate-slide-up">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              transactionType === 'income' ? 'bg-emerald-500/15 text-[#047857] dark:text-[#34D399]' : 'bg-rose-500/15 text-rose-500'
            }`}>
              {transactionType === 'income' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">Record Transaction</h2>
              <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Update startup cash balance & calculate runway</p>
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

        {/* Transaction Type Segmented Toggle */}
        <div className="mt-4 flex p-1 rounded-xl bg-[#F1F1EF] dark:bg-[#262626] border border-[#E7E7E4] dark:border-[#303030]">
          <button
            type="button"
            onClick={() => {
              setTransactionType('income');
              setCategory('investment');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              transactionType === 'income'
                ? 'bg-[#047857] text-slate-950 shadow-sm font-bold'
                : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Capital In (Income)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTransactionType('expense');
              setCategory('payroll');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              transactionType === 'expense'
                ? 'bg-rose-500 text-white shadow-sm font-bold'
                : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Capital Out (Burn)</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Amount & Currency */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Amount *
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  placeholder="e.g., 1,000,000"
                  value={amount}
                  onChange={e => handleAmountChange(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30 font-mono"
                />
                <DollarSign className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30 font-semibold"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="NGN">NGN (₦)</option>
                <option value="CAD">CAD ($)</option>
              </select>
            </div>
          </div>

          {/* Category & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as FinanceCategory)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30 capitalize"
              >
                {transactionType === 'income' ? (
                  <>
                    <option value="investment">Angel / VC Investment</option>
                    <option value="grant">Grant / Non-Dilutive</option>
                    <option value="revenue">Customer Revenue / Sales</option>
                    <option value="founder_capital">Founder Capital In</option>
                    <option value="other">Other Income</option>
                  </>
                ) : (
                  <>
                    <option value="payroll">Payroll & Stipends</option>
                    <option value="cloud_infra">Cloud Infrastructure & DB</option>
                    <option value="tooling">SaaS Software & Tooling</option>
                    <option value="marketing">Marketing & Paid Growth</option>
                    <option value="legal">Legal, Filing & Accounting</option>
                    <option value="other">General Operational Burn</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Transaction Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={transactionDate}
                  onChange={e => setTransactionDate(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                />
                <Calendar className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
              Description / Payee / Source *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Lead Angel SAFE Wire, AWS Server hosting bill"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
            />
          </div>

          {/* Receipt attachment */}
          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
              Receipt or Invoice Attachment (optional)
            </label>
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-trackaa-green/60 bg-[#F1F1EF] dark:bg-[#262626] cursor-pointer text-xs text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#047857] dark:text-[#34D399] transition-all">
              <Receipt className="w-4 h-4" />
              <span>{receiptUrl ? 'Receipt attached' : 'Upload invoice or wire receipt'}</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleReceiptUpload}
                className="hidden"
              />
            </label>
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
              {uploading ? 'Uploading…' : `Log ${transactionType === 'income' ? 'Income' : 'Expense'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
