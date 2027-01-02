const english = document.documentElement.lang === 'en';
const money = new Intl.NumberFormat(english ? 'en-IE' : 'pt-PT', { style:'currency', currency:'EUR' });
const fields = [...document.querySelectorAll('.calculator input[type=number]')];
const get = id => document.getElementById(id);
const results = ['monthly','capital','raised','delta','original','interest','total','annual','remaining'].map(get);
const ranges = [...document.querySelectorAll('.parameter input[type=range]')];
const percent = new Intl.NumberFormat(english ? 'en-IE' : 'pt-PT', {maximumFractionDigits:2});
function payment(amount, years, annual) {
  const interest = annual / 1200;
  return interest ? amount * interest / -Math.expm1(-12 * years * Math.log1p(interest)) : amount / (12 * years);
}

const t = (pt,en) => english ? en : pt;
const goals = [...document.querySelectorAll('.goals button')];
const defaults = [[200000,40000,30,3.5],[35000,5000,10,4],[160000,3,25,4]];
const labels = t([
 ['Valor do imóvel','Capital próprio','Prazo','Taxa anual nominal (TAN)'],
 ['Orçamento da obra','Capital próprio','Prazo','Taxa anual nominal (TAN)'],
 ['Capital em dívida','TAN alternativa','Prazo restante','TAN atual']
],[
 ['Property price','Own funds','Term','Nominal annual rate'],
 ['Renovation budget','Own funds','Term','Nominal annual rate'],
 ['Outstanding balance','Alternative rate','Remaining term','Current rate']
]);
const requestButton = document.querySelector('.estimate .action');
const ring = document.querySelector('.ring');
const steps = [...document.querySelectorAll('.step')];
const saved = defaults.map(row=>row.slice());
let mode = 0, stage = 0, showInterest = false;
function configure(index,reset=false) {
  if (!reset) saved[mode] = fields.map(field=>field.value);
  mode = index;
  const transfer = mode === 2;
  goals.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  fields.forEach((input,i)=>{
    input.closest('label').firstChild.textContent = labels[mode][i];
    ranges[i].setAttribute('aria-label',labels[mode][i]);
    input.value = (reset ? defaults : saved)[mode][i];
  });
  fields[1].nextSibling.textContent = transfer ? '%' : '€';
  fields[1].max = transfer ? 100 : 100000000;
  document.querySelector('.stress').hidden = transfer;
  get('differences').hidden = !transfer;
  get('goalText').value = goals[mode].textContent;
  get('monthlyTitle').textContent = transfer ? t('Prestação alternativa','Alternative payment') : t('Prestação mensal estimada','Estimated monthly payment');
  get('change').textContent = transfer ? t('Diferença mensal','Monthly difference') : t('Aumento mensal','Monthly increase');
  showInterest = false;
  calculate();
}
function calculate() {
  const [price,cash,years,rate] = fields.map(input=>input.valueAsNumber);
  const transfer = mode===2;
  const rateLimits = value=>[0,Math.max(10,value||0),0.01];
  const limits = [[1,Math.max(mode===1?150000:1000000,price||0),'any'],transfer?rateLimits(cash):[0,Math.max(price||0,1),'any'],[1,50,1],rateLimits(rate)];
  ranges.forEach((range,i)=>{
    const [min,max,step] = limits[i];
    Object.assign(range,{min,max,step,value:fields[i].value||min});
    range.style.setProperty('--level',100*(range.valueAsNumber-min)/(max-min)+'%');
  });
  const invalid = fields.find(f=>!f.validity.valid);
  const error = invalid ? invalid.validationMessage : !transfer && cash>price ? t('O capital próprio não pode ultrapassar o valor indicado.','Own funds cannot exceed the stated amount.') : '';
  get('issue').textContent = error;
  requestButton.disabled = !!error;
  if (error) {
    results.forEach(el=>el.textContent='—');
    ['baseLabel','highLabel','share','recap'].forEach(id=>get(id).textContent='—');
    ring.style.setProperty('--part','0%');
    closeRequest();
    return;
  }
  const amount = transfer ? price : Math.round((price-cash)*100)/100;
  const otherRate = transfer ? cash : rate+Number(get('shock').value);
  const base = payment(amount,years,rate);
  const other = payment(amount,years,otherRate);
  const chosen = transfer ? other : base;
  const total = chosen*years*12;
  const difference = other-base;
  const ratio = total ? amount/total : 0;
  [chosen,amount,other,difference,base,Math.max(0,total-amount),total,difference*12,difference*years*12].forEach((value,i)=>results[i].textContent=money.format(value));
  get('baseLabel').textContent = (transfer?t('Atual ','Current '):t('TAN ','Rate '))+percent.format(rate)+'%';
  get('highLabel').textContent = (transfer?t('Alternativa ','Alternative '):t('TAN ','Rate '))+percent.format(otherRate)+'%';
  ring.style.setProperty('--part',ratio*100+'%');
  get('share').textContent = total ? Math.round((showInterest?1-ratio:ratio)*100)+'%\n'+(showInterest?t('Juros','Interest'):t('Capital','Principal')) : '—';
  if(stage===2) renderSummary();
}
function renderSummary(){
  const personal = [...document.querySelectorAll('.wizard input')].map(input=>input.parentNode.firstChild.textContent+': '+(input.value||'—'));
  const numbers = fields.map((input,i)=>labels[mode][i]+': '+input.value+' '+input.nextSibling.textContent);
  get('recap').textContent = [...personal,...numbers,get('monthlyTitle').textContent+': '+get('monthly').textContent].join('\n');
}
function displayStep(index){
  stage=index;
  steps.forEach((step,i)=>step.hidden=i!==index);
  get('stage').textContent=t('Passo ','Step ')+(index+1)+' / 3';
  get('back').hidden=!index;
  get('next').textContent=[t('Continuar','Continue'),t('Ver resumo','Review'),t('Fechar prévia','Close preview')][index];
  if(index===2) renderSummary();
}
function closeRequest(){
  get('pedido').hidden=true;
  requestButton.setAttribute('aria-expanded','false');
}
requestButton.onclick=()=>{
  if(!get('pedido').hidden) return closeRequest();
  get('pedido').hidden=false;
  requestButton.setAttribute('aria-expanded','true');
  displayStep(0);
  get('pedido').focus({preventScroll:true});
  get('pedido').scrollIntoView();
};
get('next').onclick=()=>{
  if(stage<2) return displayStep(stage+1);
  closeRequest();
  requestButton.focus();
};
get('back').onclick=()=>displayStep(stage-1);
goals.forEach((button,i)=>button.onclick=()=>configure(i));
fields.forEach(field=>field.oninput=calculate);
ranges.forEach((range,i)=>range.oninput=()=>{
  const v=range.valueAsNumber;
  fields[i].value = range.step==='any' ? Math.min(+range.max,Math.max(+range.min,Math.round(v/100)*100)) : v;
  calculate();
});
get('shock').onchange=calculate;
ring.onclick=()=>{showInterest=!showInterest;calculate();};
get('restart').onclick=()=>{get('shock').value='1';configure(mode,true);};
configure(0,true);
