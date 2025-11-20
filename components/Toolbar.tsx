import React, { useState } from 'react';
import { SymbolCategory, SymbolToolbarProps } from '../types';
import { SYMBOLS } from '../constants';

const Toolbar: React.FC<SymbolToolbarProps> = ({ onInsert }) => {
  const [activeCategory, setActiveCategory] = useState<SymbolCategory>(SymbolCategory.COMMON);

  return (
    <div className="flex flex-col border-b border-gray-200 bg-gray-50">
      {/* Category Tabs */}
      <div className="flex overflow-x-auto scrollbar-hide border-b border-gray-200 px-2">
        {Object.values(SymbolCategory).map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`
              px-3 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors focus:outline-none flex-shrink-0
              ${activeCategory === category 
                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }
            `}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Symbol Grid */}
      <div className="p-2 h-40 overflow-y-auto bg-gray-50">
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
          {SYMBOLS[activeCategory].map((symbol, index) => {
            // Custom style for styling buttons to mimic their effect
            let styleClass = "font-serif";
            if (activeCategory === SymbolCategory.STYLES) {
               if (symbol.label === 'B') styleClass = "font-bold";
               if (symbol.label === 'i') styleClass = "italic";
               if (symbol.label === 'R') styleClass = "font-serif";
               if (symbol.label === 'C') styleClass = "font-cursive"; // Approximation
               if (symbol.label === 'bb') styleClass = "font-black";
            }

            return (
              <button
                key={`${activeCategory}-${index}`}
                onClick={() => onInsert(symbol.latex)}
                className={`
                  min-h-[36px] flex items-center justify-center rounded bg-white border border-gray-200 shadow-sm 
                  hover:border-indigo-400 hover:shadow hover:text-indigo-600 hover:-translate-y-0.5 transition-all text-gray-700 relative group
                  ${symbol.isTemplate ? 'col-span-2 px-2' : 'aspect-square'}
                `}
                title={symbol.description || symbol.latex}
              >
                 <span className={`
                   ${symbol.isTemplate ? 'text-xs font-sans font-medium truncate' : `text-lg ${styleClass}`}
                 `}>
                   {symbol.label}
                 </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;