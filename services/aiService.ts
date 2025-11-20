import { GoogleGenAI } from "@google/genai";
import { AIConfig, AIProvider } from "../types";

const SYSTEM_PROMPT = `You are a professional LaTeX expert. Your task is to convert the user's natural language description into a valid standard LaTeX mathematical formula string. 

Rules:
1. Return ONLY the raw LaTeX code.
2. Do NOT include markdown code blocks (like \`\`\`latex ... \`\`\`).
3. Do NOT include explanations.
4. Use standard notation.
5. If the input is unclear, try to generate the most plausible formula.`;

// Default configurations for providers
const PROVIDER_DEFAULTS: Record<string, { baseUrl: string, model: string }> = {
  [AIProvider.DEEPSEEK]: {
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-chat"
  },
  [AIProvider.KIMI]: {
    baseUrl: "https://api.moonshot.cn/v1",
    model: "moonshot-v1-8k"
  },
  [AIProvider.QWEN]: {
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    model: "qwen-turbo"
  },
  [AIProvider.GROK]: {
    baseUrl: "https://api.x.ai/v1",
    model: "grok-beta"
  }
};

/**
 * Unified AI Generation Service
 */
export const generateLatexFromText = async (prompt: string, config: AIConfig): Promise<string> => {
  if (!config.apiKey) {
    throw new Error("API Key is missing. Please configure it in settings.");
  }

  // 1. Handle Google Gemini (Unique SDK)
  if (config.provider === AIProvider.GEMINI) {
    return generateWithGemini(prompt, config.apiKey);
  }

  // 2. Handle OpenAI Compatible Providers (DeepSeek, Kimi, Qwen, Grok, etc.)
  return generateWithOpenAICompatible(prompt, config);
};

// --- Gemini Implementation ---
const generateWithGemini = async (prompt: string, apiKey: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.1,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No content generated.");
    return cleanLatex(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

// --- Generic OpenAI Compatible Implementation ---
const generateWithOpenAICompatible = async (prompt: string, config: AIConfig): Promise<string> => {
  const defaults = PROVIDER_DEFAULTS[config.provider] || { baseUrl: '', model: '' };
  
  // Determine URL and Model
  const baseUrl = (config.baseUrl || defaults.baseUrl).replace(/\/$/, ''); // remove trailing slash
  const endpoint = `${baseUrl}/chat/completions`;
  const model = config.modelName || defaults.model;

  if (!baseUrl) {
    throw new Error("Base URL is required for Custom providers.");
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt }
        ],
        temperature: 0.1,
        stream: false
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API Error ${response.status}: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) throw new Error("Empty response from AI provider.");
    return cleanLatex(content);

  } catch (error) {
    console.error(`${config.provider} API Error:`, error);
    throw error;
  }
};

// Helper to remove markdown formatting
const cleanLatex = (text: string): string => {
  return text.trim()
    .replace(/^```latex\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/, '')
    .replace(/\\$/g, ''); // Remove trailing backslashes usually appearing in stream cuts
};