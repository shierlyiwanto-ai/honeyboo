import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { callAI, SYSTEM_HONEYBOO } from '../lib/ai'
import { format, startOfDay, startOfWeek, startOfMonth, startOfYear } from 'date-fns'
import { id } from 'date-fns/locale'

const PERIODS = [
  { key: 'harian', label: 'Harian' },
  { key: 'mingguan', label: 'Mingguan' },
  { key: 'bulanan', label: 'Bulanan' },
  { key: 'tahunan', label: 'Tahunan' },
]

export default function Laporan() {
  const { profile, isAdmin } = useAuth()
  const [period, setPeriod] = useState('mingguan')
  const [generating, setGenerating] = useState(false)
  const [report, setReport] = useState('')
  const [copied, setCopied] = useState(false)

  async function generateReport() {
    setGenerating(true)
    setReport('')
    const now = new Date()
    let since
    if (period === 'harian') since = startOfDay(now)
    else if (period === 'mingguan') since = startOfWeek(now, { weekStartsOn: 1 })
    else if (period === 'bulanan') since = startOfMonth(now)
    else since = startOfYear(now)
    const sinceISO = since.toISOString()

    let taskQ = supabase.from('tasks').select('*').gte('created_at', sinceISO)
    let perfQ = supabase.from('performance').select('*').gte('created_at', sinceISO)
    if (!isAdmin) {
      taskQ = taskQ.eq('assigned_to', profile.id)
      perfQ = perfQ.eq('user_id', profile.id)
    }

    const [{ data: tasks }, { data: perf }] = await Promise.all([taskQ, perfQ])
    const totalTasks = tasks?.length || 0
    const doneTasks = tasks?.filter(t => t.selesai).length || 0
    const topPerf = perf?.sort((a, b) => b.engagement_rate - a.engagement_rate).slice(0, 3)
      .map(p => `${p.judul} (${p.platform}, ${Number(p.views).toLocaleString('id-ID')} views, ER ${p.engagement_rate}%)`)
      .join('; ') || 'Belum ada data performa.'
    const totalViews = perf?.reduce((s, p) => s + (p.views || 0), 0) || 0
    const avgER = perf?.length ? (perf.reduce((s, p) => s + (p.engagement_rate || 0), 0) / perf.length).toFixed(1) : 0
    const periodeLabel = format(now, period === 'harian' ? 'EEEE, d MMMM yyyy' : period === 'mingguan' ? "'Minggu' wo MMMM yyyy" : period === 'bulanan' ? 'MMMM yyyy' : 'yyyy', { locale: id })

    try {
      const text = await callAI(
        `Buat laporan marketing ${period} untuk brand Honey Boo.
Periode: ${periodeLabel}
Pelapor: ${isAdmin ? 'Admin (semua tim)' : profile?.nama}

Data:
- Total tugas: ${totalTasks}, selesai: ${doneTasks}, pending: ${totalTasks - doneTasks}
- Total views periode ini: ${Number(totalViews).toLocaleString('id-ID')}
- Rata-rata engagement rate: ${avgER}%
- Konten terbaik: ${topPerf}
- Platform aktif: TikTok, Instagram, Shopee

Buat laporan profesional Bahasa Indonesia dengan format:
RINGKASAN EKSEKUTIF
[2-3 kalimat singkat]

HIGHLIGHT KONTEN
[3-5 bullet poin]

PERFORMA TIM
[rekap singkat]

REKOMENDASI ${period.toUpperCase()} BERIKUTNYA
[2-3 poin actionable spesifik untuk Honey Boo]

Langsung ke isinya.`,
        SYSTEM_HONEYBOO
      )
      setReport(text)
    } catch {
      setReport('Gagal generate laporan. Pastikan Gemini API key sudah benar.')
    }
    setGenerating(false)
  }

  function copyReport() {
    navigator.clipboard.writeText(report).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div>
      <div style={s.pageHd}>
        <div>
          <h1 style={s.title}>Laporan</h1>
          <p style={s.sub}>Rekap otomatis harian, mingguan, bulanan, tahunan</p>
        </div>
      </div>

      <div style={s.card}>
        <h3 style={s.cardTitle}>Pilih periode laporan</h3>
        <div style={s.periodRow}>
          {PERIODS.map(p => (
            <button key={p.key} style={{ ...s.periodBtn, ...(period === p.key ? s.periodActive : {}) }}
              onClick={() => setPeriod(p.key)}>{p.label}</button>
          ))}
        </div>
        <button style={s.btnPrimary} onClick={generateReport} disabled={generating}>
          {generating ? '✦ Menyusun laporan...' : `✦ Generate laporan ${PERIODS.find(p => p.key === period)?.label}`}
        </button>
      </div>

      {generating && (
        <div style={s.card}>
          <div style={s.loadingRow}>
            <span style={s.loadingDot} /><span style={s.loadingDot} /><span style={s.loadingDot} />
            <span style={{ fontSize: 13, color: '#888780', marginLeft: 4 }}>Menyusun laporan dari data tim...</span>
          </div>
        </div>
      )}

      {report && !generating && (
        <div style={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={s.cardTitle}>Laporan {PERIODS.find(p => p.key === period)?.label}</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button style={s.btnSecondary} onClick={copyReport}>
                {copied ? '✓ Tersalin!' : 'Copy laporan'}
              </button>
            </div>
          </div>
          <pre style={s.reportPre}>{report}</pre>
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
  periodRow: { display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  periodBtn: { padding: '7px 18px', borderRadius: 20, border: '0.5px solid #D3D1C7', background: '#fff', fontSize: 13, color: '#5F5E5A', cursor: 'pointer' },
  periodActive: { background: '#D85A30', color: '#fff', borderColor: '#D85A30', fontWeight: 500 },
  btnPrimary: { padding: '9px 20px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  btnSecondary: { padding: '7px 14px', background: '#fff', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 12, cursor: 'pointer', color: '#5F5E5A' },
  loadingRow: { display: 'flex', alignItems: 'center', gap: 4, padding: '8px 0' },
  loadingDot: { width: 6, height: 6, borderRadius: '50%', background: '#D3D1C7', display: 'inline-block' },
  reportPre: { fontSize: 13, color: '#2C2C2A', lineHeight: 1.8, whiteSpace: 'pre-wrap', fontFamily: 'inherit' },
}
