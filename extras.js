(()=>{
const room=new URLSearchParams(location.search).get('room');
const el=(t,p={},...k)=>{const n=Object.assign(document.createElement(t),p);n.append(...k);return n};
const btn=(t,fn)=>el('button',{className:'btn secondary',textContent:t,onclick:fn});
const panel=name=>[...document.querySelectorAll('#room > .panel')].find(p=>p.querySelector('h3')?.textContent===name);
// shared with partner when Firebase is set up, otherwise this phone only
const on={};let ref=null;
const put=(k,v)=>ref?ref.child(k).set(v):on[k](v);
if(FIREBASE_CONFIG.apiKey&&window.duUser)window.duUser.then(()=>{ref=firebase.database().ref(`rooms/${room}/app/extra`);for(const k in on)ref.child(k).on('value',s=>s.val()&&on[k](s.val()))});
const frame=(id,auto)=>el('iframe',{src:`https://www.youtube.com/embed/${id}?playsinline=1&rel=0`+(auto?`&autoplay=1&mute=1&controls=0&loop=1&playlist=${id}`:''),allow:'autoplay; encrypted-media; fullscreen',referrerPolicy:'strict-origin-when-cross-origin'});
function ytBox(key,label){
 const input=el('input',{className:'field',placeholder:'YouTube link paste karein'}),box=el('div');
 on[key]=id=>{const f=frame(id);f.className='x-yt';box.replaceChildren(f)};
 return el('div',{},input,btn(label,()=>{const id=videoId(input.value.trim());id?put(key,id):alert('Sahi YouTube link daalein.')}),box);
}
// Music
const music=panel('Playlist'),file=music.querySelector('input[type=file]');
file.hidden=true;
music.querySelector('h3').after(btn('📁 Phone se audio chunein',()=>file.click()),ytBox('music','▶ YouTube gaana lagayein'));
// Dance: jointed dancers
const limb=(c,x,y,x2,y2,col,w)=>`<g transform="translate(${x} 0)"><g class="${c}"><path d="M0 ${y}L${x2} ${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/></g></g>`;
const dancer=(x,top,hair,girl)=>`<g transform="translate(${x} 110)"><g class="b">${limb('ll',-8,20,-4,80,'#232946',13)}${limb('lr',8,20,4,80,'#232946',13)}${limb('al',-15,-35,-22,12,'#d9a07b',9)}${limb('ar',15,-35,22,12,'#d9a07b',9)}
<path d="${girl?'M-14-42H14L28 32H-28Z':'M-19-42H19L13 24H-13Z'}" fill="${top}"/><circle cy="-62" r="17" fill="#e3ad87"/><path d="${girl?'M-19-58Q-18-84 0-82T20-58L24-30 13-42 14-66H-14L-13-42-24-30Z':'M-18-64Q-14-86 4-82T18-64Q0-74-18-64Z'}" fill="${hair}"/></g></g>`;
const stage=document.querySelector('#room .du-stage');
stage.innerHTML=`<div class="x-floor"></div><svg class="x-dance" viewBox="0 0 300 200">${dancer(95,'#f3e6d0','#2b1710',true)}${dancer(205,'#2d3561','#120c0a')}</svg>`;
panel('Dance together').append(el('p',{className:'hint',textContent:'Asli dancers ke saath nachne ke liye dance video lagayein:'}),ytBox('dance','Dance video lagayein'));
// Night drive: real video outside the windshield
const DRIVES={'Sunset coast':'qzHAXH0RBsA','City':'CCzbCu0aPvU','Mountains':'1wy4HB3u0ts','Forest':'tcOy1mKqRnM'};
const car=el('div',{className:'x-car'},el('img',{src:'drive-car.webp',alt:'Inside our car'})),drive=panel('Night drive');
let current='qzHAXH0RBsA';
const roll=()=>{car.querySelector('iframe')?.remove();if(!drive.hidden&&car.offsetParent)car.prepend(frame(current,true))};
on.drive=id=>{current=id;roll()};
const link=el('input',{className:'field',placeholder:'Apni driving video ka YouTube link'});
drive.querySelector('h3').after(car,el('div',{className:'du-bar'},btn('▶ Start drive',roll),...Object.entries(DRIVES).map(([n,id])=>btn(n,()=>put('drive',id))),btn('Full screen',()=>car.requestFullscreen?.())),link,btn('Meri video chalayein',()=>{const id=videoId(link.value.trim());id?put('drive',id):alert('Sahi YouTube link daalein.')}));
new MutationObserver(()=>drive.hidden&&car.querySelector('iframe')?.remove()).observe(drive,{attributes:true});
document.querySelectorAll('.nav button').forEach(b=>b.addEventListener('click',()=>b.dataset.page!=='room'&&car.querySelector('iframe')?.remove()));
panel('Couple games').classList.add('x-games');
})();
