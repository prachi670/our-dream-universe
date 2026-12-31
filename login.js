// Email login. Real protection comes from the database rules (see README.md).
window.duUser=new Promise(done=>{
 if(!FIREBASE_CONFIG.apiKey||!window.firebase)return;
 firebase.initializeApp(FIREBASE_CONFIG);
 const email=Object.assign(document.createElement('input'),{type:'email',placeholder:'Email',className:'field'});
 const pass=Object.assign(document.createElement('input'),{type:'password',placeholder:'Password',className:'field'});
 const msg=document.createElement('p'),go=Object.assign(document.createElement('button'),{textContent:'Log in',className:'btn'});
 const gate=document.createElement('form');gate.style.cssText='position:fixed;inset:0;z-index:200;background:#07102d;display:flex;flex-direction:column;justify-content:center;max-width:none;padding:12vw';
 gate.append(email,pass,go,msg);document.body.append(gate);
 gate.onsubmit=e=>{e.preventDefault();msg.textContent='Logging in…';firebase.auth().signInWithEmailAndPassword(email.value.trim(),pass.value).catch(()=>msg.textContent='Wrong email or password.')};
 firebase.auth().onAuthStateChanged(u=>{
  if(!u||u.isAnonymous){gate.style.display='flex';return}
  gate.style.display='none';pass.value='';
  if(!document.getElementById('logout')){const out=Object.assign(document.createElement('button'),{id:'logout',textContent:'Log out',className:'btn ghost',onclick:()=>firebase.auth().signOut().then(()=>location.reload())});document.querySelector('.topbar').append(out)}
  done(u);
 });
});
