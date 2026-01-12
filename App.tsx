
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Target,
  Copy,
  Check,
  BrainCircuit,
  Heart,
  Search,
  Sparkles,
  Cpu,
  Filter,
  ChevronLeft,
  PlayCircle,
  ArrowRight,
  Settings,
  BookOpen,
  Rocket,
  X,
  Quote,
  Lightbulb
} from 'lucide-react';
import { TechniqueType, TECHNIQUES } from './types';
import { analyzeAndSolve, EnhancedSolution } from './services/geminiService';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const PREDEFINED_EXAMPLES = [
  { text: "تحسين إنتاجية الفريق", icon: "⏰" },
  { text: "إعادة تنظيم المساحات", icon: "🏢" },
  { text: "آلية ملاحظات العملاء", icon: "💬" },
  { text: "تقليل فاقد الاجتماعات", icon: "📅" },
];

const CREATIVE_QUOTES = [
  { text: "الإبداع هو الذكاء وهو يمرح.", author: "ألبرت أينشتاين" },
  { text: "الابتكار هو ما يميز القائد عن التابع.", author: "ستيف جوبز" },
  { text: "لا يمكنك استنزاف الإبداع، فكلما استخدمته أكثر، زاد لديك.", author: "مايا أنجيلو" },
  { text: "الخيال أكثر أهمية من المعرفة.", author: "ألبرت أينشتاين" },
  { text: "أفضل طريقة للتنبؤ بالمستقبل هي ابتكاره.", author: "بيتر دراكر" },
  { text: "الابتكار هو القدرة على رؤية التغيير كفرصة وليس كتهديد.", author: "ستيف جوبز" },
  { text: "الإبداع يتطلب الشجاعة للتخلي عن اليقين.", author: "إريك فروم" }
];

const App: React.FC = () => {
  const [problemInput, setProblemInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [results, setResults] = useState<{
    problem: string;
    technique: typeof TECHNIQUES[keyof typeof TECHNIQUES];
    analysis: string;
    solutions: EnhancedSolution[];
  } | null>(null);
  
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [activeCategory, setActiveCategory] = useState<string>('الكل');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const LOADING_STEPS = [
    { label: "تفكيك التحدي...", icon: <Search size={24} /> },
    { label: "اختيار المنهجية...", icon: <Settings size={24} /> },
    { label: "تفكير إبداعي...", icon: <Sparkles size={24} /> },
    { label: "خطة التنفيذ...", icon: <Rocket size={24} /> }
  ];

  useEffect(() => {
    let stepInterval: number;
    let quoteInterval: number;
    
    if (loading) {
      stepInterval = window.setInterval(() => {
        setLoadingStep(prev => (prev + 1) % LOADING_STEPS.length);
      }, 2000);
      
      quoteInterval = window.setInterval(() => {
        setQuoteIndex(prev => (prev + 1) % CREATIVE_QUOTES.length);
      }, 4500);
    }
    
    return () => {
      clearInterval(stepInterval);
      clearInterval(quoteInterval);
    };
  }, [loading]);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  const startInnovation = async (text?: string) => {
    const query = text || problemInput;
    if (!query.trim()) {
      addToast('يرجى كتابة التحدي أولاً', 'info');
      return;
    }
    if (text) setProblemInput(text);
    
    setLoading(true);
    setLoadingStep(0);
    setQuoteIndex(Math.floor(Math.random() * CREATIVE_QUOTES.length));
    
    try {
      const data = await analyzeAndSolve(query);
      const normalizedTechId = (data.techniqueId || '').toUpperCase() as TechniqueType;
      setResults({
        problem: query,
        technique: TECHNIQUES[normalizedTechId] || TECHNIQUES.FIVE_WHYS,
        analysis: data.analysis,
        solutions: data.solutions
      });
      setFavorites(new Set());
      setActiveCategory('الكل');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error(error);
      addToast('عذراً، حدث خطأ ما في التحليل. حاول مرة أخرى', 'error');
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    if (!results) return [];
    const cats = ['الكل', ...Array.from(new Set(results.solutions.map(s => s.category)))];
    if (favorites.size > 0) cats.push('المفضلة');
    return cats;
  }, [results, favorites]);

  const filteredSolutions = useMemo(() => {
    if (!results) return [];
    if (activeCategory === 'الكل') return results.solutions;
    if (activeCategory === 'المفضلة') {
      return results.solutions.filter((_, idx) => favorites.has(idx));
    }
    return results.solutions.filter(s => s.category === activeCategory);
  }, [results, activeCategory, favorites]);

  const copySolution = (sol: EnhancedSolution) => {
    const text = `💡 حل مقترح من مختبر الإبداع:\n\n[${sol.title}]\n${sol.text}\n\nالخطوة الأولى: ${sol.nextStep}`;
    navigator.clipboard.writeText(text);
    addToast('تم نسخ الحل بنجاح', 'success');
  };

  if (results) {
    return (
      <div className="min-h-screen flex flex-col items-center pb-24 px-3 md:px-8 max-w-[1600px] mx-auto overflow-x-hidden">
        <header className="w-full max-w-6xl py-3 md:py-4 flex justify-between items-center sticky top-2 bg-white/80 backdrop-blur-2xl z-50 px-4 md:px-6 rounded-2xl md:rounded-[2rem] shadow-xl shadow-indigo-100/20 border border-white/50 mb-4 md:mb-6 transition-all">
          <button 
            onClick={() => setResults(null)}
            className="flex items-center gap-1.5 md:gap-2 text-slate-600 font-black hover:text-indigo-600 transition-all text-xs md:text-base group"
          >
            <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            تحدي جديد
          </button>
          <button 
            onClick={() => {
              const text = results.solutions.map(s => `[${s.title}]\n${s.text}`).join('\n\n');
              navigator.clipboard.writeText(text);
              addToast('تم نسخ جميع الحلول', 'success');
            }}
            className="flex items-center gap-2 px-3 py-2 md:px-5 md:py-2.5 bg-indigo-600 text-white rounded-xl md:rounded-2xl text-[10px] md:text-sm font-black hover:bg-slate-950 shadow-xl shadow-indigo-100 transition-all active:scale-95"
          >
            <Copy size={16} />
            <span className="hidden sm:inline">نسخ جميع الحلول</span>
            <span className="sm:hidden">نسخ الكل</span>
          </button>
        </header>

        <main className="w-full max-w-6xl space-y-6 md:space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <section className="bg-white rounded-[2rem] md:rounded-[3rem] p-5 md:p-14 border border-slate-100 shadow-2xl shadow-indigo-50/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-1.5 md:h-2 bg-indigo-600"></div>
            <div className="space-y-6 md:space-y-8">
              <div className="flex items-center gap-2 text-indigo-600 font-black text-[9px] md:text-sm uppercase tracking-widest bg-indigo-50 w-fit px-3 py-1 rounded-full">
                <Target size={14} className="md:w-[18px] md:h-[18px]" /> التحدي المكتشف
              </div>
              <h2 className="text-lg md:text-5xl lg:text-6xl font-black text-slate-900 leading-tight">{results.problem}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 mt-6 md:mt-10">
                <div className="md:col-span-5 bg-slate-950 text-white p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] flex flex-row md:flex-col items-center md:items-start justify-between md:justify-end gap-3 md:gap-4 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-[-10%] left-[-10%] opacity-10 rotate-12 scale-150 pointer-events-none">
                    <BrainCircuit size={140} className="md:w-[180px] md:h-[180px]" />
                  </div>
                  <div className="text-4xl md:text-8xl z-10">{results.technique.icon}</div>
                  <div className="text-left md:text-right z-10 flex flex-col items-end md:items-start">
                    <p className="text-[8px] md:text-xs text-indigo-400 font-black uppercase tracking-[0.2em] mb-1">المنهجية المستخدمة</p>
                    <p className="text-xs md:text-3xl font-black leading-tight text-right md:text-right">{results.technique.name}</p>
                  </div>
                </div>
                <div className="md:col-span-7 bg-slate-50 p-5 md:p-10 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100 flex items-center shadow-inner">
                  <div className="space-y-3 md:space-y-6">
                    <div className="text-indigo-200">
                      <Quote size={24} className="md:w-[40px] md:h-[40px]" fill="currentColor" />
                    </div>
                    <p className="text-slate-700 leading-relaxed font-bold text-xs md:text-2xl lg:text-3xl italic">
                      {results.analysis}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="sticky top-16 md:top-24 bg-[#fcfdfe]/95 backdrop-blur-xl py-3 md:py-5 z-40 -mx-4 px-4 border-y border-slate-100/50 overflow-x-auto no-scrollbar scroll-smooth">
            <div className="flex items-center gap-3 md:gap-4 min-w-max max-w-6xl mx-auto">
              <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 rounded-xl text-slate-500 font-black text-[10px] md:text-sm">
                <Filter size={14} />
                <span>التصنيف:</span>
              </div>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 md:px-6 md:py-3 rounded-xl md:rounded-2xl text-[10px] md:text-base font-black whitespace-nowrap transition-all border-2 ${
                    activeCategory === cat 
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-200' 
                    : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-300'
                  }`}
                >
                  {cat === 'المفضلة' && <Heart size={14} fill="currentColor" className="inline ml-1.5 text-rose-500" />}
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {filteredSolutions.map((sol, idx) => {
              const originalIdx = results.solutions.indexOf(sol);
              const isFav = favorites.has(originalIdx);
              return (
                <div key={idx} className="bg-white rounded-[1.8rem] md:rounded-[2.5rem] p-5 md:p-10 border border-slate-100 shadow-sm flex flex-col h-full relative overflow-hidden transition-all hover:shadow-2xl hover:shadow-indigo-100/50 group/card">
                  <div className="flex justify-between items-start mb-4 md:mb-6">
                    <div className="w-12 h-12 md:w-20 md:h-20 bg-slate-50 rounded-[1.2rem] md:rounded-[1.8rem] flex items-center justify-center text-3xl md:text-5xl transition-transform group-hover/card:scale-110 group-hover/card:bg-indigo-50/50">
                      {sol.emoji}
                    </div>
                    <div className="flex gap-2 md:gap-3">
                      <button 
                        onClick={() => copySolution(sol)}
                        className="p-2 md:p-3 rounded-lg md:rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600 transition-all"
                      >
                        <Copy size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          const next = new Set(favorites);
                          if (next.has(originalIdx)) next.delete(originalIdx);
                          else next.add(originalIdx);
                          setFavorites(next);
                        }}
                        className={`p-2 md:p-3 rounded-lg md:rounded-xl transition-all ${isFav ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-200 hover:text-rose-300'}`}
                      >
                        <Heart size={20} fill={isFav ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex-1 space-y-3 md:space-y-5">
                    <span className="px-2 py-0.5 md:px-3 md:py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[8px] md:text-xs font-black uppercase tracking-widest">
                      {sol.category}
                    </span>
                    <h3 className="text-base md:text-3xl font-black text-slate-950 leading-snug group-hover/card:text-indigo-600 transition-colors">
                      {sol.title}
                    </h3>
                    <p className="text-[11px] md:text-lg text-slate-600 leading-relaxed font-bold">
                      {sol.text}
                    </p>

                    <div className="grid grid-cols-2 gap-3 md:gap-5 py-4 md:py-6 border-t border-slate-50 mt-2 md:mt-4">
                      <div className="space-y-1 md:space-y-2">
                        <div className="flex items-center justify-between text-[8px] md:text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                          <span>الأثر النوعي</span>
                          <span>%{sol.impact * 10}</span>
                        </div>
                        <div className="h-1.5 md:h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{width: `${sol.impact * 10}%`}}></div>
                        </div>
                      </div>
                      <div className="space-y-1 md:space-y-2">
                        <div className="flex items-center justify-between text-[8px] md:text-[10px] font-black text-amber-600 uppercase tracking-widest">
                          <span>الجدوى</span>
                          <span>%{sol.feasibility * 10}</span>
                        </div>
                        <div className="h-1.5 md:h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full transition-all duration-1000" style={{width: `${sol.feasibility * 10}%`}}></div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-4 md:p-8 rounded-[1.2rem] md:rounded-[2rem] shadow-2xl mt-3 md:mt-6 border border-white/5 group/step">
                      <div className="flex items-center gap-2 md:gap-3 text-indigo-400 mb-1.5 md:mb-3">
                        <PlayCircle size={16} className="md:w-[20px] md:h-[20px]" />
                        <span className="text-[9px] md:text-sm font-black uppercase tracking-[0.15em]">نقطة انطلاق عملية</span>
                      </div>
                      <p className="text-[10px] md:text-xl font-bold text-white leading-relaxed group-hover/step:text-indigo-100 transition-colors">{sol.nextStep}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 pb-16 bg-[#fcfdfe] overflow-x-hidden">
      {/* Hero Section */}
      <div className="w-full max-w-7xl pt-10 md:pt-32 text-center space-y-10 md:space-y-20">
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-indigo-600/20 blur-[60px] md:blur-[100px] rounded-full scale-150 animate-pulse"></div>
          <div className="relative w-16 h-16 md:w-40 md:h-40 bg-slate-950 rounded-[1.5rem] md:rounded-[3.5rem] flex items-center justify-center text-white mx-auto shadow-2xl rotate-6 hover:rotate-0 transition-all duration-700 group cursor-pointer">
            <BrainCircuit size={32} className="md:hidden" />
            <BrainCircuit size={80} className="hidden md:block transition-transform group-hover:scale-110" />
          </div>
        </div>

        <div className="space-y-6 md:space-y-8">
          <div className="space-y-2 md:space-y-4">
             <p className="text-[10px] md:text-sm font-black text-indigo-600 uppercase tracking-[0.3em]">نظام التفكير الآلي المتقدم</p>
             <h1 className="text-4xl md:text-8xl lg:text-9xl font-black text-slate-950 tracking-tighter leading-none">
              مختبر <span className="text-indigo-600 relative inline-block">الإبداع<span className="absolute -bottom-2 md:-bottom-4 left-0 w-full h-2 md:h-6 bg-indigo-100/50 -z-10 rounded-full"></span></span>
            </h1>
          </div>
          <div className="max-w-4xl mx-auto space-y-4 md:space-y-6 px-2">
            <h2 className="text-lg md:text-6xl font-black leading-tight bg-gradient-to-l from-indigo-900 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
              تحويل التحديات إلى حلول مبتكرة.
            </h2>
            <p className="text-slate-500 font-bold text-[11px] md:text-2xl max-w-3xl mx-auto leading-relaxed">
              بالإعتماد على أفضل وأشهر تقنيات وأدوات التفكير الابداعي، الذكاء الاصطناعي يختار تلقائياً التقنية المناسبة على حسب نوع وطبيعة المشكلة.
            </p>
          </div>
        </div>

        {/* Input Area */}
        <div className="max-w-5xl mx-auto w-full space-y-8 md:space-y-16">
          <div className="bg-white p-3 md:p-8 rounded-[2rem] md:rounded-[5rem] shadow-[0_30px_80px_-20px_rgba(79,70,229,0.15)] border border-slate-100 focus-within:ring-8 md:focus-within:ring-[24px] ring-indigo-50/50 transition-all duration-700 relative group">
            <div className="relative">
              <textarea
                className="w-full px-4 py-6 md:px-14 md:py-20 text-base md:text-5xl lg:text-6xl text-slate-900 placeholder:text-slate-200 outline-none resize-none h-32 md:h-96 font-black leading-tight bg-transparent pr-4 custom-scrollbar"
                placeholder="صف التحدي الذي يواجهك هنا..."
                value={problemInput}
                onChange={(e) => setProblemInput(e.target.value)}
              />
              {problemInput && (
                <button 
                  onClick={() => setProblemInput('')}
                  className="absolute top-2 right-2 p-1.5 md:p-3 bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X size={16} className="md:w-[24px] md:h-[24px]" />
                </button>
              )}
            </div>
            <button 
              onClick={() => startInnovation()}
              disabled={loading || !problemInput.trim()}
              className="w-full py-4 md:py-12 bg-indigo-600 hover:bg-slate-950 text-white font-black text-base md:text-5xl rounded-2xl md:rounded-[4.5rem] flex items-center justify-center gap-3 md:gap-10 transition-all active:scale-95 disabled:opacity-30 group/btn shadow-3xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover/btn:animate-[shimmer_2.5s_infinite]"></div>
              <span>ابدأ الابتكار الآن</span>
              <ArrowRight size={24} className="group-hover/btn:translate-x-[-15px] transition-transform hidden sm:block md:w-12 md:h-12" />
            </button>
          </div>
          
          <div className="space-y-4 md:space-y-6 hide-on-keyboard">
            <p className="text-[9px] md:text-sm font-black text-slate-400 uppercase tracking-[0.3em]">تحديات شائعة للاختبار</p>
            <div className="flex flex-wrap justify-center gap-2 md:gap-6">
              {PREDEFINED_EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => startInnovation(ex.text)}
                  className="px-4 py-2.5 md:px-10 md:py-7 bg-white hover:bg-indigo-50 border border-slate-200 rounded-xl md:rounded-[2.5rem] text-[10px] md:text-2xl font-black text-slate-700 transition-all active:scale-95 flex items-center gap-2 md:gap-4 shadow-sm hover:border-indigo-400 hover:shadow-xl group"
                >
                  <span className="text-lg md:text-4xl group-hover:scale-125 transition-transform">{ex.icon}</span>
                  <span>{ex.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Encyclopedia Section */}
      <div className="w-full max-w-7xl mt-24 md:mt-64 px-2 md:px-6 space-y-12 md:space-y-24">
        <div className="text-center space-y-4 md:space-y-6">
          <div className="inline-flex items-center gap-2 md:gap-3 px-3 py-1.5 md:px-5 md:py-2 bg-indigo-50 text-indigo-600 rounded-full text-[9px] md:text-sm font-black uppercase tracking-widest border border-indigo-100">
            <BookOpen size={14} className="md:w-[20px] md:h-[20px]" /> موسوعة المنهجيات الابتكارية
          </div>
          <h2 className="text-2xl md:text-7xl font-black text-slate-950">أدوات مختبر الإبداع</h2>
          <p className="text-slate-500 font-bold max-w-4xl mx-auto text-[11px] md:text-2xl leading-relaxed">
            نعتمد على ذكاء اصطناعي مدرب على أفضل 21 ممارسة عالمية في حل المشكلات، ليختار لك الأداة الأنسب لتحديك الخاص.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
          {Object.values(TECHNIQUES).map((tech) => (
            <div 
              key={tech.id} 
              className="bg-white p-6 md:p-10 rounded-[1.8rem] md:rounded-[3.5rem] border border-slate-100 hover:border-indigo-400 hover:shadow-2xl transition-all duration-500 group relative overflow-hidden flex flex-col h-full"
            >
              <div className="absolute -bottom-8 -left-8 text-slate-50 group-hover:text-indigo-50/50 transition-colors pointer-events-none">
                 <Lightbulb size={120} />
              </div>
              <div className="flex flex-col gap-4 md:gap-6 relative z-10 h-full">
                <div className="text-4xl md:text-7xl transition-transform group-hover:scale-110 duration-500 w-fit drop-shadow-sm">
                  {tech.icon}
                </div>
                <div className="space-y-2 md:space-y-3">
                  <h4 className="font-black text-slate-900 text-base md:text-2xl leading-tight group-hover:text-indigo-600 transition-colors">
                    {tech.name}
                  </h4>
                  <div className="h-1 md:h-1.5 w-6 md:w-8 bg-indigo-100 group-hover:w-full transition-all duration-700 rounded-full"></div>
                </div>
                <p className="text-[10px] md:text-base text-slate-400 group-hover:text-slate-700 leading-relaxed font-bold transition-colors">
                  {tech.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="w-full max-w-7xl mt-24 md:mt-64 border-t border-slate-100 pt-12 md:pt-20 pb-16 md:pb-24 flex flex-col md:flex-row justify-between items-center gap-8 md:gap-12 px-8 text-center md:text-right">
        <div className="flex items-center gap-4 md:gap-6">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-950 rounded-xl md:rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl transition-transform hover:rotate-12">
            <BrainCircuit size={24} className="md:w-[32px] md:h-[32px]" />
          </div>
          <div className="text-right">
            <p className="font-black text-slate-900 text-lg md:text-2xl leading-none">مختبر الإبداع</p>
            <p className="text-[9px] md:text-[11px] font-bold text-indigo-600 mt-1 md:mt-2 uppercase tracking-[0.3em]">محرك الابتكار النوعي • 2025</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-5 md:gap-14 text-[9px] md:text-lg font-black text-slate-400 uppercase tracking-widest">
           <span className="hover:text-indigo-600 cursor-default transition-colors">تقنيات عالمية</span>
           <span className="hidden md:inline text-slate-200">•</span>
           <span className="hover:text-indigo-600 cursor-default transition-colors">حلول نوعية</span>
           <span className="hidden md:inline text-slate-200">•</span>
           <span className="hover:text-indigo-600 cursor-default transition-colors">ذكاء إبداعي</span>
        </div>
      </footer>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-white/95 backdrop-blur-3xl z-[100] flex flex-col items-center justify-center p-6 md:p-8 text-center animate-in fade-in duration-500">
          <div className="relative mb-10 md:mb-14">
            <div className="absolute inset-0 bg-indigo-600/15 blur-[80px] md:blur-[120px] rounded-full scale-[2.5] md:scale-[2.8] animate-pulse"></div>
            <div className="relative w-24 h-24 md:w-56 md:h-56 bg-slate-950 rounded-[1.8rem] md:rounded-[5rem] flex items-center justify-center text-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
              <div className="animate-spin-slow">
                <Cpu size={40} className="md:hidden" />
                <Cpu size={110} className="hidden md:block" />
              </div>
            </div>
          </div>
          
          <div className="space-y-8 md:space-y-16 max-w-3xl w-full">
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-center justify-center gap-3 md:gap-4 text-indigo-600">
                <div className="animate-bounce">
                  {LOADING_STEPS[loadingStep].icon}
                </div>
                <h2 className="text-lg md:text-6xl font-black text-slate-950 tracking-tight">
                  {LOADING_STEPS[loadingStep].label}
                </h2>
              </div>
              
              <div className="h-40 md:h-72 flex flex-col items-center justify-center px-6 md:px-16 bg-indigo-50/40 rounded-[2.5rem] md:rounded-[4rem] border border-indigo-100 shadow-inner">
                <div key={quoteIndex} className="animate-in fade-in slide-in-from-bottom-6 duration-1000 text-center space-y-4 md:space-y-8">
                  <div className="flex justify-center text-indigo-300">
                    <Quote size={24} className="md:w-[40px] md:h-[40px]" fill="currentColor" />
                  </div>
                  <p className="text-slate-800 font-bold text-sm md:text-3xl lg:text-4xl leading-relaxed italic px-2">
                    "{CREATIVE_QUOTES[quoteIndex].text}"
                  </p>
                  <p className="text-indigo-600 font-black text-[9px] md:text-base uppercase tracking-[0.4em]">
                    — {CREATIVE_QUOTES[quoteIndex].author}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-4 gap-2 md:gap-8 px-4 md:px-20">
              {LOADING_STEPS.map((_, i) => (
                <div key={i} className="space-y-2 md:space-y-3">
                  <div 
                    className={`h-2 md:h-4 rounded-full transition-all duration-700 shadow-sm ${i <= loadingStep ? 'bg-indigo-600 scale-x-105 shadow-indigo-200' : 'bg-slate-200'}`}
                  />
                  <div className={`text-[8px] md:text-xs font-black uppercase tracking-tighter ${i === loadingStep ? 'text-indigo-600' : 'text-slate-300'}`}>
                    مرحلة 0{i+1}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <div className="fixed bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-[110] flex flex-col gap-3 md:gap-4 w-[90%] max-w-sm md:max-w-md">
        {toasts.map(t => (
          <div key={t.id} className={`px-5 py-4 md:px-8 md:py-5 rounded-2xl md:rounded-3xl shadow-2xl text-white text-[11px] md:text-lg font-black flex items-center gap-3 md:gap-5 animate-in fade-in slide-in-from-bottom-12 duration-500 border border-white/10 ${t.type === 'success' ? 'bg-slate-950/98 backdrop-blur-2xl' : 'bg-rose-600/98 backdrop-blur-2xl'}`}>
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0 shadow-lg ${t.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/20 text-white'}`}>
              {t.type === 'success' ? <Check size={16} className="md:w-[22px] md:h-[22px]" /> : <Sparkles size={16} className="md:w-[22px] md:h-[22px]" />}
            </div>
            <span className="leading-tight flex-1">{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
