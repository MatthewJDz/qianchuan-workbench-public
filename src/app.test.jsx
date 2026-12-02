import React from 'react';
import {afterEach,describe,it,expect,vi} from 'vitest';
import {render,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {App,tools} from './main';

afterEach(()=>{cleanup();history.replaceState(null,'','#');localStorage.clear();sessionStorage.clear();vi.restoreAllMocks();});

function mockFetchSequence(handlers){
  global.fetch=vi.fn().mockImplementation((url,options)=>{
    for(const handler of handlers){
      if(handler.match(url,options))return Promise.resolve({json:()=>Promise.resolve(handler.response(url,options))});
    }
    return Promise.resolve({json:()=>Promise.resolve({ok:false,detail:'unexpected'})});
  });
}

describe('独立工作台',()=>{
  it('五个catalog图标均为装饰，保留tab可访问名称',async()=>{
    localStorage.setItem('qc-workbench-visitor-token','fake');
    mockFetchSequence([{match:url=>String(url).includes('/visitor/check'),response:()=>({ok:true,data:{valid:true,name:'测试'}})}]);
    const{container,getByRole}=render(<App/>);
    await waitFor(()=>expect(getByRole('tab',{name:tools[0].name})).toBeTruthy());
    const icons=[...container.querySelectorAll('.nav-icon')];
    expect(icons).toHaveLength(5);
    for(const icon of icons)expect(icon.getAttribute('aria-hidden')).toBe('true');
  });

  it('五个tab按需挂载，切换保留iframe节点与原URL',async()=>{
    localStorage.setItem('qc-workbench-visitor-token','fake');
    mockFetchSequence([{match:url=>String(url).includes('/visitor/check'),response:()=>({ok:true,data:{valid:true,name:'测试'}})}]);
    const{getByRole,container}=render(<App/>);
    await waitFor(()=>expect(container.querySelectorAll('iframe').length).toBe(1));
    const first=container.querySelector('iframe');
    first.dataset.stateProof='retained';
    for(const t of tools)fireEvent.click(getByRole('tab',{name:t.name}));
    expect(container.querySelectorAll('iframe').length).toBe(5);
    fireEvent.click(getByRole('tab',{name:tools[0].name}));
    expect(container.querySelector('iframe')).toBe(first);
    expect(first.dataset.stateProof).toBe('retained');
  });

  it('未授权时显示申请表单与14天提示',async()=>{
    mockFetchSequence([]);
    const{findByPlaceholderText,findByText}=render(<App/>);
    expect(await findByText('千川工作台（对外版）')).toBeTruthy();
    expect(await findByPlaceholderText('公司/服务商名称')).toBeTruthy();
    expect(await findByPlaceholderText('姓名')).toBeTruthy();
    expect(await findByPlaceholderText('手机号')).toBeTruthy();
    expect(await findByText(/通过后可访问 14 天/)).toBeTruthy();
  });

  it('已批准账号再次提交可直接放行',async()=>{
    mockFetchSequence([
      {match:url=>String(url).includes('/visitor/apply'),response:()=>({ok:true,data:{authorized:true,token:'tok',name:'张三'}})}
    ]);
    const{findByPlaceholderText,findByText,getByText,queryByText}=render(<App/>);
    fireEvent.change(await findByPlaceholderText('公司/服务商名称'),{target:{value:'测试代理'}});
    fireEvent.change(await findByPlaceholderText('姓名'),{target:{value:'张三'}});
    fireEvent.change(await findByPlaceholderText('手机号'),{target:{value:'13900000000'}});
    fireEvent.click(getByText('提交申请'));
    expect(await findByText('张三')).toBeTruthy();
    expect(queryByText('申请已提交')).toBeNull();
  });
});
