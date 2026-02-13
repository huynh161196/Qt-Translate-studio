
import React, { useMemo } from 'react';
import { Chapter } from '../types';

interface EditorProps {
  chapter: Chapter;
  onUpdate: (updates: Partial<Chapter>) => void;
  isTranslating: boolean;
  chunkProgress?: { current: number; total: number };
}

// Cập nhật giới hạn ký tự xuống 5.000 theo yêu cầu mới
const MAX_CHAR_LIMIT = 5000;

function estimateTokens(text: string): number {
  return Math.ceil(text.length / 3.5); // Ước lượng cho tiếng Việt/Hán
}

function countWords(text: string): number {
  if (!text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

const Editor: React.FC<EditorProps> = ({ chapter, onUpdate, isTranslating, chunkProgress }) => {
  const sourceWordCount = useMemo(() => countWords(chapter.originalText), [chapter.originalText]);
  const sourceCharCount = chapter.originalText.length;
  const sourceTokens = useMemo(() => estimateTokens(chapter.originalText), [chapter.originalText]);
  
  const targetWordCount = useMemo(() => countWords(chapter.translatedText), [chapter.translatedText]);
  const isOverLimit = sourceCharCount > MAX_CHAR_LIMIT;
  const excessChars = sourceCharCount - MAX_CHAR_LIMIT;

  const handleDownload = (format: 'txt' | 'md') => {
    if (!chapter.translatedText) return;
    const blob = new Blob([chapter.translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chapter.title}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    if (!chapter.translatedText) return;
    navigator.clipboard.writeText(chapter.translatedText);
    alert("Đã sao chép bản dịch vào clipboard!");
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-slate-100 gap-[2px]">
      <div className="flex-1 flex min-h-0">
        {/* Source Column */}
        <div className="flex-1 flex flex-col bg-white min-w-0">
          <div className="bg-slate-50 px-4 py-2 border-b flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">BẢN GỐC</span>
              <div className="flex items-center space-x-3 text-[10px] font-bold">
                <span className={isOverLimit ? 'text-red-600 bg-red-50 px-1 rounded' : 'text-slate-500'}>
                  {sourceCharCount.toLocaleString()} / {MAX_CHAR_LIMIT.toLocaleString()} KÝ TỰ
                </span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="text-slate-500">{sourceWordCount.toLocaleString()} TỪ</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="text-indigo-500 opacity-80">~{sourceTokens.toLocaleString()} TOKENS</span>
              </div>
            </div>
            <button 
              onClick={() => onUpdate({ originalText: '' })}
              className="text-[10px] text-slate-400 hover:text-red-500 font-bold uppercase transition-colors"
            >
              XÓA TRẮNG
            </button>
          </div>
          <div className="flex-1 relative">
            <textarea 
              className={`absolute inset-0 w-full h-full p-6 text-slate-700 leading-relaxed resize-none focus:outline-none placeholder:text-slate-200 text-lg bg-white transition-all ${
                isOverLimit ? 'ring-2 ring-inset ring-red-500 bg-red-50/10' : ''
              }`}
              placeholder="Dán nội dung truyện (QT, Tiếng Trung...) tại đây..."
              value={chapter.originalText}
              onChange={(e) => onUpdate({ originalText: e.target.value.normalize('NFC') })}
              spellCheck={false}
              readOnly={isTranslating}
            />
            {isOverLimit && (
              <div className="absolute bottom-4 left-6 right-6 p-4 bg-red-600 text-white text-[11px] font-black rounded-xl text-center shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-300 z-10 border border-red-500">
                ⚠ BẠN ĐÃ VƯỢT QUÁ {excessChars.toLocaleString()} KÝ TỰ. 
                <br/> VUI LÒNG RÚT GỌN NỘI DUNG DƯỚI {MAX_CHAR_LIMIT.toLocaleString()} KÝ TỰ ĐỂ BẮT ĐẦU DỊCH.
              </div>
            )}
          </div>
        </div>

        {/* Translation Column */}
        <div className="flex-1 flex flex-col bg-white min-w-0 border-l border-slate-200">
          <div className="bg-slate-50 px-4 py-2 border-b flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">BẢN DỊCH</span>
              <div className="flex items-center space-x-3 text-[10px] font-bold text-slate-500">
                <span>{targetWordCount.toLocaleString()} TỪ</span>
                {chapter.status === 'completed' && (
                  <>
                    <span className="w-1 h-1 bg-emerald-300 rounded-full"></span>
                    <span className="text-emerald-600">HOÀN THÀNH</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex-1 relative">
            <textarea 
              className={`absolute inset-0 w-full h-full p-6 pb-24 text-slate-900 leading-relaxed resize-none focus:outline-none bg-white placeholder:text-slate-200 text-lg transition-opacity duration-500 ${isTranslating ? 'opacity-30' : 'opacity-100'}`}
              placeholder="Bản dịch sẽ hiển thị tại đây..."
              value={chapter.translatedText}
              onChange={(e) => onUpdate({ translatedText: e.target.value.normalize('NFC') })}
              spellCheck={false}
              readOnly={isTranslating}
            />

            {/* Floating Action Bar */}
            {chapter.translatedText && !isTranslating && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center bg-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl px-2 py-2 border border-slate-100 z-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <button 
                  onClick={handleCopy}
                  className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-colors"
                >
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                  <span>Sao chép</span>
                </button>
                <div className="w-px h-4 bg-slate-200 mx-1"></div>
                <button 
                  onClick={() => handleDownload('txt')}
                  className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-colors"
                >
                  <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                  <span>Tải .TXT</span>
                </button>
                <button 
                  onClick={() => handleDownload('md')}
                  className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-colors"
                >
                  <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                  <span>M.Down</span>
                </button>
              </div>
            )}

            {isTranslating && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-30">
                <div className="flex flex-col items-center bg-white px-10 py-8 rounded-3xl shadow-2xl border border-slate-100 animate-in zoom-in duration-300">
                  <div className="relative w-16 h-16 mb-6">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-indigo-600">
                      {Math.round(((chunkProgress?.current || 0) / (chunkProgress?.total || 1)) * 100)}%
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-800 uppercase tracking-widest text-center">
                    Đang xử lý phần {chunkProgress?.current}/{chunkProgress?.total}
                  </span>
                  <p className="text-[10px] text-slate-400 font-bold mt-3 italic max-w-[200px] text-center leading-relaxed">
                    Đang áp dụng trí tuệ nhân tạo để tối ưu hóa văn phong...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;
