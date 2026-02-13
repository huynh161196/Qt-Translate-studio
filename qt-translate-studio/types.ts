
export interface ApiAccount {
  id: string;
  name: string;
  key: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  lastModified: number;
  chapters: Chapter[];
  defaultInstructions?: string;
  defaultStyles?: TranslationMode[];
}

export interface Section {
  id: string;
  title: string;
  originalText: string;
  translatedText: string;
  customInstructions: string;
  selectedStyles: TranslationMode[];
  status: 'draft' | 'translating' | 'completed';
}

export interface Chapter {
  id: string;
  title: string;
  sections: Section[];
  isExpanded?: boolean;
  customInstructions?: string;
}

export enum TranslationMode {
  LITERAL = 'Sát nghĩa',
  NATURAL = 'Việt hóa dễ hiểu',
  SMOOTH = 'Biên tập mượt văn',
  ANCIENT = 'Văn phong cổ trang',
  MODERN = 'Văn phong hiện đại',
  CHINESE_STYLE = 'Văn phong Trung Quốc',
  FIX_SPELLING = 'Chỉnh sửa chính tả',
  PRESERVE_STRUCTURE = 'Giữ nguyên cấu trúc'
}
