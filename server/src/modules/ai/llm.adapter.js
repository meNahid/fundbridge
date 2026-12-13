import { env } from '../../config/env.js';

/**
 * Optional LLM adapter (OpenAI-compatible chat completions).
 * The platform works without it: callers fall back to the deterministic,
 * source-grounded answer builder. Returns null when not configured.
 */
export async function askLlm({ system, user, maxTokens = 500 }) {
  if (!env.llm.apiKey || !env.llm.model) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${env.llm.baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.llm.apiKey}` },
      body: JSON.stringify({
        model: env.llm.model,
        temperature: 0.2,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`LLM provider returned ${response.status}`);
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    return content || null;
  } catch (error) {
    console.warn('[ai] provider unavailable, using local grounded answer builder:', error.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
