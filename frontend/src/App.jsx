import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, Settings, LogOut, Sun, Moon, Activity, Wallet, BookOpen } from 'lucide-react';
import Home from './pages/Home/Home';
import Usuarios from './pages/Usuarios/Usuarios';
import Cotacoes from './pages/Cotacoes/Cotacoes';
import { Login, Perfil } from './pages/ProjetoFinal/ProjetoFinal';
import api from './services/api';
function initialUser(){try{return JSON.parse(localStorage.getItem('webiii.usuario')||'null');}catch{return null;}}
function App(){
  const [theme,setTheme]=useState(()=>localStorage.getItem('webiii.theme')==='dark'?'dark':'light');
  const [token,setToken]=useState(()=>localStorage.getItem('token'));
  const [user,setUser]=useState(initialUser);
  const [checking,setChecking]=useState(()=>Boolean(localStorage.getItem('token')));
  useEffect(()=>{document.documentElement.setAttribute('data-theme',theme);localStorage.setItem('webiii.theme',theme);},[theme]);
  const toggleTheme=()=>setTheme(p=>p==='light'?'dark':'light');
  function updateUser(u){setUser(u);localStorage.setItem('webiii.usuario',JSON.stringify(u));}
  function logout(){localStorage.removeItem('token');localStorage.removeItem('webiii.usuario');setToken(null);setUser(null);setChecking(false);window.google?.accounts?.id?.disableAutoSelect();}
  useEffect(()=>{window.addEventListener('webiii:logout',logout);return()=>window.removeEventListener('webiii:logout',logout);},[]);
  useEffect(()=>{if(!token){setChecking(false);return;}let active=true;setChecking(true);api.get('/projeto-final/perfil').then(r=>{if(active)updateUser(r.data.data);}).catch(e=>{if(active&&e.response?.status===401)logout();}).finally(()=>{if(active)setChecking(false);});return()=>{active=false;};},[token]);
  function login(data){if(!data?.token||!data?.usuario)throw new Error('Resposta de login invalida');localStorage.setItem('token',data.token);updateUser(data.usuario);setToken(data.token);}
  const style={display:'flex',alignItems:'center',gap:'8px'};
  const docs=(import.meta.env.VITE_API_URL||'http://localhost:3000').replace(/\/$/,'')+'/docs';
  return <BrowserRouter>{!token?<Routes><Route path="*" element={<Login onLogin={login} theme={theme} toggleTheme={toggleTheme}/>}/></Routes>:checking?<div className="pf-login-wrap">Carregando sessão...</div>:<div className="app-layout">
    <aside className="sidebar"><div className="sidebar-header"><div className="brand" style={style}><Activity size={24} color="var(--primary-color)"/> WEB III</div></div>
      <Link to="/" className="sidebar-link" style={style}><LayoutDashboard size={20}/>Dashboard</Link>
      <Link to="/usuarios" className="sidebar-link" style={style}><Users size={20}/>Usuários</Link>
      <Link to="/cotacoes" className="sidebar-link" style={style}><Wallet size={20}/>Cotações</Link>
      <Link to="/configuracoes" className="sidebar-link" style={style}><Settings size={20}/>Configurações</Link>
      <a href={docs} target="_blank" rel="noreferrer" className="sidebar-link" style={style}><BookOpen size={20}/>Swagger</a>
      <Link to="/" onClick={logout} className="sidebar-link" style={{...style,marginTop:'auto',marginBottom:'1rem'}}><LogOut size={20}/>Sair</Link>
    </aside><div className="right-area"><nav className="top-navbar"><div className="navbar-right"><button onClick={toggleTheme} className="theme-toggle-btn" style={style} aria-label="Alternar tema">{theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button><div className="user-profile">{user?.nome||'Usuário'}</div></div></nav>
    <main className="page-content"><Routes><Route path="/" element={<Home/>}/><Route path="/usuarios" element={<Usuarios/>}/><Route path="/cotacoes" element={<Cotacoes/>}/><Route path="/configuracoes" element={<Perfil onUserChange={updateUser}/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></main></div></div>}</BrowserRouter>;
}
export default App;
