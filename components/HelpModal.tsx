import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { HELP_DATA } from '../constants';

interface HelpModalProps {
  onClose: () => void;
  onInsert: (cmd: string) => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ onClose, onInsert }) => {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const handleCopy = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  return (
    <div className="absolute inset-0 z-30 bg-black/10 flex items-center justify-center p-4 backdrop-blur-[2px]">
      <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-3xl h-[80vh] flex flex-col animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">LaTeX Cheat Sheet</h2>
            <p className="text-xs text-gray-500">Quick reference guide. Click to insert.</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HELP_DATA.map((section, idx) => (
              <div key={idx} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                <div className="bg-indigo-50/50 px-4 py-2 border-b border-indigo-100">
                  <h3 className="font-semibold text-indigo-900 text-sm">{section.title}</h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {section.items.map((item, i) => (
                    <div 
                      key={i} 
                      className="group flex items-center justify-between p-3 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => onInsert(item.command)}
                    >
                      <div className="flex flex-col">
                         <span className="text-xs font-medium text-gray-900 font-mono bg-gray-100 px-1.5 py-0.5 rounded w-fit mb-1">
                           {item.command}
                         </span>
                         <span className="text-xs text-gray-500">{item.description}</span>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(item.command);
                          }}
                          className="p-1.5 hover:bg-white rounded border border-transparent hover:border-gray-200 text-gray-400 hover:text-blue-600"
                          title="Copy"
                        >
                          {copiedCmd === item.command ? <Check size={14} className="text-green-500"/> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-gray-200 px-6 py-3 text-xs text-gray-400 flex justify-between">
          <span>Pro Tip: You can copy these commands directly into your document.</span>
          <span>Based on katex.org</span>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;