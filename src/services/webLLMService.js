// webLLMService.js — In-browser LLM via WebGPU (@mlc-ai/web-llm)
// Models run entirely in the browser — no API key needed, first load downloads weights.

let engine = null
let loadedModelId = null

export const WEB_LLM_MODELS = [
  { id: 'TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC', label: 'TinyLlama 1.1B (~650 MB) — fastest' },
  { id: 'Llama-3.2-1B-Instruct-q4f32_1-MLC', label: 'Llama 3.2 1B (~750 MB) — recommended' },
  { id: 'Llama-3.2-3B-Instruct-q4f32_1-MLC', label: 'Llama 3.2 3B (~2 GB)' },
  { id: 'Phi-3.5-mini-instruct-q4f16_1-MLC', label: 'Phi 3.5 Mini (~2.4 GB)' },
  { id: 'gemma-2-2b-it-q4f16_1-MLC', label: 'Gemma 2 2B IT (~1.5 GB)' },
]

export function isWebLLMLoaded() {
  return !!engine && !!loadedModelId
}

export function getLoadedModelId() {
  return loadedModelId
}

export async function loadWebLLMModel(modelId, onProgress) {
  const { CreateMLCEngine } = await import('@mlc-ai/web-llm')
  engine = null
  loadedModelId = null
  engine = await CreateMLCEngine(modelId, {
    initProgressCallback: (report) => {
      onProgress?.(report)
    },
  })
  loadedModelId = modelId
  return engine
}

export async function queryWebLLM(prompt) {
  if (!engine) {
    throw new Error('No WebLLM model loaded. Go to AI Settings → WebLLM and load a model first.')
  }
  const reply = await engine.chat.completions.create({
    messages: [
      { role: 'system', content: 'You are a helpful construction project management assistant. Be concise and practical.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
  })
  return reply.choices[0].message.content
}

export async function testWebLLM() {
  const result = await queryWebLLM('Say "WebLLM is working!" and nothing else.')
  return result
}

export function unloadWebLLM() {
  engine = null
  loadedModelId = null
}
