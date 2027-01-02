{
const $=s=>document.querySelector(s),W=$('#w'),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ic={play:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>',mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'};
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
/* ---------- lưu tiến độ trên máy ---------- */
const KEY='phanxa-tp-1';let db={s:{},best:0,py:true,lv:'vi'};
try{db={...db,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
/* ---------- chữ Hán + pinyin ---------- */
const Z=(t,c='')=>{const p=PY[t];return `<span class="z ${c}" lang="zh-CN">${p?p.map(x=>typeof x=='string'?esc(x).replace('（ ）','<span class="gap"></span>'):`<ruby>${esc(x[0])}<rt>${esc(x[1])}</rt></ruby>`).join(''):esc(t)}</span>`};
const setPy=()=>{document.body.classList.toggle('nopy',!db.py);$('#py').setAttribute('aria-pressed',db.py)};
/* ---------- âm thanh: giọng trong sách ---------- */
const A=new Audio(),T=new Audio();A.preload=T.preload='auto';let tok=0,urls={};
const load=n=>load[n]||(load[n]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`audio/${n}.js`;s.onload=ok;s.onerror=()=>{delete load[n];no()};document.head.append(s)}));
const url=b64=>{const b=atob(b64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}))};
const talk=r=>{$('#pic').classList.remove('talkA','talkB');if(r)$('#pic').classList.add('talk'+r)};
const hush=()=>{tok++;A.pause();talk();try{speechSynthesis.cancel()}catch(e){}};
/* list: [{c:mã âm thanh, r:'A'|'B'}] → true nếu phát hết */
const play=async list=>{hush();const my=tok;for(const x of list){if(!window.AU||!AU[x.c])continue;A.src=urls[x.c]||(urls[x.c]=url(AU[x.c]));talk(x.r||'A');
 const ok=await new Promise(r=>{A.onended=()=>r(true);A.onerror=()=>r(false);A.onpause=()=>{if(my!=tok)r(false)};A.play().catch(()=>r(false))});
 if(my!=tok)return false;talk();if(!ok)return false;await new Promise(r=>setTimeout(r,260));if(my!=tok)return false}return true};
/* câu sáng tạo không có trong sách: dùng giọng đọc của máy */
const zhVoice=()=>{try{const v=speechSynthesis.getVoices().filter(v=>/^(zh[-_]CN|cmn)/i.test(v.lang));return v.find(v=>/natural|xiaoxiao|google|ting|premium/i.test(v.name))||v[0]}catch(e){}};
const tts=(t,r='A')=>new Promise(ok=>{hush();const v=zhVoice();if(!v)return ok(false);const u=new SpeechSynthesisUtterance(t.replace(/……/g,''));u.lang='zh-CN';u.voice=v;u.rate=.85;const end=()=>{talk();ok(true)};u.onend=u.onerror=end;talk(r);speechSynthesis.speak(u);setTimeout(end,9000)});
/* ting! */
const ting=(()=>{const sr=22050,n=sr*.9|0,b=new ArrayBuffer(44+n*2),d=new DataView(b),w=(o,s)=>[...s].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');d.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const t=i/sr;let v=0;for(const [f,s] of [[1318.5,0],[1760,.11],[2637,.2]])if(t>s)v+=(Math.sin(6.2832*f*(t-s))+.35*Math.sin(6.2832*f*2.76*(t-s))*Math.exp(-18*(t-s)))*Math.exp(-6.5*(t-s))*.24;d.setInt16(44+i*2,Math.max(-1,Math.min(1,v))*32000,true)}return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))})();
T.src=ting;let unl=0;addEventListener('pointerdown',()=>{if(unl)return;unl=1;T.muted=true;T.play().then(()=>{T.pause();T.currentTime=0;T.muted=false}).catch(()=>{T.muted=false;unl=0})},true);
const ring=()=>{T.muted=false;T.currentTime=0;T.play().catch(()=>{})};
const conf=()=>{const e=document.createElement('div');e.className='cf';e.innerHTML=Array.from({length:22},(_,i)=>`<i style="background:${['#ffc629','#d8351f','#00857c','#fff','#8fd6ec'][i%5]};--x:${(Math.random()-.5)*520}px;--y2:${(Math.random()-.65)*460}px;--r:${Math.random()*720}deg"></i>`).join('');document.body.append(e);setTimeout(()=>e.remove(),1000)};
/* ---------- lời khen, lời sửa ---------- */
const KHEN=['Giỏi lắm!','Chính xác!','Quá tốt!','Chuẩn rồi!','Tuyệt vời!','Anh tiến bộ nhanh thật!','Hay lắm!'];let nkh=0;
const good=(msg,next,fast)=>{ring();conf();const p=PRAISE[nkh++%PRAISE.length];if(!fast)setTimeout(()=>{if($('#fb').classList.contains('y')&&A.paused)play([{c:p.c}])},650);fb('y',pick(KHEN),`${Z(p.z)}${msg?`<div>${msg}</div>`:''}`,next)};
const bad=(t,msg,next)=>fb('n',t,msg,next);
const fb=(k,t,m,next)=>{const f=$('#fb');f.className='on '+k;$('#fbt').textContent=t;$('#fbm').innerHTML=m||'';$('#fbn').onclick=()=>{f.className='';hush();next()};setTimeout(()=>$('#fbn').focus({preventScroll:true}),60)};
const nofb=()=>$('#fb').className='';
/* ---------- nhận giọng nói ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let mic=!!SR,rec=null,micOK=false;
const stopRec=()=>{const r=rec;rec=null;if(r)try{r.onend=r.onerror=r.onresult=null;r.abort()}catch(e){}};
const D='零一二三四五六七八九',num=n=>{n=+n;if(n>=10000)return String(n);if(n>=1000)return D[n/1000|0]+'千'+(n%1000?num(n%1000):'');if(n>=100)return D[n/100|0]+'百'+(n%100?(n%100<10?'零':'')+num(n%100):'');return n<10?D[n]:(n<20?'':D[n/10|0])+'十'+(n%10?D[n%10]:'')};
const norm=s=>s.replace(/(\d{1,2}):(\d\d)/g,(_,a,b)=>num(a)+'点'+(+b?num(b)+'分':'')).replace(/\d{5,}/g,m=>[...m].map(c=>D[c]).join('')).replace(/\d+/g,num).replace(/[^\u4e00-\u9fff]/g,'').replace(/[她它]/g,'他').replace(/[得地]/g,'的').replace(/您/g,'你').replace(/佳/g,'家').replace(/儿/g,'');
const nk=k=>new RegExp(k.replace(/[她它]/g,'他').replace(/[得地]/g,'的').replace(/您/g,'你').replace(/儿/g,''));
const lcs=(a,b)=>{const d=Array(b.length+1).fill(0);for(const x of a){let p=0;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=x==b[j-1]?p+1:Math.max(d[j],d[j-1]);p=t}}return d[b.length]};
const like=(say,tgt)=>{const a=norm(say),b=norm(tgt);return a&&b?lcs(a,b)/b.length:0};
/* Ô mic dùng chung. test(text)->bool; done(ok,tries,giây phản xạ) ; sample(): hiện câu mẫu */
const speakBox=(host,{test,sample,done,t0})=>{let tries=0,rt=null,over=false;const cho=document.createElement('div');host.append(cho);const t=()=>t0()?(performance.now()-t0())/1000:null;
 const finish=(ok)=>{if(over)return;over=true;stopRec();done(ok,tries,rt)};
 const self=(why)=>{stopRec();cho.innerHTML=`<div class="mic">${why?`<p class="vi">${why}</p>`:''}<button class="go" id="sd">Tôi đã nói xong</button><span class="vi">Nói to thành tiếng rồi mới bấm</span>${mic?'<button class="lnk" id="bm">Dùng mic</button>':''}</div>`;
  $('#sd').onclick=()=>{rt??=t();cho.innerHTML=`<p class="ask" style="margin-top:16px">So với câu mẫu, anh nói được chưa?</p><div class="row"><button class="go" id="y1">Nói được</button><button class="go l" id="n1">Chưa được</button></div>`;sample(cho);$('#y1').onclick=()=>finish(true);$('#n1').onclick=()=>finish(false)};if($('#bm'))$('#bm').onclick=()=>ui()};
 const ui=(note='')=>{if(!mic)return self(SR?'Trình duyệt này chưa mở được mic, anh tự nói rồi so với mẫu.':'');cho.innerHTML=`<div class="mic"><button class="mb" aria-label="Bấm để nói">${ic.mic}</button><b id="ms">Bấm rồi nói tiếng Trung</b><div class="heard z" id="hd">${note}</div><button class="lnk" id="nm">Không dùng mic</button></div>`;cho.querySelector('.mb').onclick=()=>rec?fin():start(true);$('#nm').onclick=()=>self()};
 let final='';const fin=()=>{if(rec)try{rec.stop()}catch(e){}};
 const start=tap=>{hush();stopRec();final='';let alts=[],r;try{r=new SR()}catch(e){mic=false;return ui()}rec=r;r.lang='zh-CN';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
  const mb=cho.querySelector('.mb');mb?.classList.add('on');if($('#ms'))$('#ms').textContent='Đang nghe… nói xong bấm lần nữa';
  r.onspeechstart=()=>{rt??=t()};r.onresult=e=>{micOK=true;rt??=t();let s='';alts=[];for(const x of e.results){s+=x[0].transcript;for(const y of x)alts.push(y.transcript)}final=s;alts.push(s);if($('#hd'))$('#hd').textContent=s};
  let err='';r.onerror=e=>{err=e.error};
  r.onend=()=>{if(rec!==r)return;rec=null;if(/not-allowed|service-not|audio-capture|language/.test(err)){if(tap){mic=false}return ui()}
   if(!final)return ui(tap||micOK?'<span class="vi" style="font-size:17px">Mic chưa nghe rõ, anh nói to hơn chút nhé</span>':'');
   tries++;if(alts.some(test))return finish(true);if(tries>=3)return finish(false);ui(esc(final));$('#ms').textContent=tries==2?'Gần được rồi, xem câu mẫu rồi nói lại':'Chưa khớp, anh thử nói lại';if(tries==2)sample(cho)};
  try{r.start()}catch(e){rec=null;ui()}};
 ui();return{auto:()=>{if(mic&&micOK&&!rec&&!over&&cho.querySelector('.mb'))start(false)}}};
/* ---------- điều hướng ---------- */
const STEPS=[['listen','Nghe hội thoại'],['words','Mặt chữ Hán'],['role','Nhập vai'],['reflex','Phản xạ nói'],['book','Bài tập'],['sit','Tình huống bất ngờ']];
let U=null,cur='listen',runId=0;
const stars=p=>p>=.9?3:p>=.6?2:1;
const home=()=>{$('#app').hidden=true;$('#home').hidden=false;const nx=UNITS.find(u=>STEPS.some(s=>!(db.s[u.id]||{})[s[0]]))||UNITS[0];$('#resume').textContent=`${Object.keys(db.s).length?'Học tiếp':'Bắt đầu'} tình huống ${nx.id}`;$('#resume').onclick=()=>go('bai-'+nx.id);
 if(db.best)$('#best').textContent=`Kỷ lục của anh: ${db.best} chữ`;
 $('#list').innerHTML=UNITS.map(u=>`<button data-u="${u.id}"><div class="th">${scene(u.id)}</div><div class="tx">${Z(u.zh)}<b>${u.id}. ${u.vi}</b><small>${u.src}</small><div class="pr">${STEPS.map(s=>{const v=(db.s[u.id]||{})[s[0]];return `<i class="${v==3?'f':v?'d':''}"></i>`}).join('')}</div></div></button>`).join('');
 document.querySelectorAll('#list button').forEach(b=>b.onclick=()=>go('bai-'+b.dataset.u));document.title='Phản xạ giao tiếp tiếng Trung'};
const go=h=>{if(location.hash.slice(1)==h)route();else location.hash=h};
const route=()=>{runId++;hush();stopRec();nofb();const h=location.hash.slice(1),m=h.match(/^bai-(\d+)$/);scrollTo(0,0);if(m&&UNITS[m[1]-1])return openU(UNITS[m[1]-1]);if(h=='test')return test();if(h=='nhanh')return blitz();home()};
const shell=(title,solo)=>{$('#home').hidden=true;$('#app').hidden=false;$('#ttl').textContent=title;$('#stage').className='stage'+(solo?' solo':'')};
const openU=u=>{U=u;shell(`${u.id}. ${u.vi}`);$('#pic').innerHTML=scene(u.id);const d=db.s[u.id]||{};const f=STEPS.find(s=>!d[s[0]]);step(f?f[0]:'listen')};
const drawSteps=()=>{const d=db.s[U.id]||{};$('#steps').innerHTML=STEPS.map(s=>`<button data-s="${s[0]}" ${s[0]==cur?'aria-current="step"':''}>${s[1]}${d[s[0]]?`<small aria-label="${d[s[0]]} sao">${'★'.repeat(d[s[0]])}</small>`:''}</button>`).join('');$('#steps').querySelectorAll('button').forEach(b=>b.onclick=()=>step(b.dataset.s));$('#steps [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'})};
const step=async s=>{const my=++runId;hush();stopRec();nofb();cur=s;$('#steps').hidden=false;drawSteps();$('#stage').className='stage'+(s=='words'||s=='book'?' solo':'');W.innerHTML='<p class="vi">Đang mở âm thanh của bài…</p>';
 try{await Promise.all([load('u'+String(U.id).padStart(2,'0')),load('common')])}catch(e){W.innerHTML='<p class="ask">Chưa tải được âm thanh. Anh kiểm tra mạng rồi thử lại.</p><button class="go" id="rt">Tải lại</button>';$('#rt').onclick=()=>step(s);return}
 if(my!=runId)return;({listen,words,role,reflex,book,sit})[s]()};
/* chạy lần lượt các câu; each(item,i,cb(ok)) */
const run=(items,each,key)=>{let i=0,ok=0;const my=runId;const nx=r=>{if(my!=runId)return;if(r)ok++;i++;if(i<items.length)one();else end(key,ok,items.length)};const one=()=>{scrollTo({top:0});each(items[i],i,items.length,nx)};one()};
const cnt=(i,n,t='')=>`<div class="cnt"><span>${t}</span><span>${i+1} / ${n}</span></div>`;
const end=(key,ok,n)=>{const st=stars(ok/n),d=db.s[U.id]=db.s[U.id]||{};d[key]=Math.max(d[key]||0,st);save();drawSteps();ring();conf();const k=STEPS.findIndex(s=>s[0]==key),nx=STEPS[k+1];
 W.innerHTML=`<div class="end">${ico(st==3?'trophy':'party-popper')}<h2>${['','Cố lên, làm lại sẽ khá hơn','Tốt lắm!','Xuất sắc!'][st]}</h2><div class="st">${[1,2,3].map(x=>ico('glowing-star').replace('<svg',`<svg class="${x>st?'o':''}"`)).join('')}</div><p class="ask">Đúng ${ok} trên ${n} câu</p><div class="row"><button class="go l" id="ag">Làm lại</button><button class="go" id="nx">${nx?nx[1]:U.id<12?'Sang tình huống '+(U.id+1):'Về trang chính'}</button></div></div>`;$('#ag').onclick=()=>step(key);$('#nx').onclick=()=>nx?step(nx[0]):U.id<12?go('bai-'+(U.id+1)):go('')};
const choose=(btns,right,cb)=>btns.forEach(b=>b.onclick=()=>{btns.forEach(x=>{x.disabled=true;if(x.dataset.v==right)x.classList.add('r')});const ok=b.dataset.v==right;if(!ok)b.classList.add('w');cb(ok)});
/* 1. Nghe hội thoại, chọn đáp án (dạng nghe phần 3 sách bài tập) */
const listen=()=>run(U.listen,(q,i,n,nx)=>{let c=0;const L=q.c.map((c,j)=>({c,r:j%2?'B':'A'}));W.innerHTML=cnt(i,n,'Nghe hội thoại rồi chọn đáp án')+`<button class="play" id="pl">${ic.play}<span>Nghe hội thoại</span></button><p class="ask" style="margin:18px 0 0">${Z(q.q,'han')}</p><div class="opts">${shuf(q.o).map(o=>`<button data-v="${o}">${Z(o)}</button>`).join('')}</div>`;
 const p=()=>{c++;$('#pl span').textContent='Nghe lại';play(L)};$('#pl').onclick=p;if(i)p();
 const tr=`<div class="forcepy" style="margin-top:6px">${q.t.map((t,j)=>`<div>${j%2?'B':'A'}: ${Z(t)}</div>`).join('')}</div>`;
 choose([...W.querySelectorAll('.opts button')],q.o[0],ok=>{hush();ok?good(tr,()=>nx(1)):bad('Nghe lại chỗ này nhé',esc(q.e)+tr,()=>nx(0))})},'listen');
/* 2. Mặt chữ: nhìn chữ chọn hình, nghe chọn chữ, ghép bộ */
const words=()=>{const ws=shuf(U.words),it=[...ws.slice(0,5).map(w=>({k:'see',w})),...ws.slice(5).concat(ws.slice(0,1)).map(w=>({k:'hear',w})),...U.comp.map(c=>({k:'comp',c}))];
 run(it,(x,i,n,nx)=>{if(x.k=='comp'){const c=x.c,rest=[...c.w],py=PY[c.w].map(a=>a[1]||'').join(' ');W.innerHTML=cnt(i,n,'Ghép bộ để thành chữ đúng')+`<div class="glyph comp z"><span class="q">?</span><span>+</span><span>${c.p}</span></div><p class="ask" style="margin-top:14px;text-align:center">Chữ cần ghép nằm trong từ <b>${py}</b></p><div class="opts c">${shuf([c.a,...c.o]).map(o=>`<button class="z" style="font-size:38px" data-v="${o}">${o}</button>`).join('')}</div>`;
   const sh=`<span class="forcepy">${c.a} + ${c.p} = <span class="z" style="font-size:30px">${c.ch}</span>, ${Z(c.w)}</span>`;return choose([...W.querySelectorAll('.opts button')],c.a,ok=>ok?good(sh,()=>nx(1)):bad('Chữ đúng là '+c.ch,sh,()=>nx(0)))}
  const w=x.w,o=shuf([w,...shuf(U.words.filter(y=>y!=w)).slice(0,3)]),see=x.k=='see',t0=performance.now();
  W.innerHTML=cnt(i,n,see?'Nhìn chữ, chọn hình':'Nghe, chọn chữ Hán')+(see?`<div class="glyph nopy">${Z(w.z)}</div><div class="tm"><i style="animation-duration:6s"></i></div>`:`<button class="play" id="pl">${ic.play}<span>Nghe từ</span></button>`)+`<div class="opts g nopy">${o.map(y=>`<button data-v="${y.z}">${see?`${ico(y.i)}<span>${y.v}</span>`:`<span style="font-size:40px">${Z(y.z)}</span>`}</button>`).join('')}</div>`;
  const p=()=>play([{c:'w:'+w.z}]);if(!see){$('#pl').onclick=p;p()}
  choose([...W.querySelectorAll('.opts button')],w.z,ok=>{const s=((performance.now()-t0)/1000).toFixed(1).replace('.',','),m=`<span class="forcepy">${Z(w.z)} ${w.v}</span>`+(see&&ok?`<div>Nhận ra chữ sau ${s} giây</div>`:'');if(ok){good(m,()=>nx(1),1);if(see)setTimeout(p,700)}else{bad('Từ này là',m,()=>nx(0));p()}})},'words')};
/* 3. Nhập vai hội thoại trong sách */
const role=()=>{let k=0,sc=0,tot=0;const my=runId;const dlg=(d,me)=>{let i=0;const seen=[];
 const hint=l=>db.lv=='vi'?`<p class="ask">${l.v}</p>`:`<p class="${db.lv=='py'?'forcepy':'nopy'}">${Z(l.z,'han')}</p><p class="vi">${l.v}</p>`;
 const top=()=>cnt(k,U.dlg.length,d.t)+`<p class="vi" style="margin:0 0 12px">${me==d.me?d.who:'Đổi vai: anh nói phần của người kia'}</p><div class="chat">${seen.slice(-3).map(l=>`<button class="bb ${l.r==me?'me':''}" data-c="${l.c}">${Z(l.z)}<small>${l.v}</small></button>`).join('')}</div>`;
 const wire=()=>W.querySelectorAll('.bb').forEach(b=>b.onclick=()=>play([{c:b.dataset.c}]));
 const nxt=async()=>{if(my!=runId)return;if(i>=d.L.length)return fin();const l=d.L[i];if(l.r!=me){seen.push(l);W.innerHTML=top();wire();i++;const ok=await play([{c:l.c,r:'A'}]);if(my!=runId)return;if(!ok){W.insertAdjacentHTML('beforeend',`<button class="go" id="ct">Tiếp tục</button>`);$('#ct').onclick=nxt;return}return nxt()}
  tot++;const t1=performance.now();W.innerHTML=top()+`<div class="box"><div class="cnt"><span>Đến lượt anh nói</span></div><div class="seg">${[['vi','Chỉ nghĩa Việt'],['han','Chữ Hán'],['py','Chữ Hán + pinyin']].map(x=>`<button data-l="${x[0]}" aria-pressed="${db.lv==x[0]}">${x[1]}</button>`).join('')}</div><div id="ht">${hint(l)}</div></div>`;wire();
  W.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{db.lv=b.dataset.l;save();W.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',x==b));$('#ht').innerHTML=hint(l)});
  const sb=speakBox(W,{t0:()=>t1,test:t=>like(t,l.z)>=.6,sample:h=>{if(h.querySelector('.box'))return;h.insertAdjacentHTML('afterbegin',sam(l.z,l.v,l.c));ws(h,l.z,l.c,'B')},done:ok=>{seen.push(l);i++;if(ok){sc++;ring();conf()}W.innerHTML=top()+`<div class="box"><b>${ok?pick(KHEN):'Nghe giọng sách rồi nhại theo nhé'}</b></div><div class="row"><button class="go l" id="hr">Nghe giọng sách</button><button class="go" id="ct">Tiếp tục</button></div>`;wire();$('#hr').onclick=()=>play([{c:l.c,r:'B'}]);$('#ct').onclick=nxt;scrollTo({top:document.body.scrollHeight,behavior:'smooth'});if(!ok)play([{c:l.c,r:'B'}]);}});
  W.querySelector('.mic')?.scrollIntoView({block:'nearest',behavior:'smooth'});sb.auto()};
 const fin=()=>{k++;W.innerHTML=`<h2 style="font-size:28px">${d.t}</h2><p class="vi" style="margin:6px 0 14px">Bấm vào từng câu để nghe lại</p><div class="chat">${d.L.map(l=>`<button class="bb ${l.r==me?'me':''}" data-c="${l.c}">${Z(l.z)}<small>${l.v}</small></button>`).join('')}</div><div class="row"><button class="go l" id="al">Nghe cả bài</button><button class="go l" id="sw">Đổi vai</button><button class="go" id="ct">${U.dlg[k]?'Hội thoại tiếp theo':'Xong phần nhập vai'}</button></div>`;wire();$('#al').onclick=()=>play(d.L.map(l=>({c:l.c,r:l.r==me?'B':'A'})));$('#sw').onclick=()=>{k--;dlg(d,me=='A'?'B':'A')};$('#ct').onclick=()=>U.dlg[k]?dlg(U.dlg[k],U.dlg[k].me):end('role',sc,tot)};
 W.innerHTML=cnt(k,U.dlg.length,'Nhập vai hội thoại trong sách')+`<h2 style="font-size:30px">${d.t}</h2><p class="ask" style="margin-top:8px">${me==d.me?d.who:'Đổi vai: anh nói phần của người kia'}</p><button class="go" id="bg">Vào vai</button>`;$('#bg').onclick=nxt};dlg(U.dlg[0],U.dlg[0].me)};
const sam=(z,v,c)=>`<div class="box"><div class="cnt"><span>Câu mẫu</span></div><div class="forcepy">${Z(z)}</div><p class="vi">${v}</p><button class="mini sp">${ic.play}${c?'Giọng sách':'Giọng máy'}</button></div>`;
const ws=(h,z,c,r)=>{const b=h.querySelector('.sp');if(!c&&!zhVoice())b.hidden=true;b.onclick=()=>c?play([{c,r}]):tts(z,r)};
/* 4. Phản xạ nói: nghe người trong sách hỏi, trả lời ngay */
const reflex=()=>run(shuf(U.reflex),(q,i,n,nx)=>{let t0=0;W.innerHTML=cnt(i,n,'Nghe câu hỏi, trả lời ngay')+`<button class="play" id="pl">${ic.play}<span>Nghe câu hỏi</span></button><div id="tb"></div><div id="qq"><button class="lnk" id="sh">Xem chữ của câu hỏi</button></div>`;
 $('#sh').onclick=()=>$('#qq').innerHTML=`<p style="margin:12px 0 0">${Z(q.z,'han')}</p><p class="vi">${q.v}</p>`;
 const sb=speakBox(W,{t0:()=>t0,test:t=>nk(q.k).test(norm(t)),sample:h=>{if(h.querySelector('.box'))return;h.insertAdjacentHTML('afterbegin',sam(q.s,q.sv,q.sc));ws(h,q.s,q.sc,'B')},done:(ok,tr,rt)=>{const m=`<div class="forcepy">${Z(q.z)}</div><div class="forcepy">→ ${Z(q.s)}</div><div>${q.sv}</div>`+(ok&&rt?`<div>Bắt đầu trả lời sau ${rt.toFixed(1).replace('.',',')} giây${rt<3?', phản xạ nhanh!':''}</div>`:'');ok?good(m,()=>nx(1)):bad('Nói theo câu mẫu nhé',m,()=>nx(0));if(!ok&&q.sc)play([{c:q.sc,r:'B'}])}});
 const p=async()=>{$('#pl span').textContent='Nghe lại';if($('#tb'))$('#tb').innerHTML='';if(await play([{c:q.c}])&&$('#tb')){t0=t0||performance.now();$('#tb').innerHTML='<div class="tm"><i style="animation-duration:6s"></i></div>';sb.auto()}};$('#pl').onclick=p;if(i)p()},'reflex');
/* 5. Bài tập theo dạng sách bài tập: chọn từ điền chỗ trống, ghép câu hỏi với câu đáp */
const book=()=>{const bank=shuf([...U.fill.map(f=>f.a),U.xf]);run([...U.fill.map(f=>({f})),{m:1}],(x,i,n,nx)=>{
 if(x.f){const f=x.f;W.innerHTML=cnt(i,n,'Chọn từ điền vào chỗ trống')+`<div class="box" style="margin-top:0;padding:22px 18px">${Z(f.s,'han')}</div><div class="opts c5">${bank.map(b=>`<button data-v="${b}">${Z(b)}</button>`).join('')}</div>`;const m=`<div class="forcepy">${Z(f.f)}</div>`;return choose([...W.querySelectorAll('.opts button')],f.a,ok=>ok?good(m,()=>nx(1)):bad('Câu đúng là',m,()=>nx(0)))}
 const M=U.match;let sel=null,left=M.length,err=0;const as=shuf(M);W.innerHTML=cnt(i,n,'Ghép câu với câu trả lời')+`<p class="ask">Bấm một câu hỏi, rồi bấm câu đáp hợp với nó</p><div class="opts" id="qa">${M.map((m,j)=>`<button data-j="${j}">${Z(m.q)}</button>`).join('')}</div><h3 style="margin:20px 0 0;font-size:20px">Câu đáp</h3><div class="opts" id="aa">${as.map(m=>`<button data-j="${M.indexOf(m)}">${Z(m.a)}</button>`).join('')}</div>`;
 const Q=[...$('#qa').children],B=[...$('#aa').children],pk=b=>{sel=b;Q.forEach(x=>x.classList.toggle('sel',x==b))};pk(Q[0]);Q.forEach(b=>b.onclick=()=>pk(b));B.forEach(b=>b.onclick=()=>{if(!sel)return;if(b.dataset.j==sel.dataset.j){ring();b.remove();sel.classList.remove('sel');sel.classList.add('r');sel.disabled=true;sel.insertAdjacentHTML('beforeend',`<div style="margin-top:6px;border-top:2px solid #00857c">${Z(M[sel.dataset.j].a)}</div>`);if(!--left)return good('Ghép xong cả bốn cặp câu',()=>nx(err<2));pk(Q.find(x=>!x.disabled))}else{err++;b.classList.remove('w');void b.offsetWidth;b.classList.add('w');setTimeout(()=>b.classList.remove('w'),600)}})},'book')};
/* 6. Tình huống bất ngờ */
const sit=()=>run(U.sit,(q,i,n,nx)=>{let t0=performance.now();W.innerHTML=cnt(i,n,'Tình huống bất ngờ, anh xử lý thế nào?')+`<p class="ask">${q.v}</p>${q.z?`<button class="bb" id="pt">${Z(q.z)}</button>`:''}`;
 const sb=speakBox(W,{t0:()=>t0,test:t=>nk(q.k).test(norm(t))&&norm(t).length>1,sample:h=>{if(h.querySelector('.box'))return;h.insertAdjacentHTML('afterbegin',sam(q.s,q.sv,null));ws(h,q.s,null,'B')},done:ok=>{const m=`<div class="forcepy">Có thể nói: ${Z(q.s)}</div><div>${q.sv}</div>`;ok?good(m,()=>nx(1)):bad('Thử nói thế này',m,()=>nx(0))}});
 if(q.z){const p=()=>q.c?play([{c:q.c}]):tts(q.z);$('#pt').onclick=p;p()}},'sit');
/* ---------- 60 giây nhận mặt chữ ---------- */
const blitz=()=>{shell('60 giây nhận mặt chữ',1);$('#steps').hidden=true;const all=[...new Map(UNITS.flatMap(u=>u.words).map(w=>[w.z,w])).values()];W.innerHTML=`<h2 style="font-size:32px">Nhìn chữ, chọn hình</h2><p class="ask" style="margin-top:8px">Trong 60 giây, anh nhận ra được bao nhiêu chữ? Không có pinyin.</p>${db.best?`<p>Kỷ lục: <b>${db.best} chữ</b></p>`:''}<button class="go" id="bg">Bắt đầu</button>`;
 $('#bg').onclick=()=>{const my=runId,t1=performance.now()+60000;let n=0,miss=[],deck=shuf(all);const tk=setInterval(()=>{if(my!=runId)return clearInterval(tk);const l=Math.max(0,Math.ceil((t1-performance.now())/1000));if($('#ck'))$('#ck').textContent=l+' giây';if(!l){clearInterval(tk);fin()}},200);
  const q=()=>{if(!deck.length)deck=shuf(all);const w=deck.pop(),o=shuf([w,...shuf(all.filter(x=>x.i!=w.i&&x.v!=w.v)).filter((x,i,a)=>a.findIndex(y=>y.i==x.i)==i).slice(0,3)]);W.innerHTML=`<div class="cnt"><span id="ck">${Math.max(0,Math.ceil((t1-performance.now())/1000))} giây</span><span>Đúng ${n} chữ</span></div><div class="glyph nopy">${Z(w.z)}</div><div class="opts g">${o.map(y=>`<button data-v="${y.z}">${ico(y.i)}<span>${y.v}</span></button>`).join('')}</div>`;choose([...W.querySelectorAll('.opts button')],w.z,ok=>{if(ok){n++;ring()}else miss.push(w);setTimeout(()=>{if(my==runId&&performance.now()<t1)q()},ok?220:1000)})};
  const fin=()=>{const rc=n>db.best;if(rc)db.best=n;save();ring();conf();W.innerHTML=`<div class="end">${ico('trophy')}<h2>${n} chữ trong 60 giây</h2><p class="ask">${rc?'Kỷ lục mới!':'Kỷ lục: '+db.best+' chữ'}</p></div>${miss.length?`<div class="box forcepy"><b>Chữ cần xem lại</b><table>${[...new Set(miss)].map(w=>`<tr><td>${Z(w.z)}</td><td style="text-align:left">${w.v}</td></tr>`).join('')}</table></div>`:''}<div class="row"><button class="go l" id="hm">Về trang chính</button><button class="go" id="ag">Chơi lại</button></div>`;$('#hm').onclick=()=>go('');$('#ag').onclick=blitz};q()}};
/* ---------- Bài test phản xạ nói: giáo viên chấm ---------- */
const CR=[['Phản xạ','f'],['Đúng ý, đúng câu','c'],['Phát âm','p']];
const test=async()=>{const my=runId;shell('Bài test phản xạ nói');$('#steps').hidden=true;$('#pic').innerHTML=scene(7);W.innerHTML=`<h2 style="font-size:32px">10 câu, trả lời ngay</h2><p class="ask" style="margin-top:8px">Học viên chỉ nghe, không nhìn chữ. Nói xong bấm dừng đồng hồ, cô giáo chấm ba mục, mỗi mục 0 đến 2 điểm.</p><button class="go" id="bg" disabled>Đang mở âm thanh…</button>`;
 try{await load('test')}catch(e){if(my==runId)$('#bg').textContent='Chưa tải được âm thanh, mở lại trang';return}if(my!=runId)return;const b=$('#bg');b.disabled=false;b.textContent='Bắt đầu test';
 b.onclick=()=>{const Q=shuf(UNITS).slice(0,10).map(u=>({...pick(u.reflex),u}));const R=[];let i=0;
  const ask=()=>{const q=Q[i];let rep=0,t0=0,tk;$('#pic').innerHTML=scene(q.u.id);scrollTo(0,0);W.innerHTML=cnt(i,10,'Nghe rồi trả lời')+`<button class="play" id="pl">${ic.play}<span>Nghe câu hỏi</span></button><div class="clk" id="ck">0,0</div><button class="go" id="dn" disabled style="width:100%">Nói xong</button>`;
   const p=async()=>{rep++;$('#pl span').textContent='Nghe lại';if(await play([{c:q.c}])&&my==runId&&!t0){t0=performance.now();$('#dn').disabled=false;tk=setInterval(()=>{if(my!=runId||!$('#ck'))return clearInterval(tk);$('#ck').textContent=((performance.now()-t0)/1000).toFixed(1).replace('.',',')},100)}};$('#pl').onclick=p;if(i)p();
   $('#dn').onclick=()=>{clearInterval(tk);hush();const s=(performance.now()-t0)/1000,g={f:null,c:null,p:null};W.innerHTML=cnt(i,10,'Cô giáo chấm câu này')+`<div class="box forcepy" style="margin-top:0">${Z(q.z)}<p class="vi">${q.v}</p>Gợi ý: ${Z(q.s)}</div><p>Nói xong sau <b>${s.toFixed(1).replace('.',',')} giây</b>, nghe <b>${rep}</b> lần</p><div class="scr">${CR.map(c=>`<b>${c[0]}</b><div class="p">${[0,1,2].map(v=>`<button data-k="${c[1]}" data-v="${v}" aria-pressed="false" aria-label="${c[0]} ${v} điểm">${v}</button>`).join('')}</div>`).join('')}</div><button class="go" id="nx" disabled style="width:100%">${i<9?'Câu tiếp theo':'Xem kết quả'}</button>`;
    W.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{g[b.dataset.k]=+b.dataset.v;W.querySelectorAll(`[data-k=${b.dataset.k}]`).forEach(x=>x.setAttribute('aria-pressed',x==b));$('#nx').disabled=Object.values(g).includes(null)});$('#nx').onclick=()=>{R.push({q,s,rep,...g});ring();i++;i<10?ask():res()}}};
  const res=()=>{const sum=k=>R.reduce((a,r)=>a+r[k],0),tot=Math.round((sum('f')+sum('c')+sum('p'))/60*100),avg=(R.reduce((a,r)=>a+r.s,0)/10).toFixed(1).replace('.',','),weak=R.filter(r=>r.f+r.c+r.p<=3),d=new Date(),txt=`KẾT QUẢ TEST PHẢN XẠ NÓI (${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()})\nHọc viên: TP.\nTổng: ${tot}/100\n`+CR.map(c=>`- ${c[0]}: ${sum(c[1])}/20`).join('\n')+`\n- Thời gian trả lời trung bình: ${avg} giây/câu\n`+(weak.length?'Câu cần luyện lại:\n'+weak.map(r=>`- ${r.q.z} (tình huống ${r.q.u.id}: ${r.q.u.vi})`).join('\n'):'Không có câu nào yếu.')+'\nGV Vương Ngọc Mỹ Anh';conf();scrollTo(0,0);
   W.innerHTML=`<div class="end">${ico('trophy')}<h2>${tot} / 100</h2><p class="ask">Trung bình ${avg} giây một câu</p></div><table>${CR.map(c=>`<tr><td>${c[0]}</td><td>${sum(c[1])} / 20</td></tr>`).join('')}</table><h3 style="margin:22px 0 4px;font-size:22px">Từng câu</h3><table>${R.map(r=>`<tr><td>${Z(r.q.z)}<div class="vi">Tình huống ${r.q.u.id}, ${r.s.toFixed(1).replace('.',',')} giây</div></td><td>${r.f+r.c+r.p} / 6</td></tr>`).join('')}</table><div class="row"><button class="go" id="cp">Sao chép kết quả</button><button class="go l" id="ag">Test lại</button></div><textarea id="tx" readonly hidden style="width:100%;height:220px;font:16px/1.5 inherit;margin-top:12px"></textarea>`;
   $('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(txt);$('#cp').textContent='Đã sao chép'}catch(e){const t=$('#tx');t.hidden=false;t.value=txt;t.select()}};$('#ag').onclick=()=>{runId++;test()}};ask()}};
/* ---------- khởi động ---------- */
$('#heropic').innerHTML=scene(6);$('#ib').outerHTML=ico('stopwatch');$('#it').outerHTML=ico('studio-microphone');
$('#goblitz').onclick=()=>go('nhanh');$('#gotest').onclick=()=>go('test');$('#bk').onclick=()=>go('');$('#py').onclick=()=>{db.py=!db.py;save();setPy()};
addEventListener('hashchange',route);try{speechSynthesis.getVoices()}catch(e){}setPy();route();
}
