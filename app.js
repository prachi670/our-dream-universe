(()=>{
const $=s=>document.querySelector(s);
function el(tag,props={},...kids){const n=Object.assign(document.createElement(tag),props);n.append(...kids.filter(k=>k!=null));return n}
const btn=(t,fn)=>el('button',{className:'btn secondary',textContent:t,onclick:fn});
const inp=(placeholder,type='text')=>el('input',{className:'field',placeholder,type});
const sel=(opts,fn)=>{const s=el('select',{className:'field',onchange:()=>fn(s.value)});opts.forEach(o=>s.add(new Option(o,o)));return s};
const panel=(title,...k)=>el('div',{className:'panel'},el('h3',{textContent:title}),...k);
const bar=(...k)=>el('div',{className:'du-bar'},...k);

const room=new URLSearchParams(location.search).get('room');localStorage.setItem('duRoom',room);
let me=localStorage.getItem('duId');if(!me){me=Math.random().toString(36).slice(2,10);localStorage.setItem('duId',me)}
// shared store: Firebase when configured, this phone only otherwise
let ref=null,offset=0;const watchers={},local=JSON.parse(localStorage.getItem('du-'+room)||'{}');
const now=()=>Date.now()+offset,newId=()=>now().toString(36)+Math.random().toString(36).slice(2,6);
const note=el('div',{className:'hint',textContent:'Not shared yet: saved on this phone only.'});$('.topbar').after(note);
const fail=e=>note.textContent='Could not save or sync: '+e.message;
const watch=(k,fn)=>{watchers[k]=fn;fn(local[k]||{})};
function put(path,val){
 if(ref)return ref.child(path).set(val).catch(fail);
 const p=path.split('/'),top=p[0];let o=local;while(p.length>1){const x=p.shift();o=o[x]||(o[x]={})}
 if(val===null)delete o[p[0]];else o[p[0]]=val;
 try{localStorage.setItem('du-'+room,JSON.stringify(local))}catch(e){fail(e)}
 watchers[top]?.(local[top]||{});
}
const safe=u=>/^(https:\/\/|data:image\/)/.test(u||'')?u:'';
const shrink=file=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=el('canvas',{width:i.width*k,height:i.height*k});c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7));URL.revokeObjectURL(i.src)};i.onerror=no;i.src=URL.createObjectURL(file)});
const zoom=src=>{const z=el('div',{className:'du-full',onclick:()=>z.remove()},el('img',{src}));document.body.append(z)};

// Slideshow: photos with their captions, then the written notes
let noteList={};
function slideshow(photos){
 const slides=[...Object.values(photos).filter(m=>safe(m.img)).sort((a,b)=>a.d.localeCompare(b.d)),...Object.values(noteList).sort((a,b)=>a.at-b.at)];
 if(!slides.length)return alert('Pehle photo ya note add karein.');
 let i=0,timer=null;const view=el('div',{className:'du-slide'});
 const draw=()=>{const m=slides[i];view.replaceChildren(...(m.img?[el('img',{src:m.img}),el('h2',{textContent:m.t}),el('small',{textContent:m.d}),el('p',{textContent:m.c})]:[el('p',{className:'du-letter',textContent:m.text})]))};
 const go=n=>{i=(i+n+slides.length)%slides.length;draw()};
 const stop=()=>{clearInterval(timer);timer=null;play.textContent='▶ Play'};
 const start=()=>{timer=setInterval(()=>go(1),5000);play.textContent='⏸ Pause'};
 const play=btn('',()=>timer?stop():start());
 const z=el('div',{className:'du-full du-show'},el('div',{},view,bar(btn('⏮',()=>go(-1)),play,btn('⏭',()=>go(1)),btn('✕ Close',()=>{stop();z.remove()}))));
 document.body.append(z);draw();start();
}
// Memories + Timeline
function album(key,title,extra){
 const t=inp('Title'),d=inp('','date'),c=inp('Caption or description'),f=inp('','file'),star=el('input',{type:'checkbox'}),list=el('div',{className:extra});f.accept='image/*';
 let edit=null,old='',all={};
 const save=btn('Save',async()=>{if(!t.value.trim()||!d.value)return alert('Add a title and date.');
  const img=f.files[0]?await shrink(f.files[0]):old;
  put(`${key}/${edit||newId()}`,{t:t.value.trim(),d:d.value,c:c.value,img,star:star.checked});edit=null;old='';t.value=d.value=c.value=f.value='';star.checked=false});
 watch(key,data=>{all=data;list.replaceChildren(...Object.entries(all).sort((a,b)=>a[1].d.localeCompare(b[1].d)).map(([id,m])=>el('div',{className:'du-card'+(m.star?' star2':'')},
  safe(m.img)?el('img',{src:m.img,alt:m.t,onclick:()=>zoom(m.img)}):null,el('b',{textContent:(m.star?'★ ':'')+m.t}),el('div',{className:'hint',textContent:m.d}),el('p',{textContent:m.c}),
  bar(btn('Edit',()=>{edit=id;old=m.img;t.value=m.t;d.value=m.d;c.value=m.c;star.checked=m.star;t.focus()}),btn('Delete',()=>confirm('Delete this?')&&put(`${key}/${id}`,null))))))});
 return panel(title,t,d,c,f,el('label',{},star,' Special date'),bar(save,key==='memories'?btn('▶ Slideshow',()=>slideshow(all)):null),list);
}
// original photo/note controls are superseded by the saved versions below
$('#photoPicker').closest('.panel').replaceWith(album('memories','Our photo wall',''));
const text=el('textarea',{className:'field',placeholder:'A tiny note for my favourite person...'}),notes=el('div');let editing=null;
$('#noteInput').closest('.panel').replaceWith(album('timeline','Our timeline','du-line'),panel('Little notes',text,bar(btn('Save note',()=>{if(!text.value.trim())return;put('notes/'+(editing||newId()),{text:text.value,at:now()});editing=null;text.value=''})),notes));
watch('notes',all=>(noteList=all,notes.replaceChildren(...Object.entries(all).sort((a,b)=>b[1].at-a[1].at).map(([id,n])=>el('div',{},el('div',{className:'du-card du-note',textContent:n.text}),
 bar(el('small',{textContent:new Date(n.at).toLocaleString()}),btn('Edit',()=>{editing=id;text.value=n.text;text.focus()}),btn('Delete',()=>confirm('Delete note?')&&put('notes/'+id,null))))))));

// Virtual room
const roomTab=$('#room'),views={};
const show=v=>{for(const k in views)views[k].hidden=k!==v};
const open=v=>put('act',{v});
const menu=bar(...['music','dance','drive','games','chat'].map(v=>btn(v[0].toUpperCase()+v.slice(1),()=>open(v))));
roomTab.querySelectorAll('.tile').forEach((x,i)=>{x.style.cursor='pointer';x.onclick=()=>open(['music','dance','drive','games'][i])});
roomTab.append(menu);

// Music (player stays visible during dance and drive)
const audio=new Audio(),nowTitle=el('b',{textContent:'No song selected'}),art=el('img',{width:50,hidden:true}),vol=inp('','range');vol.oninput=()=>audio.volume=vol.value/100;
let songs={},music={},cat='All';
const ids=()=>Object.keys(songs).filter(k=>cat==='All'||songs[k].cat===cat);
const playSong=(id,playing=true,t=0)=>id&&put('music',{id,playing,t,at:now()});
const skip=n=>{const a=ids(),i=a.indexOf(music.id);playSong(a[(i+n+a.length)%a.length])};
function sync(){const s=songs[music.id];if(!s)return;nowTitle.textContent=s.title;art.hidden=!safe(s.art);if(!art.hidden)art.src=s.art;
 if(audio.dataset.id!==music.id){audio.dataset.id=music.id;audio.src=s.url}
 const t=music.t+(music.playing?(now()-music.at)/1000:0);if(Math.abs(audio.currentTime-t)>1.5)audio.currentTime=t;
 music.playing?audio.play().catch(()=>nowTitle.textContent='Tap Sync to hear the music'):audio.pause()}
audio.onended=()=>skip(1);
roomTab.append(panel('Now playing',art,nowTitle,bar(btn('⏮',()=>skip(-1)),btn('▶',()=>playSong(music.id||ids()[0],true,audio.currentTime)),btn('⏸',()=>playSong(music.id,false,audio.currentTime)),btn('⏭',()=>skip(1)),btn('Sync',sync)),vol));
const sn=inp('Song title'),su=inp('https link to an audio file (mp3)'),sa=inp('Artwork image link (optional)'),sc=sel(['Romantic','Relaxing','Favourite'],()=>{}),list=el('div');
const file=inp('','file');file.accept='audio/*';file.onchange=()=>{const f=file.files[0];if(f){audio.dataset.id='';audio.src=URL.createObjectURL(f);nowTitle.textContent=f.name+' (only on this phone)';audio.play()}};
const drawSongs=()=>list.replaceChildren(...ids().map(k=>bar(btn('▶ '+songs[k].title,()=>playSong(k)),btn('✕',()=>put('songs/'+k,null)))));
views.music=panel('Playlist',sel(['All','Romantic','Relaxing','Favourite'],v=>{cat=v;drawSongs()}),list,sn,su,sa,sc,bar(btn('Add song',()=>{if(!sn.value||!su.value.startsWith('https://'))return alert('Add a title and an https audio link.');put('songs/'+newId(),{title:sn.value,url:su.value.trim(),art:sa.value.trim(),cat:sc.value});sn.value=su.value=sa.value=''})),el('p',{className:'hint',textContent:'Or play a file from this phone (not shared):'}),file);
watch('songs',d=>{songs=d;drawSongs();sync()});watch('music',d=>{music=d;sync()});

// Dance and Night drive
const stage=el('div',{className:'du-stage'},el('div',{className:'du-dancer'}),el('div',{className:'du-dancer'}));
const dStyle=sel(['sway','jump','spin'],v=>put('dance/style',v)),dEnv=sel(['disco','sunset','aurora'],v=>put('dance/env',v));
views.dance=panel('Dance together',stage,dStyle,dEnv);
watch('dance',d=>{stage.dataset.style=dStyle.value=d.style||'sway';stage.dataset.env=dEnv.value=d.env||'disco'});
const car=el('div',{className:'du-car'},...['du-view','du-road','du-dash','du-head','du-head'].map(c=>el('div',{className:c})));
const cEnv=sel(['city','mountains','countryside'],v=>put('drive/env',v)),cLight=sel(['night','dawn'],v=>put('drive/light',v));
views.drive=panel('Night drive',car,cEnv,cLight,bar(btn('Full screen',()=>car.requestFullscreen?.())));
watch('drive',d=>{car.dataset.env=cEnv.value=d.env||'city';car.dataset.light=cLight.value=d.light||'night'});

// Games
const board=el('div');let g={};
const QUIZ=[['Ideal weekend?','Stay in','Go out'],['Better gift?','Surprise','Something useful'],['Pick a trip','Hills','Sea'],['Text or call?','Text','Call']];
const DARES=['Say three things you like about each other.','Send your funniest selfie.','Share your favourite memory of us.','Sing one line of any song.','Describe your dream day together.'];
const solo=()=>!ref,mine=()=>solo()||g.players?.[g.turn]===me;
const start=kind=>{const base={kind,players:g.players||[me],scores:g.scores||[0,0],turn:0};
 if(kind==='memory')base.deck=[...'🌙⭐🌹🎵☕🎈🦋🍫'].flatMap(x=>[x,x]).sort(()=>Math.random()-.5);
 if(kind==='guess')Object.assign(base,{secret:1+Math.floor(Math.random()*50),hint:'I picked a number from 1 to 50.'});
 if(kind==='quiz'||kind==='dare')base.n=Math.floor(Math.random()*20);put('game',base)};
function flip(i){const open=g.open||[],done=g.done||[];if(!mine()||open.includes(i)||done.includes(i))return;
 if(open.length<2){const o=[...open,i];if(o.length===2&&g.deck[o[0]]===g.deck[o[1]]){const s=[...g.scores];s[g.turn]++;put('game',{...g,open:[],done:[...done,...o],scores:s})}else put('game',{...g,open:o})}}
function draw(){
 const k=[];const sc=g.scores||[0,0],slot=(g.players||[]).indexOf(me);
 if(g.players&&slot<0&&g.players.length<2)k.push(btn('Join as Player 2',()=>put('game/players/1',me)));
 if(g.kind)k.push(el('p',{textContent:`${slot<0?'':'You are Player '+(slot+1)+'. '}Score P1: ${sc[0]} | P2: ${sc[1]}`}));
 if(g.kind==='memory'){const o=g.open||[],d=g.done||[];k.push(el('p',{textContent:`Player ${g.turn+1}'s turn`}),el('div',{className:'du-cards'},...g.deck.map((x,i)=>el('button',{textContent:o.includes(i)||d.includes(i)?x:'✦',onclick:()=>flip(i)}))));
  if(o.length===2)k.push(btn('No match: pass turn',()=>mine()&&put('game',{...g,open:[],turn:1-g.turn})))}
 if(g.kind==='guess'){const n=inp('Your guess','number');k.push(el('p',{textContent:`${g.hint} Player ${g.turn+1}'s turn.`}),n,btn('Guess',()=>{const v=+n.value;if(!v||!mine()||g.won)return;const s=[...sc];if(v===g.secret)s[g.turn]++;put('game',{...g,scores:s,won:v===g.secret,turn:v===g.secret?g.turn:1-g.turn,hint:v===g.secret?`${v} is correct!`:`${v} is too ${v<g.secret?'low':'high'}.`})}))}
 if(g.kind==='quiz'){const q=QUIZ[g.n%QUIZ.length],a=g.ans||{},v=Object.values(a);k.push(el('p',{textContent:q[0]}),bar(...[1,2].map(i=>btn(q[i],()=>put('game/ans/'+me,i)))),el('p',{textContent:v.length<2?v.length+'/2 answered':v[0]===v[1]?'You matched!':'Different answers'}))}
 if(g.kind==='dare')k.push(el('p',{textContent:DARES[g.n%DARES.length]}));
 board.replaceChildren(...k)}
views.games=panel('Couple games',bar(...[['memory','Memory match'],['guess','Guess number'],['quiz','Quiz'],['dare','Challenge']].map(([k,t])=>btn(t,()=>start(k)))),board);
watch('game',d=>{g=d;draw()});

// Chat
const log=el('div',{className:'du-log'}),msg=inp('Message'),typing=el('div',{className:'hint'});let typed=0;
msg.oninput=()=>{if(now()-typed>1500){typed=now();put('typing/'+me,typed)}};
const send=()=>{if(!msg.value.trim())return;put('talk/'+newId(),{text:msg.value.trim().slice(0,500),u:me,at:now()});put('typing/'+me,null);msg.value=''};
msg.onkeydown=e=>e.key==='Enter'&&send();
const EMO=['❤️','😂','🥺','🎉'];
views.chat=panel('Chat',el('p',{className:'hint',textContent:'Tap a message to react.'}),log,typing,msg,bar(btn('Send',send)));
watch('talk',all=>{log.replaceChildren(...Object.entries(all).sort((a,b)=>a[1].at-b[1].at).slice(-100).map(([id,m])=>el('div',{className:'du-msg'+(m.u===me?' me':''),onclick:()=>put(`talk/${id}/r/${me}`,EMO[(EMO.indexOf(m.r?.[me])+1)%EMO.length])},m.text,el('small',{textContent:new Date(m.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+' '+Object.values(m.r||{}).join('')}))));log.scrollTop=1e6});
let types={};watch('typing',d=>types=d);
roomTab.append(...Object.values(views));show('music');watch('act',a=>show(a.v||'music'));

// Countdown (replaces the original hours-only preview)
window.tick=()=>{};
const target=Date.parse(COUNTDOWN_TARGET),clock=$('#clock');clock.classList.add('du-big');
clock.nextElementSibling.textContent='Days : Hours : Minutes : Seconds';
clock.previousElementSibling.textContent='Counting down to midnight, India time.';
let party=false;
setInterval(()=>{const s=Math.max(0,Math.ceil((target-now())/1000));clock.textContent=[s/86400,s%86400/3600,s%3600/60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
 if(!s&&!party){party=true;const z=el('div',{className:'du-full',onclick:()=>z.remove()},el('h1',{textContent:'🎆 Happy New Year 2027! 🎆'}));document.body.append(z)}
 typing.textContent=Object.entries(types).some(([k,v])=>k!==me&&now()-v<3000)?'Partner is typing…':''},500);

if(FIREBASE_CONFIG.apiKey&&window.firebase){
 window.duUser.then(()=>{const db=firebase.database();ref=db.ref(`rooms/${room}/app`);
  db.ref('.info/serverTimeOffset').on('value',x=>offset=x.val()||0);
  for(const k in watchers)ref.child(k).on('value',x=>watchers[k](x.val()||{}),fail);
  note.textContent='Shared room connected.';
  $('.topbar').append(btn('Copy room link',()=>navigator.clipboard.writeText(location.href)));
 }).catch(fail);
}
})();
