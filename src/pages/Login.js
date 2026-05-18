import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setError('Email atau password salah. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={styles.logoText}>Honey Boo</span>
          <span style={styles.logoSub}>Content Hub</span>
        </div>
        <form onSubmit={handleLogin}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>
        <p style={styles.hint}>Akun dibuat oleh admin. Hubungi Shierly jika belum punya akses.</p>
      </div>
    </div>
  )
}

const styles = {
  wrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F9F5F0' },
  card: { background: '#fff', borderRadius: 16, padding: '36px 32px', width: 360, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '0.5px solid #E8E4DF' },
  logo: { textAlign: 'center', marginBottom: 28 },
  logoText: { display: 'block', fontSize: 22, fontWeight: 600, color: '#D85A30', letterSpacing: 0.5 },
  logoSub: { display: 'block', fontSize: 12, color: '#888780', marginTop: 2 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 12, color: '#5F5E5A', marginBottom: 5, fontWeight: 500 },
  input: { width: '100%', padding: '9px 12px', border: '0.5px solid #D3D1C7', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', background: '#FAFAF8' },
  error: { fontSize: 12, color: '#A32D2D', marginBottom: 12, background: '#FCEBEB', padding: '8px 10px', borderRadius: 6 },
  btn: { width: '100%', padding: '10px', background: '#D85A30', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer', marginTop: 4 },
  hint: { fontSize: 11, color: '#B4B2A9', textAlign: 'center', marginTop: 16, lineHeight: 1.5 },
}
