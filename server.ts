import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MEDICAL_DISCLAIMER =
  'Cảnh báo miễn trừ trách nhiệm y khoa: Kết quả phân tích này chỉ mang tính chất tham khảo phục vụ mục đích học tập và nghiên cứu cho sinh viên Dược, không thay thế cho chẩn đoán, chỉ định điều trị hoặc quyết định chuyên môn của bác sĩ và dược sĩ lâm sàng.';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze', async (req, res) => {
    try {
      const { drugs, patientContext } = req.body as {
        drugs?: unknown;
        patientContext?: unknown;
      };

      if (!Array.isArray(drugs)) {
        return res.status(400).json({
          error: 'Danh sách thuốc không hợp lệ. Vui lòng nhập mảng tên thuốc.',
        });
      }

      const cleanedDrugs = drugs
        .map((item) => (typeof item === 'string' ? item.trim() : ''))
        .filter((item) => item.length > 0)
        .slice(0, 20);

      if (cleanedDrugs.length < 2) {
        return res.status(400).json({
          error: 'Vui lòng nhập ít nhất 2 thuốc bệnh nhân đang dùng để kiểm tra tương tác.',
        });
      }

      const contextText =
        typeof patientContext === 'string' ? patientContext.trim().slice(0, 600) : '';

      const ai = getAiClient();

      const prompt = [
        `Danh sách thuốc bệnh nhân đang dùng (${cleanedDrugs.length} thuốc):`,
        cleanedDrugs.map((d, idx) => `${idx + 1}. ${d}`).join('\n'),
        contextText ? `\nBối cảnh lâm sàng bổ sung: ${contextText}` : '',
        '\nHãy phân tích tất cả các cặp tương tác thuốc tiềm ẩn giữa các thuốc trên dưới góc độ Dược sĩ lâm sàng.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: [
            'Bạn là một Dược sĩ Lâm sàng giàu kinh nghiệm đang hướng dẫn sinh viên Dược.',
            'Nhiệm vụ: Kiểm tra các tương tác thuốc-thuốc tiềm ẩn trong danh sách thuốc bệnh nhân đang dùng, đánh giá chất lượng/tính an toàn của phối hợp thuốc, phân loại mức độ nguy hiểm CHÍNH XÁC theo đúng 3 cấp: "Nhẹ", "Trung bình", hoặc "Nghiêm trọng".',
            'Yêu cầu chuyên môn:',
            '1. Chuẩn hóa tên hoạt chất và nhóm dược lý của từng thuốc người dùng nhập (kể cả khi người dùng nhập tên biệt dược phổ biến tại Việt Nam).',
            '2. Với mỗi tương tác phát hiện được, phân loại interactionType là "Dược động học", "Dược lực học", hoặc "Hỗn hợp".',
            '3. Giải thích cơ chế (mechanism) thật ngắn gọn, súc tích, đúng thuật ngữ Dược lý - Dược lâm sàng (ví dụ: ức chế CYP3A4, cảm ứng CYP2C9, hiệp đồng chống kết tập tiểu cầu, kéo dài khoảng QT, tăng kali máu...).',
            '4. Nêu hậu quả lâm sàng (clinicalConsequence), khuyến nghị xử trí cho dược sĩ (recommendation), và các thông số cần theo dõi (monitoringParameters).',
            '5. Đánh giá chất lượng tổng thể của đơn/phác đồ dùng thuốc (regimenQuality.rating chỉ chọn 1 trong 4 giá trị: "Hợp lý", "Cần theo dõi", "Cần hiệu chỉnh", "Nguy cơ cao").',
            '6. Sắp xếp danh sách tương tác theo thứ tự ưu tiên từ "Nghiêm trọng" -> "Trung bình" -> "Nhẹ".',
            '7. Cung cấp 2-4 ghi chú học tập ngắn gọn (studyNotes) giúp sinh viên Dược nhớ nhanh điểm mấu chốt.',
            '8. Luôn sử dụng tiếng Việt chuẩn xác, khách quan, khoa học.',
          ].join('\n'),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              regimenQuality: {
                type: Type.OBJECT,
                properties: {
                  rating: {
                    type: Type.STRING,
                    description:
                      'Đánh giá chất lượng phác đồ: "Hợp lý", "Cần theo dõi", "Cần hiệu chỉnh", hoặc "Nguy cơ cao".',
                  },
                  summary: {
                    type: Type.STRING,
                    description: 'Nhận xét tổng quan ngắn gọn của dược sĩ lâm sàng về phác đồ.',
                  },
                },
                required: ['rating', 'summary'],
              },
              drugsNormalized: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    inputName: { type: Type.STRING },
                    activeIngredient: { type: Type.STRING },
                    drugClass: { type: Type.STRING },
                  },
                  required: ['inputName', 'activeIngredient', 'drugClass'],
                },
              },
              interactions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    drugA: { type: Type.STRING },
                    drugB: { type: Type.STRING },
                    severity: {
                      type: Type.STRING,
                      description: 'Chỉ được chọn một trong 3 giá trị: "Nhẹ", "Trung bình", "Nghiêm trọng".',
                    },
                    interactionType: {
                      type: Type.STRING,
                      description: '"Dược động học", "Dược lực học", hoặc "Hỗn hợp".',
                    },
                    mechanism: {
                      type: Type.STRING,
                      description: 'Giải thích cơ chế tương tác ngắn gọn, rõ ràng (1-2 câu).',
                    },
                    clinicalConsequence: {
                      type: Type.STRING,
                      description: 'Hậu quả lâm sàng có thể xảy ra trên bệnh nhân.',
                    },
                    recommendation: {
                      type: Type.STRING,
                      description: 'Hướng xử trí hoặc điều chỉnh phác đồ.',
                    },
                    monitoringParameters: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    'id',
                    'drugA',
                    'drugB',
                    'severity',
                    'interactionType',
                    'mechanism',
                    'clinicalConsequence',
                    'recommendation',
                    'monitoringParameters',
                  ],
                },
              },
              noInteractionMessage: {
                type: Type.STRING,
                description: 'Thông báo nếu không phát hiện tương tác thuốc có ý nghĩa lâm sàng.',
              },
              studyNotes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Điểm ghi nhớ trọng tâm cho sinh viên Dược.',
              },
            },
            required: ['regimenQuality', 'drugsNormalized', 'interactions', 'studyNotes'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'Hệ thống phân tích không trả về dữ liệu. Vui lòng thử lại.',
        });
      }

      const parsed = JSON.parse(rawText);

      // Normalize severity labels strictly to Nhẹ / Trung bình / Nghiêm trọng
      const normalizeSeverity = (val: string) => {
        const lower = (val || '').toLowerCase();
        if (lower.includes('nghiêm trọng') || lower.includes('severe') || lower.includes('major')) {
          return 'Nghiêm trọng';
        }
        if (lower.includes('trung bình') || lower.includes('moderate')) {
          return 'Trung bình';
        }
        return 'Nhẹ';
      };

      const interactions = Array.isArray(parsed.interactions)
        ? parsed.interactions.map((item: Record<string, unknown>, index: number) => ({
            id: String(item.id || `int-${index + 1}`),
            drugA: String(item.drugA || ''),
            drugB: String(item.drugB || ''),
            severity: normalizeSeverity(String(item.severity || 'Nhẹ')),
            interactionType:
              item.interactionType === 'Dược lực học' || item.interactionType === 'Hỗn hợp'
                ? item.interactionType
                : 'Dược động học',
            mechanism: String(item.mechanism || ''),
            clinicalConsequence: String(item.clinicalConsequence || ''),
            recommendation: String(item.recommendation || ''),
            monitoringParameters: Array.isArray(item.monitoringParameters)
              ? item.monitoringParameters.map((p) => String(p))
              : [],
          }))
        : [];

      const severityWeight: Record<string, number> = {
        'Nghiêm trọng': 0,
        'Trung bình': 1,
        'Nhẹ': 2,
      };
      interactions.sort(
        (a: { severity: string }, b: { severity: string }) =>
          (severityWeight[a.severity] ?? 3) - (severityWeight[b.severity] ?? 3)
      );

      return res.json({
        regimenQuality: parsed.regimenQuality,
        drugsNormalized: Array.isArray(parsed.drugsNormalized) ? parsed.drugsNormalized : [],
        interactions,
        noInteractionMessage: parsed.noInteractionMessage || '',
        studyNotes: Array.isArray(parsed.studyNotes) ? parsed.studyNotes : [],
        medicalDisclaimer: MEDICAL_DISCLAIMER,
      });
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : String(error);
      console.error('Drug interaction analysis error:', error);

      if (errMessage === 'MISSING_API_KEY' || errMessage.includes('API_KEY_INVALID')) {
        return res.status(500).json({
          error:
            'Chưa cấu hình hoặc khóa API Gemini không hợp lệ. Vui lòng kiểm tra GEMINI_API_KEY trong mục Settings > Secrets.',
        });
      }

      if (errMessage.includes('429') || errMessage.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'Hệ thống đang quá tải yêu cầu (giới hạn hạn mức API). Vui lòng thử lại sau ít phút.',
        });
      }

      return res.status(500).json({
        error: `Không thể hoàn tất phân tích tương tác thuốc: ${errMessage}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
