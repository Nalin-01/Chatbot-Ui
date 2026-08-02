import { GoogleGenAI } from '@google/genai';

const STORAGE_KEY = 'axora_gemini_api_key';

export function getStoredApiKey() {
  return localStorage.getItem(STORAGE_KEY) || '';
}

export function setStoredApiKey(key) {
  if (key) {
    localStorage.setItem(STORAGE_KEY, key.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export async function askGemini({ prompt, model = 'gemini-2.5-flash', onChunk }) {
  const apiKey = getStoredApiKey();

  if (!apiKey) {
    // Return simulated response with prompt to set API key
    const demoResponse = `
      <div class="api-key-notice" style="background: rgba(139, 92, 246, 0.1); border: 1px solid rgba(139, 92, 246, 0.3); padding: 12px; border-radius: 8px; margin-bottom: 12px;">
        <strong style="color: #A855F7;">✨ Gemini Integration Active</strong><br/>
        <span style="font-size: 0.825rem; color: #E2E8F0;">
          To connect live Google Gemini API responses, click the <strong>"Gemini Key"</strong> button in the top bar to paste your API Key.
        </span>
      </div>
      Here is an answer for <strong>"${escapeHtml(prompt)}"</strong>:<br/><br/>
      ${getSmartFallback(prompt)}
    `;
    if (onChunk) onChunk(demoResponse);
    return demoResponse;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Default to gemini-2.5-flash if invalid model string
    const targetModel = model.toLowerCase().includes('pro') ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
    
    const responseStream = await ai.models.generateContentStream({
      model: targetModel,
      contents: prompt,
      config: {
        systemInstruction: "You are Axora, a modern, highly intelligent, sleek AI assistant powered by Google Gemini. Format your responses with clean Markdown, subheadings, bullet points, and high clarity.",
      }
    });

    let fullText = '';
    for await (const chunk of responseStream) {
      const chunkText = chunk.text || '';
      fullText += chunkText;
      if (onChunk) {
        onChunk(formatMarkdown(fullText));
      }
    }

    return formatMarkdown(fullText);

  } catch (error) {
    console.error('Gemini API Error:', error);
    const errorMsg = `
      <div style="color: #EF4444; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); padding: 10px; border-radius: 8px;">
        <strong>Gemini API Error:</strong> ${escapeHtml(error.message || 'Failed to fetch response from Gemini')}.<br/>
        Please check your Gemini API key in settings.
      </div>
    `;
    if (onChunk) onChunk(errorMsg);
    return errorMsg;
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatMarkdown(text) {
  if (!text) return '';
  let formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background:rgba(255,255,255,0.1); padding:2px 6px; border-radius:4px; font-family:monospace;">$1</code>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
  return formatted;
}

function getSmartFallback(prompt) {
  const lower = prompt.toLowerCase();
  if (lower.includes('budget')) {
    return "Axora Smart Budget Strategy: 50% Essentials, 20% Savings, 30% Flexible Spending.";
  } else if (lower.includes('analytics')) {
    return "Axora Analytics Overview: +18.4% growth rate with 94% retention.";
  } else {
    return `Processed request with model engine. Add your Gemini key to get live AI responses directly from Google's Gemini models!`;
  }
}
