(() => {
'use strict';

const main=document.querySelector('main'),money=n=>'$'+Number(n).toLocaleString('en-CA'),paths=[
'M3 6h16v14H3z M3 10h16 M14 15h5 M5 6V4h12v2',
'M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10 M7.5 5l9 4v4',
'M2 18h20 M5 18V9h5v9 M10 12l5-8h4v9h-4l-2 5 M5 21h14',
'M3 20h18 M5 16v-4h3v4z M11 16V8h3v8z M17 16V4h3v12z',
'M3 8l9-5 9 5v2H3z M5 10v8 M10 10v8 M14 10v8 M19 10v8 M3 18h18v3H3z',
'M4 10a2 2 0 1 0 .1 0 M12 10a2 2 0 1 0 .1 0 M20 10a2 2 0 1 0 .1 0',
'M3 5h18v14H3z M3 9h18 M6 14h5',
'M3 4h18v13H8l-5 4z M7 9h10 M7 13h5',
'M5 3h14v18H5z M8 8h8 M8 13l3 3 5-6'];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>';
const purposes=['Cash flow','Inventory','Equipment','Expansion','Refinancing','Something else'],provinces=['Ontario','Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories','Nova Scotia','Nunavut','Prince Edward Island','Quebec','Saskatchewan','Yukon'],revs=['Under $10,000','$10,000 to $24,999','$25,000 to $49,999','$50,000 to $99,999','$100,000 to $249,999','$250,000 or more'],ages=['Under 3 months','3 to 5 months','6 to 11 months','1 to 2 years','More than 2 years'];
let state={amount:75000},current='need';
const select=(name,label,options)=>'<label class="field form-row">'+label+'<select name="'+name+'" required><option value="">Select</option>'+options.map((x,i)=>'<option value="'+i+'" '+(state[name]===String(i)?'selected':'')+'>'+x+'</option>').join('')+'</select></label>';
const progress=(i,t,b)=>'<div class="between"><button type="button" data-go="'+b+'">Back</button><span>'+t+' · '+i+' of 3</span></div><div class="progress"><i style="width:'+i*100/3+'%"></i></div>';
const btn=(t,go)=>'<button class="cta" '+(go?'type="button" data-go="'+go+'"':'type="submit"')+'>'+t+'</button>';
function need(){return progress(1,'Funding needs','home')+'<h1>How much do you need?</h1><p>Choose an amount or enter your own. No credit check or contact details needed.</p><label class="amount">$<input id="dollars" inputmode="numeric" maxlength="11" required aria-label="Requested funding in Canadian dollars" value="'+money(state.amount).slice(1)+'"></label><input type="range" min="5000" max="500000" step="5000" aria-label="Funding amount slider" id="range" value="'+state.amount+'"><div class="between scale"><span>$5,000</span><span>$500,000+</span></div><fieldset><legend>What will you use it for?</legend><div class="tiles">'+purposes.map((p,i)=>'<label class="tile"><input required type="radio" name="purpose" value="'+i+'" '+(state.purpose===String(i)?'checked':'')+'>'+icon(i)+p+'</label>').join('')+'</div></fieldset><div class="row">'+btn('Continue')+'</div>'}
function profile(){return progress(2,'Your business','need')+'<h1>Tell us about your business.</h1><p>'+money(state.amount)+' requested · '+purposes[state.purpose]+'</p>'+select('rev','Average monthly revenue',revs)+select('age','Time under current ownership',ages)+select('province','Province or territory',provinces)+'<div class="row">'+btn('See My Options Now')+'</div><div class="hint">Your results appear immediately, before we ask for contact details.</div>'}
const choices=[
['Working capital loan','For a one-time gap, compare the first payment date with the day you expect customer payments to arrive.'],
['Business line of credit','For recurring gaps, ask about a revolving limit you can use again as you repay.'],
['Inventory financing','If you need to pay a supplier before stock sells, check whether funds are available at the deposit stage or only after delivery.'],
['Equipment financing','The equipment itself may support the financing. Compare the down payment and monthly cost against the extra revenue the equipment could generate.'],
['Business term loan','For a planned purchase or expansion, compare a fixed repayment schedule with the time it takes the investment to start earning money.'],
['Refinancing review','Compare the payout amounts on existing debts with the full cost of a new facility, including any early repayment charges.'],
['Equipment leasing','Compare the upfront cost, monthly payments and end-of-lease purchase option with buying the equipment.'],
['Business plan review','Start with a cash flow forecast, your own contribution and any signed orders or supplier quotes. An advisor can review possible next steps with you.']];
function suggestion(){
const early=state.age==='0'||state.rev==='0', which=early?[7]:[[0,1],[2,1],[3,6],[4,1],[5],[4,1]][+state.purpose];
return {early,which};
}
function result(){
const {early,which}=suggestion();
return progress(3,'Your options','profile')+'<h1>'+(early?'Let’s look at your plans.':which.length===2?'Two options worth exploring.':'Start with a refinancing review.')+'</h1><p>'+money(state.amount)+' requested · '+purposes[state.purpose]+' · '+provinces[state.province]+'</p><div class="note">'+(early?'Your '+(state.age==='0'?'operating history':'monthly revenue')+' falls below Abria’s usual starting point. We can still talk through your plans.':'You meet Abria’s usual starting points for monthly revenue and time in business. Here’s what to explore based on how you plan to use the money.')+'</div>'+which.map(i=>'<div class="review"><h3>'+choices[i][0]+'</h3><p>'+choices[i][1]+'</p></div>').join('')+'<small>These suggestions are preliminary. A lender must review your application to confirm eligibility, amount and terms.</small><div class="row">'+btn('Request a Call','callback')+'<button type="button" class="sub" data-go="apply">Apply Now</button></div>'}

const panel=document.querySelector('#options-panel');
const application=document.querySelector('.mast .apply');
const directUrl=application.href;
const leadPanels=[document.querySelector('#callback-panel'),document.querySelector('#apply-panel')];

function populate(section){
  const form=section.querySelector('form');
  const data={
    amount:money(state.amount),purpose:purposes[state.purpose],revenue:revs[state.rev],
    timeInBusiness:ages[state.age],province:provinces[state.province],
    optionsShown:suggestion().which.map(i=>choices[i][0]).join(', ')
  };
  section.querySelector('.recap').textContent=Object.values(data).slice(0,5).join(' · ');
  for(const [name,value] of Object.entries(data)){
    let input=form.elements.namedItem(name);
    if(!input){
      input=document.createElement('input');
      input.type='hidden';input.name=name;form.append(input);
    }
    input.value=value;
  }
}

function show(next,initial=false){
  if(next==='home'){location.assign('../');return;}
  current=next;
  const lead=leadPanels.find(s=>s.id===next+'-panel');
  leadPanels.forEach(section=>section.hidden=section!==lead);
  panel.hidden=!!lead;
  application.href=directUrl;
  if(lead)populate(lead);
  else if(next==='results')panel.innerHTML=result();
  else {
    const step=document.createElement('form');
    step.autocomplete='off';
    step.innerHTML=next==='need'?need():profile();
    step.addEventListener('submit',event=>{
      event.preventDefault();
      Object.assign(state,Object.fromEntries(new FormData(step)));
      show(next==='need'?'profile':'results');
    });
    panel.replaceChildren(step);
    if(next==='need'){
      const dollars=step.querySelector('#dollars'),slider=step.querySelector('#range');
      dollars.onfocus=()=>dollars.select();
      dollars.oninput=()=>{
        const entry=dollars.value.replace(/[$,\s]/g,'');
        const valid=/^[0-9]{1,9}$/.test(entry)&&Number(entry)>0;
        dollars.setCustomValidity(valid?'':'Enter a positive whole dollar amount.');
        if(valid){state.amount=Number(entry);slider.value=entry;}
      };
      dollars.onblur=()=>{if(dollars.validity.valid)dollars.value=money(state.amount).slice(1)};
      slider.oninput=()=>{
        state.amount=Number(slider.value);
        dollars.setCustomValidity('');
        dollars.value=money(state.amount).slice(1);
      };
    }
  }
  if(!initial){
    const h=(lead||panel).querySelector('h1');
    h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo(0,0);
  }
}
main.addEventListener('click',event=>{
  const button=event.target.closest('button[data-go]');
  if(button)show(button.dataset.go);
});
application.addEventListener('click',event=>{
  if(['results','callback','apply'].includes(current)&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey){
    event.preventDefault();show('apply');
  }
});
panel.addEventListener('change',event=>{
  if(event.target.name)state[event.target.name]=event.target.value;
});
show('need',true);
})();
