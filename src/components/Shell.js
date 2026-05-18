import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/', icon: '▦', label: 'Dashboard' },
  { to: '/planner', icon: '☑', label: 'Planner' },
  { to: '/brief', icon: '✦', label: 'AI Brief' },
  { to: '/performance', icon: '▲', label: 'Performance' },
  { to: '/laporan', icon: '◈', label: 'Laporan' },
  { to: '/brand', icon: '◉', label: 'Brand Guide' },
]

const adminNav = [
  { to: '/admin', icon: '⊞', label: 'Admin View' },
]

export default function Shell({ children }) {
  const { profile, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    await logout()
    navigate('/login')
  }

  const initials = profile?.avatar_initials || profile?.nama?.slice(0, 2).toUpperCase() || '??'

  return (
    <div style={s.wrap}>
      <aside style={s.sidebar}>
        <div style={s.brand}>
          <span style={s.brandName}>Honey Boo</span>
          <span style={s.brandSub}>Content Hub</span>
        </div>

        <nav style={s.nav}>
          <div style={s.navSection}>Menu</div>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}
              style={({ isActive }) => ({ ...s.navItem, ...(isActive ? s.navActive : {}) })}>
              <span style={s.navIcon}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div style={{ ...s.navSection, marginTop: 12 }}>Admin</div>
              {adminNav.map(item => (
                <NavLink key={item.to} to={item.to}
                  style={({ isActive }) => ({ ...s.navItem, ...s.navAdmin, ...(isActive ? s.navActive : {}) })}>
                  <span style={s.navIcon}>{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div style={s.userBlock}>
          <div style={s.avatar}>{initials}</div>
          <div style={s.userInfo}>
            <div style={s.userName}>{profile?.nama || 'Loading...'}</div>
            <div style={s.userRole}>{isAdmin ? 'Admin' : 'Member'}</div>
          </div>
          <button style={s.logoutBtn} onClick={handleLogout} disabled={loggingOut} title="Keluar">
            ⏻
          </button>
        </div>
      </aside>

      <main style={s.main}>
        {children}
      </main>
    </div>
  )
}

const s = {
  wrap: { display: 'flex', minHeight: '100vh', background: '#F9F5F0', fontFamily: 'system-ui, -apple-system, sans-serif' },
  sidebar: { width: 200, minWidth: 200, background: '#fff', borderRight: '0.5px solid #E8E4DF', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' },
  brand: { padding: '18px 16px 14px', borderBottom: '0.5px solid #E8E4DF' },
  brandName: { display: 'block', fontSize: 15, fontWeight: 600, color: '#D85A30', letterSpacing: 0.3 },
  brandSub: { display: 'block', fontSize: 11, color: '#888780', marginTop: 1 },
  nav: { flex: 1, padding: '10px 8px', overflowY: 'auto' },
  navSection: { fontSize: 10, color: '#B4B2A9', letterSpacing: 1, textTransform: 'uppercase', padding: '6px 8px 3px' },
  navItem: { display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', borderRadius: 8, fontSize: 13, color: '#5F5E5A', textDecoration: 'none', marginBottom: 1 },
  navActive: { background: '#FFF3EF', color: '#D85A30', fontWeight: 500 },
  navAdmin: { color: '#639922' },
  navIcon: { fontSize: 14, width: 16, textAlign: 'center' },
  userBlock: { padding: '12px 12px', borderTop: '0.5px solid #E8E4DF', display: 'flex', alignItems: 'center', gap: 8 },
  avatar: { width: 30, height: 30, borderRadius: '50%', background: '#FAECE7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: '#993C1D', flexShrink: 0 },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: 12, fontWeight: 500, color: '#2C2C2A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: 10, color: '#888780' },
  logoutBtn: { background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', color: '#B4B2A9', padding: 2 },
  main: { flex: 1, minWidth: 0, padding: '24px 28px', overflowY: 'auto' },
}
