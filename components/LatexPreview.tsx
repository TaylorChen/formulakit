import React, { useEffect, useRef, useState } from 'react';

interface LatexPreviewProps {
  latex: string;
  className?: string;
}

const LatexPreview: React.FC<LatexPreviewProps> = ({ latex, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  // Check for KaTeX availability (it loads via defer in index.html)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    let timeout: ReturnType<typeof setTimeout>;

    if (window.katex) {
      setStatus('ready');
    } else {
      // Check every 100ms
      interval = setInterval(() => {
        if (window.katex) {
          setStatus('ready');
          clearInterval(interval);
          clearTimeout(timeout);
        }
      }, 100);

      // Timeout after 5 seconds
      timeout = setTimeout(() => {
        if (!window.katex) {
          setStatus('error');
          clearInterval(interval);
        }
      }, 5000);
    }

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  // Render whenever latex changes or katex finishes loading
  useEffect(() => {
    if (containerRef.current && status === 'ready' && window.katex) {
      try {
        // Use renderToString instead of render to bypass "Quirks Mode" check
        // which can trigger falsely in some WebView/iframe environments.
        const html = window.katex.renderToString(latex, {
          throwOnError: false,
          displayMode: true,
          output: 'html', // Render to HTML for accessibility
        });
        containerRef.current.innerHTML = html;
      } catch (e) {
        console.error("KaTeX rendering error:", e);
        // Provide a visual fallback if render fails
        containerRef.current.innerHTML = `<span style="color:#ef4444; font-family:monospace; font-size: 0.875rem;">Syntax Error</span>`;
      }
    }
  }, [latex, status]);

  return (
    <div 
      ref={containerRef} 
      className={`flex items-center justify-center min-h-[80px] p-4 overflow-x-auto ${className}`}
    >
      {status === 'loading' && (
        <span className="text-gray-400 text-sm animate-pulse flex items-center gap-2">
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
          Loading renderer...
        </span>
      )}
      {status === 'error' && (
        <div className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded border border-red-100">
          ⚠️ Failed to load LaTeX engine. Check internet connection.
        </div>
      )}
    </div>
  );
};

export default LatexPreview;