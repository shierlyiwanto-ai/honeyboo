import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const KATEGORI = ['Reels / Video', 'Carousel', 'Feed Photo', 'Story', 'Iklan', 'Copywriting']
const PLATFORM = ['TikTok', 'Instagram', 'Shopee']
const PF_COLOR = { TikTok: { bg: '#FAECE7', color: '#712B13' }, Instagram: { bg: '#EEEDFE', color: '#3C3489' }, Shopee: { bg: '#EAF3DE', color: '#27500A' } }

export default function Planner() {
  const { profile, isAdmin } = useAuth()
  const [tasks, setTasks] = useState([])
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ judul: '', kategori: 'Reels / Video', platform: 'TikTok', assigned_to: '', due_date: '' })
  const [saving, setSaving] = useState(false)
  const [filterAssign, setFilterAssign] = useState('')
  const [filterPlatform, setFilterPlatform] = useState('')

  useEffect(() => {
    fetchTasks()
    if (isAdmin) fetchProfiles()
  }, [isAdmin, profile?.id, filterAssign])

  async function fetchTasks() {
    if (!profile) return
    console.log('[Planner] fetchTasks — isAdmin:', isAdmin, '| filterAssign:', filterAssign || '(semua)')
    setLoading(true)
    let q = supabase.from('tasks').select('*, assigned_profile:profiles!tasks_assigned_to_fkey(nama,avatar_initials)').order('due_date', { ascending: true })
    if (isAdmin && filterAssign) q = q.eq('assigned_to', filterAssign)
    const { data, error } = await q
    console.log('[Planner] fetchTasks result — jumlah task:', data?.length ?? 0, '| error:', error?.message ?? null)
    setTasks(data || [])
    setLoading(false)
  }

  async function fetchProfiles() {
    const { data, error } = await supabase.from('profiles').select('id,nama,avatar_initials').eq('role', 'member').order('nama', { ascending: true })
    console.log('[Planner] fetchProfiles result — profiles:', data?.map(p => p.nama) ?? [], '| error:', error?.message ?? null)
    setProfiles(data || [])
  }

  async function addTask(e) {
    e.preventDefault()
    if (!form.judul) return
    setSaving(true)
    const assignedTo = isAdmin && form.assigned_to ? form.assigned_to : profile.id
    await supabase.from('tasks').insert({ ...form, assigned_to: assignedTo, assigned_by: profile.id })
    setForm({ judul: '', kategori: 'Reels / Video', platform: 'TikTok', assigned_to: '', due_date: '' })
    setShowForm(false)
    setSaving(false)
    fetchTasks()
  }

  async function toggleSelesai(task) {
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, selesai: !task.selesai } : t))
    await supabase.from('tasks').update({ selesai: !task.selesai }).eq('id', task.id)
    fetchTasks()
  }

  async function hapusTask(id) {
    if (!window.confirm('Hapus tugas ini?')) return
    await supabase.from('tasks').delete().eq('id', id)
    fetchTasks()
  }

  const today = new Date().toISOString().slice(0, 10)
  const filtered = tasks.filter(t =>
    !filterPlatform || t.platform === filterPlatform
  )
  const late = tasks.filter(t => !t.selesai && t.due_date && t.due_date < today)
  const dueToday = tasks.filter(t => !t.selesai && t.due_date === today)
  const done = tasks.filter(t => t.selesai)

  return (
    <div>
      <div style={s.pageHd}>
        <div>
          <h1 style={s.title}>Content Planner</h1>
          <p style={s.sub}>Tugas & deadline tim {isAdmin ? '(semua anggota)' : '(tugas kamu)'}</p>
        </div>
        <button style={s.btnPrimary} onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Tutup' : '+ Tambah tugas'}
        </button>
      </div>

      {late.length > 0 && (
        <div style={s.notifBanner}>
          ⚠ {late.length} tugas melewati deadline: {late.slice(0, 2).map(t => t.judul).join(', ')}{late.length > 2 ? `, +${late.length - 2} lainnya` : ''}
        </div>
      )}

      <div style={s.metricRow}>
        {[
          { label: 'Total tugas', val: tasks.length, color: '#2C2C2A' },
          { label: 'Selesai', val: done.length, color: '#1D9E75' },
          { label: 'Tenggat hari ini', val: dueToday.length, color: '#D85A30' },
          { label: 'Telat', val: late.length, color: '#A32D2D' },
        ].map(m => (
          <div key={m.label} style={s.mcard}>
            <div style={s.mLabel}>{m.label}</div>
            <div style={{ ...s.mVal, color: m.color }}>{m.val}</div>
          </div>
        ))}
      </div>

      {showForm && (
        <div style={s.card}>
          <h3 style={s.cardTitle}>Tugas baru</h3>
          <form onSubmit={addTask}>
            <div style={s.formGrid}>
              <div style={{ ...s.field, gridColumn: '1/-1' }}>
                <label style={s.label}>Judul tugas / konten</label>
                <input style={s.input} value={form.judul} onChange={e => setForm(f => ({ ...f, judul: e.target.value }))} placeholder="Misal: Reels unboxing Diaper Bag Forest Series..." required />
              </div>
              <div style={s.field}>
                <label style={s.label}>Kategori</label>
                <select style={s.input} value={form.kategori} onChange={e => setForm(f => ({ ...f, kategori: e.target.value }))}>
                  {KATEGORI.map(k => <option key={k}>{k}</option>)}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Platform</label>
                <select style={s.input} value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}>
                  {PLATFORM.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              {isAdmin && (
                <div style={s.field}>
                  <label style={s.label}>Assign ke</label>
                  <select style={s.input} value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))}>
                    <option value="">Pilih anggota...</option>
                    {profiles.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
                  </select>
                </div>
              )}
              <div style={s.field}>
                <label style={s.label}>Deadline</label>
                <input style={s.input} type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
              </div>
            </div>
            <button style={s.btnPrimary} type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan tugas'}</button>
          </form>
        </div>
      )}

      <div style={s.card}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={s.cardTitle}>Daftar tugas</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            {isAdmin && (
              <>
                <button
                  type="button"
                  style={{ ...s.filterBtn, ...(filterAssign === '' ? s.filterBtnActive : {}) }}
                  onClick={() => { console.log('[Planner] filter → Semua anggota'); setFilterAssign('') }}
                >
                  Semua anggota
                </button>
                {profiles.map(p => (
                  <button
                    type="button"
                    key={p.id}
                    style={{ ...s.filterBtn, ...(filterAssign === p.id ? s.filterBtnActive : {}) }}
                    onClick={() => { const next = filterAssign === p.id ? '' : p.id; console.log('[Planner] filter →', p.nama, '| id:', p.id, '| action:', next ? 'select' : 'deselect'); setFilterAssign(next) }}
                  >
                    {p.nama}
                  </button>
                ))}
                <div style={s.filterDivider} />
              </>
            )}
            <select style={s.filterSelect} value={filterPlatform} onChange={e => setFilterPlatform(e.target.value)}>
              <option value="">Semua platform</option>
              {PLATFORM.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {loading ? <div style={s.empty}>Memuat...</div> : filtered.length === 0 ? (
          <div style={s.empty}>
            {filterAssign
              ? `Tidak ada tugas untuk anggota ini.`
              : 'Belum ada tugas.'}
          </div>
        ) : filtered.map(task => {
          const pf = PF_COLOR[task.platform] || { bg: '#F1EFE8', color: '#5F5E5A' }
          const isLate = !task.selesai && task.due_date && task.due_date < today
          const isToday = task.due_date === today
          return (
            <div key={task.id} style={s.taskRow}>
              <div style={{ ...s.chk, ...(task.selesai ? s.chkDone : {}) }} onClick={() => toggleSelesai(task)}>
                {task.selesai && <span style={{ fontSize: 10, color: '#1D9E75' }}>✓</span>}
              </div>
              <div style={s.taskBody}>
                <div style={{ ...s.taskTitle, ...(task.selesai ? s.taskDone : {}) }}>{task.judul}</div>
                <div style={s.taskMeta}>
                  {task.kategori}
                  {task.due_date && <> · {task.due_date}</>}
                  {isLate && <span style={{ color: '#A32D2D', marginLeft: 4 }}>Telat!</span>}
                  {isToday && !task.selesai && <span style={{ color: '#D85A30', marginLeft: 4 }}>Hari ini</span>}
                </div>
              </div>
              <span style={{ ...s.pfBadge, background: pf.bg, color: pf.color }}>{task.platform}</span>
              {isAdmin && task.assigned_profile && (
                <div style={s.avt} title={task.assigned_profile.nama}>
                  {task.assigned_profile.avatar_initials}
                </div>
              )}
              <button style={s.hapusBtn} onClick={() => hapusTask(task.id)}>✕</button>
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
  notifBanner: { background: '#FAECE7', border: '0.5px solid #F0997B', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#712B13', marginBottom: 14 },
  metricRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 16 },
  mcard: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 10, padding: '12px 14px' },
  mLabel: { fontSize: 11, color: '#888780', marginBottom: 5 },
  mVal: { fontSize: 22, fontWeight: 600 },
  card: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '16px 18px', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 12 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 },
  field: {},
  label: { display: 'block', fontSize: 11, color: '#5F5E5A', marginBottom: 4, fontWeight: 500 },
  input: { width: '100%', padding: '8px 11px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: '#FAFAF8', fontFamily: 'inherit' },
  btnPrimary: { padding: '8px 16px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  filterSelect: { padding: '5px 10px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 12, background: '#fff', fontFamily: 'inherit' },
  filterBtn: { padding: '4px 11px', border: '0.5px solid #D3D1C7', borderRadius: 20, fontSize: 12, background: '#fff', cursor: 'pointer', color: '#5F5E5A', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  filterBtnActive: { background: '#D85A30', color: '#fff', borderColor: '#D85A30', fontWeight: 500 },
  filterDivider: { width: 1, height: 20, background: '#D3D1C7', margin: '0 2px' },
  taskRow: { display: 'flex', alignItems: 'center', gap: 9, padding: '8px 0', borderBottom: '0.5px solid #F1EFE8' },
  chk: { width: 16, height: 16, borderRadius: 4, border: '0.5px solid #D3D1C7', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  chkDone: { background: '#EAF3DE', borderColor: '#97C459' },
  taskBody: { flex: 1, minWidth: 0 },
  taskTitle: { fontSize: 13, color: '#2C2C2A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  taskDone: { color: '#B4B2A9', textDecoration: 'line-through' },
  taskMeta: { fontSize: 11, color: '#B4B2A9', marginTop: 1 },
  pfBadge: { fontSize: 10, fontWeight: 500, padding: '2px 7px', borderRadius: 20, whiteSpace: 'nowrap' },
  avt: { width: 24, height: 24, borderRadius: '50%', background: '#FAECE7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 600, color: '#993C1D' },
  hapusBtn: { background: 'none', border: 'none', fontSize: 12, color: '#B4B2A9', cursor: 'pointer', padding: 2 },
  empty: { textAlign: 'center', padding: '32px 0', fontSize: 13, color: '#B4B2A9' },
}
