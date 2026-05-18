import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const PLATFORM = ['TikTok', 'Instagram', 'Shopee']
const KATEGORI = ['Reels / Video', 'Carousel', 'Feed Photo', 'Story', 'Iklan']
const PF_COLOR = { TikTok: { bg: '#FAECE7', color: '#712B13' }, Instagram: { bg: '#EEEDFE', color: '#3C3489' }, Shopee: { bg: '#EAF3DE', color: '#27500A' } }

export default function Performance() {
  const { profile, isAdmin } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [filterPlatform, setFilterPlatform] = useState('')
  const [form, setForm] = useState({ judul: '', platform: 'TikTok', kategori: 'Reels / Video', tanggal_posting: new Date().toISOString().slice(0, 10), views: '', likes: '', saves: '', komentar: '', catatan: '' })

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    let q = supabase.from('performance').select('*, profiles(nama,avatar_initials)').order('engagement_rate', { ascending: false })
    if (!isAdmin) q = q.eq('user_id', profile.id)
    const { data: rows } = await q
    setData(rows || [])
    setLoading(false)
  }

  async function submitLog(e) {
    e.preventDefault()
    setSaving(true)
    const views = parseInt(form.views) || 0
    const likes = parseInt(form.likes) || 0
    const saves = parseInt(form.saves) || 0
    const komentar = parseInt(form.komentar) || 0
    const engagement_rate = views > 0 ? Math.round(((likes + saves + komentar) / views) * 1000) / 10 : 0
    await supabase.from('performance').insert({ ...form, views, likes, saves, komentar, engagement_rate, user_id: profile.id })
    setForm({ judul: '', platform: 'TikTok', kategori: 'Reels / Video', tanggal_posting: new Date().toISOString().slice(0, 10), views: '', likes: '', saves: '', komentar: '', catatan: '' })
    setShowForm(false)
    setSaving(false)
    fetchData()
  }

  async function hapus(id) {
    if (!window.confirm('Hapus data ini?')) return
    await supabase.from('performance').delete().eq('id', id)
    fetchData()
  }

  const filtered = filterPlatform ? data.filter(d => d.platform === filterPlatform) : data
  const maxViews = Math.max(...filtered.map(d => d.views), 1)

  return (
    <div>
      <div style={s.pageHd}>
        <div>
          <h1 style={s.title}>Performance Tracker</h1>
          <p style={s.sub}>Log & analisis performa konten {isAdmin ? '(semua anggota)' : '(konten kamu)'}</p>
        </div>
        <button style={s.btnPrimary} onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Tutup' : '+ Log konten'}
        </button>
      </div>

      {showForm && (
        <div style={s.card}>
          <h3 style={s.cardTitle}>Log performa konten</h3>
          <form onSubmit={submitLog}>
            <div style={s.formGrid}>
              <div style={{ ...s.field, gridColumn: '1/-1' }}>
                <label style={s.label}>Judul konten</label>
                <input style={s.input} value={form.judul} onChange={e => setForm(f => ({ ...f, judul: e.target.value }))} placeholder="Nama konten..." required />
              </div>
              <div style={s.field}>
                <label style={s.label}>Platform</label>
                <select style={s.input} value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}>
                  {PLATFORM.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Kategori</label>
                <select style={s.input} value={form.kategori} onChange={e => setForm(f => ({ ...f, kategori: e.target.value }))}>
                  {KATEGORI.map(k => <option key={k}>{k}</option>)}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Tanggal posting</label>
                <input style={s.input} type="date" value={form.tanggal_posting} onChange={e => setForm(f => ({ ...f, tanggal_posting: e.target.value }))} />
              </div>
              <div style={s.field}>
                <label style={s.label}>Views</label>
                <input style={s.input} type="number" value={form.views} onChange={e => setForm(f => ({ ...f, views: e.target.value }))} placeholder="0" />
              </div>
              <div style={s.field}>
                <label style={s.label}>Likes</label>
                <input style={s.input} type="number" value={form.likes} onChange={e => setForm(f => ({ ...f, likes: e.target.value }))} placeholder="0" />
              </div>
              <div style={s.field}>
                <label style={s.label}>Saves / Bookmark</label>
                <input style={s.input} type="number" value={form.saves} onChange={e => setForm(f => ({ ...f, saves: e.target.value }))} placeholder="0" />
              </div>
              <div style={s.field}>
                <label style={s.label}>Komentar</label>
                <input style={s.input} type="number" value={form.komentar} onChange={e => setForm(f => ({ ...f, komentar: e.target.value }))} placeholder="0" />
              </div>
              <div style={{ ...s.field, gridColumn: '1/-1' }}>
                <label style={s.label}>Catatan (hook, format, talent, dll)</label>
                <textarea style={{ ...s.input, height: 70, resize: 'none' }} value={form.catatan} onChange={e => setForm(f => ({ ...f, catatan: e.target.value }))} placeholder="Misal: pakai hook 'ternyata diaper bag bisa untuk...', talent mama muda, durasi 30 detik..." />
              </div>
            </div>
            <button style={s.btnPrimary} type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan data'}</button>
          </form>
        </div>
      )}

      <div style={s.card}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h3 style={s.cardTitle}>Ranking konten (by engagement rate)</h3>
          <select style={s.filterSelect} value={filterPlatform} onChange={e => setFilterPlatform(e.target.value)}>
            <option value="">Semua platform</option>
            {PLATFORM.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        {loading ? <div style={s.empty}>Memuat...</div> : filtered.length === 0 ? (
          <div style={s.empty}>Belum ada data. Log konten dulu ya!</div>
        ) : filtered.map((row, i) => {
          const pf = PF_COLOR[row.platform] || { bg: '#F1EFE8', color: '#5F5E5A' }
          const barWidth = Math.round((row.views / maxViews) * 100)
          return (
            <div key={row.id} style={s.perfRow}>
              <span style={s.rank}>{i + 1}</span>
              <span style={{ ...s.pfBadge, background: pf.bg, color: pf.color }}>{row.platform}</span>
              <div style={s.perfBody}>
                <div style={s.perfTitle}>{row.judul}</div>
                <div style={s.perfMeta}>{row.kategori} · {row.tanggal_posting}{isAdmin && row.profiles ? ` · ${row.profiles.nama}` : ''}</div>
              </div>
              <div style={s.barWrap}><div style={{ ...s.bar, width: `${barWidth}%`, background: i === 0 ? '#1D9E75' : '#D3D1C7' }} /></div>
              <span style={s.viewsNum}>{Number(row.views).toLocaleString('id-ID')}</span>
              <span style={s.erNum}>{row.engagement_rate}% ER</span>
              {i === 0 && <span style={s.winBadge}>🏆 Winning</span>}
              <button style={s.hapusBtn} onClick={() => hapus(row.id)}>✕</button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const s = {
  pageHd: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 600, color: '#2C2C2A', marginBottom: 3 },
  sub: { fontSize: 13, color: '#888780' },
  card: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '16px 18px', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 0 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 },
  field: {},
  label: { display: 'block', fontSize: 11, color: '#5F5E5A', marginBottom: 4, fontWeight: 500 },
  input: { width: '100%', padding: '8px 11px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: '#FAFAF8', fontFamily: 'inherit' },
  btnPrimary: { padding: '8px 16px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  filterSelect: { padding: '5px 10px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 12, background: '#fff', fontFamily: 'inherit' },
  perfRow: { display: 'flex', alignItems: 'center', gap: 9, padding: '8px 0', borderBottom: '0.5px solid #F1EFE8' },
  rank: { fontSize: 11, color: '#B4B2A9', minWidth: 16 },
  pfBadge: { fontSize: 10, fontWeight: 500, padding: '2px 7px', borderRadius: 20, whiteSpace: 'nowrap' },
  perfBody: { flex: 1, minWidth: 0 },
  perfTitle: { fontSize: 13, color: '#2C2C2A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  perfMeta: { fontSize: 11, color: '#B4B2A9', marginTop: 1 },
  barWrap: { width: 70, height: 5, background: '#F1EFE8', borderRadius: 3, overflow: 'hidden', flexShrink: 0 },
  bar: { height: '100%', borderRadius: 3 },
  viewsNum: { fontSize: 12, fontFamily: 'monospace', color: '#5F5E5A', minWidth: 60, textAlign: 'right' },
  erNum: { fontSize: 11, color: '#888780', minWidth: 48, textAlign: 'right' },
  winBadge: { fontSize: 11, background: '#EAF3DE', color: '#27500A', padding: '2px 7px', borderRadius: 20, whiteSpace: 'nowrap' },
  hapusBtn: { background: 'none', border: 'none', fontSize: 12, color: '#B4B2A9', cursor: 'pointer', padding: 2 },
  empty: { textAlign: 'center', padding: '32px 0', fontSize: 13, color: '#B4B2A9' },
}
