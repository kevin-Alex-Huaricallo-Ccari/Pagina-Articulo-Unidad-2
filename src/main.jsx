import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Home} from './Home';
import {Contracts} from './Contracts';
import {Market, Results} from './Market';
import {Study, Sources} from './Study';
import {Icon, Mark} from './Icons';
import './site.css';
import './theme.css';

const nav = [['inicio','Inicio'],['mercado','Mercado'],['contratos','Contratos'],['resultados','Resultados'],['estudio','Estudio'],['fuentes','Fuentes']];
const getRoute = () => location.hash.replace(/^#\/?/, '').replace(/\/$/, '') || 'inicio';
function App(){
  const [path,setPath]=useState(getRoute);
  const [open,setOpen]=useState(false);
  const [dark,setDark] = useState(() => document.documentElement.dataset.theme !== 'light');
  function changeTheme(){
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]').content = dark ? '#f6f5ef' : '#000000';
    try { localStorage.setItem('estudio-tema', next); } catch {}
    setDark(!dark);
  }
  const [route, detail]=path.split('/');
  const main=useRef(null);
  const menuToggle=useRef(null);
  const active=nav.find(([key])=>key===route);
  useEffect(()=>{
    function navigate(event){
      const next = getRoute();
      const marketTab = next.startsWith('mercado/') && new URL(event.oldURL).hash.split('/')[1] === 'mercado';
      setPath(next);
      setOpen(false);
      if (!marketTab) {
        window.scrollTo(0, 0);
        main.current?.focus({preventScroll:true});
      }
    }
    window.addEventListener('hashchange',navigate);
    return ()=>window.removeEventListener('hashchange',navigate);
  },[]);
  useEffect(()=>{document.title=(active?.[1]??'Página no encontrada')+' · Cobertura cambiaria';},[route]);
  let page;
  switch(route){
    case 'inicio':page=<Home/>;break;
    case 'mercado':page=<Market selectedMetric={detail}/>;break;
    case 'contratos':page=<Contracts key={detail || 'all'} date={detail}/>;break;
    case 'resultados':page=<Results target={detail}/>;break;
    case 'estudio':page=<Study chapter={detail}/>;break;
    case 'fuentes':page=<Sources/>;break;
    default:page=<section className="wrap missing"><h1>Página no encontrada</h1><a href="#/inicio">Volver al inicio</a></section>;
  }
  return <><a className="skip-link" href="#contenido" onClick={e=>{e.preventDefault();main.current?.focus()}}>Saltar al contenido</a>
    <header className="site-head" onKeyDown={e=>{if(e.key==='Escape'&&open){setOpen(false);menuToggle.current?.focus()}}}><div className="head-inner">
      <a href="#/inicio" className="brand" aria-label="Estudio Cambiario, inicio"><Mark/><span>Estudio <strong>Cambiario</strong></span></a>
      <nav aria-label="Navegación principal" id="main-nav" className={'global-nav '+(open?'menu-open':'')}>{nav.map(([key,label])=><a key={key} aria-current={key===route?'page':undefined} href={'#/'+key} onClick={()=>setOpen(false)}>{label}</a>)}</nav>
      <div className="pdf-actions">
        <a className="pdf-link" href="./archivos/articulo.pdf" download="Articulo_Cobertura_Cambiaria.pdf"><Icon name="download" size={16}/><span>Artículo PDF</span></a>
        <a className="pdf-link" href="./archivos/DIAPOSITIVAS.pdf" download="DIAPOSITIVAS.pdf"><Icon name="download" size={16}/><span>Diapositivas PDF</span></a>
      </div>
      <button ref={menuToggle} className="nav-toggle" aria-controls="main-nav" aria-label={open?'Cerrar menú':'Abrir menú'} aria-expanded={open} onClick={()=>setOpen(!open)}><Icon name={open?'close':'menu'}/></button>
    </div></header>
    <main ref={main} id="contenido" tabIndex={-1}>{page}</main>
    <footer className="site-foot"><div className="wrap"><div><Mark/><span>Estudio Cambiario</span></div><p>Huaricallo Ccari Kevin Alex · Facultad de Economía, UNCP</p><a href="#/fuentes">Fuentes y descargas</a><button type="button" role="switch" aria-checked={dark} className="theme-switch" onClick={changeTheme}><i aria-hidden="true"/>Modo oscuro</button></div></footer>
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);

