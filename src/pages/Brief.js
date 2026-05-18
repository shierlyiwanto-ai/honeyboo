import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { callAI, SYSTEM_HONEYBOO } from '../lib/ai'

const PLATFORM = ['TikTok', 'Instagram', 'Shopee']
const GOAL_MAP = { awareness: 'brand awareness & jangkauan baru', conversion: 'konversi penjualan', engagement: 'engagement & interaksi komunitas', edukasi: 'edukasi fitur & manfaat produk' }
const TONE_MAP = { fun: 'fun, relatable, kasual seperti ngobrol dengan teman', premium: 'premium, aspirational, elegan', edukasi: 'edukatif, informatif, helpful', emosional: 'emosional, storytelling, menyentuh hati' }

export default function Brief() {
  const { profile } = useAuth()
  const [tab, setTab] = useState('ideas')
  const [savedBriefs, setSavedBriefs] = useState([])
  const [loadingBriefs, setLoadingBriefs] = useState(false)

  // Ideas state
  const [ideasForm, setIdeasForm] = useState({ produk: '', platform: 'TikTok', goal: 'awareness', format: 'Semua format' })
  const [ideas, setIdeas] = useState([])
  const [genIdeas, setGenIdeas] = useState(false)

  // Brief state
  const [briefForm, setBriefForm] = useState({ produk: '', platform: 'TikTok', goal: 'conversion', tone: 'fun' })
  const [briefOut, setBriefOut] = useState('')
  const [genBrief, setGenBrief] = useState(false)
  const [savingBrief, setSavingBrief] = useState(false)

  useEffect(() => { if (tab === 'saved') fetchSavedBriefs() }, [tab])

  async function fetchSavedBriefs() {
    setLoadingBriefs(true)
    const { data } = await supabase.from('briefs').select('*').eq('user_id', profile.id).order('created_at', { ascending: false })
    setSavedBriefs(data || [])
    setLoadingBriefs(false)
  }

  async function handleGenIdeas(e) {
    e.preventDefault()
    if (!ideasForm.produk) return
    setGenIdeas(true)
    setIdeas([])
    try {
      const raw = await callAI(
        `Platform: ${ideasForm.platform} | Tujuan: ${GOAL_MAP[ideasForm.goal]} | Format: ${ideasForm.format}\nProduk/tema: ${ideasForm.produk}\n\nBuat 4 ide konten kreatif untuk Honey Boo. Respons HANYA JSON array tanpa teks lain:\n[{"platform":"${ideasForm.platform}","format":"format spesifik","judul":"judul konten","hook":"hook pembuka yang stop-the-scroll","angle":"angle kreatif 1 kalimat"}]`,
        SYSTEM_HONEYBOO
      )
      const clean = raw.replace(/```json|```/g, '').trim()
      setIdeas(JSON.parse(clean))
    } catch { setIdeas([]) }
    setGenIdeas(false)
  }

  async function handleGenBrief(e) {
    e.preventDefault()
    if (!briefForm.produk) return
    setGenBrief(true)
    setBriefOut('')
    try {
      const text = await callAI(
        `Buat full content brief untuk:\nPlatform: ${briefForm.platform}\nProduk: ${briefForm.produk}\nTujuan: ${GOAL_MAP[briefForm.goal]}\nTone: ${TONE_MAP[briefForm.tone]}\n\nFormat output WAJIB seperti ini:\n\n🎣 HOOK\n[kalimat pembuka yang stop-the-scroll]\n\n🎬 VISUAL DIRECTION\n[deskripsi setting, talent, props, warna, angle kamera]\n\n📝 CAPTION SIAP POSTING\n[caption lengkap siap copy-paste]\n\n#️⃣ HASHTAG\n[hashtag relevan]\n\n📣 CTA\n[call to action yang spesifik]\n\nTulis langsung kontennya tanpa pembuka.`,
        SYSTEM_HONEYBOO
      )
      setBriefOut(text)
    } catch { setBriefOut('Gagal generate. Coba lagi.') }
    setGenBrief(false)
  }

  async function saveBrief() {
    if (!briefOut) return
    setSavingBrief(true)
    await supabase.from('briefs').insert({ user_id: profile.id, produk: briefForm.produk, platform: briefForm.platform, tujuan: briefForm.goal, tone: briefForm.tone, hasil_brief: briefOut })
    setSavingBrief(false)
    alert('Brief tersimpan!')
  }

  async function hapusBrief(id) {
    if (!window.confirm('Hapus brief ini?')) return
    await supabase.from('briefs').delete().eq('id', id)
    fetchSavedBriefs()
  }

  return (
    <div>
      <div style={s.pageHd}>
        <div>
          <h1 style={s.title}>AI Brief Generator</h1>
          <p style={s.sub}>Ide konten & full brief siap posting untuk Honey Boo</p>
        </div>
      </div>

      <div style={s.tabs}>
        {[['ideas', 'Ide Konten'], ['brief', 'Full Brief'], ['saved', 'Tersimpan']].map(([k, l]) => (
          <button key={k} style={{ ...s.tab, ...(tab === k ? s.tabActive : {}) }} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'ideas' && (
        <>
          <div style={s.card}>
            <h3 style={s.cardTitle}>Generate ide konten</h3>
            <form onSubmit={handleGenIdeas}>
              <div style={s.formGrid}>
                <div style={{ ...s.field, gridColumn: '1/-1' }}>
                  <label style={s.label}>Produk / tema</label>
                  <input style={s.input} value={ideasForm.produk} onChange={e => setIdeasForm(f => ({ ...f, produk: e.target.value }))} placeholder="Misal: Diaper Bag Forest Series, Cooler Bag Pastel..." required />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Platform</label>
                  <select style={s.input} value={ideasForm.platform} onChange={e => setIdeasForm(f => ({ ...f, platform: e.target.value }))}>
                    {PLATFORM.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Tujuan</label>
                  <select style={s.input} value={ideasForm.goal} onChange={e => setIdeasForm(f => ({ ...f, goal: e.target.value }))}>
                    <option value="awareness">Brand awareness</option>
                    <option value="conversion">Konversi / jualan</option>
                    <option value="engagement">Engagement</option>
                    <option value="edukasi">Edukasi produk</option>
                  </select>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Format</label>
                  <select style={s.input} value={ideasForm.format} onChange={e => setIdeasForm(f => ({ ...f, format: e.target.value }))}>
                    <option>Semua format</option>
                    <option>Reels / Video</option>
                    <option>Carousel</option>
                    <option>Feed Photo</option>
                    <option>Story</option>
                  </select>
                </div>
              </div>
              <button style={s.btnPrimary} type="submit" disabled={genIdeas}>
                {genIdeas ? '✦ Generating...' : '✦ Generate 4 ide'}
              </button>
            </form>
          </div>

          {genIdeas && <div style={s.loading}>Sedang menyusun ide konten...</div>}
          {ideas.map((idea, i) => (
            <div key={i} style={s.ideaCard}>
              <div style={s.ideaHd}>
                <span style={s.pfBadge}>{idea.platform}</span>
                <span style={s.ideaFormat}>{idea.format}</span>
              </div>
              <div style={s.ideaJudul}>{idea.judul}</div>
              <div style={s.ideaHook}>"{idea.hook}"</div>
              <div style={s.ideaAngle}>Angle: {idea.angle}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button style={s.btnSecondary} onClick={() => { setTab('brief'); setBriefForm(f => ({ ...f, produk: idea.judul })) }}>
                  Buat full brief →
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === 'brief' && (
        <>
          <div style={s.card}>
            <h3 style={s.cardTitle}>Generate full brief</h3>
            <form onSubmit={handleGenBrief}>
              <div style={s.formGrid}>
                <div style={{ ...s.field, gridColumn: '1/-1' }}>
                  <label style={s.label}>Produk</label>
                  <input style={s.input} value={briefForm.produk} onChange={e => setBriefForm(f => ({ ...f, produk: e.target.value }))} placeholder="Misal: Cooler Bag Pastel Series..." required />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Platform</label>
                  <select style={s.input} value={briefForm.platform} onChange={e => setBriefForm(f => ({ ...f, platform: e.target.value }))}>
                    {PLATFORM.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Tujuan</label>
                  <select style={s.input} value={briefForm.goal} onChange={e => setBriefForm(f => ({ ...f, goal: e.target.value }))}>
                    <option value="awareness">Brand awareness</option>
                    <option value="conversion">Konversi / jualan</option>
                    <option value="engagement">Engagement</option>
                    <option value="edukasi">Edukasi produk</option>
                  </select>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Tone</label>
                  <select style={s.input} value={briefForm.tone} onChange={e => setBriefForm(f => ({ ...f, tone: e.target.value }))}>
                    <option value="fun">Fun & relatable</option>
                    <option value="premium">Premium / aspirational</option>
                    <option value="edukasi">Edukatif</option>
                    <option value="emosional">Emosional / storytelling</option>
                  </select>
                </div>
              </div>
              <button style={s.btnPrimary} type="submit" disabled={genBrief}>
                {genBrief ? '✦ Generating...' : '✦ Buat full brief'}
              </button>
            </form>
          </div>

          {genBrief && <div style={s.loading}>Menyusun brief lengkap...</div>}
          {briefOut && (
            <div style={s.card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <h3 style={s.cardTitle}>Brief: {briefForm.produk}</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={s.btnSecondary} onClick={() => navigator.clipboard.writeText(briefOut).then(() => alert('Tersalin!'))}>Copy</button>
                  <button style={s.btnPrimary} onClick={saveBrief} disabled={savingBrief}>{savingBrief ? 'Menyimpan...' : 'Simpan'}</button>
                </div>
              </div>
              <pre style={s.briefPre}>{briefOut}</pre>
            </div>
          )}
        </>
      )}

      {tab === 'saved' && (
        <>
          <h3 style={{ fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 14 }}>Brief tersimpan</h3>
          {loadingBriefs ? <div style={s.loading}>Memuat...</div> : savedBriefs.length === 0 ? (
            <div style={s.empty}>Belum ada brief tersimpan.</div>
          ) : savedBriefs.map(b => (
            <div key={b.id} style={s.card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#2C2C2A' }}>{b.produk}</div>
                  <div style={{ fontSize: 11, color: '#B4B2A9', marginTop: 2 }}>{b.platform} · {new Date(b.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={s.btnSecondary} onClick={() => navigator.clipboard.writeText(b.hasil_brief).then(() => alert('Tersalin!'))}>Copy</button>
                  <button style={{ ...s.btnSecondary, color: '#A32D2D' }} onClick={() => hapusBrief(b.id)}>Hapus</button>
                </div>
              </div>
              <pre style={{ ...s.briefPre, maxHeight: 160, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to bottom, black 70%, transparent)' }}>{b.hasil_brief}</pre>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

const s = {
  pageHd: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontSize: 20, fontWeight: 600, color: '#2C2C2A', marginBottom: 3 },
  sub: { fontSize: 13, color: '#888780' },
  tabs: { display: 'flex', borderBottom: '0.5px solid #E8E4DF', marginBottom: 16 },
  tab: { padding: '8px 14px', border: 'none', borderBottom: '2px solid transparent', background: 'none', fontSize: 13, color: '#888780', cursor: 'pointer' },
  tabActive: { color: '#D85A30', borderBottomColor: '#D85A30', fontWeight: 500 },
  card: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '16px 18px', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 12 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 },
  field: {},
  label: { display: 'block', fontSize: 11, color: '#5F5E5A', marginBottom: 4, fontWeight: 500 },
  input: { width: '100%', padding: '8px 11px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: '#FAFAF8', fontFamily: 'inherit' },
  btnPrimary: { padding: '8px 16px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  btnSecondary: { padding: '7px 14px', background: '#fff', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 12, cursor: 'pointer', color: '#5F5E5A' },
  pfBadge: { fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 20, background: '#FAECE7', color: '#712B13' },
  ideaCard: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '14px 16px', marginBottom: 10 },
  ideaHd: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 },
  ideaFormat: { fontSize: 11, color: '#B4B2A9' },
  ideaJudul: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 5 },
  ideaHook: { fontSize: 13, color: '#5F5E5A', fontStyle: 'italic', marginBottom: 5 },
  ideaAngle: { fontSize: 12, color: '#888780' },
  briefPre: { fontSize: 13, color: '#2C2C2A', lineHeight: 1.75, whiteSpace: 'pre-wrap', fontFamily: 'inherit' },
  loading: { fontSize: 13, color: '#888780', padding: '12px 0', textAlign: 'center' },
  empty: { textAlign: 'center', padding: '40px 0', fontSize: 13, color: '#B4B2A9' },
}
