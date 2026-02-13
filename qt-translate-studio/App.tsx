
import React, { useState, useEffect, useCallback } from 'react';
import { Project, Chapter, Section, TranslationMode, ApiAccount } from './types';
import { translateChunk, splitTextIntoChunks } from './services/geminiService';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import Settings from './components/Settings';
import ApiKeyManager from './components/ApiKeyManager';

const STORAGE_KEY = 'qt_translate_studio_projects';
const ACCOUNTS_KEY = 'qt_translate_studio_api_accounts';
const ACTIVE_ACCOUNT_KEY = 'qt_translate_studio_active_account';
const MAX_CHAR_LIMIT = 5000;

const App: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [accounts, setAccounts] = useState<ApiAccount[]>([]);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);
  const [showApiManager, setShowApiManager] = useState(false);
  
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeIds, setActiveIds] = useState<{ chapterId: string | null; sectionId: string | null }>({
    chapterId: null,
    sectionId: null
  });
  const [isTranslating, setIsTranslating] = useState(false);
  const [currentChunk, setCurrentChunk] = useState({ current: 0, total: 0 });

  // Load Data
  useEffect(() => {
    const savedProjects = localStorage.getItem(STORAGE_KEY);
    const savedAccounts = localStorage.getItem(ACCOUNTS_KEY);
    const savedActiveId = localStorage.getItem(ACTIVE_ACCOUNT_KEY);

    if (savedProjects) setProjects(JSON.parse(savedProjects));
    if (savedAccounts) setAccounts(JSON.parse(savedAccounts));
    if (savedActiveId) setActiveAccountId(savedActiveId);
  }, []);

  // Sync Projects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  // Sync Accounts
  useEffect(() => {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    if (activeAccountId) localStorage.setItem(ACTIVE_ACCOUNT_KEY, activeAccountId);
  }, [accounts, activeAccountId]);

  const activeProject = projects.find(p => p.id === activeProjectId) || null;
  const activeChapter = activeProject?.chapters.find(c => c.id === activeIds.chapterId) || null;
  const activeSection = activeChapter?.sections.find(s => s.id === activeIds.sectionId) || null;
  const activeAccount = accounts.find(a => a.id === activeAccountId) || null;

  const createProject = (name: string, description: string) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: name.normalize('NFC'),
      description: description.normalize('NFC'),
      createdAt: Date.now(),
      lastModified: Date.now(),
      chapters: [],
      defaultInstructions: '',
      defaultStyles: [TranslationMode.NATURAL, TranslationMode.MODERN]
    };
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
  };

  const createChapter = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    const nextChapterNum = (project?.chapters.length || 0) + 1;
    const title = `Chương ${nextChapterNum}`;

    const newChapter: Chapter = {
      id: crypto.randomUUID(),
      title: title.normalize('NFC'),
      sections: [],
      isExpanded: true,
      customInstructions: ''
    };
    setProjects(prev => prev.map(p => p.id === projectId ? { 
      ...p, 
      chapters: [...p.chapters, newChapter],
      lastModified: Date.now() 
    } : p));
  };

  const createSection = (projectId: string, chapterId: string) => {
    const project = projects.find(p => p.id === projectId);
    const chapter = project?.chapters.find(c => c.id === chapterId);
    const nextSectionNum = (chapter?.sections.length || 0) + 1;
    const title = `Mục ${nextSectionNum}`;

    const newSection: Section = {
      id: crypto.randomUUID(),
      title: title.normalize('NFC'),
      originalText: '',
      translatedText: '',
      customInstructions: '',
      selectedStyles: project?.defaultStyles || [TranslationMode.NATURAL, TranslationMode.MODERN],
      status: 'draft'
    };
    setProjects(prev => prev.map(p => p.id === projectId ? {
      ...p,
      chapters: p.chapters.map(c => c.id === chapterId ? {
        ...c,
        sections: [...c.sections, newSection],
        isExpanded: true
      } : c),
      lastModified: Date.now()
    } : p));
    setActiveIds({ chapterId, sectionId: newSection.id });
  };

  const updateProject = (updates: Partial<Project>) => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => p.id === activeProjectId ? { ...p, ...updates, lastModified: Date.now() } : p));
  };

  const updateChapterData = (chapterId: string, updates: Partial<Chapter>) => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => p.id === activeProjectId ? {
      ...p,
      chapters: p.chapters.map(c => c.id === chapterId ? { ...c, ...updates } : c),
      lastModified: Date.now()
    } : p));
  };

  const updateSection = useCallback((updates: Partial<Section>) => {
    if (!activeProjectId || !activeIds.chapterId || !activeIds.sectionId) return;
    setProjects(prev => prev.map(p => p.id === activeProjectId ? {
      ...p,
      chapters: p.chapters.map(c => c.id === activeIds.chapterId ? {
        ...c,
        sections: c.sections.map(s => s.id === activeIds.sectionId ? { ...s, ...updates } : s)
      } : c),
      lastModified: Date.now()
    } : p));
  }, [activeProjectId, activeIds]);

  const updateChapterTitle = (chapterId: string, newTitle: string) => {
    updateChapterData(chapterId, { title: newTitle });
  };

  const updateSectionTitle = (chapterId: string, sectionId: string, newTitle: string) => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => p.id === activeProjectId ? {
      ...p,
      chapters: p.chapters.map(c => c.id === chapterId ? {
        ...c,
        sections: c.sections.map(s => s.id === sectionId ? { ...s, title: newTitle } : s)
      } : c)
    } : p));
  };

  const toggleChapterExpand = (chapterId: string) => {
    if (!activeProject) return;
    updateChapterData(chapterId, { isExpanded: !activeProject.chapters.find(c => c.id === chapterId)?.isExpanded });
  };

  const deleteItem = (chapterId: string, sectionId?: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa?")) return;
    setProjects(prev => prev.map(p => p.id === activeProjectId ? {
      ...p,
      chapters: sectionId 
        ? p.chapters.map(c => c.id === chapterId ? { ...c, sections: c.sections.filter(s => s.id !== sectionId) } : c)
        : p.chapters.filter(c => c.id !== chapterId)
    } : p));
    if (activeIds.sectionId === sectionId || (activeIds.chapterId === chapterId && !sectionId)) {
      setActiveIds({ chapterId: null, sectionId: null });
    }
  };

  const addApiAccount = (name: string, key: string) => {
    const newAcc: ApiAccount = { id: crypto.randomUUID(), name, key };
    setAccounts(prev => [...prev, newAcc]);
    if (!activeAccountId) setActiveAccountId(newAcc.id);
  };

  const deleteApiAccount = (id: string) => {
    if (!confirm("Xóa tài khoản API này?")) return;
    setAccounts(prev => prev.filter(a => a.id !== id));
    if (activeAccountId === id) setActiveAccountId(null);
  };

  const handleTranslate = async () => {
    if (!activeAccount) {
      setShowApiManager(true);
      alert("Vui lòng thiết lập API Key trước khi dịch.");
      return;
    }
    if (!activeSection || !activeSection.originalText.trim() || !activeProject || !activeChapter) return;
    if (activeSection.originalText.length > MAX_CHAR_LIMIT) return;
    
    setIsTranslating(true);
    setCurrentChunk({ current: 0, total: 0 });
    
    const combinedInstructions = [
      activeProject.defaultInstructions ? `[YÊU CẦU DỰ ÁN]: ${activeProject.defaultInstructions}` : '',
      activeChapter.customInstructions ? `[YÊU CẦU CHƯƠNG]: ${activeChapter.customInstructions}` : '',
      activeSection.customInstructions ? `[YÊU CẦU MỤC]: ${activeSection.customInstructions}` : ''
    ].filter(Boolean).join('\n\n');

    const stylesToUse = activeProject.defaultStyles || [TranslationMode.NATURAL, TranslationMode.MODERN];
    
    try {
      const chunks = splitTextIntoChunks(activeSection.originalText);
      setCurrentChunk({ current: 1, total: chunks.length });
      let fullResult = "";
      for (let i = 0; i < chunks.length; i++) {
        setCurrentChunk({ current: i + 1, total: chunks.length });
        const result = await translateChunk(chunks[i], combinedInstructions, stylesToUse, activeAccount.key);
        fullResult += (fullResult ? "\n\n" : "") + result;
        updateSection({ translatedText: fullResult, status: i === chunks.length - 1 ? 'completed' : 'translating' });
      }
    } catch (error: any) {
      alert(`Lỗi dịch: ${error.message}`);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white">
      <Sidebar 
        projects={projects}
        activeProjectId={activeProjectId}
        activeIds={activeIds}
        activeAccount={activeAccount}
        onSelectProject={setActiveProjectId}
        onSelectSection={(chapterId, sectionId) => setActiveIds({ chapterId, sectionId })}
        onCreateProject={createProject}
        onDeleteProject={(id) => setProjects(prev => prev.filter(p => p.id !== id))}
        onCreateChapter={createChapter}
        onCreateSection={createSection}
        onUpdateChapterTitle={updateChapterTitle}
        onUpdateSectionTitle={updateSectionTitle}
        onToggleChapter={toggleChapterExpand}
        onDeleteItem={deleteItem}
        onOpenApiManager={() => setShowApiManager(true)}
      />

      <main className="flex-1 flex flex-col min-w-0">
        {activeProject ? (
          <>
            <header className="h-16 border-b bg-white flex items-center justify-between px-6 shrink-0 z-20">
              <div className="flex flex-col">
                <h1 className="text-sm font-bold text-slate-800 truncate max-w-[300px]">
                  {activeSection ? `${activeChapter?.title} > ${activeSection.title}` : activeProject.name}
                </h1>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">QT STUDIO EDITOR</span>
              </div>

              <div className="flex items-center space-x-4">
                {isTranslating && (
                  <div className="flex flex-col items-end space-y-1 mr-2">
                    <span className="text-[10px] font-bold text-indigo-600 animate-pulse uppercase tracking-widest">
                      Phần {currentChunk.current}/{currentChunk.total}
                    </span>
                    <div className="w-24 bg-slate-100 rounded-full h-1">
                      <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${(currentChunk.current / currentChunk.total) * 100}%` }}></div>
                    </div>
                  </div>
                )}
                <button 
                  onClick={handleTranslate}
                  disabled={isTranslating || !activeSection || !activeSection.originalText.trim() || (activeSection?.originalText.length || 0) > MAX_CHAR_LIMIT}
                  className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest flex items-center shadow-lg transition-all transform active:scale-95 ${
                    isTranslating || !activeSection || !activeSection.originalText.trim() || (activeSection?.originalText.length || 0) > MAX_CHAR_LIMIT
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/25'
                  }`}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"></path></svg>
                  {isTranslating ? 'Đang dịch...' : 'Dịch ngay'}
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-hidden flex flex-col">
              {activeSection && activeChapter ? (
                <>
                  <Settings 
                    project={activeProject}
                    chapter={activeChapter}
                    section={activeSection}
                    onUpdateProject={updateProject}
                    onUpdateChapter={(updates) => updateChapterData(activeChapter.id, updates)}
                    onUpdateSection={updateSection}
                  />
                  <Editor 
                    chapter={activeSection as any} 
                    onUpdate={updateSection} 
                    isTranslating={isTranslating} 
                    chunkProgress={currentChunk} 
                  />
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50 p-8 text-center">
                   <svg className="w-16 h-16 mb-4 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                   <p className="text-sm font-bold">Hãy chọn một "Mục nhỏ" ở Sidebar bên trái để bắt đầu dịch</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50 p-12 text-center">
            <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-8 border border-slate-100">
               <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-white text-xl">QT</div>
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-2">QT Translate Studio</h2>
            <p className="text-slate-500 max-w-sm mb-8">Hệ thống dịch truyện phân cấp chuyên nghiệp.</p>
            <button onClick={() => document.getElementById('new-project-trigger')?.click()} className="px-8 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 shadow-xl transition-all">Tạo Dự án Mới</button>
          </div>
        )}
      </main>

      {showApiManager && (
        <ApiKeyManager 
          accounts={accounts}
          activeAccountId={activeAccountId}
          onAddAccount={addApiAccount}
          onDeleteAccount={deleteApiAccount}
          onSelectAccount={(id) => { setActiveAccountId(id); setShowApiManager(false); }}
          onClose={() => setShowApiManager(false)}
        />
      )}
    </div>
  );
};

export default App;
