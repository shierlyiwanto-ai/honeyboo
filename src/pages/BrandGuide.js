import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function BrandGuide() {
  const { profile, isAdmin } = useAuth()
  const [guide, setGuide] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ key_message: '', hashtag_standar: '', tone_of_voice: [] })
  const [saving, setSaving] = useState(false)
  const [uploadName, setUploadName] = useState('')

  useEffect(() => { fetchGuide() }, [])

  async function fetchGuide() {
    setLoading(true)
    const { data } = await supabase.from('brand_guideline').select('*').order('id').limit(1).single()
    setGuide(data)
    if (data) setForm({ key_message: data.key_message || '', hashtag_standar: data.hashtag_standar || '', tone_of_voice: data.tone_of_voice || [] })
    setLoading(false)
  }

  async function saveGuide() {
    setSaving(true)
    if (guide) {
      await supabase.from('brand_guideline').update({ ...form, updated_by: profile.id, updated_at: new Date().toISOString() }).eq('id', guide.id)
    } else {
      await supabase.from('brand_guideline').insert({ ...form, updated_by: profile.id })
    }
    setSaving(false)
    setEditing(false)
    fetchGuide()
  }

  function handleToneToggle(tone) {
    setForm(f => ({
      ...f,
      tone_of_voice: f.tone_of_voice.includes(tone)
        ? f.tone_of_voice.filter(t => t !== tone)
        : [...f.tone_of_voice, tone]
    }))
  }

  const TONE_OPTIONS = ['Warm & friendly', 'Relatable mama muda', 'Practical & helpful', 'Affordable-chic', 'Fun & playful', 'Inspirational', 'Edukatif']
  const COLORS = [
    { hex: '#D85A30', name: 'Primary — Burnt Orange' },
    { hex: '#FAECE7', name: 'Light — Peach' },
    { hex: '#2C2C2A', name: 'Dark — Charcoal' },
    { hex: '#F9F5F0', name: 'Background — Warm White' },
    { hex: '#1D9E75', name: 'Success — Teal' },
  ]

  if (loading) return <div style={s.empty}>Memuat...</div>

  return (
    <div>
      <div style={s.pageHd}>
        <div>
          <h1 style={s.title}>Brand Guideline</h1>
          <p style={s.sub}>Identitas, tone of voice, dan aset brand Honey Boo</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <label style={s.btnSecondary}>
            ↑ Upload file brand
            <input type="file" accept=".pptx,.pdf,.png,.jpg,.jpeg" style={{ display: 'none' }}
              onChange={e => e.target.files?.[0] && setUploadName(e.target.files[0].name)} />
          </label>
          {isAdmin && !editing && (
            <button style={s.btnPrimary} onClick={() => setEditing(true)}>Edit guideline</button>
          )}
        </div>
      </div>

      {uploadName && (
        <div style={s.successBanner}>✓ File "{uploadName}" siap — simpan ke Google Drive lalu tempel link di catatan brand di bawah.</div>
      )}

      {/* Brand Colors */}
      <div style={s.card}>
        <h3 style={s.cardTitle}>Brand Colors</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {COLORS.map(c => (
            <div key={c.hex} style={{ textAlign: 'center' }}>
              <div style={{ ...s.swatch, background: c.hex }} />
              <div style={s.swatchHex}>{c.hex}</div>
              <div style={s.swatchName}>{c.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tone of Voice */}
      <div style={s.card}>
        <h3 style={s.cardTitle}>Tone of Voice</h3>
        {editing ? (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {TONE_OPTIONS.map(t => (
              <button key={t} type="button" onClick={() => handleToneToggle(t)}
                style={{ ...s.tonePill, ...(form.tone_of_voice.includes(t) ? s.tonePillActive : {}) }}>
                {t}
              </button>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(guide?.tone_of_voice || []).map(t => (
              <span key={t} style={s.tonePillActive}>{t}</span>
            ))}
          </div>
        )}
      </div>

      {/* Key Message */}
      <div style={s.card}>
        <h3 style={s.cardTitle}>Key Message</h3>
        {editing ? (
          <textarea style={{ ...s.input, height: 90, resize: 'none' }} value={form.key_message}
            onChange={e => setForm(f => ({ ...f, key_message: e.target.value }))} />
        ) : (
          <p style={s.bodyText}>{guide?.key_message || '—'}</p>
        )}
      </div>

      {/* Hashtag */}
      <div style={s.card}>
        <h3 style={s.cardTitle}>Hashtag Standar</h3>
        {editing ? (
          <textarea style={{ ...s.input, height: 70, resize: 'none' }} value={form.hashtag_standar}
            onChange={e => setForm(f => ({ ...f, hashtag_standar: e.target.value }))} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <p style={{ ...s.bodyText, color: '#D85A30', lineHeight: 2 }}>{guide?.hashtag_standar || '—'}</p>
            <button style={s.btnSecondary} onClick={() => navigator.clipboard.writeText(guide?.hashtag_standar || '').then(() => alert('Hashtag tersalin!'))}>
              Copy
            </button>
          </div>
        )}
      </div>

      {editing && (
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={s.btnPrimary} onClick={saveGuide} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan perubahan'}</button>
          <button style={s.btnSecondary} onClick={() => { setEditing(false); fetchGuide() }}>Batal</button>
        </div>
      )}
    </div>
  )
}

const s = {
  pageHd: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 600, color: '#2C2C2A', marginBottom: 3 },
  sub: { fontSize: 13, color: '#888780' },
  card: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '16px 18px', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 12 },
  swatch: { width: 44, height: 44, borderRadius: 10, border: '0.5px solid #E8E4DF', marginBottom: 5 },
  swatchHex: { fontSize: 11, fontFamily: 'monospace', color: '#5F5E5A' },
  swatchName: { fontSize: 10, color: '#B4B2A9', maxWidth: 80 },
  tonePill: { padding: '5px 12px', borderRadius: 20, border: '0.5px solid #D3D1C7', background: '#fff', fontSize: 12, cursor: 'pointer', color: '#5F5E5A' },
  tonePillActive: { padding: '5px 12px', borderRadius: 20, background: '#FAECE7', color: '#712B13', fontSize: 12, fontWeight: 500, border: 'none' },
  input: { width: '100%', padding: '8px 11px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: '#FAFAF8', fontFamily: 'inherit' },
  bodyText: { fontSize: 13, color: '#2C2C2A', lineHeight: 1.7 },
  btnPrimary: { padding: '8px 16px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  btnSecondary: { padding: '7px 14px', background: '#fff', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 12, cursor: 'pointer', color: '#5F5E5A' },
  successBanner: { background: '#EAF3DE', border: '0.5px solid #97C459', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#27500A', marginBottom: 14 },
  empty: { textAlign: 'center', padding: '40px 0', fontSize: 13, color: '#B4B2A9' },
}
