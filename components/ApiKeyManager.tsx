
import React, { useState } from 'react';
import { ApiAccount } from '../types';

interface ApiKeyManagerProps {
  accounts: ApiAccount[];
  activeAccountId: string | null;
  onAddAccount: (name: string, key: string) => void;
  onDeleteAccount: (id: string) => void;
  onSelectAccount: (id: string) => void;
  onClose: () => void;
}

const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ 
  accounts, 
  activeAccountId, 
  onAddAccount, 
  onDeleteAccount, 
  onSelectAccount,
  onClose 
}) => {
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [showFullKey, setShowFullKey] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !key.trim()) return;
    if (accounts.length >= 3) {
      alert("Bạn chỉ có thể lưu tối đa 3 tài khoản API.");
      return;
    }
    onAddAccount(name, key);
    setName("");
    setKey("");
  };

  const maskKey = (k: string) => {
    if (k.length < 10) return "****";
    return `${k.slice(0, 4)}****${k.slice(-4)}`;
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 flex flex-col">
        <header className="p-6 border-b bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Quản lý API Key</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Hỗ trợ đa tài khoản (Tối đa 3)</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-xl transition-colors text-slate-400 hover:text-slate-800">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </header>

        <div className="p-6 flex-1 space-y-6">
          {/* List existing accounts */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh sách tài khoản</label>
            {accounts.length === 0 ? (
              <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center">
                <p className="text-xs font-bold text-slate-400 italic">Chưa có tài khoản nào được lưu.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {accounts.map(acc => (
                  <div key={acc.id} className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${activeAccountId === acc.id ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-50 hover:border-slate-200 bg-white'}`}>
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-slate-800 truncate">{acc.name}</span>
                        {activeAccountId === acc.id && (
                          <span className="bg-indigo-600 text-[9px] text-white px-1.5 py-0.5 rounded-full font-black uppercase tracking-widest">Đang dùng</span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <code className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                          {showFullKey === acc.id ? acc.key : maskKey(acc.key)}
                        </code>
                        <button onClick={() => setShowFullKey(showFullKey === acc.id ? null : acc.id)} className="text-indigo-500 hover:text-indigo-600">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {activeAccountId !== acc.id && (
                        <button onClick={() => onSelectAccount(acc.id)} className="p-2 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl transition-all">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        </button>
                      )}
                      <button onClick={() => onDeleteAccount(acc.id)} className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add new account form */}
          {accounts.length < 3 && (
            <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t border-slate-100">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thêm tài khoản mới</label>
              <div className="grid grid-cols-1 gap-3">
                <input 
                  type="text" 
                  placeholder="Tên tài khoản (VD: Gemini Pro A)" 
                  className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input 
                  type="password" 
                  placeholder="Nhập API Key..." 
                  className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-sm"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
              </div>
              <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-black rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all uppercase text-xs tracking-widest">
                Lưu tài khoản
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApiKeyManager;
