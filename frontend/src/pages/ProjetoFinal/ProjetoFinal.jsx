import { useEffect, useRef, useState } from 'react';
import { Activity, Camera, ExternalLink, Moon, Sun } from 'lucide-react';
import api from '../../services/api';
import './ProjetoFinal.css';
const prefix = '/projeto-final';
const message = e => e.response?.data?.error || e.response?.data?.err || e.message || 'Erro inesperado';
let googleScript;
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!googleScript) googleScript = new Promise((resolve,reject) => {
    const s = document.createElement('script'); s.src='https://accounts.google.com/gsi/client'; s.async=true; s.defer=true;
    s.onload=resolve; s.onerror=()=>{ googleScript=undefined; s.remove(); reject(new Error('Nao foi possivel carregar o Google. Confira a internet.')); }; document.head.appendChild(s);
  });
  return googleScript;
}
function GoogleButton({ onCredential, onError, text='signin_with' }) {
  const ref=useRef(null), callback=useRef(onCredential), failure=useRef(onError);
  callback.current=onCredential; failure.current=onError;
  const clientId=import.meta.env.VITE_GOOGLE_CLIENT_ID;
  useEffect(()=>{
    if (!clientId?.endsWith('.apps.googleusercontent.com')) return;
    let active=true;
    loadGoogle().then(()=>{
      if (!active || !ref.current) return;
      const g=window.google.accounts.id;
      g.initialize({ client_id:clientId, callback: r=>{ if(active) callback.current(r.credential); }, auto_select:false });
      ref.current.replaceChildren();
      g.renderButton(ref.current,{ theme:'outline',size:'large',shape:'rectangular',text,locale:'pt-BR',width:260 });
    }).catch(e=>{if(active) failure.current(e.message);});
    return ()=>{active=false;};
  },[clientId,text]);
  if (!clientId?.endsWith('.apps.googleusercontent.com')) return <p className="pf-note">Google: configure VITE_GOOGLE_CLIENT_ID no frontend/.env.local.</p>;
  return <div ref={ref} className="pf-google"/>;
}
export function Login({onLogin,theme,toggleTheme}) {
  const [email,setEmail]=useState(''), [senha,setSenha]=useState(''), [erro,setErro]=useState(''), [busy,setBusy]=useState(false);
  const submit=async (path,data)=>{
    if(busy) return; setErro('');setBusy(true);
    try { const r=await api.post(prefix+path,data); onLogin(r.data.data); }
    catch(e){setErro(message(e));}finally{setBusy(false);}
  };
  return <div className="pf-login-wrap"><button className="pf-theme" onClick={toggleTheme} aria-label="Alternar tema">{theme==='light'?<Moon size={20}/>:<Sun size={20}/>}</button><section className="pf-card pf-login"><div className="pf-brand"><Activity size={27}/> WEB III</div><h1>Bem-vindo ao sistema</h1><p className="pf-note">Entre para acessar usuários e cotações.</p><form onSubmit={e=>{e.preventDefault();submit('/auth/login',{email,senha});}}><label>Email<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>Senha<input type="password" autoComplete="current-password" value={senha} onChange={e=>setSenha(e.target.value)} required /></label><button className="pf-primary" disabled={busy}>{busy?'Aguarde...':'Entrar'}</button></form><div className="pf-or">ou</div><GoogleButton onCredential={credential=>submit('/auth/google',{credential})} onError={setErro}/>{erro&&<p role="alert" className="pf-error">{erro}</p>}</section></div>;
}
export function Perfil({onUserChange}) {
  const [perfil,setPerfil]=useState(null),[erro,setErro]=useState(''),[ok,setOk]=useState(''),[busy,setBusy]=useState(false),[file,setFile]=useState(null),[preview,setPreview]=useState('');
  const load=async()=>{const r=await api.get(prefix+'/perfil');setPerfil(r.data.data);onUserChange(r.data.data);};
  useEffect(()=>{load().catch(e=>setErro(message(e)));},[]);
  useEffect(()=>{if(!file){setPreview('');return;}const u=URL.createObjectURL(file);setPreview(u);return()=>URL.revokeObjectURL(u);},[file]);
  async function action(fn,success){setErro('');setOk('');setBusy(true);try{await fn();setFile(null);await load();setOk(success);}catch(e){setErro(message(e));}finally{setBusy(false);}}
  function choose(e){const f=e.target.files?.[0];e.target.value='';if(!f)return;setErro('');if(!['image/jpeg','image/png','image/webp','image/gif'].includes(f.type)||f.size>5*1024*1024){setErro('Use JPG, PNG, WEBP ou GIF de ate 5 MB.');return;}setFile(f);}
  const docs=(import.meta.env.VITE_API_URL||'http://localhost:3000').replace(/\/$/,'')+'/docs';
  return <section className="pf-settings"><h1>Configurações</h1><p className="pf-note">Gerencie sua conta e foto de perfil.</p><div className="pf-card"><div className="pf-profile">{(preview||perfil?.fotoUrl)?<img className="pf-avatar" src={preview||perfil.fotoUrl} alt="Foto do perfil"/>:<div className="pf-avatar pf-initial">{perfil?.nome?.[0]?.toUpperCase()||'?'}</div>}<div><h2>{perfil?.nome||'Carregando...'}</h2><p>{perfil?.email}</p><p className="pf-note">Perfil: {perfil?.perfil||'usuario'}</p></div></div><h3>Foto de perfil (S3)</h3>{perfil?.s3Configurado?<div className="pf-actions"><label className="pf-secondary"><Camera size={16}/> Escolher foto<input hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={choose} disabled={busy}/></label><button className="pf-primary" disabled={!file||busy} onClick={()=>action(async()=>{const data=new FormData();data.append('foto',file);await api.put(prefix+'/perfil/foto',data);},'Foto salva com sucesso!')}>Salvar foto</button><button className="pf-secondary" disabled={!perfil?.fotoUrl||busy} onClick={()=>action(()=>api.delete(prefix+'/perfil/foto'),'Foto removida!')}>Remover</button>{file&&<button className="pf-secondary" onClick={()=>setFile(null)}>Cancelar</button>}</div>:<p className="pf-note">Bônus opcional: configure o armazenamento no backend/.env.</p>}<h3>Conta Google</h3>{perfil?.googleVinculado?<p>Google vinculado.</p>:perfil&&<GoogleButton text="continue_with" onCredential={credential=>action(()=>api.post(prefix+'/auth/google/vincular',{credential}),'Google vinculado com sucesso!')} onError={setErro}/>}<h3>Documentação da API</h3><a className="pf-secondary" href={docs} target="_blank" rel="noreferrer"><ExternalLink size={16}/> Abrir Swagger</a>{erro&&<p role="alert" className="pf-error">{erro}</p>}{ok&&<p className="pf-success">{ok}</p>}</div></section>;
}
