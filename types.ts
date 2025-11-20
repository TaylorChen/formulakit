export enum SymbolCategory {
  COMMON = 'Common',
  GREEK = 'Greek',
  CALCULUS = 'Calculus',
  MATRIX = 'Matrix',
  SETS_LOGIC = 'Sets & Logic',
  RELATIONS = 'Relations',
  PHYSICS = 'Physics',
  CHEMISTRY = 'Chemistry',
  STYLES = 'Styles',
  ACCENTS = 'Accents',
  SPACES = 'Spaces',
  TEMPLATES = 'Templates'
}

export interface LatexSymbol {
  latex: string;
  label: string; // Display in UI. Can be text like "Quad Eq" or a symbol like "∑"
  isTemplate?: boolean; // If true, the label might be rendered as text instead of KaTeX
  description?: string; // For tooltip or help
}

export interface HelpItem {
  command: string;
  description: string;
  example?: string;
}

export interface HelpSection {
  title: string;
  items: HelpItem[];
}

export interface EditorProps {
  initialValue?: string;
  onChange?: (latex: string) => void;
  placeholder?: string;
}

export interface SymbolToolbarProps {
  onInsert: (symbol: string) => void;
}

// --- AI Configuration Types ---

export enum AIProvider {
  GEMINI = 'gemini',
  DEEPSEEK = 'deepseek',
  KIMI = 'kimi', // Moonshot
  QWEN = 'qwen', // Alibaba Tongyi
  GROK = 'grok', // xAI
  CUSTOM = 'custom' // Any OpenAI compatible
}

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseUrl?: string; // Optional for standard providers, required for Custom
  modelName?: string; // Override default model
}

// Global Definitions
declare global {
  interface Window {
    katex: any;
    // iOS WKWebView Message Handler
    webkit?: {
      messageHandlers?: {
        FormulaKit?: {
          postMessage: (message: any) => void;
        };
      };
    };
    // Android WebView Interface
    FormulaKit?: {
      postMessage: (message: string) => void;
    };
    // Inbound function called by Native App
    setEditorContent?: (latex: string) => void;
    setAIConfig?: (config: string) => void; // JSON string of AIConfig
  }
}