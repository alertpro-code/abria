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
  const interests = {
    "merchant-cash-advance-canada": "Merchant cash advances in Canada",
    "unsecured-business-loans-canada": "Unsecured business loans in Canada",
    "fast-business-funding-canada": "Fast business funding in Canada",
    "business-line-of-credit-canada": "Business lines of credit in Canada",
    "revenue-based-financing-canada": "Revenue-based financing in Canada",
    "alternative-business-financing-canada": "Alternative business financing in Canada",
    "restaurant-financing-canada": "Restaurant financing in Canada",
    "retail-business-loans-canada": "Retail business loans in Canada",
    "ecommerce-business-funding-canada": "E-commerce business funding in Canada",
    "short-term-business-loans-canada": "Short-term business loans in Canada",
    "automotive-repair-shop-financing-canada": "Auto repair shop financing in Canada",
    "inventory-financing-canada": "Inventory financing in Canada",
    "business-loans-toronto-gta": "Business loans in Toronto and the GTA",
    "business-loans-alberta": "Small business loans in Alberta",
    "business-loans-british-columbia": "Small business loans in British Columbia"
  };

  // Carry only short campaign codes and known landing-page IDs. Never add answers to a URL.
  const params=new URLSearchParams(location.search);
  const tags=['utm_source','utm_medium','utm_campaign','ref','partner'];
  const codes=tags.filter(key=>/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(params.get(key)||''));
  const interest=params.get('interest');
  const known=id=>Object.prototype.hasOwnProperty.call(interests,id);
  const here=location.pathname.split('/').pop().replace(/\.html$/, '');
  const context=known(here)?here:known(interest)?interest:null;
  for(const link of document.querySelectorAll('a[href]')){
    const url=new URL(link.href);
    if(url.origin!==location.origin||!['/funding-options/','/contact.html'].includes(url.pathname))continue;
    for(const key of codes)url.searchParams.set(key,params.get(key));
    if(context)url.searchParams.set('interest',context);
    link.href=url.href;
  }
  const dock=$('.options-dock');
  if(dock&&'IntersectionObserver' in window){
    const seen=new Set();
    const io=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        if(entry.isIntersecting)seen.add(entry.target);
        else seen.delete(entry.target);
      }
      dock.classList.toggle('at-form',seen.size>0);
    });
    document.querySelectorAll('#application,main a[href*="funding-options/"],footer').forEach(x=>io.observe(x));
  }
  function hiddenField(form,name,value) {
    const field=document.createElement('input');
    field.type='hidden';field.name=name;field.value=value;form.append(field);
  }
  let previous='';
  if(document.referrer){
    const url=new URL(document.referrer);
    if(url.origin===location.origin) previous=url.pathname;
  }
  for(const form of document.querySelectorAll('form[action^="https://formspree.io/"]')){
    if(context)hiddenField(form,'fundingPage',interests[context]);
    hiddenField(form,'submissionPage',location.pathname);
    if(previous)hiddenField(form,'previousPage',previous);
    for(const key of codes)hiddenField(form,key,params.get(key));
    if(!form.elements.requestType)hiddenField(form,'requestType','Direct funding application');
    const submit=form.querySelector('button[type=submit]');
    const feedback=form.querySelector('.feedback')||form.parentElement.querySelector('.feedback');
    if (!live) {
      submit.textContent='Test submission';
      feedback.textContent='Preview only. No information will be sent.';
    }
    const label=submit.textContent;
    form.addEventListener('submit',event=>{
      if(!live) {
        event.preventDefault();
        feedback.textContent='Preview complete. No information was sent.';
        feedback.focus();
        return;
      }
      if(submit.disabled){event.preventDefault();return;}
      submit.disabled=true;
      submit.textContent='Sending…';
    });
    window.addEventListener('pageshow',()=>{
      submit.disabled=false;
      submit.textContent=label;
    });
  }
})();
