(function(){
var $=function(i){return document.getElementById(i)},fmt=function(n){return Math.round(n).toLocaleString('en-IN')};
var th=null;function applyTheme(t){th=t;document.documentElement.setAttribute('data-theme',t);$('theme').textContent=t==='dark'?'☀️ Light mode':'🌙 Dark mode';try{localStorage.setItem('theme',t)}catch(e){}}
var st=null;try{st=localStorage.getItem('theme')}catch(e){}
applyTheme(st==='dark'||st==='light'?st:(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('theme').onclick=function(){applyTheme(th==='dark'?'light':'dark')};
/* tooltip */
var tip=$('tip');document.addEventListener('mousemove',function(e){var t=e.target.closest&&e.target.closest('[data-t]');if(t){tip.textContent=t.dataset.t;tip.style.opacity=1;tip.style.left=(e.clientX+12)+'px';tip.style.top=(e.clientY+14)+'px'}else tip.style.opacity=0});
/* views */
var VIEWS=['overview','dashboard','segments','explorer','sql','team'];
var curV=null,tmr;function route(){var h=(location.hash||'#overview').slice(1);if(VIEWS.indexOf(h)<0)h='overview';var old=curV&&curV!==h?$('v-'+curV):null;clearTimeout(tmr);
document.querySelectorAll('#nav a').forEach(function(a){a.classList.toggle('on',a.dataset.v===h)});function show(){VIEWS.forEach(function(v){var e=$('v-'+v);e.classList.remove('out');e.classList.toggle('on',v===h)});curV=h;window.scrollTo(0,0);if(h==='dashboard')render();if(h==='segments')seg();if(h==='explorer')table()}if(old){old.classList.add('out');tmr=setTimeout(show,230)}else show()}
window.addEventListener('hashchange',route);
/* data */
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var R=rng(2026),V=['Bike','Auto','Mini','Sedan'],VB={Bike:25,Auto:35,Mini:45,Sedan:65},VP={Bike:12,Auto:15,Mini:17,Sedan:22},VC={Bike:'--c2',Auto:'--c1',Mini:'--c4',Sedan:'--c5'};
var Z=['Malviya Nagar','Vaishali Nagar','C-Scheme','Mansarovar','Sitapura','Railway Station'],D=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
var hw=[1,1,1,1,1,2,4,8,10,7,5,5,6,5,4,4,5,8,10,9,7,5,3,2];
function pick(w){var s=w.reduce(function(a,b){return a+b},0),r=R()*s;for(var i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return w.length-1}
var cust=[];for(var c=0;c<250;c++){var a=R();cust.push({pref:a<.4?[5,3,1,.5]:a<.75?[1,2,4,2]:[.3,1,3,5],act:Math.pow(R(),1.6)*1.8+.15})}
var cw=cust.map(function(c){return c.act}),rides=[];
for(var i=0;i<4000;i++){var ci=pick(cw),v=V[pick(cust[ci].pref)],dist=+(1.5+Math.pow(R(),1.7)*(v==='Bike'?9:18)).toFixed(1),h=pick(hw);
rides.push({id:'R'+(10001+i),c:'C'+(100+ci),ci:ci,v:v,z:Z[pick([5,5,3,4,2,3])],h:h,d:pick([4,4,4,4,5,6,5]),dist:dist,fare:Math.round(VB[v]+VP[v]*dist*(h>=17&&h<=20?1.25:1)+R()*15)})}
if(window.RIDES_CSV){rides=window.RIDES_CSV.map(function(r){return{id:r[0],c:r[1],ci:+r[1].slice(1)-100,v:r[2],z:r[3],h:r[4],d:D.indexOf(r[5]),dist:r[6],fare:r[7]}})}
function tod(h){return h>=5&&h<=11?'morning':h>=12&&h<=16?'afternoon':h>=17&&h<=21?'evening':'night'}
/* overview */
var tot=rides.reduce(function(a,r){return a+r.fare},0);
$('ovk').innerHTML=[['Rides analysed',rides.length],['Revenue (₹)',tot],['Customers',new Set(rides.map(function(r){return r.c})).size],['Zones',Z.length],['Vehicle types',V.length]].map(function(k,i){return'<div class="card kpi" style="--k:var(--c'+i+')"><div class="v" data-n="'+k[1]+'">0</div><div class="l">'+k[0]+'</div></div>'}).join('');
var cur={};function count(el,to){var from=cur[el.id]||0,t0=performance.now(),f=el.dataset.f;cur[el.id]=to;(function s(t){var p=Math.min(1,(t-t0)/450),e=1-Math.pow(1-p,3),v=from+(to-from)*e;el.textContent=(f==='r'?'₹':'')+(f==='d'?v.toFixed(1)+' km':f==='f'?v.toFixed(1):fmt(v));if(p<1)requestAnimationFrame(s)})(t0)}
document.querySelectorAll('#ovk .v').forEach(function(e,i){e.id='o'+i;count(e,+e.dataset.n)});
var ST=[['Collect','Obtain a suitable open dataset (e.g. NYC TLC or Kaggle ride-hailing records) with ride IDs, timestamps, locations, distance and fare.'],['Clean','Handle missing, duplicate, inconsistent and invalid records with Python and Pandas.'],['Engineer','Create customer-level and time-based features: frequency, average fare, hour, day, peak flags.'],['Explore','Python EDA of demand, distance, fares, vehicle types and locations.'],['Query','SQL aggregations generate KPIs: ride counts, revenue, averages and grouped analysis.'],['Segment','K-Means clusters customers by behaviour; quality checked with silhouette analysis.'],['Visualise','Power BI dashboard presents KPIs, trends, segments and filters.'],['Evaluate','Test KPI accuracy, clustering quality and dashboard behaviour; document limitations.']];
$('steps').innerHTML=ST.map(function(s,i){return'<button class="step" data-i="'+i+'" type="button">'+(i+1)+'. '+s[0]+'</button>'}).join('');
function step(i){document.querySelectorAll('.step').forEach(function(b,j){b.classList.toggle('on',i===j)});$('stepd').innerHTML='<div class="fi"><b>'+ST[i][0]+'</b><br>'+ST[i][1]+'</div>'}
$('steps').onclick=function(e){if(e.target.dataset.i!=null)step(+e.target.dataset.i)};step(0);
/* filters */
var S={v:'all',z:'all',t:'all'};
$('fz').innerHTML='<option value="all">All zones</option>'+Z.map(function(z){return'<option>'+z+'</option>'}).join('');
function filt(){return rides.filter(function(r){return(S.v==='all'||r.v===S.v)&&(S.z==='all'||r.z===S.z)&&(S.t==='all'||tod(r.h)===S.t)})}
function setF(k,v){S[k]=S[k]===v?'all':v;$('fz').value=S.z;$('ft').value=S.t;render()}
$('fz').onchange=function(){S.z=this.value;render()};$('ft').onchange=function(){S.t=this.value;render()};
$('reset').onclick=function(){S={v:'all',z:'all',t:'all'};$('fz').value='all';$('ft').value='all';render()};
$('vchips').onclick=function(e){if(e.target.dataset.v)setF('v',e.target.dataset.v)};
/* charts */
function bars(el,labels,vals,col,o){o=o||{};var n=labels.length,mx=Math.max.apply(null,vals.concat([1])),s;
if(o.h){s='<svg viewBox="0 0 400 '+(n*30+8)+'">';labels.forEach(function(l,i){var w=vals[i]/mx*220,d=o.sel&&o.sel!=='all'&&o.sel!==l?.3:1;s+='<text x="0" y="'+(i*30+20)+'">'+l+'</text><rect class="hit hz" style="animation-delay:'+i*70+'ms" data-k="'+l+'" data-t="'+l+': '+fmt(vals[i])+' rides" x="100" y="'+(i*30+6)+'" width="'+Math.max(w,2)+'" height="20" rx="5" fill="var('+col+')" opacity="'+d+'"/><text x="'+(106+w)+'" y="'+(i*30+20)+'">'+fmt(vals[i])+'</text>'})}
else{var bw=380/n;s='<svg viewBox="0 0 400 180">';labels.forEach(function(l,i){var h=vals[i]/mx*130,x=10+i*bw,d=o.sel&&o.sel!=='all'&&o.sel!==String(l)?.3:1;s+='<rect class="hit" style="animation-delay:'+i*25+'ms" data-k="'+l+'" data-t="'+(o.tl?o.tl(l):l)+': '+(o.f?o.f(vals[i]):fmt(vals[i]))+'" x="'+(x+1)+'" y="'+(145-h)+'" width="'+(bw-3)+'" height="'+Math.max(h,1)+'" rx="3" fill="var('+col+')" opacity="'+d+'"/>';if(n<=8||i%3===0)s+='<text x="'+(x+bw/2)+'" y="166" text-anchor="middle">'+l+'</text>'})}
el.innerHTML=s+'</svg>';el.onclick=function(e){var k=e.target.dataset&&e.target.dataset.k;if(k!=null&&o.click)o.click(k)}}
function donut(f){var cnt=V.map(function(v){return f.filter(function(r){return r.v===v}).length}),t=cnt.reduce(function(a,b){return a+b},0)||1,C=2*Math.PI*60,off=0,s='<svg viewBox="0 0 160 160"><g transform="rotate(-90 80 80)">';
V.forEach(function(v,i){var L=cnt[i]/t*C,d=S.v!=='all'&&S.v!==v?.3:1;s+='<circle class="hit dn" data-k="'+v+'" data-t="'+v+': '+fmt(cnt[i])+' ('+(cnt[i]/t*100).toFixed(1)+'%)" cx="80" cy="80" r="60" fill="none" stroke="var('+VC[v]+')" stroke-width="26" stroke-dasharray="'+L+' '+(C-L)+'" stroke-dashoffset="'+(-off)+'" opacity="'+d+'"/>';off+=L});
$('c3').innerHTML=s+'</g><text x="80" y="86" text-anchor="middle" style="font-size:20px;font-weight:700;fill:var(--tx)">'+fmt(f.length)+'</text></svg>';
$('c3').onclick=function(e){if(e.target.dataset.k)setF('v',e.target.dataset.k)}}
function heat(f){var g=D.map(function(){return new Array(24).fill(0)}),mx=1;f.forEach(function(r){mx=Math.max(mx,++g[r.d][r.h])});var w=370/24,s='<svg viewBox="0 0 400 160">';
D.forEach(function(d,y){s+='<text x="0" y="'+(y*20+16)+'">'+d+'</text>';g[y].forEach(function(c,x){s+='<rect class="cell" style="animation-delay:'+(x*18+y*35)+'ms" data-t="'+d+' '+x+':00 · '+c+' rides" x="'+(30+x*w)+'" y="'+(y*20+3)+'" width="'+(w-2)+'" height="17" rx="3" fill="var(--ac)" opacity="'+(.08+.92*c/mx)+'"/>'})});
for(var x=0;x<24;x+=3)s+='<text x="'+(30+x*w+w/2)+'" y="156" text-anchor="middle">'+x+'h</text>';$('hm').innerHTML=s+'</svg>'}
function render(){var f=filt(),rev=0,dist=0,cs={};f.forEach(function(r){rev+=r.fare;dist+=r.dist;cs[r.ci]=1});
$('vchips').innerHTML='<span class="note">Vehicle:</span><button class="chip'+(S.v==='all'?' on':'')+'" data-v="'+S.v+'" type="button" style="display:'+(S.v==='all'?'':'none')+'">All</button>'+V.map(function(v){return'<button class="chip'+(S.v===v?' on':'')+'" data-v="'+v+'" type="button">'+v+'</button>'}).join('');
$('act').innerHTML=['v','z','t'].filter(function(k){return S[k]!=='all'}).map(function(k){return'<span class="pill">'+S[k]+'</span>'}).join('');
var K=[['Total rides',f.length,''],['Revenue',rev,'r'],['Avg fare',f.length?rev/f.length:0,'f'],['Avg distance',f.length?dist/f.length:0,'d'],['Active customers',Object.keys(cs).length,'']];
if(!$('kp0')){$('kpis').innerHTML=K.map(function(k,i){return'<div class="card kpi" style="--k:var(--c'+i+')"><div class="v" id="kp'+i+'" data-f="'+k[2]+'">0</div><div class="l">'+k[0]+'</div></div>'}).join('')}
K.forEach(function(k,i){count($('kp'+i),k[1])});
var hr=new Array(24).fill(0),zn=Z.map(function(){return 0}),dr=D.map(function(){return 0});f.forEach(function(r){hr[r.h]++;zn[Z.indexOf(r.z)]++;dr[r.d]+=r.fare});
bars($('c1'),hr.map(function(_,i){return i}),hr,'--c0',{tl:function(l){return l+':00'}});bars($('c2'),Z,zn,'--c1',{h:1,sel:S.z,click:function(k){setF('z',k)}});
bars($('c4'),D,dr,'--c4',{f:function(v){return'₹'+fmt(v)}});donut(f);heat(f);
$('leg').innerHTML=V.map(function(v){return'<span class="note"><span style="color:var('+VC[v]+')">●</span> '+v+'</span>'}).join(' ')}
/* kmeans */
var m0={};rides.forEach(function(r){var o=m0[r.ci]||(m0[r.ci]={n:0,f:0});o.n++;o.f+=r.fare});
var pts=Object.keys(m0).map(function(k){return{id:'C'+(100+ +k),n:m0[k].n,f:m0[k].f/m0[k].n}});
var nn=pts.map(function(p){return p.n}),ff=pts.map(function(p){return p.f}),n0=Math.min.apply(null,nn),n1=Math.max.apply(null,nn),f0=Math.min.apply(null,ff),f1=Math.max.apply(null,ff);
pts.forEach(function(p){p.x=(p.n-n0)/(n1-n0||1);p.y=(p.f-f0)/(f1-f0||1)});
function d2(a,b){return(a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y)}
function km1(k,seed){var r=rng(seed),cen=[pts[Math.floor(r()*pts.length)]],lab=[];
while(cen.length<k){var ds=pts.map(function(p){return Math.min.apply(null,cen.map(function(c){return d2(p,c)}))}),s=ds.reduce(function(a,b){return a+b},0),t=r()*s,j=0;for(;j<ds.length-1;j++){t-=ds[j];if(t<=0)break}cen.push(pts[j])}
cen=cen.map(function(c){return{x:c.x,y:c.y}});
for(var it=0;it<30;it++){lab=pts.map(function(p){var b=0,bd=1e9;cen.forEach(function(c,i){var d=d2(p,c);if(d<bd){bd=d;b=i}});return b});
cen=cen.map(function(c,i){var m=pts.filter(function(_,j){return lab[j]===i});return m.length?{x:m.reduce(function(a,p){return a+p.x},0)/m.length,y:m.reduce(function(a,p){return a+p.y},0)/m.length}:c})}
var sil=0;pts.forEach(function(p,j){var sm=new Array(k).fill(0),ct=new Array(k).fill(0);pts.forEach(function(q,l){if(l!==j){sm[lab[l]]+=Math.sqrt(d2(p,q));ct[lab[l]]++}});var a=ct[lab[j]]?sm[lab[j]]/ct[lab[j]]:0,b=1e9;for(var i=0;i<k;i++)if(i!==lab[j]&&ct[i])b=Math.min(b,sm[i]/ct[i]);sil+=b===1e9?0:(b-a)/(Math.max(a,b)||1)});
var iner=0;pts.forEach(function(p,j){iner+=d2(p,cen[lab[j]])});return{lab:lab,sil:sil/pts.length,inertia:iner}}
function km(k,seed){var best=null;for(var t=0;t<10;t++){var m=km1(k,seed+t*7919);if(!best||m.inertia<best.inertia)best=m}return best}
var seed=7,iso=-1;
function seg(){var k=+$('k').value,m=km(k,seed);$('kv').textContent=k;if(iso>=k)iso=-1;
var s='<svg viewBox="0 0 400 280"><line x1="40" y1="250" x2="392" y2="250" stroke="var(--bd)"/><line x1="40" y1="8" x2="40" y2="250" stroke="var(--bd)"/><text x="216" y="274" text-anchor="middle">Rides per customer →</text><text x="12" y="130" transform="rotate(-90 12 130)" text-anchor="middle">Avg fare →</text>';
pts.forEach(function(p,j){var on=iso<0||iso===m.lab[j];s+='<circle class="hit pt" style="animation-delay:'+j*5+'ms" data-t="'+p.id+' · '+p.n+' rides · ₹'+p.f.toFixed(0)+' avg" cx="'+(46+p.x*338)+'" cy="'+(244-p.y*228)+'" r="'+(on?5.5:3)+'" fill="var(--c'+m.lab[j]+')" opacity="'+(on?.85:.2)+'"/>'});
$('sc').innerHTML=s+'</svg>';
var t='<tr><th>Cluster</th><th>Customers</th><th>Avg rides</th><th>Avg fare</th></tr>',lg='';
for(var i=0;i<k;i++){var g=pts.filter(function(_,j){return m.lab[j]===i});if(!g.length)continue;
t+='<tr><td><span style="color:var(--c'+i+')">●</span> Cluster '+(i+1)+'</td><td>'+g.length+'</td><td>'+(g.reduce(function(a,p){return a+p.n},0)/g.length).toFixed(1)+'</td><td>₹'+fmt(g.reduce(function(a,p){return a+p.f},0)/g.length)+'</td></tr>';
lg+='<button class="chip'+(iso===i?' on':'')+'" data-i="'+i+'" type="button"><span style="color:var(--c'+i+')">●</span> Cluster '+(i+1)+'</button>'}
$('ct').innerHTML=t;$('sleg').innerHTML=lg;$('met').textContent='Silhouette score: '+m.sil.toFixed(3)+' (higher means better-separated clusters)'}
$('k').oninput=seg;$('rerun').onclick=function(){seed=Math.floor(Math.random()*1e6);seg()};
$('sleg').onclick=function(e){var b=e.target.closest('.chip');if(b){var i=+b.dataset.i;iso=iso===i?-1:i;seg()}};
$('elbow').onclick=function(){var v=[2,3,4,5].map(function(k){return km(k,seed).sil});bars($('elb'),['k=2','k=3','k=4','k=5'],v.map(function(x){return Math.max(x,0)}),'--c2',{f:function(x){return x.toFixed(3)}});$('elb').insertAdjacentHTML('afterbegin','<h3 style="margin-top:14px">Silhouette by k</h3>')};
/* explorer */
var sk='id',sd=1,pgn=0,PS=10;
function table(){var q=$('q').value.toLowerCase(),f=filt().filter(function(r){return!q||(r.id+r.v+r.z+r.c).toLowerCase().indexOf(q)>=0});
f.sort(function(a,b){return(a[sk]>b[sk]?1:a[sk]<b[sk]?-1:0)*sd});var pages=Math.max(1,Math.ceil(f.length/PS));pgn=Math.min(pgn,pages-1);
var cols=[['id','Ride'],['c','Customer'],['v','Vehicle'],['z','Zone'],['h','Hour'],['dist','Km'],['fare','Fare ₹']];
$('tb').innerHTML='<tr>'+cols.map(function(c){return'<th data-k="'+c[0]+'">'+c[1]+(sk===c[0]?(sd>0?' ▲':' ▼'):'')+'</th>'}).join('')+'</tr>'+f.slice(pgn*PS,pgn*PS+PS).map(function(r){return'<tr>'+cols.map(function(c){return'<td>'+r[c[0]]+'</td>'}).join('')+'</tr>'}).join('');
$('cnt').textContent=fmt(f.length)+' records';$('pg').textContent='Page '+(pgn+1)+' of '+pages;$('pv').disabled=pgn===0;$('nx').disabled=pgn>=pages-1}
$('tb').onclick=function(e){var k=e.target.dataset.k;if(k){sd=sk===k?-sd:1;sk=k;table()}};
$('q').oninput=function(){pgn=0;table()};$('pv').onclick=function(){pgn--;table()};$('nx').onclick=function(){pgn++;table()};
/* SQL lab */
function grp(key,fn){var m={};rides.forEach(function(r){var k=key(r);(m[k]=m[k]||[]).push(r)});return Object.keys(m).map(function(k){return fn(k,m[k])})}
var sum=function(a,f){return a.reduce(function(s,r){return s+r[f]},0)};
var Q=[{n:'Revenue by vehicle',s:'SELECT vehicle, COUNT(*) AS rides, SUM(fare) AS revenue\nFROM rides\nGROUP BY vehicle\nORDER BY revenue DESC;',r:function(){return[['vehicle','rides','revenue'],grp(function(r){return r.v},function(k,a){return[k,a.length,sum(a,'fare')]}).sort(function(a,b){return b[2]-a[2]})]}},
{n:'Peak hours',s:'SELECT hour, COUNT(*) AS rides\nFROM rides\nGROUP BY hour\nORDER BY rides DESC\nLIMIT 5;',r:function(){return[['hour','rides'],grp(function(r){return r.h},function(k,a){return[k+':00',a.length]}).sort(function(a,b){return b[1]-a[1]}).slice(0,5)]}},
{n:'Avg fare by zone',s:'SELECT zone, ROUND(AVG(fare),1) AS avg_fare, ROUND(AVG(distance),1) AS avg_km\nFROM rides\nGROUP BY zone\nORDER BY avg_fare DESC;',r:function(){return[['zone','avg_fare','avg_km'],grp(function(r){return r.z},function(k,a){return[k,(sum(a,'fare')/a.length).toFixed(1),(sum(a,'dist')/a.length).toFixed(1)]}).sort(function(a,b){return b[1]-a[1]})]}},
{n:'Top 5 customers',s:'SELECT customer_id, COUNT(*) AS rides, SUM(fare) AS spend\nFROM rides\nGROUP BY customer_id\nORDER BY spend DESC\nLIMIT 5;',r:function(){return[['customer_id','rides','spend'],grp(function(r){return r.c},function(k,a){return[k,a.length,sum(a,'fare')]}).sort(function(a,b){return b[2]-a[2]}).slice(0,5)]}}],qi=0;
$('qs').innerHTML=Q.map(function(q,i){return'<button class="chip" data-i="'+i+'" type="button">'+q.n+'</button>'}).join('');
function pq(i){qi=i;document.querySelectorAll('#qs .chip').forEach(function(b,j){b.classList.toggle('on',i===j)});$('qt').textContent=Q[i].s;$('qr').innerHTML=''}
$('qs').onclick=function(e){if(e.target.dataset.i)pq(+e.target.dataset.i)};
$('run').onclick=function(){var o=Q[qi].r();$('qr').innerHTML='<tr>'+o[0].map(function(c){return'<th>'+c+'</th>'}).join('')+'</tr>'+o[1].map(function(r){return'<tr>'+r.map(function(c){return'<td>'+(typeof c==='number'?fmt(c):c)+'</td>'}).join('')+'</tr>'}).join('')};pq(0);
/* team */
$('tm').innerHTML=[['Bhavishya Suwalakya','Data Analytics & AI/ML','Preprocessing, EDA, SQL, segmentation, dashboard, documentation'],['Ayush Kumar Parihar','Data Analytics & AI/ML','Data preprocessing, exploratory analysis'],['Abhishek Singh','Data Analytics & AI/ML','Dashboard development, documentation'],['Alok Singh','Data Analytics & AI/ML','SQL analytics, customer segmentation']].map(function(t){return'<div class="card"><div class="av">'+t[0].charAt(0)+'</div><b>'+t[0]+'</b><div class="note" style="margin:2px 0 8px">'+t[1]+'</div>'+t[2]+'</div>'}).join('');
route();
})();
