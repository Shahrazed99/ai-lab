
import { GoogleGenAI, Type } from "@google/genai";
import { TechniqueType, TECHNIQUES, FinalSolution } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface EnhancedSolution extends FinalSolution {
  impact: number; // 1-10
  feasibility: number; // 1-10
  nextStep: string;
}

export async function analyzeAndSolve(problem: string): Promise<{
  techniqueId: TechniqueType;
  analysis: string;
  solutions: EnhancedSolution[];
}> {
  // تزويد النموذج بالأسماء والوصف الدقيق لكل منهجية لمساعدته على الاختيار الصحيح
  const techniqueDetails = Object.values(TECHNIQUES).map(t => 
    `- [${t.id}] ${t.name}: ${t.description}`
  ).join('\n');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `بصفتك "كبير استراتيجيي الابتكار" في مختبر الإبداع، مهمتك هي تحليل التحدي واختيار الأداة الذهنية الأكثر كفاءة لحله.

التحدي المطروح: "${problem}"

مكتبة المنهجيات المتاحة وسياق استخدامها:
${techniqueDetails}

معايير اختيار المنهجية (دليل اتخاذ القرار):
1. للمشكلات الغامضة ذات الأسباب الخفية -> اختر (الأسئلة الخمسة أو عظمة السمكة).
2. لتطوير منتجات/خدمات حالية -> اختر (سكامبر أو قائمة السمات).
3. للتعقيدات الهيكلية والفنية -> اختر (تريز أو التحليل المورفولوجي).
4. للمنافسة وتغيير قواعد اللعبة -> اختر (المحيط الأزرق أو إعادة التأطير).
5. لتوليد كم هائل من الأفكار في وقت قصير -> اختر (الكتابة الذهنية أو تفتح اللوتس).
6. لاتخاذ قرارات استراتيجية وتقييم المخاطر -> اختر (القبعات الست أو مصفوفة ديزني).

المطلوب بدقة:
1. قم بمطابقة التحدي مع المنهجية التي تمنح "أقصى قوة دفع إبداعية" بناءً على طبيعته.
2. اشرح بذكاء واختصار (في حدود 25 كلمة) لماذا هذه المنهجية تحديداً ستفكك هذا التحدي أفضل من غيرها.
3. قدم 5 حلول ابتكارية "نوعية" (تجنب البديهيات) مستوحاة من روح المنهجية المختارة.
4. لكل حل: حدد الأثر (1-10)، الجدوى (1-10)، والخطوة الأولى التنفيذية.

يجب أن يكون الرد JSON فقط:
{
  "techniqueId": "ID المنهجية المختارة",
  "analysis": "تحليل موجز يربط طبيعة المشكلة بقوة المنهجية",
  "solutions": [
    {
      "title": "عنوان ابتكاري",
      "text": "وصف الحل وكيفية عمله",
      "emoji": "إيموجي",
      "category": "تصنيف الحل",
      "impact": 1-10,
      "feasibility": 1-10,
      "nextStep": "خطوة عملية فورية"
    }
  ]
}`,
    config: {
      // ميزانية تفكير متوسطة لموازنة السرعة مع دقة الاختيار الاستراتيجي
      thinkingConfig: { thinkingBudget: 4000 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          techniqueId: { type: Type.STRING },
          analysis: { type: Type.STRING },
          solutions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                text: { type: Type.STRING },
                emoji: { type: Type.STRING },
                category: { type: Type.STRING },
                impact: { type: Type.NUMBER },
                feasibility: { type: Type.NUMBER },
                nextStep: { type: Type.STRING }
              },
              required: ['title', 'text', 'emoji', 'category', 'impact', 'feasibility', 'nextStep']
            }
          }
        },
        required: ['techniqueId', 'analysis', 'solutions']
      }
    }
  });

  return JSON.parse(response.text.trim());
}
