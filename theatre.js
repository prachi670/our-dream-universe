(()=>{
const root=document.getElementById('theatre'),$=q=>root.querySelector(q);
const person=i=>`<div class="th-person" id="p${i}"><div class="th-head"></div><div class="th-body"></div></div>`;
const editor=i=>`<div class="th-bar" data-p="${i}"><b>Partner ${i+1}</b>
<select class="hair"><option value="short">Short</option><option value="long">Long</option><option value="bun">Bun</option><option value="curly">Curly</option></select>
<label>Hair <input type="color" class="hc"></label><label>Outfit <input type="color" class="oc"></label>
<input type="file" class="file" accept="image/*"><input class="url" placeholder="Direct image link"></div>`;
root.innerHTML=`<div class="th-box">
<div class="th-bar"><select id="theme"><option value="galaxy">Galaxy</option><option value="romantic">Romantic</option><option value="champagne">White & Champagne</option><option value="emerald">Royal Emerald</option></select>
<label><input type="checkbox" id="shared" checked> Shared theme</label><button class="btn" id="invite">Copy room link</button></div>
<small id="status"></small>
<div class="th-room"><div class="th-screen"><div id="player"></div><div class="th-drive"></div></div>
<div class="th-seats">${person(0)}${person(1)}<div class="th-sofa"></div></div></div>
<button class="btn th-exit">Exit Cinema Mode</button>
<div class="th-bar"><input id="yt" placeholder="YouTube video or song link"><button class="btn" id="load">Load</button></div>
<div class="th-bar"><button class="btn" id="play">▶ Play</button><button class="btn" id="pause">⏸ Pause</button><button class="btn" id="back">−10s</button><button class="btn" id="fwd">+10s</button><button class="btn" id="resync">Sync</button>
<label>Volume <input type="range" id="vol" value="70"></label></div>
<div class="th-bar"><button class="btn" id="lights">Lights ON/OFF</button><button class="btn" id="focus">Cinema Mode</button></div>
<div class="th-bar"><b>Activity</b><select id="act"><option value="movie">Movie</option><option value="music">Music room</option><option value="dance">Couple dance</option><option value="drive">Long drive</option><option value="game">Couple game</option></select></div>
<div id="game" hidden><p id="q"></p><div class="th-bar"><button class="btn" data-a="0"></button><button class="btn" data-a="1"></button><button class="btn" id="next">Next</button></div><p id="result"></p></div>
<details><summary>Customize characters</summary>${editor(0)}${editor(1)}</details>
<div class="th-log" id="log"></div>
<div class="th-bar"><input id="msg" placeholder="Say something" maxlength="300"><button class="btn" id="send">Send</button></div>
<div class="th-bar">${['❤️','😂','🥺','🎉'].map(e=>`<button class="btn react">${e}</button>`).join('')}</div>
<div class="th-count" id="count"></div></div>`;

const Q=[['Perfect date?','Movie night','Long drive'],['Who says sorry first?','Me','You'],['Pick one','Beach','Mountains'],['Late night snack?','Maggi','Ice cream'],['Who sleeps first?','Me','You']];
const uid=Math.random().toString(36).slice(2,10);
let room=new URLSearchParams(location.search).get('room');
if(!room){room=Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('');history.replaceState(null,'','?room='+room)}
const S={theme:'galaxy',act:'movie',video:null,game:{q:0},chars:[{hair:'short',hc:'#23150f',oc:'#3d5a80'},{hair:'long',hc:'#3a2015',oc:'#e8d8b0'}]};
let ref=null,offset=0,player,ready=false;
const now=()=>Date.now()+offset;
const status=t=>$('#status').textContent=t;

function render(){
 if($('#shared').checked)$('#theme').value=S.theme;
 root.dataset.theme=$('#theme').value;
 $('#act').value=S.act;
 $('.th-room').classList.toggle('dance',S.act==='dance');$('.th-room').classList.toggle('drive',S.act==='drive');
 $('#game').hidden=S.act!=='game';
 const g=S.game||{q:0},q=Q[g.q%Q.length],ans=Object.values(g.a||{});
 $('#q').textContent=q[0];root.querySelectorAll('[data-a]').forEach(b=>b.textContent=q[+b.dataset.a+1]);
 $('#result').textContent=ans.length<2?`${ans.length}/2 answered`:ans[0]===ans[1]?'You matched! 🎉':'Different answers 😄';
 S.chars.forEach((c,i)=>{const p=$('#p'+i),b=p.querySelector('.th-body');
  p.style.setProperty('--h',c.hc);p.style.setProperty('--c',c.oc);p.querySelector('.th-head').className='th-head '+c.hair;
  b.style.backgroundImage=c.img?`url(${JSON.stringify(c.img)})`:'';
  const e=$(`[data-p="${i}"]`);for(const k of['hair','hc','oc'])e.querySelector('.'+k).value=c[k]});
}
function put(path,val){
 if(ref)return ref.child('s/'+path).set(val).catch(e=>status('Sync error: '+e.message));
 const k=path.split('/');let o=S;while(k.length>1){const x=k.shift();o=o[x]||(o[x]={})}o[k[0]]=val;render();if(path==='video')applyVideo();
}
function applyVideo(){
 const v=S.video;if(!ready||!v)return;
 const t=v.t+(v.playing?(now()-v.at)/1000:0);
 if(player.getVideoData().video_id!==v.id){player[v.playing?'loadVideoById':'cueVideoById'](v.id,t);return}
 if(Math.abs(player.getCurrentTime()-t)>1.5)player.seekTo(t,true);
 v.playing?player.playVideo():player.pauseVideo();
}
const control=(playing,jump=0)=>{if(!ready||!S.video)return;put('video',{id:S.video.id,playing,t:Math.max(0,player.getCurrentTime()+jump),at:now()})};
window.onYouTubeIframeAPIReady=()=>{player=new YT.Player('player',{width:'100%',height:'100%',playerVars:{controls:0,playsinline:1,rel:0},events:{onReady(){ready=true;player.setVolume($('#vol').value);applyVideo()}}})};
const api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';document.head.append(api);

$('#load').onclick=()=>{const id=videoId($('#yt').value.trim());if(!id)return status('Paste a valid YouTube link.');put('video',{id,playing:false,t:0,at:now()})};
$('#play').onclick=()=>control(true);$('#pause').onclick=()=>control(false);
$('#back').onclick=()=>control(S.video?.playing,-10);$('#fwd').onclick=()=>control(S.video?.playing,10);
$('#resync').onclick=applyVideo;$('#vol').oninput=e=>ready&&player.setVolume(e.target.value);
$('#lights').onclick=()=>$('.th-room').classList.toggle('lights-off');
$('#focus').onclick=()=>root.classList.add('focus');$('.th-exit').onclick=()=>root.classList.remove('focus');
$('#theme').onchange=e=>$('#shared').checked?put('theme',e.target.value):render();
$('#shared').onchange=render;$('#act').onchange=e=>put('act',e.target.value);
root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>put('game/a/'+uid,+b.dataset.a));
$('#next').onclick=()=>put('game',{q:(S.game?.q||0)+1});
root.querySelectorAll('[data-p]').forEach(e=>{const i=e.dataset.p,save=(k,v)=>put(`chars/${i}/${k}`,v);
 for(const k of['hair','hc','oc'])e.querySelector('.'+k).onchange=x=>{if(k==='oc')save('img','');save(k,x.target.value)};
 e.querySelector('.url').onchange=x=>{const u=x.target.value.trim(),im=new Image();if(!u.startsWith('https://'))return status('Use an https image link.');im.onload=()=>save('img',u);im.onerror=()=>status('Not a direct image link. A Pinterest page link will not work.');im.src=u};
 e.querySelector('.file').onchange=x=>{const f=x.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=180;const m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,180,180);save('img',c.toDataURL('image/jpeg',.7));URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(f)};
});
function show(m){
 if(m.r){const s=document.createElement('span');s.className='th-float';s.textContent=m.r;s.style.left=20+Math.random()*60+'%';$('.th-room').append(s);setTimeout(()=>s.remove(),2000);return}
 const p=document.createElement('div');p.textContent=(m.u===uid?'You: ':'Partner: ')+m.text;$('#log').append(p);$('#log').scrollTop=1e6;
}
const send=m=>{m.u=uid;m.at=now();ref?ref.child('chat').push(m).catch(e=>status(e.message)):show(m)};
$('#send').onclick=()=>{const t=$('#msg').value.trim();if(t){send({text:t});$('#msg').value=''}};
root.querySelectorAll('.react').forEach(b=>b.onclick=()=>send({r:b.textContent}));
$('#invite').onclick=()=>navigator.clipboard.writeText(location.href).then(()=>status('Link copied. Send it to your partner.'),()=>status(location.href));
const target=Date.parse(COUNTDOWN_TARGET);
setInterval(()=>{const s=Math.ceil((target-now())/1000);$('#count').textContent=s>0?'New Year in '+[s/3600,s%3600/60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':'):'🎆 Happy New Year 2027! 🎆'},500);
render();

if(!FIREBASE_CONFIG.apiKey||!window.firebase){status('NOT SYNCED: solo mode. Add your Firebase config.');return}
status('Connecting…');
window.duUser.then(()=>{
 const db=firebase.database();ref=db.ref('rooms/'+room);
 db.ref('.info/serverTimeOffset').on('value',x=>offset=x.val()||0);
 db.ref('.info/connected').on('value',x=>status(x.val()?'Synced room: connected':'Reconnecting…'));
 let last='';
 ref.child('s').on('value',x=>{const d=x.val()||{};
  S.theme=d.theme||'galaxy';S.act=d.act||'movie';S.game=d.game||{q:0};S.video=d.video||null;
  S.chars.forEach((c,i)=>Object.assign(c,d.chars?.[i]));render();
  const v=JSON.stringify(S.video);if(v!==last){last=v;applyVideo()}},e=>status('Sync error: '+e.message));
 ref.child('chat').limitToLast(50).on('child_added',x=>{const m=x.val();if(!m.r||now()-m.at<5000)show(m)});
}).catch(e=>status('Sign-in failed: '+e.message));
})();
