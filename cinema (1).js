(()=>{
const root=document.getElementById('theatre'),q=s=>root.querySelector(s);
const cin=document.createElement('div');cin.className='cin';cin.hidden=true;
cin.innerHTML='<div class="cin-stage"><img class="cin-bg" src="theatre-bg.jpg" alt="Our cinema room"><div class="cin-msg"></div></div>';
const stage=cin.firstChild,msg=stage.querySelector('.cin-msg');
const place=(n,x1,y1,x2,y2)=>{Object.assign(n.style,{left:x1/16.72+'%',top:y1/9.41+'%',width:(x2-x1)/16.72+'%',height:(y2-y1)/9.41+'%'});stage.append(n);return n};
const hot=(label,box,fn,cls='')=>place(Object.assign(document.createElement('button'),{className:'hot '+cls,textContent:label,ariaLabel:label,onclick:fn}),...box);
const screen=place(q('.th-screen'),715,203,1297,507);
root.append(cin);
const open=Object.assign(document.createElement('button'),{className:'btn',textContent:'⛶ Open cinema view',onclick:()=>cin.hidden=false});
root.prepend(open);
document.querySelector('[data-page=theatre]').addEventListener('click',()=>cin.hidden=false);
const go=tab=>{cin.hidden=true;if(tab)document.querySelector(`[data-page=${tab}]`).click()};
const room=name=>()=>{go('room');[...document.querySelectorAll('#room .du-bar button')].find(b=>b.textContent===name)?.click()};
const load=()=>{const u=prompt('YouTube link paste karein');if(!u)return;q('#yt').value=u;q('#load').click();screen.classList.add('on')};
const play=()=>{screen.classList.add('on');q('#play').click()};
const say=()=>{const t=prompt('Message');if(t){q('#msg').value=t;q('#send').click()}};
// top menu
hot('Home',[546,10,630,80],()=>go('memories'));hot('Music',[750,10,835,80],room('Music'));hot('Games',[855,10,945,80],room('Games'));
hot('Dance',[965,10,1050,80],room('Dance'));hot('Drive',[1075,10,1160,80],room('Drive'));
hot('More: all theatre controls',[1185,10,1275,80],()=>go());
// cinema panel
hot('YouTube link',[1342,305,1643,346],load);
hot('▶ Play Movie',[1342,361,1643,410],play,'fill');
hot('Pause',[1345,428,1403,486],()=>q('#pause').click());
hot('Volume',[1423,428,1483,486],()=>{const v=q('#vol');v.value=+v.value>=100?0:+v.value+25;v.oninput({target:v});msg.textContent='Volume '+v.value});
hot('Full screen',[1502,428,1562,486],()=>cin.requestFullscreen?.());
hot('Settings',[1580,428,1640,486],()=>go());
['galaxy','romantic','champagne','emerald'].forEach((t,i)=>hot(t,[1342+i*77,569,1411+i*77,645],()=>{const s=q('#theme');s.value=t;s.onchange({target:s})}));
// outfit, chat, reactions
const outfit=()=>{go();const d=q('details');d.open=true;d.scrollIntoView()};
hot('Change outfit',[30,675,210,790],outfit);
hot('Chat',[20,866,524,924],say);
const react=i=>()=>root.querySelectorAll('.react')[i].click();
hot('Like',[1096,848,1160,925],react(0));hot('Emote',[1270,848,1335,925],react(1));
hot('✕',[1590,95,1660,150],()=>go(),'fill');
new MutationObserver(()=>msg.textContent=q('#log').lastChild?.textContent||'').observe(q('#log'),{childList:true});
new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>{if(n.className!=='th-float')return;const c=n.cloneNode(true);stage.append(c);setTimeout(()=>c.remove(),2000)}))).observe(q('.th-room'),{childList:true});
})();
