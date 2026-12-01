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
function initialId(){return tools.some(t=>t.id===location.hash.slice(1))?location.hash.slice(1):'creation';}
function ToolFrame({tool,active}){
 return <section role="tabpanel" id={`panel-${tool.id}`} aria-labelledby={`tab-${tool.id}`} hidden={!active} className="frame-panel">
  <iframe title={tool.name} src={tool.url} allow="clipboard-write; fullscreen" className="w-full flex-1 min-h-0 border-0 bg-white"/>
 </section>;
}
export function App(){
 const [active,setActive]=useState(initialId);
 const [mounted,setMounted]=useState(()=>new Set([initialId()]));
 const tabs=useRef({});
 const select=id=>{setActive(id);setMounted(prev=>new Set([...prev,id]));history.replaceState(null,'',`#${id}`);};
 useEffect(()=>{const handler=()=>select(initialId());window.addEventListener('hashchange',handler);return()=>window.removeEventListener('hashchange',handler);},[]);
 const tool=tools.find(t=>t.id===active);
 const keyboard=(event,index)=>{let next=index;if(event.key==='ArrowDown')next=(index+1)%tools.length;else if(event.key==='ArrowUp')next=(index+tools.length-1)%tools.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tools.length-1;else return;event.preventDefault();select(tools[next].id);tabs.current[tools[next].id]?.focus();};
 return <div className="app-shell flex flex-col bg-white text-slate-900">
  <header className="page-heading"><h1>千川工作台（对外版）</h1><a href={tool.url} target="_blank" rel="noopener noreferrer" className="open-original" title={`新窗口打开${tool.name}`}>新窗口打开原网页</a></header>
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
if(document.getElementById('root'))createRoot(document.getElementById('root')).render(<App/>);
