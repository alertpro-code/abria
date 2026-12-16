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
  // Only accept known landing pages. Keep the applicant's own product choice separate.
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
  const interest = new URLSearchParams(location.search).get('interest');
  if (Object.prototype.hasOwnProperty.call(interests, interest)) {
    const origin = document.createElement('input');
    origin.type = 'hidden';
    origin.name = 'fundingPage';
    origin.value = interests[interest];
    form.append(origin);
    const apply = document.querySelector('.apply');
    if (apply) apply.href = '#application';
  }
  const submit=form.querySelector('button[type=submit]');
  const feedback=$('.feedback');
  if (!live) {
    submit.textContent='Test application';
    feedback.textContent='Preview only. Use sample details. Nothing will be sent.';
  }
  // Let Formspree display any required verification and confirm receipt itself.
  const label=submit.textContent;
  form.addEventListener('submit',event=>{
    if(!live) {
      event.preventDefault();
      feedback.textContent='Preview complete. Your entries passed validation. No application was sent.';
      feedback.focus();
      return;
    }
    if(submit.disabled) {
      event.preventDefault();
      return;
    }
    submit.disabled=true;
    submit.textContent='Sending…';
  });
  window.addEventListener('pageshow',()=>{
    submit.disabled=false;
    submit.textContent=label;
  });
})();
