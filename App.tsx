import React, { useState, useRef } from 'react';
import { translateContent } from './services/geminiService';
import { Language, TranslationState } from './types';
import LanguageSelector from './components/LanguageSelector';

const App: React.FC = () => {
  const [state, setState] = useState<TranslationState>({
    inputText: '',
    inputImage: null,
    targetLanguage: Language.ENGLISH, // Default target from Arabic usually
    translatedText: '',
    isLoading: false,
    error: null,
    mode: 'text',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTranslate = async () => {
    if (state.mode === 'text' && !state.inputText.trim()) {
      setState(prev => ({ ...prev, error: 'يرجى كتابة نص للترجمة.' }));
      return;
    }
    if (state.mode === 'image' && !state.inputImage) {
      setState(prev => ({ ...prev, error: 'يرجى رفع صورة تحتوي على نص.' }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null, translatedText: '' }));

    try {
      const result = await translateContent(
        state.inputText,
        state.mode === 'image' ? state.inputImage : null,
        state.targetLanguage
      );
      setState(prev => ({ ...prev, translatedText: result, isLoading: false }));
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'فشلت الترجمة. يرجى المحاولة مرة أخرى.' 
      }));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({ 
          ...prev, 
          inputImage: reader.result as string, 
          error: null,
          translatedText: '' 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearInput = () => {
    setState(prev => ({
      ...prev,
      inputText: '',
      inputImage: null,
      translatedText: '',
      error: null
    }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyToClipboard = () => {
    if (state.translatedText) {
      navigator.clipboard.writeText(state.translatedText);
    }
  };

  return (
    <div className="min-h-screen bg-sky-200 relative overflow-hidden flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-r from-blue-700 to-emerald-600 rounded-b-[3rem] shadow-2xl z-0"></div>
      <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
      <div className="absolute top-40 left-20 w-48 h-48 bg-emerald-400/20 rounded-full blur-3xl"></div>

      <div className="w-full max-w-5xl space-y-8 relative z-10">
        
        {/* Header */}
        <div className="text-center text-white space-y-2">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight drop-shadow-md">
            المترجم الشامل
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 font-light opacity-90">
            أداة ترجمة احترافية للنصوص والصور
          </p>
        </div>

        {/* Main Card - Dark Beige Background */}
        <div className="bg-[#E6DEC8] rounded-3xl shadow-2xl overflow-hidden border border-[#d6cba9]">
          
          {/* Controls Bar */}
          <div className="bg-[#E6DEC8] p-6 border-b border-[#d6cba9] flex flex-col md:flex-row gap-6 items-center justify-between">
            {/* Mode Toggles */}
            <div className="flex bg-[#d1c5a5] p-1.5 rounded-xl w-full md:w-auto shadow-inner">
              <button
                onClick={() => setState(prev => ({ ...prev, mode: 'text', error: null }))}
                className={`flex-1 md:flex-none px-6 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${
                  state.mode === 'text' 
                    ? 'bg-[#FAF7F2] text-emerald-800 shadow-md ring-1 ring-black/5' 
                    : 'text-stone-600 hover:text-stone-800'
                }`}
              >
                نصوص
              </button>
              <button
                onClick={() => setState(prev => ({ ...prev, mode: 'image', error: null }))}
                className={`flex-1 md:flex-none px-6 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${
                  state.mode === 'image' 
                    ? 'bg-[#FAF7F2] text-emerald-800 shadow-md ring-1 ring-black/5' 
                    : 'text-stone-600 hover:text-stone-800'
                }`}
              >
                صور / كاميرا
              </button>
            </div>

            {/* Language Selector */}
            <div className="w-full md:w-72">
              <LanguageSelector
                selectedLanguage={state.targetLanguage}
                onSelect={(lang) => setState(prev => ({ ...prev, targetLanguage: lang }))}
                disabled={state.isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#d6cba9] min-h-[450px]">
            
            {/* Input Section */}
            <div className="p-6 md:p-8 flex flex-col bg-[#E6DEC8]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-stone-600 uppercase tracking-wider">المحتوى الأصلي</h3>
                {(state.inputText || state.inputImage) && (
                  <button 
                    onClick={clearInput}
                    className="text-xs text-red-600 hover:text-red-800 font-bold transition-colors bg-red-100/50 px-3 py-1 rounded-full border border-red-200"
                  >
                    مسح
                  </button>
                )}
              </div>

              <div className="flex-1 flex flex-col">
                {state.mode === 'text' ? (
                  <textarea
                    value={state.inputText}
                    onChange={(e) => setState(prev => ({ ...prev, inputText: e.target.value }))}
                    placeholder="اكتب النص هنا..."
                    className="flex-1 w-full p-5 rounded-2xl border-stone-300 bg-[#FAF7F2] focus:bg-white focus:ring-2 focus:ring-emerald-600 transition-all resize-none text-stone-800 placeholder:text-stone-400 text-lg leading-relaxed shadow-inner"
                    spellCheck={false}
                    dir="auto"
                  />
                ) : (
                  <div className="flex-1 w-full border-2 border-dashed border-stone-400 rounded-2xl flex flex-col items-center justify-center p-6 bg-[#FAF7F2] hover:bg-emerald-50 hover:border-emerald-400 transition-all cursor-pointer relative group shadow-inner">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                    
                    {state.inputImage ? (
                      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#FAF7F2] shadow-sm border border-stone-200">
                        <img 
                          src={state.inputImage} 
                          alt="Input" 
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="text-center group-hover:scale-105 transition-transform duration-300">
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4">
                          <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <p className="text-base text-stone-700 font-bold">رفع صورة / كاميرا</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Output Section */}
            <div className="p-6 md:p-8 flex flex-col bg-[#dfd6bd]/50">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-emerald-800 uppercase tracking-wider">الترجمة ({state.targetLanguage})</h3>
                {state.translatedText && (
                  <button 
                    onClick={copyToClipboard}
                    className="text-xs text-emerald-800 hover:text-emerald-950 font-bold flex items-center gap-1 bg-emerald-100 px-3 py-1 rounded-full transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    نسخ النص
                  </button>
                )}
              </div>

              <div className="flex-1 w-full p-5 rounded-2xl bg-[#FAF7F2] border border-stone-300 shadow-sm overflow-auto relative min-h-[200px]">
                {state.isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#FAF7F2]/80 backdrop-blur-[1px] rounded-2xl z-10">
                    <div className="flex flex-col items-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-stone-300 border-t-emerald-600"></div>
                      <p className="mt-4 text-sm text-emerald-700 font-bold animate-pulse">جاري المعالجة...</p>
                    </div>
                  </div>
                ) : null}

                {state.translatedText ? (
                  <p className="text-xl leading-8 text-stone-900 whitespace-pre-wrap font-medium" dir="auto">
                    {state.translatedText}
                  </p>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-stone-400">
                    <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                    </svg>
                    <span className="italic">ستظهر الترجمة هنا</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-6 bg-[#E6DEC8] border-t border-[#d6cba9] flex justify-end">
            <div className="flex items-center gap-4 w-full md:w-auto">
              {state.error && (
                <span className="text-sm text-red-600 font-bold flex-1 md:flex-none text-right animate-pulse">
                  {state.error}
                </span>
              )}
              <button
                onClick={handleTranslate}
                disabled={state.isLoading}
                className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-emerald-600 text-white px-10 py-4 rounded-xl font-bold hover:shadow-lg hover:shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center justify-center gap-3 text-lg"
              >
                {state.isLoading ? 'جاري المعالجة...' : 'ترجمة الآن'}
                {!state.isLoading && (
                  <svg className="w-5 h-5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="text-center text-blue-900 text-sm font-medium opacity-70">
          <p>© 2024 المترجم الشامل. نظام معالجة مباشر.</p>
        </div>
      </div>
    </div>
  );
};

export default App;