import React from 'react';
import ReactDOM from 'react-dom/client';
import { Editor } from './components/Editor';
import { generateLatexFromText } from './services/aiService';
import * as Types from './types';

// Export React Component
export { Editor };
export { generateLatexFromText };
export * from './types';

// Export Vanilla JS Mount Function
export const mountEditor = (
  elementId: string, 
  props: Types.EditorProps = {}
) => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`FormulaKit: Element with id "${elementId}" not found.`);
    return;
  }

  const root = ReactDOM.createRoot(element);
  root.render(React.createElement(Editor, props));

  // Return an unmount function for cleanup
  return () => root.unmount();
};

// Export Global Object for browser script tags
if (typeof window !== 'undefined') {
  (window as any).FormulaKit = {
    mountEditor,
    Editor,
    generateLatexFromText
  };
}