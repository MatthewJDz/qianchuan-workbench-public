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
 {id:'calculator',group:'素材工作台',name:'素材经营计算器',url:'https://804607843-sudo.github.io/material-team-multi-client-calculator/lark-material-team-calculator.html'},
];
const groupedTools = Array.from(new Set(tools.map(tool=>tool.group))).map(group=>({group,items:tools.filter(tool=>tool.group===group)}));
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
      if(res.ok&&res.data?.valid){onAuthorized(res.data.name||form.name||'已授权访客')}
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
          setError('您的申请未被通过。');
          setView('rejected');
        }else if(status==='已撤销'){
          setError('您的访问授权已被撤销，请联系管理员。');
          setView('apply');
        }
      }).catch(()=>{});
    },POLL_MS);
    return()=>window.clearInterval(timer);
  },[view,applyId,form.name,onAuthorized]);

  const updateField=(key,value)=>setForm(prev=>({...prev,[key]:value}));

  const submit=()=>{
    const company=form.company.trim();
    const name=form.name.trim();
    const phone=form.phone.trim();
    if(!company||!name||!phone){setError('请完整填写公司/服务商名称、姓名和手机号。');return;}
    setSubmitting(true);setError('');
    fetch(`${GATE_API}/api/v1/visitor/apply`,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({company,name,phone})
    }).then(r=>r.json()).then(res=>{
      if(res.ok&&res.data?.authorized&&res.data.token){
        setStoredToken(res.data.token);
        onAuthorized(res.data.name||name);
        return;
      }
      if(res.ok&&res.data?.apply_id){
        setApplyId(res.data.apply_id);
        setView('waiting');
        return;
      }
      setError(res.detail||'提交失败，请稍后重试。');
    }).catch(()=>setError('提交失败，请稍后重试。')).finally(()=>setSubmitting(false));
  };

  if(view==='check'){
    return <div className="gate-shell"><div className="gate-card"><h2>正在验证访问权限</h2><p className="gate-hint">请稍候…</p></div></div>;
  }

  if(view==='waiting'){
    return <div className="gate-shell"><div className="gate-card">
      <h2>申请已提交</h2>
      <p className="gate-status">审批群已收到审批卡，请等待管理员处理。</p>
      <p className="gate-hint">审批通过后，页面会每 6 秒自动检查一次状态并放行。</p>
      <p className="gate-apply-id">申请编号：{applyId}</p>
      <button className="gate-btn secondary" onClick={()=>{setView('apply');setApplyId('');}}>返回修改信息</button>
    </div></div>;
  }

  if(view==='rejected'){
    return <div className="gate-shell"><div className="gate-card">
      <h2>申请未通过</h2>
      <p className="gate-status rejected">{error||'您的申请未被通过。'}</p>
      <p className="gate-hint">如需重新申请，请修改信息后重新提交。</p>
      <button className="gate-btn" onClick={()=>{setError('');setView('apply');}}>重新申请</button>
    </div></div>;
  }

  return <div className="gate-shell"><div className="gate-card">
    <h2>千川工作台（对外版）</h2>
    <p className="gate-subtitle">请填写以下信息申请访问权限。审批通过后 14 天内免重复登录。</p>
    <label className="gate-label">公司 / 服务商名称<input value={form.company} onChange={e=>updateField('company',e.target.value)} placeholder="公司/服务商名称"/></label>
    <label className="gate-label">姓名<input value={form.name} onChange={e=>updateField('name',e.target.value)} placeholder="姓名"/></label>
    <label className="gate-label">手机号<input value={form.phone} onChange={e=>updateField('phone',e.target.value)} placeholder="手机号" inputMode="numeric"/></label>
    {error?<p className="gate-error">{error}</p>:<p className="gate-hint">支持大陆手机号；姓名 + 手机号作为唯一识别账号。</p>}
    <button className="gate-btn" onClick={submit} disabled={submitting}>{submitting?'提交中···':'提交申请'}</button>
  </div></div>;
}

function Workbench({visitorName,onLogout}){
 const initial=(()=>{
  const fromHash=window.location.hash.replace('#','');
  return tools.some(tool=>tool.id===fromHash)?fromHash:tools[0].id;
 })();
 const[selectedId,setSelectedId]=useState(initial);
 const mountedRef=useRef(new Set([initial]));
 useEffect(()=>{const currentHash=window.location.hash.replace('#','');if(currentHash&&tools.some(tool=>tool.id===currentHash)){setSelectedId(currentHash);mountedRef.current.add(currentHash);return;}window.history.replaceState(null,'',`#${initial}`);},[initial]);
 useEffect(()=>{const onHashChange=()=>{const currentHash=window.location.hash.replace('#','');if(tools.some(tool=>tool.id===currentHash)){setSelectedId(currentHash);mountedRef.current.add(currentHash);}};window.addEventListener('hashchange',onHashChange);return()=>window.removeEventListener('hashchange',onHashChange);},[]);
 const selectTool=(id)=>{mountedRef.current.add(id);setSelectedId(id);window.history.replaceState(null,'',`#${id}`);};
 const onTabKeyDown=(event,index)=>{const flat=tools;const current=index;let next=null;if(event.key==='ArrowDown')next=(current+1)%flat.length;else if(event.key==='ArrowUp')next=(current-1+flat.length)%flat.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=flat.length-1;if(next===null)return;event.preventDefault();const target=flat[next];selectTool(target.id);document.getElementById(`tool-tab-${target.id}`)?.focus();};
 return <div className="app-shell flex flex-col bg-white text-slate-900">
  <header className="page-heading">
   <div className="heading-title-group"><h1>千川工作台（对外版）</h1><span className="visitor-badge">{visitorName}</span></div>
   <div className="heading-actions">
    <button className="logout-btn" onClick={()=>{setStoredToken('');onLogout();}}>退出登录</button>
   </div>
  </header>
  <div className="layout-grid min-h-0 flex-1">
   <aside className="sidebar-panel" aria-label="工具导航"><span className="sidebar-note">功能持续更新中···</span>
    <nav className="tool-nav" aria-label="工具选择">
     {groupedTools.map(({group,items})=><section key={group} className="tool-group"><h2>{group}</h2><div role="tablist" aria-orientation="vertical">{items.map((tool,index)=>{const selected=tool.id===selectedId;return <button key={tool.id} id={`tool-tab-${tool.id}`} type="button" role="tab" aria-selected={selected} aria-controls={`tool-panel-${tool.id}`} tabIndex={selected?0:-1} className={`tool-tab ${selected?'selected':''}`} onClick={()=>selectTool(tool.id)} onKeyDown={event=>onTabKeyDown(event,tools.findIndex(item=>item.id===tool.id))}><span className="nav-icon" aria-hidden="true" style={{'--icon-url':`url(${toolIcons[tool.id]})`}}/><span className="tool-copy"><span>{tool.name}</span></span></button>;})}</div></section>)}
    </nav>
   </aside>
   <main className="content-panel">{tools.map(tool=>{const mounted=mountedRef.current.has(tool.id);const active=tool.id===selectedId;return <section key={tool.id} id={`tool-panel-${tool.id}`} role="tabpanel" aria-labelledby={`tool-tab-${tool.id}`} hidden={!active} className="tool-panel">{mounted?<iframe title={tool.name} src={tool.url} loading="lazy" style={{display:active?'block':'none'}}/>:null}</section>;})}</main>
  </div>
 </div>;
}

export function App(){
 const[authorized,setAuthorized]=useState(false);
 const[visitorName,setVisitorName]=useState('已授权访客');
 const handleAuthorized=(name)=>{setVisitorName(name||'已授权访客');setAuthorized(true);};
 const handleLogout=()=>{setAuthorized(false);setVisitorName('已授权访客');};
 if(!authorized)return <GateApp onAuthorized={handleAuthorized}/>;
 return <Workbench visitorName={visitorName} onLogout={handleLogout}/>;
}

const rootElement=document.getElementById('root');
if(rootElement)createRoot(rootElement).render(<App/>);
