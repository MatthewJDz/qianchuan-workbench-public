import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
import creationIcon from './assets/icons/creation.svg?url';
import matchIcon from './assets/icons/match.svg?url';
import insightIcon from './assets/icons/insight.svg?url';
import referenceIcon from './assets/icons/reference.svg?url';
import calculatorIcon from './assets/icons/calculator.svg?url';

const toolIcons={creation:creationIcon,match:matchIcon,insight:insightIcon,reference:referenceIcon,calculator:calculatorIcon};
export const tools = [
 {id:'creation',group:'星川工作台',name:'星川创作助手',url:'https://didimarco26.github.io/xingchuan-content-studio/'},
 {id:'match',group:'星川工作台',name:'星川达人优选',url:'https://didimarco26.github.io/xingchuan-match-studio/'},
 {id:'insight',group:'素材工作台',name:'爆款素材洞察',url:'https://804607843-sudo.github.io/'},
 {id:'reference',group:'素材工作台',name:'优质素材参考',url:'https://f732e5d921b4.aime-site.bytedance.net/'},
 {id:'calculator',group:'素材工作台',name:'素材经营计算器',url:'https://804607843-sudo.github.io/material-team-multi-client-calculator/lark-material-team-calculator.html'}
];

const GATE_API='https://lpoiu5sq.cn-east-fn.bytedance.net';
const TOKEN_KEY='qc-workbench-visitor-token';
const POLL_MS=6000;

function getStoredToken(){try{return localStorage.getItem(TOKEN_KEY)||''}catch{return ''}}
function setStoredToken(t){try{if(t)localStorage.setItem(TOKEN_KEY,t);else localStorage.removeItem(TOKEN_KEY)}catch{}}

function GateApp({onAuthorized}){
  const[view,setView]=useState('check');
  const[form,setForm]=useState({company:'',name:'',phone:''});
  const[error,setError]=useState('');
  const[submitting,setSubmitting]=useState(false);
  const[applyId,setApplyId]=useState('');

  useEffect(()=>{
    const token=getStoredToken();
    if(!token){setView('apply');return}
    fetch(`${GATE_API}/api/v1/visitor/check`,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})
    }).then(r=>r.json()).then(res=>{
      if(res.ok&&res.data?.valid){onAuthorized(res.data.name||'已授权访客')}
      else{setStoredToken('');setView('apply')}
    }).catch(()=>setView('apply'));
  },[]);

  useEffect(()=>{
    if(view!=='waiting'||!applyId)return;
    const timer=window.setInterval(()=>{
      fetch(`${GATE_API}/api/v1/visitor/status`,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({apply_id:applyId})
      }).then(r=>r.json()).then(res=>{
        if(!res.ok||!res.data)return;
        const status=res.data.status;
        if(status==='已同意'&&res.data.token){
          setStoredToken(res.data.token);
          onAuthorized(res.data.name||form.name||'已授权访客');
        }else if(status==='已拒绝'){
          setError('您的申请未被通过，请核对信息后重新提交。');
          setView('rejected');
        }else if(status==='已撤销'){
          setError('当前访问授权已被撤销，请联系管理员处理。');
          setView('apply');
        }
      }).catch(()=>{});
    },POLL_MS);
    return()=>window.clearInterval(timer);
  },[view,applyId,form.name,onAuthorized]);

  const submit=()=>{
    const company=form.company.trim();
    const name=form.name.trim();
    const phone=form.phone.trim();
    setError('');
    if(!company){setError('请填写公司/服务商名称');return}
    if(!name){setError('请填写姓名');return}
    if(!/^1[3-9]\d{9}$/.test(phone)){setError('请输入有效的大陆手机号');return}
    setSubmitting(true);
    fetch(`${GATE_API}/api/v1/visitor/apply`,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({company,name,phone})
    }).then(r=>r.json()).then(res=>{
      if(res.ok&&res.data?.authorized&&res.data.token){
        setStoredToken(res.data.token);
        onAuthorized(res.data.name||name||'已授权访客');
        return;
      }
      if(res.ok&&res.data?.apply_id){
        setApplyId(res.data.apply_id);
        setView('waiting');
        return;
      }
      setError(res.detail||'提交失败，请稍后重试');
    }).catch(()=>setError('网络错误，请稍后重试')).finally(()=>setSubmitting(false));
  };

  if(view==='check'){
    return <div className="gate-shell"><div className="gate-card"><p>正在验证访问权限···</p></div></div>;
  }

  if(view==='waiting'){
    return <div className="gate-shell"><div className="gate-card">
      <h1>千川工作台（对外版）</h1>
      <p className="gate-status">申请已提交，正在等待审批。</p>
      <p className="gate-hint">审批通过后将自动进入工作台，无需刷新页面。</p>
      <p className="gate-apply-id">申请编号：{applyId}</p>
    </div></div>;
  }

  if(view==='rejected'){
    return <div className="gate-shell"><div className="gate-card">
      <h1>千川工作台（对外版）</h1>
      <p className="gate-status rejected">{error||'您的申请未被通过。'}</p>
      <p className="gate-hint">如需重新申请，请修改信息后重新提交。</p>
      <button className="gate-btn" onClick={()=>{setError('');setView('apply');}}>重新申请</button>
    </div></div>;
  }

  return <div className="gate-shell"><div className="gate-card">
    <h1>千川工作台（对外版）</h1>
    <p className="gate-subtitle">请填写以下信息申请访问权限</p>
    <div className="gate-form">
      <input className="gate-input" placeholder="公司/服务商名称" value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/>
      <input className="gate-input" placeholder="姓名" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <input className="gate-input" placeholder="手机号" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} maxLength="11" inputMode="numeric"/>
      {error&&<p className="gate-error">{error}</p>}
      <button className="gate-btn" onClick={submit} disabled={submitting}>{submitting?'提交中···':'提交申请'}</button>
    </div>
    <p className="gate-hint">提交后审批人将收到飞书审批通知，通过后可访问 14 天。</p>
  </div></div>;
}

function initialId(){return tools.some(t=>t.id===window.location.hash.slice(1))?window.location.hash.slice(1):'creation';}

function ToolFrame({tool,active}){
 return <section role="tabpanel" id={`panel-${tool.id}`} aria-labelledby={`tab-${tool.id}`} hidden={!active} className="frame-panel">
  <iframe title={tool.name} src={tool.url} allow="clipboard-write; fullscreen" className="w-full flex-1 min-h-0 border-0 bg-white"/>
 </section>;
}

function Workbench({visitorName,onLogout}){
 const [active,setActive]=useState(initialId);
 const [mounted,setMounted]=useState(()=>new Set([initialId()]));
 const tabs=useRef({});
 const select=id=>{setActive(id);setMounted(prev=>new Set([...prev,id]));window.history.replaceState(null,'',`#${id}`);};
 useEffect(()=>{const handler=()=>select(initialId());window.addEventListener('hashchange',handler);return()=>window.removeEventListener('hashchange',handler);},[]);
 const tool=tools.find(t=>t.id===active) || tools[0];
 const keyboard=(event,index)=>{let next=index;if(event.key==='ArrowDown')next=(index+1)%tools.length;else if(event.key==='ArrowUp')next=(index+tools.length-1)%tools.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tools.length-1;else return;event.preventDefault();select(tools[next].id);tabs.current[tools[next].id]?.focus();};
 return <div className="app-shell flex flex-col bg-white text-slate-900">
  <header className="page-heading">
   <div className="heading-title-group">
    <h1>千川工作台（对外版）</h1>
    <span className="visitor-badge">{visitorName}</span>
   </div>
   <div className="heading-actions">
    <button className="logout-btn" onClick={()=>{setStoredToken('');onLogout();}}>退出登录</button>
    <a href={tool.url} target="_blank" rel="noopener noreferrer" className="open-original" title={`新窗口打开${tool.name}`}>新窗口打开原网页</a>
   </div>
  </header>
  <div className="workspace flex flex-1 min-h-0">
   <aside className="sidebar shrink-0"><div className="sidebar-note">功能持续更新中···</div><nav role="tablist" aria-label="工作台工具" aria-orientation="vertical">
    {['星川工作台','素材工作台'].map(group=><div key={group} className="nav-group"><h2>{group}</h2>{tools.filter(t=>t.group===group).map(t=><button key={t.id} ref={e=>tabs.current[t.id]=e} id={`tab-${t.id}`} role="tab" aria-selected={t.id===active} aria-controls={`panel-${t.id}`} tabIndex={t.id===active?0:-1} onClick={()=>select(t.id)} onKeyDown={e=>keyboard(e,tools.indexOf(t))} className="nav-tab w-full text-left rounded-md"><span aria-hidden="true" className="nav-icon" style={{maskImage:`url(${toolIcons[t.id]})`,WebkitMaskImage:`url(${toolIcons[t.id]})`}}/><span>{t.name}</span></button>)}</div>)}
   </nav></aside>
   <main className="main-workspace flex flex-col min-w-0 flex-1 bg-white">
    <div className="frames flex-1 min-h-0">{tools.filter(t=>mounted.has(t.id)).map(t=><ToolFrame key={t.id} tool={t} active={active===t.id}/>)}</div>
   </main>
  </div>
 </div>;
}

export function App(){
 const[authorized,setAuthorized]=useState(false);
 const[visitorName,setVisitorName]=useState('');
 const handleAuthorized=(name)=>{setVisitorName(name||'已授权访客');setAuthorized(true)};
 const handleLogout=()=>{setAuthorized(false);setVisitorName('')};
 if(!authorized) return <GateApp onAuthorized={handleAuthorized}/>;
 return <Workbench visitorName={visitorName} onLogout={handleLogout}/>;
}

const rootElement=document.getElementById('root');
if(rootElement)createRoot(rootElement).render(<App/>);
