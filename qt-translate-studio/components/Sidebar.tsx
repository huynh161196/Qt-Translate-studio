
import React, { useState } from 'react';
import { Project, Chapter, Section, ApiAccount } from '../types';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  activeIds: { chapterId: string | null; sectionId: string | null };
  activeAccount: ApiAccount | null;
  onSelectProject: (id: string) => void;
  onSelectSection: (chapterId: string, sectionId: string) => void;
  onCreateProject: (name: string, description: string) => void;
  onDeleteProject: (id: string) => void;
  onCreateChapter: (projectId: string) => void;
  onCreateSection: (projectId: string, chapterId: string) => void;
  onUpdateChapterTitle: (chapterId: string, title: string) => void;
  onUpdateSectionTitle: (chapterId: string, sectionId: string, title: string) => void;
  onToggleChapter: (chapterId: string) => void;
  onDeleteItem: (chapterId: string, sectionId?: string) => void;
  onOpenApiManager: () => void;
}

const Sidebar: React.FC<SidebarProps> = (props) => {
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [showAddMenu, setShowAddMenu] = useState<string | null>(null);

  const activeProject = props.projects.find(p => p.id === props.activeProjectId);

  const startEditing = (id: string, initialValue: string) => {
    setEditingId(id);
    setEditValue(initialValue);
  };

  const saveEditChapter = (id: string) => {
    if (editValue.trim()) {
      props.onUpdateChapterTitle(id, editValue);
    }
    setEditingId(null);
  };

  const saveEditSection = (chapterId: string, sectionId: string) => {
    if (editValue.trim()) {
      props.onUpdateSectionTitle(chapterId, sectionId, editValue);
    }
    setEditingId(null);
  };

  return (
    <aside className="w-72 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white">QT</div>
          <span className="font-bold text-white tracking-tight">STUDIO</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {/* Projects Section */}
        <div>
          <div className="flex items-center justify-between px-3 mb-2">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dự án</h2>
            <button id="new-project-trigger" onClick={() => setShowNewProjectModal(true)} className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
            </button>
          </div>
          <div className="space-y-1">
            {props.projects.map(p => (
              <div 
                key={p.id} 
                onClick={() => props.onSelectProject(p.id)}
                className={`px-3 py-2 rounded-lg cursor-pointer flex items-center justify-between group transition-all ${props.activeProjectId === p.id ? 'bg-indigo-600/20 text-indigo-400 font-bold' : 'hover:bg-slate-800 text-slate-400'}`}
              >
                <span className="truncate text-sm">{p.name}</span>
                <button onClick={(e) => { e.stopPropagation(); props.onDeleteProject(p.id); }} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
              </div>
            ))}
          </div>
        </div>

        {/* Hierarchy Section */}
        {activeProject && (
          <div className="border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between px-3 mb-4">
              <h2 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Cấu trúc truyện</h2>
              <div className="relative">
                <button onClick={() => setShowAddMenu(showAddMenu === 'root' ? null : 'root')} className="p-1 bg-indigo-600/10 hover:bg-indigo-600/20 rounded-md text-indigo-500 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                </button>
                {showAddMenu === 'root' && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl py-2 z-50 text-slate-900 border border-slate-100 animate-in zoom-in-95 duration-200">
                    <button onClick={() => { props.onCreateChapter(activeProject.id); setShowAddMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-50 text-xs font-bold flex items-center space-x-2">
                      <svg className="w-3.5 h-3.5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path></svg>
                      <span>Thêm Chương mới</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {activeProject.chapters.map(chapter => (
                <div key={chapter.id} className="space-y-1">
                  <div className="group flex items-center justify-between px-2 py-1.5 hover:bg-slate-800/50 rounded-lg transition-all cursor-pointer">
                    <div className="flex items-center flex-1 min-w-0" onClick={() => props.onToggleChapter(chapter.id)}>
                      <svg className={`w-3 h-3 mr-2 transition-transform ${chapter.isExpanded ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                      {editingId === chapter.id ? (
                        <input 
                          autoFocus
                          className="bg-slate-700 text-white text-xs px-2 py-0.5 rounded outline-none w-full"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => saveEditChapter(chapter.id)}
                          onKeyDown={(e) => e.key === 'Enter' && saveEditChapter(chapter.id)}
                        />
                      ) : (
                        <span className="text-xs font-bold text-slate-200 truncate pr-2">{chapter.title}</span>
                      )}
                    </div>
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100">
                      <button onClick={(e) => { e.stopPropagation(); startEditing(chapter.id, chapter.title); }} className="p-1 hover:text-indigo-400"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg></button>
                      <button onClick={(e) => { e.stopPropagation(); props.onCreateSection(activeProject.id, chapter.id); }} className="p-1 hover:text-emerald-400"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg></button>
                      <button onClick={(e) => { e.stopPropagation(); props.onDeleteItem(chapter.id); }} className="p-1 hover:text-red-500"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                    </div>
                  </div>

                  {chapter.isExpanded && (
                    <div className="ml-4 pl-3 border-l border-slate-800 space-y-1">
                      {chapter.sections.map(section => (
                        <div 
                          key={section.id}
                          onClick={() => props.onSelectSection(chapter.id, section.id)}
                          className={`group flex items-center justify-between px-3 py-1.5 rounded-lg cursor-pointer text-[11px] transition-all ${props.activeIds.sectionId === section.id ? 'bg-indigo-600 text-white font-bold' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}
                        >
                          <div className="flex-1 truncate mr-2">
                            {editingId === section.id ? (
                              <input 
                                autoFocus
                                className="bg-slate-700 text-white text-[10px] px-1.5 py-0.5 rounded outline-none w-full"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={() => saveEditSection(chapter.id, section.id)}
                                onKeyDown={(e) => e.key === 'Enter' && saveEditSection(chapter.id, section.id)}
                                onClick={(e) => e.stopPropagation()}
                              />
                            ) : (
                              <span>{section.title}</span>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100">
                             <button onClick={(e) => { e.stopPropagation(); startEditing(section.id, section.title); }} className="p-0.5 hover:text-indigo-400"><svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg></button>
                             <button onClick={(e) => { e.stopPropagation(); props.onDeleteItem(chapter.id, section.id); }} className="p-0.5 hover:text-red-400"><svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                          </div>
                        </div>
                      ))}
                      {chapter.sections.length === 0 && (
                        <div className="px-3 py-1 text-[10px] text-slate-600 italic">Trống</div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* API Key Account Status */}
      <div className="p-4 bg-slate-950 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">API Account</span>
          <button onClick={props.onOpenApiManager} className="text-[10px] text-indigo-400 font-bold hover:underline uppercase tracking-tighter">Cài đặt</button>
        </div>
        <div 
          onClick={props.onOpenApiManager}
          className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center space-x-3 cursor-pointer hover:border-slate-700 transition-all"
        >
          <div className={`w-2 h-2 rounded-full ${props.activeAccount ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-200 truncate">
              {props.activeAccount ? props.activeAccount.name : 'Chưa thiết lập'}
            </p>
            {props.activeAccount && (
              <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                {props.activeAccount.key.slice(0, 4)}****{props.activeAccount.key.slice(-4)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 border border-slate-100 text-slate-900">
            <h3 className="text-xl font-black mb-6">Tạo dự án mới</h3>
            <form onSubmit={(e) => { e.preventDefault(); const n = (e.target as any).name.value; if(n) { props.onCreateProject(n, ""); setShowNewProjectModal(false); } }}>
              <div className="space-y-4">
                <input name="name" type="text" placeholder="Tên truyện..." className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium" autoFocus />
              </div>
              <div className="mt-8 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowNewProjectModal(false)} className="px-6 py-2 text-slate-400 font-bold">Hủy</button>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white font-black rounded-xl shadow-lg">Bắt đầu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
