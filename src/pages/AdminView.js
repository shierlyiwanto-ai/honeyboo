import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

export default function AdminView() {
  const { isAdmin } = useAuth()
  const [profiles, setProfiles] = useState([])
  const [tasks, setTasks] = useState([])
  const [perf, setPerf] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [newMember, setNewMember] = useState({ email: '', nama: '', password: '' })
  const [addingMember, setAddingMember] = useState(false)
  const [memberMsg, setMemberMsg] = useState('')

  if (!isAdmin) return <Navigate to="/" />

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    setLoading(true)
    const [{ data: p }, { data: t }, { data: pf }] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('tasks').select('*, profiles!tasks_assigned_to_fkey(nama)'),
      supabase.from('performance').select('*, profiles(nama)'),
    ])
    setProfiles(p || [])
    setTasks(t || [])
    setPerf(pf || [])
    setLoading(false)
  }

  async function addMember(e) {
    e.preventDefault()
    setAddingMember(true)
    setMemberMsg('')
    try {
      const { error } = await supabase.auth.admin.createUser({
        email: newMember.email,
        password: newMember.password,
        user_metadata: { nama: newMember.nama, role: 'member' },
        email_confirm: true,
      })
      if (error) throw error
      setMemberMsg(`✓ Akun ${newMember.nama} berhasil dibuat!`)
      setNewMember({ email: '', nama: '', password: '' })
      fetchAll()
    } catch (err) {
      setMemberMsg(`✗ Error: ${err.message}`)
    }
    setAddingMember(false)
  }

  const today = new Date().toISOString().slice(0, 10)
  const memberStats = profiles.filter(p => p.role === 'member').map(p => {
    const myTasks = tasks.filter(t => t.assigned_to === p.id)
    const myPerf = perf.filter(pf => pf.user_id === p.id)
    const avgER = myPerf.length ? (myPerf.reduce((s, pf) => s + (pf.engagement_rate || 0), 0) / myPerf.length).toFixed(1) : 0
    return { ...p, totalTasks: myTasks.length, doneTasks: myTasks.filter(t => t.selesai).length, lateTasks: myTasks.filter(t => !t.selesai && t.due_date && t.due_date < today).length, totalContent: myPerf.length, avgER }
  })

  return (
    <div>
      <div style={s.pageHd}>
        <div>
          <h1 style={s.title}>Admin View</h1>
          <p style={s.sub}>Aktivitas seluruh tim — hanya Shierly yang bisa melihat ini</p>
        </div>
      </div>

      <div style={s.tabs}>
        {[['overview', 'Overview Tim'], ['tasks', 'Semua Tugas'], ['performance', 'Semua Performa'], ['members', 'Kelola Anggota']].map(([k, l]) => (
          <button key={k} style={{ ...s.tab, ...(activeTab === k ? s.tabActive : {}) }} onClick={() => setActiveTab(k)}>{l}</button>
        ))}
      </div>

      {loading ? <div style={s.empty}>Memuat data...</div> : (
        <>
          {activeTab === 'overview' && (
            <>
              <div style={s.grid3}>
                <div style={s.mcard}><div style={s.mLabel}>Total anggota tim</div><div style={s.mVal}>{profiles.filter(p => p.role === 'member').length}</div></div>
                <div style={s.mcard}><div style={s.mLabel}>Total tugas aktif</div><div style={s.mVal}>{tasks.filter(t => !t.selesai).length}</div></div>
                <div style={s.mcard}><div style={s.mLabel}>Total konten terlacak</div><div style={s.mVal}>{perf.length}</div></div>
              </div>
              <div style={s.card}>
                <h3 style={s.cardTitle}>Ringkasan per anggota</h3>
                {memberStats.map(m => (
                  <div key={m.id} style={s.memberRow}>
                    <div style={s.avt}>{m.avatar_initials}</div>
                    <div style={s.memberBody}>
                      <div style={s.memberName}>{m.nama}</div>
                      <div style={s.memberMeta}>
                        {m.doneTasks}/{m.totalTasks} tugas selesai
                        {m.lateTasks > 0 && <span style={{ color: '#A32D2D', marginLeft: 6 }}>· {m.lateTasks} telat</span>}
                        · {m.totalContent} konten · avg ER {m.avgER}%
                      </div>
                    </div>
                    <div style={s.progressWrap}>
                      <div style={{ ...s.progressBar, width: m.totalTasks ? `${Math.round((m.doneTasks / m.totalTasks) * 100)}%` : '0%' }} />
                    </div>
                    <span style={s.progressPct}>{m.totalTasks ? Math.round((m.doneTasks / m.totalTasks) * 100) : 0}%</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'tasks' && (
            <div style={s.card}>
              <h3 style={s.cardTitle}>Semua tugas tim</h3>
              {tasks.length === 0 ? <div style={s.empty}>Belum ada tugas.</div> : tasks.map(t => (
                <div key={t.id} style={s.taskRow}>
                  <div style={{ ...s.chk, ...(t.selesai ? s.chkDone : {}) }}>{t.selesai && '✓'}</div>
                  <div style={s.taskBody}>
                    <div style={{ ...s.taskTitle, ...(t.selesai ? { color: '#B4B2A9', textDecoration: 'line-through' } : {}) }}>{t.judul}</div>
                    <div style={s.taskMeta}>{t.platform} · {t.due_date || 'No deadline'} · {t.profiles?.nama}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'performance' && (
            <div style={s.card}>
              <h3 style={s.cardTitle}>Semua performa konten tim</h3>
              {perf.length === 0 ? <div style={s.empty}>Belum ada data performa.</div> : [...perf].sort((a, b) => b.engagement_rate - a.engagement_rate).map((p, i) => (
                <div key={p.id} style={s.taskRow}>
                  <span style={{ fontSize: 11, color: '#B4B2A9', minWidth: 16 }}>{i + 1}</span>
                  <div style={s.taskBody}>
                    <div style={s.taskTitle}>{p.judul}</div>
                    <div style={s.taskMeta}>{p.platform} · {Number(p.views).toLocaleString('id-ID')} views · ER {p.engagement_rate}% · {p.profiles?.nama}</div>
                  </div>
                  {i === 0 && <span style={s.winBadge}>🏆 Top</span>}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'members' && (
            <>
              <div style={s.card}>
                <h3 style={s.cardTitle}>Tambah anggota baru</h3>
                <p style={{ fontSize: 12, color: '#888780', marginBottom: 14 }}>Buat akun login untuk anggota tim. Mereka bisa langsung login dengan email & password ini.</p>
                <form onSubmit={addMember}>
                  <div style={s.formGrid}>
                    <div style={s.field}>
                      <label style={s.label}>Nama lengkap</label>
                      <input style={s.input} value={newMember.nama} onChange={e => setNewMember(f => ({ ...f, nama: e.target.value }))} placeholder="Misal: Fara" required />
                    </div>
                    <div style={s.field}>
                      <label style={s.label}>Email</label>
                      <input style={s.input} type="email" value={newMember.email} onChange={e => setNewMember(f => ({ ...f, email: e.target.value }))} placeholder="fara@honeyboo.id" required />
                    </div>
                    <div style={s.field}>
                      <label style={s.label}>Password awal</label>
                      <input style={s.input} type="text" value={newMember.password} onChange={e => setNewMember(f => ({ ...f, password: e.target.value }))} placeholder="Min. 6 karakter" required minLength={6} />
                    </div>
                  </div>
                  {memberMsg && <p style={{ fontSize: 12, color: memberMsg.startsWith('✓') ? '#27500A' : '#A32D2D', marginBottom: 10, background: memberMsg.startsWith('✓') ? '#EAF3DE' : '#FCEBEB', padding: '8px 10px', borderRadius: 6 }}>{memberMsg}</p>}
                  <button style={s.btnPrimary} type="submit" disabled={addingMember}>{addingMember ? 'Membuat akun...' : 'Buat akun'}</button>
                </form>
              </div>
              <div style={s.card}>
                <h3 style={s.cardTitle}>Daftar anggota aktif</h3>
                {profiles.map(p => (
                  <div key={p.id} style={s.memberRow}>
                    <div style={s.avt}>{p.avatar_initials}</div>
                    <div style={s.memberBody}>
                      <div style={s.memberName}>{p.nama}</div>
                      <div style={s.memberMeta}>{p.role === 'admin' ? '👑 Admin' : 'Member'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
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
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 14 },
  mcard: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 10, padding: '12px 14px' },
  mLabel: { fontSize: 11, color: '#888780', marginBottom: 5 },
  mVal: { fontSize: 22, fontWeight: 600, color: '#2C2C2A' },
  card: { background: '#fff', border: '0.5px solid #E8E4DF', borderRadius: 12, padding: '16px 18px', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontWeight: 500, color: '#2C2C2A', marginBottom: 14 },
  memberRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '0.5px solid #F1EFE8' },
  avt: { width: 32, height: 32, borderRadius: '50%', background: '#FAECE7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: '#993C1D', flexShrink: 0 },
  memberBody: { flex: 1 },
  memberName: { fontSize: 13, fontWeight: 500, color: '#2C2C2A' },
  memberMeta: { fontSize: 11, color: '#888780', marginTop: 1 },
  progressWrap: { width: 80, height: 5, background: '#F1EFE8', borderRadius: 3, overflow: 'hidden' },
  progressBar: { height: '100%', background: '#D85A30', borderRadius: 3 },
  progressPct: { fontSize: 11, color: '#888780', minWidth: 28, textAlign: 'right' },
  taskRow: { display: 'flex', alignItems: 'center', gap: 9, padding: '8px 0', borderBottom: '0.5px solid #F1EFE8' },
  chk: { width: 15, height: 15, borderRadius: 4, border: '0.5px solid #D3D1C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, flexShrink: 0 },
  chkDone: { background: '#EAF3DE', borderColor: '#97C459', color: '#1D9E75' },
  taskBody: { flex: 1, minWidth: 0 },
  taskTitle: { fontSize: 13, color: '#2C2C2A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  taskMeta: { fontSize: 11, color: '#B4B2A9', marginTop: 1 },
  winBadge: { fontSize: 11, background: '#EAF3DE', color: '#27500A', padding: '2px 7px', borderRadius: 20 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 },
  field: {},
  label: { display: 'block', fontSize: 11, color: '#5F5E5A', marginBottom: 4, fontWeight: 500 },
  input: { width: '100%', padding: '8px 11px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: '#FAFAF8', fontFamily: 'inherit' },
  btnPrimary: { padding: '8px 16px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '32px 0', fontSize: 13, color: '#B4B2A9' },
}
