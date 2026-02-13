
import { GoogleGenAI } from "@google/genai";
import { TranslationMode } from "../types";

const DEFAULT_SYSTEM_PROMPT = `Bạn là chuyên gia dịch truyện QT (Quick Trans) đẳng cấp thế giới.
Yêu cầu bắt buộc:
- Tuyệt đối không được thêm nội dung mới hoặc ý kiến cá nhân.
- Tuyệt đối không được lược bỏ bất kỳ nội dung nào từ bản gốc.
- Giữ nguyên số đoạn, cấu trúc xuống dòng và các ký hiệu đặc biệt.
- Giữ đúng hành động, tâm lý và sắc thái cảm xúc của nhân vật.
- Việt hóa tự nhiên, trôi chảy, sử dụng từ ngữ phù hợp văn học mạng Việt Nam.
- Không thêm chú thích, không giải thích, không tóm tắt.
- Chỉ trả về duy nhất nội dung đã được dịch.`;

const STYLE_DESCRIPTIONS: Record<TranslationMode, string> = {
  [TranslationMode.LITERAL]: "Dịch sát nghĩa từng chữ (literal), ưu tiên độ chính xác tuyệt đối so với bản gốc.",
  [TranslationMode.NATURAL]: "Việt hóa tự nhiên, diễn đạt trôi chảy như văn phong người Việt viết truyện.",
  [TranslationMode.SMOOTH]: "Biên tập mượt mà, bay bổng, ưu tiên tính nghệ thuật và nhịp điệu câu văn.",
  [TranslationMode.ANCIENT]: "Văn phong cổ trang, sử dụng nhiều từ Hán Việt, xưng hô trang trọng (Trẫm, thiếp, bổn vương...).",
  [TranslationMode.MODERN]: "Văn phong hiện đại, ngôn ngữ gần gũi, hạn chế từ Hán Việt cổ, phù hợp truyện hiện đại/đô thị.",
  [TranslationMode.CHINESE_STYLE]: "Giữ một chút âm hưởng đặc trưng của truyện convert (nhưng vẫn phải dễ hiểu).",
  [TranslationMode.FIX_SPELLING]: "Tự động kiểm tra và sửa các lỗi chính tả, dấu câu trong bản dịch.",
  [TranslationMode.PRESERVE_STRUCTURE]: "Giữ nguyên 100% định dạng, bao gồm cả các khoảng trắng và ký tự lạ."
};

export async function translateChunk(
  text: string,
  userInstructions: string,
  styles: TranslationMode[],
  apiKey: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });
  
  const selectedStyleDetails = styles.map(s => `- ${s}: ${STYLE_DESCRIPTIONS[s]}`).join('\n');
  
  const fullSystemInstruction = `${DEFAULT_SYSTEM_PROMPT}

PHONG CÁCH & CHẾ ĐỘ DỊCH ĐANG ÁP DỤNG:
${selectedStyleDetails || '- Mặc định: Dịch tự nhiên.'}

GHI CHÚ RIÊNG CHO CHƯƠNG NÀY:
${userInstructions || 'Không có yêu cầu thêm.'}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [{ role: "user", parts: [{ text }] }],
      config: {
        systemInstruction: fullSystemInstruction,
        temperature: 0.7,
        maxOutputTokens: 8192,
        thinkingConfig: { thinkingBudget: 4096 }
      },
    });

    const translatedText = response.text;
    if (!translatedText) {
      throw new Error("Không nhận được phản hồi từ AI.");
    }
    return translatedText.normalize('NFC');
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

export function splitTextIntoChunks(text: string, maxChunkSize: number = 6000): string[] {
  if (!text) return [];
  
  const normalizedText = text.normalize('NFC');
  const paragraphs = normalizedText.split('\n');
  const chunks: string[] = [];
  let currentChunk = "";

  for (const paragraph of paragraphs) {
    if (paragraph.length > maxChunkSize) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
      }
      
      let start = 0;
      while (start < paragraph.length) {
        chunks.push(paragraph.substring(start, Math.min(start + maxChunkSize, paragraph.length)));
        start += maxChunkSize;
      }
      continue;
    }

    if ((currentChunk + paragraph).length > maxChunkSize && currentChunk !== "") {
      chunks.push(currentChunk.trim());
      currentChunk = paragraph + "\n";
    } else {
      currentChunk += paragraph + "\n";
    }
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}
