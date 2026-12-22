const store=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function show(id){
  tab=id;cand='';
  document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!==id);
  document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.s===id?'on':'');
  if(id!=='tom'&&id!=='af'&&timer)stop();
  if(id!=='met'&&mt)metStop();
  scrollTo(0,0);
}
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>show(b.dataset.s));
$('home').onclick=()=>show('ini');
// Afinador
const SETS={'Cromático':[],'Violão / guitarra':[40,45,50,55,59,64],'Drop D':[38,45,50,55,59,64],'Baixo':[28,33,38,43]};
const SC=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
let manual=null,hist=[];
$('inst').innerHTML=Object.keys(SETS).map(k=>`<option>${k}`).join('');
$('inst').onchange=()=>{manual=null;$('str').innerHTML=SETS[$('inst').value].map(m=>`<button data-m="${m}">${SC[m%12]}${Math.floor(m/12)-1}</button>`).join('');
  $('str').querySelectorAll('button').forEach(b=>b.onclick=()=>{manual=manual===+b.dataset.m?null:+b.dataset.m;hist=[];
    $('str').querySelectorAll('button').forEach(x=>x.style.background=+x.dataset.m===manual?'#6366F1':'')})};
function tune(f){
  hist.push(f);hist=hist.slice(-5);
  const h=[...hist].sort((a,b)=>a-b)[hist.length>>1],m=69+12*Math.log2(h/+$('a4').value),r=manual??Math.round(m),c=Math.round((m-r)*100);
  $('tn').textContent=SC[(r%12+12)%12]+(Math.floor(r/12)-1);
  $('needle').style.left=50+Math.max(-50,Math.min(50,c))+'%';
  $('tn').style.color=Math.abs(c)<=5?'#22C55E':'';
  $('th').textContent=`${h.toFixed(1)} Hz · ${c>0?'+':''}${c} cents · ${Math.abs(c)<=5?'afinado':c<0?'baixo':'alto'}`;
}
// Ao vivo: graus, gravação, YouTube
let rec=null,shown='';
setInterval(()=>{
  $('clip').textContent=$('vol').value>.18?'Volume muito alto: afaste o celular':'';
  if($('rec').checked&&stream&&!rec&&window.MediaRecorder){const parts=[];rec=new MediaRecorder(stream);
    rec.ondataavailable=e=>parts.push(e.data);
    rec.onstop=()=>{const u=URL.createObjectURL(new Blob(parts,{type:parts[0]?.type}));$('recs').innerHTML=`<audio controls src="${u}"></audio><a href="${u}" download="quetom-gravacao">Salvar gravação</a>`};rec.start()}
  if(rec&&(!stream||!$('rec').checked)){rec.state!=='inactive'&&rec.stop();rec=null}
  if(stream){const d=new Date().toDateString(),days=store('days',[]);if(!days.includes(d)){save('days',[...days,d]);stats()}}
  const sig=current+'|'+last;if(sig===shown)return;shown=sig;
  if(current<0){$('deg').textContent='Aguardando o tom';return}
  const t=current%12,minor=current>11;
  const rows=minor?[[['i',0,'m'],['iv',5,'m'],['V',7,'']],[['ii°',2,'°'],['V7',7,'7'],['i',0,'m']],[['VI',8,''],['VII',10,''],['i',0,'m']]]
    :[[['I',0,''],['IV',5,''],['V',7,''],['vi',9,'m']],[['ii',2,'m'],['V',7,''],['I',0,'']],[['V7/vi',4,'7'],['vi',9,'m'],['♭VII',10,'']]];
  $('deg').innerHTML=rows.map(r=>'<p>'+r.map(([g,i,q])=>{const n=(t+i)%12,txt=`${g} ${name(n,q==='m'?1:0)}${q}`;return last===n+'-'+(q==='m'?1:0)?`<b>${txt}</b>`:txt}).join(' – ')+'</p>').join('');
},300);
$('yt').onchange=()=>{$('ytbox').hidden=!$('yt').checked;if(!$('yt').checked)$('ytp').innerHTML=''};
$('ytu').onchange=()=>{const m=$('ytu').value.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);$('ytp').innerHTML=m?`<iframe src="https://www.youtube.com/embed/${m[1]}" allow="autoplay"></iframe>`:'Link inválido'};
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{show('tom');const c=$(b.dataset.a);c.checked=true;c.onchange&&c.onchange()});
$('file').onchange=e=>{const f=e.target.files[0];if(f){$('pl').src=URL.createObjectURL(f);$('pl').hidden=false}};
$('pl').onplay=()=>{show('tom');$('ana').hidden=false;if(!timer)$('go').click()};
// Aprender
$('ct').innerHTML=[0,7,2,9,4,11,6,1,8,3,10,5].map(t=>`<option value="${t}">${name(t,0)} maior`).join('');
$('ct').onchange=()=>{const t=+$('ct').value;$('cf').innerHTML=field(t,0);$('fifth').textContent=`Quinta acima: ${name((t+7)%12,0)} · Quinta abaixo: ${name((t+5)%12,0)} · Relativo: ${name((t+9)%12,1)}m`};
// Repertório
function songs(){const q=$('q').value.toLowerCase(),l=store('set:'+$('set').value,[]).filter(x=>x.toLowerCase().includes(q));
  $('songs').textContent=l.length?'':'Nenhuma música.';l.forEach(x=>{const p=document.createElement('p');p.textContent=x;$('songs').append(p)})}
$('q').oninput=$('set').onchange=songs;
$('add').onclick=()=>{const v=$('song').value.trim();if(!v)return;const k='set:'+$('set').value;save(k,[...store(k,[]),v]);$('song').value='';songs()};
// Início
function stats(){const days=store('days',[]),d=new Date();let n=0;if(!days.includes(d.toDateString()))d.setDate(d.getDate()-1);
  while(days.includes(d.toDateString())){n++;d.setDate(d.getDate()-1)}
  const w=new Date();w.setDate(w.getDate()-w.getDay());
  const week='Dom Seg Ter Qua Qui Sex Sáb'.split(' ').map(x=>{const on=days.includes(w.toDateString());w.setDate(w.getDate()+1);return (on?'● ':'○ ')+x}).join('  ');
  $('stats').innerHTML=`<p>Dias seguidos: ${n} · Exercícios: 0/338 · Desafios: ${store('wins',0)}</p><p>${week}</p>`}
$('dplay').onclick=()=>{audio();const t=Math.floor(Math.random()*12),o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=261.63*2**(t/12);g.gain.value=.3;o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+1);
  $('dopt').innerHTML='';[0,3,6,9].map(i=>(t+i)%12).sort((a,b)=>a-b).forEach(n=>{const b=document.createElement('button');b.textContent=PC[n];
    b.onclick=()=>{b.textContent=n===t?'Acertou!':'Errou: '+PC[t];if(n===t){save('wins',store('wins',0)+1);stats()}$('dopt').querySelectorAll('button').forEach(x=>x.disabled=true)};$('dopt').append(b)})};
$('inst').onchange();$('ct').onchange();songs();stats();show('ini');
