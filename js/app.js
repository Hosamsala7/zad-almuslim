const $=s=>document.querySelector(s),app=$('#app'),audio=$('#audio');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage['zad_'+k])??d}catch{return d}};
const save=(k,v)=>{try{localStorage['zad_'+k]=JSON.stringify(v)}catch{}};
const day=new Date().toLocaleDateString('en-CA');
let st=load('counts',{});if(st.day!==day)st={day,c:{}};
let fav=load('fav',[]),Q,SQ,playing;
const API='https://api.alquran.cloud/v1/quran/';
const getQ=async ed=>{const r=await fetch(API+ed);if(!r.ok)throw 0;return(await r.json()).data.surahs};
const quran=async()=>Q||(Q=await getQ('quran-uthmani'));
const norm=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const all=()=>Q.flatMap(s=>s.ayahs.map(a=>({...a,s})));
const btn=(act,id,label)=>`<button data-act="${act}" data-id="${id}">${label}</button>`;
function textOf(i){if(i.t)return i.t;if(!Q)return'تعذر تحميل النص القرآني. اتصل بالإنترنت ثم أعد فتح الصفحة.';
const[s,a]=i.q.split(':');const l=Q[s-1].ayahs;return(a?[l[a-1]]:l).map(x=>x.text+' ﴿'+x.numberInSurah+'﴾').join(' ')}
function card(i){const c=st.c[i.id]||0;return`<article class="card ${c>=i.n?'done':''}"><div class="text">${esc(textOf(i))}</div>
<small>المصدر: ${i.src}${i.grade?' | الحكم: '+i.grade:''}${i.by?' | الراوي: '+i.by:''}</small><small>${i.note||''}</small><div class="row">
${btn('count',i.id,`العداد ${c} من ${i.n}`)}${btn('done',i.id,'تم')}${btn('reset',i.id,'إعادة')}${btn('fav',i.id,fav.includes(i.id)?'★ مفضل':'☆ تفضيل')}${btn('copy',i.id,'نسخ')}${btn('share',i.id,'مشاركة')}
${i.q?btn('play',i.q,'استماع'):''}</div></article>`}
const list=(title,items,intro='')=>`<h2>${title}</h2>${intro}${items.map(card).join('')||'<p>لا توجد عناصر بعد.</p>'}`;
function ayah(a){return`<article class="card" id="a${a.number}"><div class="text">${esc(a.text)} ﴿${a.numberInSurah}﴾</div><small>${a.s.name}، صفحة ${a.page}، جزء ${a.juz}، حزب ${Math.ceil(a.hizbQuarter/4)}</small>
<div class="row">${btn('play',a.s.number+':'+a.numberInSurah,'استماع')}${btn('mark',a.number,'حفظ الموضع')}${btn('fav','q'+a.number,fav.includes('q'+a.number)?'★':'☆')}</div></article>`}
async function render(){const[v,x,y]=(location.hash.slice(1)||'home').split('/');
if(['quran','read','adhkar','ruqya','duas','fav','search'].includes(v)&&!Q){app.textContent='جارٍ التحميل…';try{await quran()}catch{if(v==='quran'||v==='read'){app.innerHTML='<p>تعذر تحميل المصحف. تحقق من الاتصال.</p><button data-act="retry">إعادة المحاولة</button>';return}}}
const by=c=>ITEMS.filter(i=>i.cat.includes(c));
if(v==='home'){const last=load('last');app.innerHTML=`<div class="grid">${[['adhkar/m','أذكار الصباح'],['adhkar/e','أذكار المساء'],['adhkar/s','أذكار النوم'],['adhkar/w','أذكار الاستيقاظ'],['quran','القرآن الكريم'],['duas','الأدعية'],['ruqya','الرقية الشرعية'],['know','ما لا يسع المسلم جهله'],['fav','المفضلة'],['search','البحث']].map(([h,t])=>`<a href="#${h}">${t}</a>`).join('')}</div>${last?`<a class="card row" href="#read/ayah/${last}">متابعة القراءة من آخر موضع</a>`:''}`}
else if(v==='adhkar'){const names={m:'أذكار الصباح',e:'أذكار المساء',s:'أذكار النوم',w:'أذكار الاستيقاظ'},l=by({s:'sleep',w:'wake'}[x]||x),d=l.filter(i=>(st.c[i.id]||0)>=i.n).length;app.innerHTML=`<p class="row"><a href="#adhkar/m">الصباح</a> | <a href="#adhkar/e">المساء</a></p><progress max="${l.length}" value="${d}"></progress><small>أنجزت ${d} من ${l.length}</small>`+list(names[x],l)}
else if(v==='ruqya')app.innerHTML=list('الرقية الشرعية',by('ruqya'),'<p class="card">اقرأ الآيات والأدعية الثابتة على نفسك أو على المريض، معتقدًا أن الشفاء من الله وحده، دون طلاسم أو ألفاظ مجهولة.</p>');
else if(v==='duas')app.innerHTML=Object.entries(CATS).map(([k,t])=>list(t,by(k))).join('');
else if(v==='fav'){app.innerHTML=list('المفضلة',ITEMS.filter(i=>fav.includes(i.id)));if(Q)app.innerHTML+=all().filter(a=>fav.includes('q'+a.number)).map(ayah).join('')}
else if(v==='know')app.innerHTML='<h2>ما لا يسع المسلم جهله</h2>'+KNOW.map(k=>`<details class="card"><summary>${k[0]}</summary><p>${k[1]}</p><small>الدليل: ${k[2]}</small></details>`).join('');
else if(v==='quran')app.innerHTML=`<h2>القرآن الكريم</h2><div class="row">${[['page','صفحة',604],['juz','جزء',30],['hizb','حزب',60]].map(([k,t,m])=>`<input type="number" min="1" max="${m}" placeholder="${t} 1-${m}" data-go="${k}" aria-label="${t}">`).join('')}</div>`+Q.map(s=>`<a class="card row" href="#read/surah/${s.number}">${s.number}. ${s.name}</a>`).join('');
else if(v==='read'){const l=all().filter(a=>x==='surah'?a.s.number==y:x==='page'?a.page==y:x==='juz'?a.juz==y:x==='hizb'?Math.ceil(a.hizbQuarter/4)==y:a.s.number==all()[y-1].s.number);
const names={surah:114,page:604,juz:30,hizb:60};app.innerHTML=(names[x]?`<div class="row">${+y>1?`<a href="#read/${x}/${+y-1}">السابق</a>`:''} ${+y<names[x]?`<a href="#read/${x}/${+y+1}">التالي</a>`:''}</div>`:'')+l.map(ayah).join('');
if(x==='ayah')$('#a'+y)?.scrollIntoView()}
else if(v==='tasbih'){const n=load('tasbih',0);app.innerHTML=`<h2>عداد التسبيح</h2><button class="big" data-act="tas">${n}</button><button data-act="tas0">تصفير</button>`}
else if(v==='search'){app.innerHTML='<h2>البحث الشامل</h2><input id="find" type="search" placeholder="كلمة، اسم سورة، أو 2:255" style="width:100%"><div id="res"></div>'}}
async function search(term){const n=norm(term.trim()),out=$('#res');if(n.length<2){out.innerHTML='';return}
let h=ITEMS.filter(i=>norm(textOf(i)+i.src).includes(n)).map(card).join('')+KNOW.filter(k=>norm(k.join(' ')).includes(n)).map(k=>`<a class="card row" href="#know">${k[0]}</a>`).join('');
if(Q){try{SQ=SQ||await getQ('quran-simple-clean')}catch{}
h+=Q.filter(s=>norm(s.name).includes(n)).map(s=>`<a class="card row" href="#read/surah/${s.number}">${s.name}</a>`).join('');
h+=all().filter(a=>a.s.number+':'+a.numberInSurah===n||(SQ&&norm(SQ[a.s.number-1].ayahs[a.numberInSurah-1].text).includes(n))).slice(0,30).map(ayah).join('')}
if($('#find')?.value===term)out.innerHTML=h||'<p>لا نتائج. جرّب كلمة أخرى.</p>'}
function play(ref){const[s,a]=ref.split(':');const l=Q[s-1].ayahs;playing={s:+s,i:a?a-1:0,one:!!a};sound()}
function sound(){audio.src=`https://cdn.islamic.network/quran/audio/128/${$('#reciter').value}/${Q[playing.s-1].ayahs[playing.i].number}.mp3`;audio.playbackRate=+$('#speed').value;$('#player').hidden=false;audio.play().catch(()=>{})}
audio.onended=()=>{if($('#loop').checked)return audio.play();if(!playing.one&&playing.i+1<Q[playing.s-1].ayahs.length){playing.i++;sound()}};
audio.onerror=()=>alert('تعذر تشغيل التلاوة. تحقق من الاتصال أو اختر قارئًا آخر.');
$('#speed').onchange=e=>audio.playbackRate=+e.target.value;$('#reciter').onchange=()=>playing&&sound();
document.onclick=async e=>{const b=e.target.closest('[data-act]');if(!b)return;const{act,id,d}=b.dataset,i=ITEMS.find(x=>x.id===id),root=document.documentElement;
if(act==='theme')save('dark',root.classList.toggle('dark'));
else if(act==='font'){const f=Math.min(40,Math.max(16,load('fs',20)+ +d));save('fs',f);root.style.setProperty('--fs',f+'px')}
else if(act==='play')Q?play(id):alert('التلاوة تحتاج إلى اتصال.');
else if(act==='mark'){save('last',id);b.textContent='حُفظ الموضع'}
else if(act==='copy'||act==='share'){const t=textOf(i)+'\n'+i.src;try{if(act==='share'&&navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);b.textContent='تم النسخ'}}catch{}}
else if(act==='tas'){save('tasbih',load('tasbih',0)+1);render()}else if(act==='tas0'){save('tasbih',0);render()}
else if(act==='retry')render();
else{const y=scrollY;if(act==='fav'){fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];save('fav',fav)}
else{st.c[id]=act==='reset'?0:act==='done'?i.n:Math.min(i.n,(st.c[id]||0)+1);save('counts',st)}
if($('#find'))search($('#find').value);else{await render();scrollTo(0,y)}}};
app.oninput=e=>{if(e.target.id==='find')search(e.target.value)};
app.onchange=e=>{const g=e.target.dataset.go,n=+e.target.value;if(g&&n>=1&&n<=+e.target.max)location.hash=`read/${g}/${n}`};
document.documentElement.classList.toggle('dark',load('dark',false));document.documentElement.style.setProperty('--fs',load('fs',20)+'px');
onhashchange=()=>{scrollTo(0,0);render()};render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
