import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const TIPE_COLOR = {
  promo: { bg: '#FAECE7', color: '#712B13', label: 'Promo' },
  info: { bg: '#E6F1FB', color: '#0C447C', label: 'Info' },
  brief: { bg: '#EAF3DE', color: '#27500A', label: 'Brief' },
  pengumuman: { bg: '#FAEEDA', color: '#633806', label: 'Pengumuman' },
}

export default function Dashboard() {
  const { profile } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ judul: '', isi: '', tipe: 'info', platform_target: [] })
  const [posting, setPosting] = useState(false)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { fetchPosts() }, [])

  async function fetchPosts() {
    setLoading(true)
    const { data } = await supabase
      .from('dashboard_posts')
      .select('*, profiles(nama, avatar_initials)')
      .order('created_at', { ascending: false })
    setPosts(data || [])
    setLoading(false)
  }

  async function submitPost(e) {
    e.preventDefault()
    if (!form.judul || !form.isi) return
    setPosting(true)
    await supabase.from('dashboard_posts').insert({
      ...form, user_id: profile.id,
      platform_target: form.platform_target.length ? form.platform_target : null
    })
    setForm({ judul: '', isi: '', tipe: 'info', platform_target: [] })
    setShowForm(false)
    setPosting(false)
    fetchPosts()
  }

  async function hapusPost(id) {
    if (!window.confirm('Hapus post ini?')) return
    await supabase.from('dashboard_posts').delete().eq('id', id)
    fetchPosts()
  }

  function togglePlatform(p) {
    setForm(f => ({
      ...f,
      platform_target: f.platform_target.includes(p)
        ? f.platform_target.filter(x => x !== p)
        : [...f.platform_target, p]
    }))
  }

  return (
    <div>
      <div style={s.pageHd}>
        <div>
          <h1 style={s.title}>Dashboard Bersama</h1>
          <p style={s.sub}>Info promo, brief umum, dan pengumuman tim</p>
        </div>
        <button style={s.btnPrimary} onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Tutup' : '+ Posting info baru'}
        </button>
      </div>

      {showForm && (
        <div style={s.card}>
          <h3 style={s.cardTitle}>Posting info baru</h3>
          <form onSubmit={submitPost}>
            <div style={s.formGrid}>
              <div style={s.field}>
                <label style={s.label}>Judul</label>
                <input style={s.input} value={form.judul} onChange={e => setForm(f => ({ ...f, judul: e.target.value }))} placeholder="Judul info / promo..." required />
              </div>
              <div style={s.field}>
                <label style={s.label}>Tipe</label>
                <select style={s.input} value={form.tipe} onChange={e => setForm(f => ({ ...f, tipe: e.target.value }))}>
                  <option value="promo">Promo</option>
                  <option value="info">Info</option>
                  <option value="brief">Brief</option>
                  <option value="pengumuman">Pengumuman</option>
                </select>
              </div>
              <div style={{ ...s.field, gridColumn: '1/-1' }}>
                <label style={s.label}>Isi pesan</label>
                <textarea style={{ ...s.input, height: 90, resize: 'none' }} value={form.isi}
                  onChange={e => setForm(f => ({ ...f, isi: e.target.value }))} placeholder="Tulis detail info, promo, atau brief di sini..." required />
              </div>
              <div style={{ ...s.field, gridColumn: '1/-1' }}>
                <label style={s.label}>Platform target (opsional)</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['TikTok', 'Instagram', 'Shopee'].map(p => (
                    <button type="button" key={p} onClick={() => togglePlatform(p)}
                      style={{ ...s.pillBtn, ...(form.platform_target.includes(p) ? s.pillActive : {}) }}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button style={s.btnPrimary} type="submit" disabled={posting}>
              {posting ? 'Memposting...' : 'Post sekarang'}
            </button>
          </form>
        </div>
      )}

      {loading ? <div style={s.empty}>Memuat...</div> : posts.length === 0 ? (
        <div style={s.empty}>Belum ada post. Jadilah yang pertama posting info!</div>
      ) : posts.map(post => {
        const tipe = TIPE_COLOR[post.tipe] || TIPE_COLOR.info
        const isOwner = post.user_id === profile?.id
        return (
          <div key={post.id} style={s.postCard}>
            <div style={s.postHd}>
              <div style={{ ...s.tipeTag, background: tipe.bg, color: tipe.color }}>{tipe.label}</div>
              <div style={s.postAvatar}>{post.profiles?.avatar_initials || '??'}</div>
              <div style={s.postMeta}>
                <span style={s.postAuthor}>{post.profiles?.nama}</span>
                <span style={s.postDate}>{new Date(post.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              {post.platform_target?.length > 0 && (
                <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                  {post.platform_target.map(p => <span key={p} style={s.platformPill}>{p}</span>)}
                </div>
              )}
              {isOwner && (
                <button style={s.hapusBtn} onClick={() => hapusPost(post.id)}>Hapus</button>
              )}
            </div>
            <h3 style={s.postJudul}>{post.judul}</h3>
            <p style={s.postIsi}>{post.isi}</p>
          </div>
        )
      })}
    </div>
  )
}

const s = {
  pageHd: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 600, color: '#2C2C2A', marginBottom: 3 },
  sub: { fontSize: 13, color: '#888780' },
  card: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '18px 20px', marginBottom: 16 },
  cardTitle: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 14 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 },
  field: {},
  label: { display: 'block', fontSize: 11, color: '#5F5E5A', marginBottom: 4, fontWeight: 500 },
  input: { width: '100%', padding: '8px 11px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: '#FAFAF8', fontFamily: 'inherit' },
  btnPrimary: { padding: '8px 16px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  pillBtn: { padding: '5px 12px', border: '0.5px solid #D3D1C7', borderRadius: 20, fontSize: 12, background: '#fff', cursor: 'pointer', color: '#5F5E5A' },
  pillActive: { background: '#D85A30', color: '#fff', border: '0.5px solid #D85A30' },
  postCard: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '16px 18px', marginBottom: 12 },
  postHd: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 },
  tipeTag: { fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 20 },
  postAvatar: { width: 26, height: 26, borderRadius: '50%', background: '#FAECE7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, color: '#993C1D' },
  postMeta: { display: 'flex', flexDirection: 'column' },
  postAuthor: { fontSize: 12, fontWeight: 500, color: '#2C2C2A' },
  postDate: { fontSize: 11, color: '#B4B2A9' },
  postJudul: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 6 },
  postIsi: { fontSize: 13, color: '#5F5E5A', lineHeight: 1.65 },
  platformPill: { fontSize: 11, padding: '2px 7px', borderRadius: 20, background: '#F1EFE8', color: '#5F5E5A' },
  hapusBtn: { marginLeft: 'auto', fontSize: 11, color: '#A32D2D', background: 'none', border: 'none', cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '40px 0', fontSize: 13, color: '#B4B2A9' },
}
