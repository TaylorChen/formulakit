import React, { useEffect, useState } from 'react';
import { Editor } from './components/Editor';
import { Github, Info, BookOpen, Smartphone } from 'lucide-react';

const App: React.FC = () => {
  const [isEmbedMode, setIsEmbedMode] = useState(false);

  useEffect(() => {
    // Check for 'embed' mode in URL params (e.g., ?mode=embed)
    // This allows Native Apps to load the editor without the landing page UI.
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'embed') {
      setIsEmbedMode(true);
    }
  }, []);

  // --- EMBED MODE (For iOS/Android SDK) ---
  if (isEmbedMode) {
    return (
      <div className="h-screen w-screen bg-white overflow-hidden flex flex-col">
        <Editor 
           initialValue="" 
           placeholder="Type LaTeX or use AI..."
        />
      </div>
    );
  }

  // --- LANDING PAGE MODE (For Demo/Documentation) ---
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header / Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg font-serif">
                Fx
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 leading-none tracking-tight">FormulaKit</h1>
                <p className="text-xs text-gray-500 mt-1">Universal LaTeX Editor SDK</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <a 
                href="#docs" 
                className="text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <BookOpen size={18} />
                <span className="hidden sm:inline">Docs</span>
              </a>
              <a 
                href="https://github.com/TaylorChen/formulakit" 
                target="_blank"
                rel="noreferrer"
                className="text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <Github size={18} />
                <span className="hidden sm:inline">GitHub</span>
              </a>
              <button className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-800 transition-colors">
                Get Started
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow p-4 sm:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Hero Section */}
          <div className="text-center space-y-4 mb-8">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              The AI-Powered Math Editor <br/>
              <span className="text-indigo-600">for Every Platform</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Integrate a full-featured LaTeX editor into your Web, iOS, and Android apps with a single unified codebase.
              Support for Physics, Chemistry, and AI-driven natural language conversion.
            </p>
          </div>

          {/* The Core Editor SDK Component */}
          <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden ring-1 ring-gray-900/5">
             <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <span className="text-xs text-gray-500 font-mono ml-2">Live Interactive Demo</span>
             </div>
             <Editor 
               initialValue="\int_{0}^{\infty} e^{-x^2} dx = \sqrt{\pi}" 
               placeholder="Type LaTeX here or use the AI assistant..."
             />
          </div>

          {/* Integration Guide Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <FeatureCard 
              icon={<Smartphone className="text-indigo-600" />}
              title="Native Bridge" 
              description="Pre-built communication layer for iOS (WKWebView) and Android. Receive typing events and AI results directly in native code."
            />
            <FeatureCard 
              icon={<Smartphone className="text-indigo-600" />}
              title="Multi-Model AI" 
              description="Out-of-the-box support for DeepSeek, Google Gemini, Qwen, and Grok. Let users describe formulas in natural language."
            />
            <FeatureCard 
              icon={<BookOpen className="text-indigo-600" />}
              title="Rich Symbol Lib" 
              description="Comprehensive libraries for Calculus, Linear Algebra, Chemistry (mhchem), and Physics. Customizable templates."
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
               <span className="font-bold text-gray-900">FormulaKit</span>
               <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium">v1.0.0</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">Open Source MIT License.</p>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-gray-900">Documentation</a>
            <a href="#" className="hover:text-gray-900">Integration Guide</a>
            <a href="#" className="hover:text-gray-900">Report Issue</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{title: string, description: string, icon: React.ReactNode}> = ({title, description, icon}) => (
  <div className="p-6 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
    <div className="mb-4 w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
      {icon}
    </div>
    <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
  </div>
);

export default App;
