/**
 * FormulaKit Bridge
 * Handles bi-directional communication between the WebView and Native App (iOS/Android).
 */

export const PlatformBridge = {
  /**
   * Sends a message to the host application.
   * Protocol: { type: string, payload: any, timestamp: number }
   */
  postMessage: (type: string, payload: any) => {
    const message = { type, payload, timestamp: Date.now() };
    const jsonMessage = JSON.stringify(message);

    try {
      // iOS WKWebView
      if (window.webkit?.messageHandlers?.FormulaKit) {
        window.webkit.messageHandlers.FormulaKit.postMessage(message);
      } 
      // Android WebView (injected object)
      else if (window.FormulaKit) {
        window.FormulaKit.postMessage(jsonMessage);
      }
      // Dev/Web Console Fallback
      else {
        console.debug('[FormulaKit Bridge Output]:', message);
      }
    } catch (e) {
      console.error('[FormulaKit Bridge Error]:', e);
    }
  }
};

/**
 * Type definitions for expected incoming events
 */
export const BridgeEvents = {
  ON_CHANGE: 'onChange',
  ON_AI_START: 'onAiStart',
  ON_AI_SUCCESS: 'onAiSuccess',
  ON_AI_ERROR: 'onAiError'
};