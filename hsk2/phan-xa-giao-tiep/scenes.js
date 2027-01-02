// Tranh minh hoạ: vẽ bằng SVG, mỗi bài một bối cảnh, nhân vật mấp máy miệng khi âm thanh phát
{
const icon=(n,x,y,s)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 32 32">${IC[n]||''}</svg>`;
const hair={
 short:c=>`<path d="M-45-104c-4-36 18-56 46-56s48 18 45 56c-8-22-20-30-34-32-22 4-44 6-57 32z" fill="${c}"/>`,
 grey:c=>`<path d="M-45-100c-6-34 16-58 45-58s50 22 46 58c-4-12-10-20-17-25-20 3-40 2-56-3-9 7-15 16-18 28z" fill="${c}"/>`,
 bob:c=>`<path d="M-50-62c-8-60 2-98 50-98s60 40 50 98c-8 6-16 4-18-4 4-20 2-38-8-52-18 8-38 10-52 6-6 14-8 30-4 46-2 8-10 10-18 4z" fill="${c}"/>`,
 bun:c=>`<circle cx="0" cy="-166" r="20" fill="${c}"/><path d="M-46-96c-6-38 14-64 46-64s52 26 46 64c-6-16-14-26-26-32-16 6-34 8-48 6-8 6-14 14-18 26z" fill="${c}"/>`,
 long:c=>`<path d="M-50-20c-14-70-8-140 50-140s64 70 50 140c-12 4-20 2-24-4 6-34 4-62-4-88-16 6-36 8-48 4-6 24-6 54 0 84-4 8-14 8-24 4z" fill="${c}"/>`};
const back={long:c=>`<path d="M-54-10c-14-80-4-148 54-148s68 68 54 148z" fill="${c}"/>`,bob:c=>`<path d="M-50-56c-8-60 2-100 50-100s58 40 50 100z" fill="${c}"/>`};
const person=(p,x,y,k,id)=>`<g class="ps ps${id}" transform="translate(${x} ${y}) scale(${k})"><g class="bob">${(back[p.h]||(()=>''))(p.hc)}
<path d="M-88 120c0-96 20-136 66-146h44c46 10 66 50 66 146z" fill="${p.s}"/><path d="M-18-50h36v34c-8 16-28 16-36 0z" fill="${p.k2}"/>
<path d="M-24-26l24 30 24-30 12 5-36 44-36-44z" fill="${p.c}"/>${p.x||''}
<ellipse cx="-44" cy="-92" rx="8" ry="11" fill="${p.k}"/><ellipse cx="44" cy="-92" rx="8" ry="11" fill="${p.k}"/><path d="M-43-106c0-32 18-48 43-48s43 16 43 48c0 40-18 64-43 64s-43-24-43-64z" fill="${p.k}"/>
${hair[p.h](p.hc)}<g class="eye"><ellipse cx="-17" cy="-96" rx="4.6" ry="6" fill="#231f2e"/><ellipse cx="17" cy="-96" rx="4.6" ry="6" fill="#231f2e"/></g>
<path d="M-26-110q9-6 18-1M8-111q9-5 18 1" stroke="${p.h=='grey'?'#77737f':'#2b2230'}" stroke-width="4" fill="none" stroke-linecap="round"/>
${p.g?'<g fill="none" stroke="#2b2230" stroke-width="3"><circle cx="-17" cy="-96" r="13"/><circle cx="17" cy="-96" r="13"/><path d="M-4-97h8"/></g>':''}
<circle cx="-27" cy="-78" r="7" fill="#f2735c" opacity=".35"/><circle cx="27" cy="-78" r="7" fill="#f2735c" opacity=".35"/>
<path class="smile" d="M-11-70q11 11 22 0" stroke="#9c2f2a" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse class="mouth" cx="0" cy="-66" rx="9" ry="8" fill="#8c2424"/></g></g>`;
const K={k:'#f8cfab',k2:'#eab58c'},K3={k:'#efba90',k2:'#dca274'};
const P={
 anh:{...K3,h:'grey',hc:'#6d6a76',s:'#1f4e8c',c:'#fff',g:1},
 co:{...K,h:'long',hc:'#2b2230',s:'#e23d28',c:'#fff'},
 ban:{...K,h:'bob',hc:'#3a2a33',s:'#00857c',c:'#d9fff4'},
 bsi:{...K,h:'short',hc:'#231f2e',s:'#ffffff',c:'#8fd3e8',x:'<path d="M-30-14q-8 60 26 62M30-14q6 40-14 58" stroke="#4b5563" stroke-width="5" fill="none"/><circle cx="2" cy="50" r="9" fill="#4b5563"/>'},
 chu:{...K3,h:'bun',hc:'#2b2230',s:'#f08a24',c:'#fff3cf',x:'<path d="M-50 20h100v100h-100z" fill="#fff3cf"/>'},
 pv:{...K,h:'short',hc:'#231f2e',s:'#b3201a',c:'#ffd23d'},
 be:{...K,h:'bob',hc:'#231f2e',s:'#ffc629',c:'#fff'},
 ong:{...K3,h:'grey',hc:'#d8d8de',s:'#7a4a2b',c:'#f3e2c0'},
 sp:{...K3,h:'short',hc:'#2b2230',s:'#2f6fde',c:'#fff'}
};
const win=(x,y,w,h,sky,more='')=>`<rect x="${x-8}" y="${y-8}" width="${w+16}" height="${h+16}" rx="8" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sky}"/>${more}<path d="M${x+w/2} ${y}v${h}" stroke="#fff" stroke-width="7"/>`;
const sign=(t,x,y,w,c='#b3201a',f='#ffd23d')=>`<rect x="${x}" y="${y}" width="${w}" height="64" rx="8" fill="${c}"/><rect x="${x+6}" y="${y+6}" width="${w-12}" height="52" rx="5" fill="none" stroke="${f}" stroke-width="2.5"/><text x="${x+w/2}" y="${y+46}" text-anchor="middle" font-size="38" fill="${f}" class="sg">${t}</text>`;
const lamp=(x,l)=>`<g class="sw" style="transform-origin:${x}px 0"><path d="M${x} 0v${l}" stroke="#7a1712" stroke-width="3"/><ellipse cx="${x}" cy="${l+24}" rx="30" ry="25" fill="#e23d28"/><path d="M${x-12} ${l+2}q-10 22 0 44M${x+12} ${l+2}q10 22 0 44M${x} ${l}v48" stroke="#ff8f6b" stroke-width="2.5" fill="none"/><path d="M${x-13} ${l}h26M${x-13} ${l+48}h26" stroke="#ffd23d" stroke-width="6"/><path d="M${x} ${l+50}v24" stroke="#ffd23d" stroke-width="4"/></g>`;
const city=(c,y=250)=>[[0,120],[70,80],[130,150],[210,95],[300,130],[380,70],[450,160],[540,110],[620,140],[690,90]].map(([x,h],i)=>`<rect x="${x}" y="${y-h}" width="${i%2?78:66}" height="${h+40}" fill="${c}"/>`+Array.from({length:Math.floor(h/26)},(_,j)=>`<path d="M${x+12} ${y-h+14+j*24}h14M${x+38} ${y-h+14+j*24}h14" stroke="#fff" stroke-opacity=".55" stroke-width="8"/>`).join('')).join('');
const floor=(c,y=300)=>`<rect y="${y}" width="760" height="${420-y}" fill="${c}"/>`,wall=c=>`<rect width="760" height="420" fill="${c}"/>`;
const desk=(c,t,y=338)=>`<rect y="${y}" width="760" height="90" fill="${c}"/><rect y="${y-10}" width="760" height="16" fill="${t}"/>`;
const shelf=(x,y,w,items,s=52)=>`<rect x="${x}" y="${y}" width="${w}" height="10" rx="3" fill="#8a4f2a"/>`+items.map((n,i)=>icon(n,x+8+i*(w-12)/items.length,y-s+3,s)).join('');
const awn=(x,y,w,a,b)=>{let o='';const n=Math.round(w/44),d=w/n;for(let i=0;i<n;i++)o+=`<path d="M${x+i*d} ${y}h${d}v36a${d/2} ${d/2} 0 0 1-${d} 0z" fill="${i%2?a:b}"/>`;return o};
const S={
1:()=>[wall('#cfeef5')+win(60,70,300,150,'#8fd6ec',icon('airplane',150,90,80))+win(400,70,300,150,'#8fd6ec',icon('cloud',520,100,80))+sign('北京机场',260,8,240,'#0b4f8a','#fff')+floor('#e9dfcf',290)+icon('luggage',340,262,90),'ban','co',desk('#00857c','#ffc629',372)],
2:()=>[wall('#ffe08a')+win(300,60,160,130,'#a8e4f0',icon('deciduous-tree',330,90,90))+icon('framed-picture',70,50,100)+icon('mantelpiece-clock',600,60,80)+floor('#c77b43',300),'ban','anh',desk('#8a4f2a','#a9673a')+icon('potted-plant',345,268,76)],
3:()=>[wall('#3b2f6b')+icon('star',90,50,30)+icon('star',640,40,24)+icon('star',420,24,18)+city('#55468f')+`<rect x="210" y="96" width="340" height="230" fill="#e23d28"/>`+sign('电影院',260,116,240,'#1c1b2e')+`<rect x="290" y="200" width="180" height="130" fill="#ffd98a"/>`+icon('clapper-board',335,216,90)+floor('#2a2150',318),'co','anh',''],
4:()=>[wall('#a8e4f0')+city('#8fd0de',190)+`<rect x="90" y="120" width="580" height="220" fill="#fff3cf"/>`+awn(70,96,620,'#00857c','#fff')+sign('水果店',270,22,220)+shelf(250,232,260,['grapes','banana','tangerine','watermelon'],58)+floor('#d9c7a8',320),'chu','anh',desk('#b5652b','#d98a45')+['red-apple','red-apple','tangerine','red-apple','tangerine','grapes'].map((n,i)=>icon(n,196+i*62,288,58)).join('')],
5:()=>[wall('#ffd3c4')+sign('商场',300,14,160,'#1c1b2e')+`<path d="M210 110h340" stroke="#6b4a3a" stroke-width="8"/>`+['t-shirt','jeans','dress','t-shirt'].map((n,i)=>icon(n,218+i*82,108,84)).join('')+floor('#f5a88f',300)+icon('handbag',350,262,70),'be','co',desk('#1c1b2e','#ffc629',376)],
6:()=>[wall('#d9452f')+`<rect y="0" width="760" height="420" fill="#c93722"/>`+lamp(90,14)+lamp(670,14)+lamp(200,-8)+lamp(560,-8)+sign('饺子馆',260,36,240,'#3a0f0c')+shelf(290,216,180,['teapot','hot-beverage','bubble-tea'],56)+floor('#8c1f14',300),'pv','anh',desk('#5b2a14','#8a4f2a')+icon('dumpling',296,284,72)+icon('steaming-bowl',390,276,78)],
7:()=>[wall('#a8e4f0')+icon('sun',640,16,80)+city('#f2b84b')+`<rect y="270" width="760" height="150" fill="#4a4b5c"/><path d="M0 332h760" stroke="#fff" stroke-width="7" stroke-dasharray="46 34"/>`+`<g class="drive">${icon('taxi',300,210,130)}</g>`+`<path d="M384 96v110" stroke="#4b5563" stroke-width="8"/>`+sign('车站',314,44,140,'#00857c','#fff'),'sp','anh',''],
8:()=>[wall('#ffc629')+`<text x="380" y="176" text-anchor="middle" font-size="120" fill="#e23d28" class="sg">福</text>`+lamp(70,10)+lamp(690,10)+floor('#b3201a',300),'co','anh',desk('#8a4f2a','#a9673a')+icon('birthday-cake',240,266,78)+icon('teapot',345,270,74)+icon('wrapped-gift',446,262,82)],
9:()=>[wall('#d8f3ee')+sign('医院',290,18,180,'#fff','#e23d28')+shelf(280,216,200,['pill','stethoscope','potted-plant'],58)+win(90,110,110,90,'#8fd6ec')+floor('#9edbd0',300),'bsi','anh',desk('#fff','#00857c')+icon('pill',300,290,50)+icon('laptop',376,266,82)],
10:()=>[wall('#8fc7e8')+`<rect x="380" width="380" height="420" fill="#ffd071"/>`+icon('cloud-with-snow',120,16,110)+icon('sun',560,14,100)+[30,90,250,310,340].map((x,i)=>icon('snowflake',x,120+i%3*40,26)).join('')+`<rect y="290" width="380" height="130" fill="#fff"/><rect x="380" y="290" width="380" height="130" fill="#00857c"/><path d="M380 0v420" stroke="#fff" stroke-width="10"/>`+icon('mobile-phone',345,180,70),'co','anh',''],
11:()=>[wall('#a8e4f0')+icon('sun',340,10,80)+icon('deciduous-tree',20,90,180)+icon('deciduous-tree',560,90,180)+icon('deciduous-tree',300,140,130)+`<rect y="250" width="760" height="170" fill="#4fae62"/><path d="M0 420Q380 250 760 420" fill="#e2703a"/><path d="M90 420Q380 292 670 420M190 420Q380 334 570 420" stroke="#fff" stroke-width="5" fill="none"/>`+icon('soccer-ball',322,312,54)+icon('basketball',396,300,58),'ban','anh',''],
12:()=>[wall('#ffb199')+icon('sun',560,30,90)+`<path d="M0 260L120 130l90 90 110-140 130 160 100-90 210 150v80H0z" fill="#3d8f7f"/><path d="M0 250l60-20 20-40h40v-26h40v26h60l40 40 90 10 50-50h50v-26h44v26h60l60 40 146 10v60H0z" fill="#b98a5a"/>`+[100,142,404,448].map(x=>`<rect x="${x}" y="184" width="14" height="18" fill="#6e4a2c"/>`).join('')+floor('#d9a86c',290)+icon('camera-with-flash',346,272,76),'co','anh','']
};
window.scene=(n,cls='')=>{const [b,l,r,f]=S[n]();return `<svg class="scene ${cls}" viewBox="0 0 760 420" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Tranh minh hoạ tình huống">${b}${person(P[l],140,300,1.12,'A')}${person(P[r],620,300,1.12,'B')}${f}</svg>`};
window.ico=(n)=>`<svg viewBox="0 0 32 32" aria-hidden="true">${IC[n]||''}</svg>`;
}
