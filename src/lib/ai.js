const GEMINI_KEY = process.env.REACT_APP_GEMINI_KEY
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`

export async function callAI(prompt, systemPrompt = '') {
  const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt

  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: fullPrompt }] }],
      generationConfig: { maxOutputTokens: 1200, temperature: 0.8 },
    }),
  })
  if (!res.ok) throw new Error(`AI error: ${res.status}`)
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

export const SYSTEM_HONEYBOO = `Kamu adalah senior content strategist untuk Honey Boo, brand diaper bag & cooler bag Indonesia yang modern, fungsional, dan affordable untuk ibu muda Indonesia. Selalu tulis dalam Bahasa Indonesia yang natural dan relatable.`
