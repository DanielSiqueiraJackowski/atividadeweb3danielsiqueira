import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
<<<<<<< HEAD
import { LayoutDashboard, Users, Settings, LogOut, Sun, Moon, Activity } from 'lucide-react';
import Home from './pages/Home/Home';
import Usuarios from './pages/Usuarios/Usuarios';
=======
import {
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
  Sun,
  Moon,
  Activity
} from 'lucide-react';

import Home from './pages/Home/Home';
import Usuarios from './pages/Usuarios/Usuario';
>>>>>>> eff0f5f066a9d3ae8eedcc29ca33b9924cfd6c4e

function App() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <BrowserRouter>
      <div className="app-layout">
<<<<<<< HEAD
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={24} color="var(--primary-color)" />
              WEB III
            </div>
          </div>
          <Link to="/" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link to="/usuarios" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={20} />
            Usuários
          </Link>
          <a href="/configuracoes" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={20} />
            Configurações
          </a>
          <a href="/sair" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto', marginBottom: '1rem' }}>
            <LogOut size={20} />
            Sair
          </a>
        </aside>

        <div className="right-area">
          <nav className="top-navbar">
            <div className="navbar-right">
              <button
                onClick={toggleTheme}
                className="theme-toggle-btn"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                {theme === 'light' ? (
                  <><Moon size={18} /></>
                ) : (
                  <><Sun size={18} /></>
                )}
              </button>
              <div className="user-profile">Administrador</div>
=======

        <aside className="sidebar">
          <div className="sidebar-header">
            <div
              className="brand"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Activity
                size={24}
                color="var(--primary-color)"
              />

              WEB III
            </div>
          </div>

          <Link
            to="/"
            className="sidebar-link"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>

          <Link
            to="/usuarios"
            className="sidebar-link"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Users size={20} />
            Usuários
          </Link>

          <Link
            to="/configuracoes"
            className="sidebar-link"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Settings size={20} />
            Configurações
          </Link>

          <Link
            to="/sair"
            className="sidebar-link"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: 'auto',
              marginBottom: '1rem'
            }}
          >
            <LogOut size={20} />
            Sair
          </Link>
        </aside>

        <div className="right-area">

          <nav className="top-navbar">
            <div className="navbar-right">

              <button
                onClick={toggleTheme}
                className="theme-toggle-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {theme === 'light' ? (
                  <Moon size={18} />
                ) : (
                  <Sun size={18} />
                )}
              </button>

              <div className="user-profile">
                Administrador
              </div>

>>>>>>> eff0f5f066a9d3ae8eedcc29ca33b9924cfd6c4e
            </div>
          </nav>

          <main className="page-content">
            <Routes>
<<<<<<< HEAD
              <Route path="/" element={<Home />} />
              <Route path="/usuarios" element={<Usuarios />} />
            </Routes>
          </main>
=======

              <Route
                path="/"
                element={<Home />}
              />

              <Route
                path="/usuarios"
                element={<Usuarios />}
              />

            </Routes>
          </main>

>>>>>>> eff0f5f066a9d3ae8eedcc29ca33b9924cfd6c4e
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;