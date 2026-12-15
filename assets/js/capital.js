(() => {
  'use strict';
  const root = new URL('../../',document.currentScript.src);
  const $ = selector => document.querySelector(selector);
  const menu = $('.toggle');
  const nav = $('#navigation');
  const dialog = $('dialog');
  const search = $('#query');
  const results = $('#results');
  const drops = [...nav.querySelectorAll('details')];
  function closeMenu() {
    menu.setAttribute('aria-expanded','false');
    drops.forEach(item => item.open = false);
  }
  menu.addEventListener('click', () => {
    if (menu.getAttribute('aria-expanded') === 'true') closeMenu();
    else menu.setAttribute('aria-expanded','true');
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.mast') || e.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || dialog.open) return;
    const drop = drops.find(item=>item.open);
    if (drop) {
      drop.open=false;
      drop.querySelector('summary').focus();
    } else if(menu.getAttribute('aria-expanded')==='true') {
      closeMenu(); menu.focus();
    }
  });
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.mast'))closeMenu();
    drops.forEach(d=>{if(!d.contains(e.target)) d.open=false;});
  });
  let pages;
  function showResults() {
    if (!pages) return;
    results.replaceChildren();
    const terms=search.value.toLowerCase().trim().split(/\s+/);
    const matches=pages.filter(p=>terms.every(t=>p.join(' ').toLowerCase().includes(t)));
    const score=p=>terms.reduce((total,t)=>total+Number(p[0].toLowerCase().includes(t)),0);
    matches.sort((a,b)=>score(b)-score(a));
    const seen=new Set();
    for(const [name,url] of matches) {
      if (seen.has(url)) continue;
      seen.add(url);
      if (!search.value.trim() && seen.size>8) break;
      const link=document.createElement('a');
      link.href=new URL(url,root);
      link.textContent=name;
      results.append(link);
    }
    if (!matches.length) results.textContent='No results. Try “working capital” or “equipment”.';
  }
  document.querySelectorAll('[data-search]').forEach(btn=>btn.addEventListener('click',async()=>{
    dialog.showModal();search.focus();search.select();
    if (!pages) {
      results.textContent='Loading…';
      try {
        const response=await fetch(new URL('assets/js/search.json',root));
        if(!response.ok)throw Error();
        pages=await response.json();
      } catch {
        results.textContent='Search is unavailable. Please use the navigation menu.';
      }
    }
    showResults();
  }));
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  search.oninput=showResults;
  search.onkeydown=e=>{if(e.key==='Enter')results.querySelector('a')?.click()};
  results.onclick=()=>dialog.close();
  const live=['abria.ca','www.abria.ca'].includes(location.hostname);
  if(live) {
    window.dataLayer=window.dataLayer||[];
    function gtag(){window.dataLayer.push(arguments)}
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id=G-NDHGCVL161';
    document.head.append(script);
    gtag('js',new Date());
    gtag('config','G-NDHGCVL161');
  }
  const form=$('#contactForm');
  if (!form) return;
  const submit=form.querySelector('button[type=submit]');
  const feedback=$('.feedback');
  if (!live) {
    submit.textContent='Test application';
    feedback.textContent='Preview only. Use sample details. Nothing will be sent.';
  }
  const label=submit.textContent;
  function showFailure(message) {
    const phone=document.createElement('a');
    phone.href='tel:+16472540231';
    phone.textContent='(647) 254-0231';
    const email=document.createElement('a');
    email.href='mailto:info@abria.ca';
    email.textContent='info@abria.ca';
    feedback.replaceChildren(message+' You can also call ',phone,' or email ',email,'.');
    feedback.style.backgroundColor='#fff3e8';
    submit.disabled=false;
    submit.textContent=label;
    feedback.focus();
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!live) {
      feedback.textContent='Preview complete. Your entries passed validation. No application was sent.';
      feedback.focus();return;
    }
    if(submit.disabled)return;
    submit.disabled=true;
    submit.textContent='Sending…';
    feedback.textContent='';
    feedback.style.removeProperty('background-color');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),20000);
    try {
      const response=await fetch(form.action,{
        method:'POST',headers:{Accept:'application/json'},body:new FormData(form),
        signal:controller.signal
      });
      const result=await response.json().catch(()=>null);
      if(!response.ok || !result || result.ok!==true || result.errors?.length) {
        const emailIssue=result?.errors?.some?.(error=>error.field==='email');
        if(emailIssue)showFailure('Please check your email address and try again.');
        else if(response.status===404 || response.status===410)showFailure('This application form is temporarily unavailable. Your entries are still here.');
        else if(response.status===429)showFailure('We can’t accept more applications online right now. Please try again later.');
        else showFailure('We couldn’t confirm delivery. Your entries are still here.');
        return;
      }
    } catch {
      showFailure('We couldn’t confirm delivery. Check your connection. Your entries are still here.');
      return;
    } finally {
      clearTimeout(timer);
    }
    form.reset();form.hidden=true;
    feedback.textContent='Application received. We’ll follow up within one business day.';
    feedback.focus();
    window.dataLayer?.push({event:'generate_lead',form_name:'funding'});
  });
})();
