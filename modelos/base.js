// base comum dos três convites: palco que se ajusta à tela, molas, arrasto, confete e som
export const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const ZAP='https://wa.me/5511992089141?text=Oi!%20Confirmo%20presen%C3%A7a%20no%20anivers%C3%A1rio%20do%20Samuel!';
export const MAPA="https://www.google.com/maps/search/?api=1&query=Rua%20Espig%C3%A3o%20d'Oeste%2C%20103%2C%20Jardim%20das%20Gra%C3%A7as";
const janela=document.getElementById('janela'),palco=document.getElementById('palco');
export const E={};export let esc=1,H=1920;
const topo=p=>p.a=='t'?p.y:p.a=='b'?p.y+H-1920:p.y+(H-1920)/2;
function medir(){const w=innerWidth,h=innerHeight;esc=Math.min(w/1080,h/1920);H=h/esc;const L=Math.min(w,1190*esc);
 janela.style.width=L+'px';palco.style.height=H+'px';palco.style.transform=`translate(${(L-1080*esc)/2}px,0) scale(${esc})`;
 for(const n in E){const e=E[n],p=e.p;if(p.a=='f'){e.style.top=p.y+'px';e.style.height=H+120+'px'}else e.style.top=topo(p)+'px'}}
addEventListener('resize',medir);

/* cria a peça: fora = posição e gestos; <i> = movimento contínuo e toque */
export function peca(p,o={}){const e=document.createElement(o.tag||'div');e.className='p '+(o.cls||(o.tag?'':'solto'));e.p=p;e.id=p.n;
 e.style.cssText=`left:${p.x}px;width:${p.w}px;height:${p.h}px`;if(o.org)e.style.transformOrigin=`${o.org[0]-p.x}px ${o.org[1]-p.y}px`;
 const i=document.createElement('i');if(p.svg)i.innerHTML=p.svg;else{const m=new Image;m.alt=o.tag?'':p.alt||'';m.draggable=false;m.src=`img/${p.img||p.n}.webp`;if(p.espelho)m.style.transform='scaleX(-1)';i.append(m)}
 e.append(i);if(o.tag){e.setAttribute('aria-label',p.alt);if(o.tag=='button')e.type='button'}if(o.href){e.href=o.href;e.target='_blank';e.rel='noopener'}
 e.v={x:0,y:0,r:0,s:1,o:1,...o.v};pinta(e);palco.append(e);E[p.n]=e;return e}
const tf=v=>`translate(${v.x}px,${v.y}px) rotate(${v.r}deg) scale(${v.s})`;
export function pinta(e){e.style.transform=tf(e.v);e.style.opacity=e.v.o;e.style.visibility=e.v.o<=0?'hidden':'visible'}
/* mostra assim que a primeira cena carrega; o resto termina de chegar por trás */
export async function pronto(prim){medir();await Promise.all(prim.flatMap(n=>[...E[n].querySelectorAll('img')]).map(m=>m.complete?0:new Promise(r=>{m.onload=m.onerror=r})));palco.classList.add('pronto')}
export const visivel=e=>agora(e).o>.5

/* mola (duração + quique) amostrada e entregue à WAAPI: roda fora da linha principal e pode ser interrompida */
const onda=(t,b)=>{const w=2*Math.PI,z=1-b;if(z>=1)return 1-Math.exp(-w*t)*(1+w*t);const d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))};
const mix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,r:a.r+(b.r-a.r)*k,s:a.s+(b.s-a.s)*k,o:Math.max(0,Math.min(1,a.o+(b.o-a.o)*k))});
export function agora(e){const m=e.m;if(!m)return{...e.v};const t=(performance.now()-m.t0)/m.dur;return t<=0?{...m.de}:t>=m.fim?{...m.para}:mix(m.de,m.para,onda(t,m.b))}
export function para(e){if(!e.m)return;e.v=agora(e);clearTimeout(e.m.fimT);e.m.an.cancel();const ok=e.m.ok;e.m=null;pinta(e);ok()}
export function vai(e,alvo,{dur=.5,b=.15,atraso=0}={}){const de=agora(e);if(e.m){clearTimeout(e.m.fimT);const k=e.m;e.m=null;k.an.cancel();k.ok()}
 const pr={...de,...alvo};e.v=pr;
 if(calmo){e.style.transition=`opacity .2s ease ${Math.min(atraso,.3)}s`;pinta(e);return new Promise(r=>setTimeout(r,220))}
 const fim=b>.25?2.1:1.5,N=44,q=[];for(let i=0;i<=N;i++){const v=i==N?pr:mix(de,pr,onda(i/N*fim,b));q.push({transform:tf(v),opacity:v.o})}
 pinta(e);e.style.visibility='visible';const an=e.animate(q,{duration:dur*fim*1000,delay:atraso*1000,fill:'backwards'});
 return new Promise(ok=>{const m={de,para:pr,b,dur:dur*1000,fim,t0:performance.now()+atraso*1000,an,ok};e.m=m;m.fimT=setTimeout(()=>{if(e.m===m){e.m=null;pinta(e)}ok()},(atraso+dur*fim)*1000)})}
export const pula=(e,a=60)=>vai(e,{y:e.v.y-a},{dur:.18,b:0}).then(()=>vai(e,{y:e.v.y+a},{dur:.45,b:.35}));
export const espera=s=>new Promise(r=>setTimeout(r,s*1000));

/* arrasto com captura do dedo, um dedo por vez, e velocidade ao soltar */
export function arrasta(e,{inicio,move,fim,toque,ativo}){let id=null,x0,y0,h=[],andou=0;
 e.addEventListener('pointerdown',v=>{if(id!==null||v.button||(ativo&&!ativo()))return;id=v.pointerId;try{e.setPointerCapture(id)}catch{}x0=v.clientX;y0=v.clientY;andou=0;h=[[v.timeStamp,x0,y0]];inicio?.(v)});
 e.addEventListener('pointermove',v=>{if(v.pointerId!==id)return;const dx=(v.clientX-x0)/esc,dy=(v.clientY-y0)/esc;andou=Math.max(andou,Math.hypot(dx,dy)*esc);h.push([v.timeStamp,v.clientX,v.clientY]);if(h.length>6)h.shift();move?.(dx,dy,v)});
 const f=v=>{if(v.pointerId!==id)return;id=null;const a=h[0],b=h.at(-1),t=Math.max(1,b[0]-a[0]);const dx=(b[1]-x0)/esc,dy=(b[2]-y0)/esc;if(andou<8&&v.type=='pointerup'){fim?.(0,0,0,0,true);toque?.(v)}else fim?.(dx,dy,(b[1]-a[1])/esc/t,(b[2]-a[2])/esc/t,false)};
 e.addEventListener('pointerup',f);e.addEventListener('pointercancel',f);
 if(toque&&e.tagName!='A')e.addEventListener('keydown',v=>{if(v.key=='Enter'||v.key==' '){v.preventDefault();toque(v)}})}

/* o dedo (ou o mouse) guia olhos e profundidade, com mola suave; para sozinho quando assenta */
export function segue(fn){if(calmo)return;let tx=0,ty=0,x=0,y=0,vx=0,vy=0,on=false,ult;const passo=n=>{const d=Math.min(.032,(n-ult)/1000);ult=n;vx+=((tx-x)*90-vx*16)*d;vy+=((ty-y)*90-vy*16)*d;x+=vx*d;y+=vy*d;fn(x,y);if(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(vx)+Math.abs(vy)>.004)requestAnimationFrame(passo);else on=false};
 const liga=()=>{if(!on){on=true;ult=performance.now();requestAnimationFrame(passo)}};
 addEventListener('pointermove',v=>{tx=v.clientX/innerWidth*2-1;ty=v.clientY/innerHeight*2-1;liga()},{passive:true});addEventListener('pointerdown',v=>{tx=v.clientX/innerWidth*2-1;ty=v.clientY/innerHeight*2-1;liga()},{passive:true});
 addEventListener('pointerup',v=>{if(v.pointerType!='mouse'){tx=ty=0;liga()}},{passive:true})}

export function confete(x,y,cores,n=26,ancora='c'){if(calmo)return;const dy=ancora=='b'?H-1920:ancora=='t'?0:(H-1920)/2;for(let i=0;i<n;i++){const c=document.createElement('div');c.className='conf';c.style.background=cores[i%cores.length];palco.append(c);const a=-Math.PI/2+(Math.random()-.5)*2.4,f=380+Math.random()*520,X=x+Math.cos(a)*f,Y=y+dy+Math.sin(a)*f,r=Math.random()*720-360;
 c.animate([{transform:`translate(${x}px,${y+dy}px) scale(.5)`,opacity:1,easing:'cubic-bezier(.23,1,.32,1)'},{transform:`translate(${X}px,${Y}px) rotate(${r}deg)`,opacity:1,offset:.45,easing:'cubic-bezier(.37,0,.63,1)'},{transform:`translate(${X+(Math.random()-.5)*160}px,${Y+760}px) rotate(${r*2.4}deg)`,opacity:0}],{duration:1700+Math.random()*700,fill:'forwards'}).finished.then(()=>c.remove())}}
const au=new Audio('../som/rugido.mp3');au.preload='auto';export const rugido=(v=.8,t=1)=>{au.currentTime=0;au.volume=v;au.playbackRate=t;au.preservesPitch=au.webkitPreservesPitch=false;au.play().catch(()=>{})};
export const rever=()=>{const r=document.getElementById('rever');r.hidden=false;r.onclick=()=>location.reload()};
/* "Dinossauros", do Mundo Bita, no tocador oficial do Spotify: abre no refrão e termina em sons da natureza */
const FAIXA='spotify:track:2c9JSOnIet8d2SIL0BZfhN',INICIO=5,REFRAO=24.8,PAUSA=25380;
const tv=document.createElement('div');tv.id='tv';tv.className='fora';tv.inert=true;tv.innerHTML='<a id="ouvir" hidden href="https://open.spotify.com/track/2c9JSOnIet8d2SIL0BZfhN" target="_blank" rel="noopener">Toque no play para ouvir a música</a><div id="tela"><div id="sp"></div></div>';document.body.append(tv);
const aviso=tv.firstChild,tela=tv.lastChild,mata=new Audio('../som/fim.mp3');mata.preload='auto';
let sp=null,spOk=false,aberto=false,toca=false,falhou=false,entrou=false,acabou=false,relogio=0;
const encerra=()=>{if(acabou||!toca)return;acabou=true;sp.pause();mata.muted=false;mata.currentTime=0;mata.play().catch(()=>{})};
const falha=()=>{if(spOk)return;falhou=true;if(aberto){aviso.textContent='Ouvir a música no Spotify';aviso.style.cssText='bottom:0';aviso.hidden=false}};
export function musica(){if(aberto)return;aberto=true;tv.inert=false;tv.classList.remove('fora');mata.muted=true;mata.play().then(()=>{if(!acabou){mata.pause();mata.currentTime=0}}).catch(()=>{});if(falhou)return falha();if(spOk)sp.play();
 setTimeout(()=>{if(!toca&&!falhou){aviso.style.pointerEvents='none';aviso.hidden=false;tela.classList.add('grande')}},3500)}
window.onSpotifyIframeApiReady=A=>A.createController(document.getElementById('sp'),{uri:FAIXA,width:290,height:80,startAt:INICIO},c=>{sp=c;c.addListener('ready',()=>{const ja=spOk;spOk=true;falhou=false;if(aberto&&!ja)c.play()});
 c.addListener('playback_update',e=>{const d=e.data;if(!entrou&&d.duration>0&&!d.isPaused){entrou=true;if(d.duration>60000)c.seek(REFRAO)}toca=!d.isPaused;clearTimeout(relogio);if(toca&&!acabou&&d.duration<60000&&d.position<PAUSA)relogio=setTimeout(encerra,PAUSA-d.position);if(toca){aviso.hidden=true;tela.classList.remove('grande')}window.__som=d})});
{const a=document.createElement('script');a.src='https://open.spotify.com/embed/iframe-api/v1';a.async=true;a.onerror=falha;document.head.append(a);setTimeout(falha,15000)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)mata.pause()});
