import React from 'react';
import {afterEach,describe,it,expect} from 'vitest';
import {render,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {App,tools} from './main';

afterEach(()=>{cleanup();history.replaceState(null,'','#');localStorage.clear();sessionStorage.clear();});

function mockFetchAuthorized(){
  global.fetch=()=>Promise.resolve({json:()=>Promise.resolve({ok:true,data:{valid:true,name:'测试'}})});
}
function mockFetchUnauthorized(){
  global.fetch=()=>Promise.resolve({json:()=>Promise.resolve({ok:false,data:{valid:false}})});
}
function restoreFetch(orig){global.fetch=orig}

describe('独立工作台',()=>{
 it('五个catalog图标均为装饰，保留tab可访问名称',async()=>{
   localStorage.setItem('qc-workbench-visitor-token','fake');
   const orig=global.fetch;mockFetchAuthorized();
   try{
     const{container,getByRole}=render(<App/>);
     await waitFor(()=>expect(getByRole('tab',{name:tools[0].name})).toBeTruthy());
     const icons=[...container.querySelectorAll('.nav-icon')];
     expect(icons).toHaveLength(5);
     for(const icon of icons)expect(icon.getAttribute('aria-hidden')).toBe('true');
     for(const t of tools)expect(getByRole('tab',{name:t.name})).toBeTruthy();
   }finally{restoreFetch(orig)}
 });
 it('五个tab按需挂载，切换保留iframe节点与原URL',async()=>{
   localStorage.setItem('qc-workbench-visitor-token','fake');
   const orig=global.fetch;mockFetchAuthorized();
   try{
     const{getByRole,container}=render(<App/>);
     await waitFor(()=>expect(container.querySelectorAll('iframe').length).toBe(1));
     const first=container.querySelector('iframe');
     first.dataset.stateProof='retained';
     for(const t of tools)fireEvent.click(getByRole('tab',{name:t.name}));
     expect(container.querySelectorAll('iframe').length).toBe(5);
     fireEvent.click(getByRole('tab',{name:tools[0].name}));
     expect(container.querySelector('iframe')).toBe(first);
     expect(first.dataset.stateProof).toBe('retained');
   }finally{restoreFetch(orig)}
 });
 it('未授权时显示申请表单',async()=>{
   const orig=global.fetch;mockFetchUnauthorized();
   try{
     const{findByPlaceholderText,findByText}=render(<App/>);
     expect(await findByText('千川工作台（对外版）')).toBeTruthy();
     expect(await findByPlaceholderText('公司/服务商名称')).toBeTruthy();
     expect(await findByPlaceholderText('姓名')).toBeTruthy();
     expect(await findByPlaceholderText('手机号')).toBeTruthy();
   }finally{restoreFetch(orig)}
 });
 it('标题精简且展示区无嵌入说明',async()=>{
   localStorage.setItem('qc-workbench-visitor-token','fake');
   const orig=global.fetch;mockFetchAuthorized();
   try{
     const{getByRole,container}=render(<App/>);
     await waitFor(()=>expect(getByRole('heading',{level:1}).textContent).toBe('千川工作台（对外版）'));
     expect(container.querySelector('.page-heading p')).toBeNull();
   }finally{restoreFetch(orig)}
 });
});
