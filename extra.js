function tone(m,at=0,dur=.8,vol=.18){audio();const t=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();
  o.type='triangle';o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur)}
const notes=(r,q)=>({'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],'7M':[0,4,7,11],'°':[0,3,6],sus4:[0,5,7]})[q].map(i=>60+r+i);
const chordPlay=(r,q,at=0,dur=1.2)=>notes(r,q).forEach(m=>tone(m,at,dur,.12));
const opts=a=>a.map((n,i)=>`<option value="${i}">${n}`).join('');
const done=()=>{save('ex',store('ex',0)+1);stats2()};
const oldStats=stats;function stats2(){oldStats();$('stats').innerHTML=$('stats').innerHTML.replace('0/338',store('ex',0)+'/338')}stats=stats2;
// Aprender
const panel=document.createElement('section'),menu=document.createElement('div');menu.className='grid two';
$('apr').lastElementChild.replaceWith(menu,panel);
function keyboard(marked=[]){return '<div class="kb">'+Array.from({length:13},(_,i)=>`<button data-k="${60+i}" class="${[1,3,6,8,10].includes(i%12)?'bk ':''}${marked.includes(i%12)?'hl':''}">${PC[i%12]}</button>`).join('')+'</div>'}
const bindKeys=()=>panel.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>tone(+b.dataset.k));
// casas da 6ª à 1ª corda
const SHAPES={'Dó':'x32010','Ré':'xx0232','Mi':'022100','Fá':'133211','Sol':'320003','Lá':'x02220','Si':'x24442','Dóm':'x35543','Rém':'xx0231','Mim':'022000','Fám':'133111','Solm':'355333','Lám':'x02210','Sim':'x24432'};
function diagram(s){const f=[...s];return '<svg viewBox="0 0 120 130" width="180">'+[0,1,2,3,4,5].map(i=>`<path d="M${15+i*18} 20V120" stroke="#888"/><path d="M15 ${20+i*20}H105" stroke="#888"/>`).join('')+
  f.map((v,i)=>v==='x'||v==='0'?`<text x="${15+i*18}" y="14" fill="#fff" font-size="12" text-anchor="middle">${v==='x'?'×':'○'}</text>`:`<circle cx="${15+i*18}" cy="${10+v*20}" r="7" fill="#22D3EE"/>`).join('')+'</svg>'}
let prg=[];
const PAGES={
 'Violão'(){panel.innerHTML=`<select id="sh">${Object.keys(SHAPES).map(k=>`<option>${k}`)}</select><div id="dg"></div>`;
   $('sh').onchange=()=>{const s=SHAPES[$('sh').value];$('dg').innerHTML=diagram(s);[...s].forEach((v,i)=>v!=='x'&&tone([40,45,50,55,59,64][i]+ +v,i*.05,1.5,.1))};$('dg').innerHTML=diagram(SHAPES['Dó'])},
 'Teclado'(){panel.innerHTML='<p>Toque nas teclas</p>'+keyboard();bindKeys()},
 'Mapa de acordes'(){const Q=['','m','7','m7','7M','°','sus4'];panel.innerHTML=`<select id="mr">${opts(PC)}</select><select id="mq">${opts(Q.map(q=>q||'maior'))}</select><div id="mk"></div>`;
   const up=play=>{const r=+$('mr').value,q=Q[$('mq').value],n=notes(r,q);$('mk').innerHTML=`<p>${PC[r]}${q}: ${n.map(m=>PC[m%12]).join(' · ')}</p>`+keyboard(n.map(m=>m%12));bindKeys();if(play)chordPlay(r,q)};
   $('mr').onchange=$('mq').onchange=()=>up(true);up()},
 'Partituras'(){const i=Math.floor(Math.random()*9),y=100-i*5,names=['Mi','Fá','Sol','Lá','Si','Dó','Ré','Mi','Fá'];
   panel.innerHTML='<p>Clave de sol: que nota é?</p><svg viewBox="0 0 200 130" width="100%">'+[60,70,80,90,100].map(l=>`<path d="M10 ${l}H190" stroke="#aaa"/>`).join('')+`<text x="14" y="98" font-size="55" fill="#fff">𝄞</text><ellipse cx="120" cy="${y}" rx="7" ry="5" fill="#22D3EE"/></svg><div id="pa" class="grid"></div>`;
   L.forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{if(n===names[i]){done();PAGES['Partituras']()}else b.textContent='✗'};$('pa').append(b)})},
 'Composição'(){const T=[0,2,4,5,7,9],Q=['','m','m','','','m'];panel.innerHTML=`<p>Monte sua progressão (Dó maior)</p><div class="grid">${T.map((t,i)=>`<button data-c="${i}">${PC[t]}${Q[i]}</button>`).join('')}</div><p id="pg"></p><div class="row"><button id="pp">Tocar</button><button id="pz">Limpar</button></div>`;
   const up=()=>$('pg').textContent=prg.map(i=>PC[T[i]]+Q[i]).join(' – ');up();
   panel.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c;prg=[...prg,i].slice(-8);chordPlay(T[i],Q[i]);up()});
   $('pp').onclick=()=>prg.forEach((i,n)=>chordPlay(T[i],Q[i],n*1.2));$('pz').onclick=()=>{prg=[];up()}},
 'Desafios'(){const I=[[3,'3ª menor'],[4,'3ª maior'],[5,'4ª justa'],[7,'5ª justa'],[12,'Oitava']],a=I[Math.floor(Math.random()*5)];
   panel.innerHTML='<p>Que intervalo é esse? (desafio local)</p><button id="iv">Ouvir</button><div id="ia" class="grid two"></div>';
   $('iv').onclick=()=>{tone(60);tone(60+a[0],.8)};
   I.forEach(x=>{const b=document.createElement('button');b.textContent=x[1];b.onclick=()=>{if(x===a){done();PAGES['Desafios']()}else b.textContent='✗'};$('ia').append(b)})}
};
Object.keys(PAGES).forEach(k=>{const b=document.createElement('button');b.textContent=k;b.onclick=()=>PAGES[k]();menu.append(b)});
// Análise: faixas de estudo e redução de voz
const [sep,inst]=$('ana').querySelectorAll('[disabled]');
const box=document.createElement('section');$('ana').append(box);
let loop=null;const halt=()=>{clearInterval(loop);loop=null};
inst.disabled=false;inst.textContent='Faixas instrumentais';
inst.onclick=()=>{halt();box.innerHTML=`<p>Base em loop (I – V – vi – IV)</p><select id="bk">${opts(PC)}</select><div class="row"><button id="bp">Tocar</button><button id="bs">Parar</button></div>`;
  let n=0;$('bp').onclick=()=>{halt();const step=()=>{const [i,q]=[[0,''],[7,''],[9,'m'],[5,'']][n++%4];chordPlay((+$('bk').value+i)%12,q,0,1.9)};step();loop=setInterval(step,2000)};$('bs').onclick=halt};
sep.disabled=false;sep.textContent='Reduzir voz (arquivo estéreo)';
sep.onclick=()=>{halt();box.innerHTML='<p>Atenua o que está no centro, em geral a voz. Não separa instrumentos.</p><input type="file" id="kf" accept="audio/*"><audio id="ka" controls></audio>';
  const el=$('ka');let wired=false;$('kf').onchange=e=>{const f=e.target.files[0];if(!f)return;audio();el.src=URL.createObjectURL(f);
    if(!wired){wired=true;const s=ctx.createMediaElementSource(el),sp=ctx.createChannelSplitter(2),inv=ctx.createGain(),out=ctx.createGain();inv.gain.value=-1;s.connect(sp);sp.connect(out,0);sp.connect(inv,1);inv.connect(out);out.connect(ctx.destination)}}};
document.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{halt();$('ka')?.pause()}));
// Afinador: arco de cents e cravelhas
$('gauge').hidden=true;
$('gauge').insertAdjacentHTML('afterend','<svg viewBox="0 0 200 115" width="100%"><path d="M20 105A80 80 0 0 1 180 105" fill="none" stroke="#26263D" stroke-width="12"/><path d="M93 25.3A80 80 0 0 1 107 25.3" fill="none" stroke="#22C55E" stroke-width="12"/><line id="arm" x1="100" y1="105" x2="100" y2="35" stroke="#fff" stroke-width="4"/></svg>');
const oldTune=tune;tune=f=>{oldTune(f);$('arm').setAttribute('transform',`rotate(${(parseFloat($('needle').style.left)-50)*1.8} 100 105)`)};
$('str').classList.add('pegs');
document.head.insertAdjacentHTML('beforeend','<style>.two{grid-template-columns:1fr 1fr}.kb{display:flex;flex-wrap:wrap;gap:3px}.kb button{width:22%;flex:1 0 22%;background:#e5e7eb;color:#111;padding:14px 0}.kb .bk{background:#26263D;color:#fff}.kb .hl{background:#22D3EE;color:#000}.pegs{display:grid!important;grid-template-columns:1fr 1fr 1fr;border-inline:14px solid #6b4a2f;border-radius:30px;padding:8px}select{padding:8px;margin:4px}</style>');
stats();
