import React, { useState, useRef, useCallback, useEffect } from 'react';
import { EditorProps, AIConfig, AIProvider } from '../types';
import Toolbar from './Toolbar';
import LatexPreview from './LatexPreview';
import HelpModal from './HelpModal';
import { generateLatexFromText } from '../services/aiService';
import { PlatformBridge, BridgeEvents } from '../utils/bridge';
import { Sparkles, Copy, Check, Trash2, Settings, X, Undo2, Redo2, HelpCircle, FileCode } from 'lucide-react';

export const Editor: React.FC<EditorProps> = ({ 
  initialValue = '', 
  onChange, 
  placeholder 
}) => {
  // State
  const [latex, setLatex] = useState(initialValue);
  const [history, setHistory] = useState<string[]>([initialValue]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // UI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showAiInput, setShowAiInput] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedMathML, setCopiedMathML] = useState(false);

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Default AI Config
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    provider: AIProvider.GEMINI,
    apiKey: process.env.API_KEY || '',
    modelName: ''
  });

  // --- Native Bridge Setup ---
  useEffect(() => {
    window.setEditorContent = (newLatex: string) => {
      updateLatex(newLatex, true); // Treat external update as a new history entry
    };
    window.setAIConfig = (configStr: string) => {
      try {
        const config = JSON.parse(configStr);
        setAiConfig(prev => ({ ...prev, ...config }));
      } catch (e) { console.error('Invalid AI Config', e); }
    };
    return () => {
      delete window.setEditorContent;
      delete window.setAIConfig;
    };
  }, []);

  // --- Core Logic: Update & History ---
  const updateLatex = (newValue: string, addToHistory = true) => {
    setLatex(newValue);
    if (onChange) onChange(newValue);
    PlatformBridge.postMessage(BridgeEvents.ON_CHANGE, { latex: newValue });

    if (addToHistory) {
      // If we are not at the end of history, cut off the future
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newValue);
      
      // Limit history size to 50
      if (newHistory.length > 50) newHistory.shift();
      
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  };

  // Simple wrapper for typing (debouncing could be added here for performance)
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    // For simple typing, we update state but might defer history in a real app. 
    // For this SDK, we'll update history on every change to ensure robust Undo.
    updateLatex(e.target.value, true);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setLatex(prev);
      setHistoryIndex(historyIndex - 1);
      if (onChange) onChange(prev);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setLatex(next);
      setHistoryIndex(historyIndex + 1);
      if (onChange) onChange(next);
    }
  };

  // --- Insertion Logic ---
  const handleInsertSymbol = useCallback((symbol: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    // Handle text selection wrapping (e.g. wrap "x" with "\sqrt{x}")
    const selectedText = latex.substring(start, end);
    let newText = "";
    
    // Check if symbol is a function like \sqrt{x} (placeholder x)
    // If selectedText exists and symbol contains 'x' or 'a', we might replace it.
    // Simplified logic: Just insert at cursor.
    newText = latex.substring(0, start) + symbol + latex.substring(end);
    
    updateLatex(newText, true);

    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + symbol.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  }, [latex, history, historyIndex]);

  // --- AI Logic ---
  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    if (!aiConfig.apiKey) {
      setShowSettings(true);
      alert("Please configure your API Key first.");
      return;
    }
    setIsAiLoading(true);
    PlatformBridge.postMessage(BridgeEvents.ON_AI_START, { prompt: aiPrompt });

    try {
      const result = await generateLatexFromText(aiPrompt, aiConfig);
      updateLatex(result, true);
      setShowAiInput(false);
      setAiPrompt('');
      PlatformBridge.postMessage(BridgeEvents.ON_AI_SUCCESS, { result });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      PlatformBridge.postMessage(BridgeEvents.ON_AI_ERROR, { error: msg });
      alert(`AI Error: ${msg}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  // --- Clipboard Logic ---
  const handleCopy = () => {
    navigator.clipboard.writeText(latex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyMathML = () => {
    try {
      const mathml = window.katex.renderToString(latex, {
        throwOnError: false,
        output: 'mathml'
      });
      // KaTeX wraps in <span class="katex">...<math>...</math>...</span>
      // We need to extract the <math> tag or just copy the string.
      // Let's extract the inner HTML of the hidden accessible math.
      const temp = document.createElement('div');
      temp.innerHTML = mathml;
      const mathTag = temp.querySelector('math');
      if (mathTag) {
        navigator.clipboard.writeText(mathTag.outerHTML);
        setCopiedMathML(true);
        setTimeout(() => setCopiedMathML(false), 2000);
      }
    } catch(e) {
      console.error("MathML Generation failed", e);
    }
  };

  return (
    <div className="flex flex-col w-full bg-white h-full relative">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2 bg-gray-50 select-none">
        <div className="flex items-center gap-2">
          <button onClick={undo} disabled={historyIndex === 0} className="p-1.5 text-gray-500 hover:text-gray-900 disabled:opacity-30 transition">
            <Undo2 size={18} />
          </button>
          <button onClick={redo} disabled={historyIndex === history.length - 1} className="p-1.5 text-gray-500 hover:text-gray-900 disabled:opacity-30 transition">
            <Redo2 size={18} />
          </button>
          <div className="h-4 w-[1px] bg-gray-300 mx-1" />
          <button 
            onClick={() => setShowAiInput(!showAiInput)}
            className={`
              flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold transition-all uppercase tracking-wide
              ${showAiInput ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300' : 'text-gray-600 hover:bg-gray-200'}
            `}
          >
            <Sparkles size={14} /> AI Copilot
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={() => setShowHelp(true)} className="p-1.5 text-gray-500 hover:text-blue-600 transition" title="Cheat Sheet">
            <HelpCircle size={18} />
          </button>
          <button onClick={() => setShowSettings(true)} className="p-1.5 text-gray-500 hover:text-gray-900 transition" title="Settings">
            <Settings size={18} />
          </button>
          <button onClick={() => updateLatex('', true)} className="p-1.5 text-gray-400 hover:text-red-500 transition" title="Clear All">
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Help Modal */}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} onInsert={(cmd) => { handleInsertSymbol(cmd); setShowHelp(false); }} />}

      {/* AI Settings Modal (Simplified) */}
      {showSettings && (
        <div className="absolute inset-0 z-40 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Settings</h3>
              <button onClick={() => setShowSettings(false)}><X size={20} className="text-gray-500" /></button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">AI Provider</label>
                <select 
                  value={aiConfig.provider}
                  onChange={(e) => setAiConfig({...aiConfig, provider: e.target.value as AIProvider})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={AIProvider.GEMINI}>Google Gemini</option>
                  <option value={AIProvider.DEEPSEEK}>DeepSeek</option>
                  <option value={AIProvider.KIMI}>Moonshot (Kimi)</option>
                  <option value={AIProvider.QWEN}>Alibaba Qwen</option>
                  <option value={AIProvider.GROK}>xAI Grok</option>
                  <option value={AIProvider.CUSTOM}>Custom OpenAI</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                <input 
                  type="password" 
                  value={aiConfig.apiKey}
                  onChange={(e) => setAiConfig({...aiConfig, apiKey: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  placeholder="sk-..."
                />
              </div>
              {aiConfig.provider === AIProvider.CUSTOM && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Base URL</label>
                  <input 
                    type="text" 
                    value={aiConfig.baseUrl || ''}
                    onChange={(e) => setAiConfig({...aiConfig, baseUrl: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  />
                </div>
              )}
              <button onClick={() => setShowSettings(false)} className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 mt-2">
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Input Bar */}
      {showAiInput && (
        <div className="bg-indigo-50 p-3 border-b border-indigo-100 animate-in slide-in-from-top-2 flex gap-2">
           <input
              autoFocus
              className="flex-1 border border-indigo-200 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Describe formula (e.g. 'Maxwell equations')"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate()}
           />
           <button 
             onClick={handleAiGenerate}
             disabled={isAiLoading}
             className="bg-indigo-600 text-white px-4 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
           >
             {isAiLoading ? 'Thinking...' : 'Generate'}
           </button>
        </div>
      )}

      {/* Main Editor Area */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        
        {/* Left: Edit */}
        <div className="flex flex-col w-full md:w-1/2 border-b md:border-b-0 md:border-r border-gray-200 h-1/2 md:h-auto">
           <Toolbar onInsert={handleInsertSymbol} />
           <textarea
            ref={textareaRef}
            value={latex}
            onChange={handleInputChange}
            placeholder={placeholder || "Type LaTeX code here..."}
            className="flex-1 w-full p-4 font-mono text-sm resize-none focus:outline-none bg-white text-gray-800 leading-relaxed"
            spellCheck={false}
           />
        </div>

        {/* Right: Preview */}
        <div className="flex flex-col w-full md:w-1/2 bg-gray-50/50 h-1/2 md:h-auto">
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white/80 backdrop-blur">
            <span className="text-xs font-bold text-gray-500 uppercase">Preview</span>
            <div className="flex gap-2">
              <button 
                onClick={handleCopyMathML}
                className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors"
                title="Copy as MathML (Word compatible)"
              >
                {copiedMathML ? <Check size={14} className="text-green-600"/> : <FileCode size={14}/>}
                <span className="hidden sm:inline">MathML</span>
              </button>
              <button 
                onClick={handleCopy}
                className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors"
                title="Copy LaTeX Source"
              >
                {copied ? <Check size={14} className="text-green-600"/> : <Copy size={14}/>}
                <span className="hidden sm:inline">LaTeX</span>
              </button>
            </div>
          </div>
          
          <div className="flex-1 flex items-center justify-center p-6 overflow-auto bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
            {latex ? (
              <LatexPreview latex={latex} className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 min-w-[200px] text-2xl text-gray-900" />
            ) : (
              <div className="text-gray-400 text-sm italic">Rendered formula will appear here</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};