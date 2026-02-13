
import React, { useRef } from 'react';
import { Project, Chapter, Section, TranslationMode } from '../types';

interface SettingsProps {
  project: Project;
  chapter: Chapter;
  section: Section;
  onUpdateProject: (updates: Partial<Project>) => void;
  onUpdateChapter: (updates: Partial<Chapter>) => void;
  onUpdateSection: (updates: Partial<Section>) => void;
}

const Settings: React.FC<SettingsProps> = ({ project, chapter, section, onUpdateProject, onUpdateChapter, onUpdateSection }) => {
  const projectNoteRef = useRef<HTMLTextAreaElement>(null);
  const chapterNoteRef = useRef<HTMLTextAreaElement>(null);

  const toggleStyle = (style: TranslationMode) => {
    const currentStyles = project.defaultStyles || [];
    const newStyles = currentStyles.includes(style)
      ? currentStyles.filter(s => s !== style)
      : [...currentStyles, style];
    
    // Cập nhật cho Project để áp dụng xuyên suốt theo yêu cầu
    onUpdateProject({ defaultStyles: newStyles });
  };

  // Tự động điều chỉnh độ cao textarea theo nội dung
  const adjustHeight = (target: HTMLTextAreaElement) => {
    target.style.height = 'inherit';
    target.style.height = `${target.scrollHeight}px`;
  };

  return (
    <div className="bg-white border-b px-6 py-4 flex flex-col gap-6 shadow-sm z-10 overflow-y-auto max-h-[50vh]">
      {/* Cấp độ 1: Phong cách dịch (Lưu theo Project) */}
      <div className="space-y-3">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
          <svg className="w-3.5 h-3.5 mr-1.5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
          Phong cách dịch (Áp dụng toàn dự án)
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.values(TranslationMode).map(mode => {
            const isSelected = (project.defaultStyles || []).includes(mode);
            return (
              <button
                key={mode}
                onClick={() => toggleStyle(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center space-x-2 ${
                  isSelected 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/20 scale-105' 
                    : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-500'
                }`}
              >
                {isSelected && (
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"></path></svg>
                )}
                <span>{mode}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cấp độ 2 & 3: Ghi chú phân cấp (Textarea tự mở rộng khi click) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
            <svg className="w-3.5 h-3.5 mr-1.5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
            Ghi chú Dự án (Chung toàn truyện)
          </label>
          <textarea 
            ref={projectNoteRef}
            placeholder="Yêu cầu áp dụng xuyên suốt tất cả chương (VD: Xưng hô, phong cách dịch chung...)"
            rows={1}
            className="w-full bg-indigo-50/40 border border-indigo-100 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-300 font-medium text-slate-700 resize-none overflow-hidden min-h-[44px] focus:min-h-[140px] focus:overflow-y-auto"
            value={project.defaultInstructions || ''}
            onFocus={(e) => {
              e.target.style.minHeight = '140px';
              e.target.style.overflowY = 'auto';
              adjustHeight(e.target);
            }}
            onBlur={(e) => {
              if (!e.target.value) {
                e.target.style.minHeight = '44px';
                e.target.style.height = '44px';
                e.target.style.overflowY = 'hidden';
              }
            }}
            onChange={(e) => {
              adjustHeight(e.target);
              onUpdateProject({ defaultInstructions: e.target.value });
            }}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
            <svg className="w-3.5 h-3.5 mr-1.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
            Ghi chú Chương (Bổ sung cho riêng chương này)
          </label>
          <textarea 
            ref={chapterNoteRef}
            placeholder="Yêu cầu bổ sung cho riêng chương hiện tại..."
            rows={1}
            className="w-full bg-emerald-50/40 border border-emerald-100 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-slate-300 font-medium text-slate-700 resize-none overflow-hidden min-h-[44px] focus:min-h-[100px] focus:overflow-y-auto"
            value={chapter.customInstructions || ''}
            onFocus={(e) => {
              e.target.style.minHeight = '100px';
              e.target.style.overflowY = 'auto';
              adjustHeight(e.target);
            }}
            onBlur={(e) => {
              if (!e.target.value) {
                e.target.style.minHeight = '44px';
                e.target.style.height = '44px';
                e.target.style.overflowY = 'hidden';
              }
            }}
            onChange={(e) => {
              adjustHeight(e.target);
              onUpdateChapter({ customInstructions: e.target.value });
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Settings;
