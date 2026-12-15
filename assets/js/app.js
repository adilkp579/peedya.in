/*!
 * WebKit storefront  (assets/js/app.js)
 * Plain JavaScript, no build step. Data comes from Supabase (see assets/js/config.js).
 *
 * Contents
 *   1. Helpers, data model and Supabase client
 *   2. Account session + live data (auth, orders, products, categories)
 *   3. Navigation and page sections (hero, featured, categories, products, reviews, FAQ)
 *   4. Cart (localStorage) and product view
 *   5. Search, shop page, checkout (OTP) and profile
 *   6. Scroll animations and start-up
 */

document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG')t.style.visibility='hidden'},true);document.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.style.visibility==='hidden')t.style.visibility=''},true);
(function(){
var $=function(s,e){return(e||document).querySelector(s)},$$=function(s,e){return[].slice.call((e||document).querySelectorAll(s))};
var U=function(id,w){return/^(https?:|data:|\/|\.)/.test(id)?id:'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w='+(w||900)+'&q=80'};
var P=[];
var CATS=[];
var CFG=window.WK_CONFIG||{},CT=window.WK_CONTENT||{},sb=null;try{if(CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY&&window.supabase)sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY)}catch(e){}
var LD=!!sb;
try{var _d=JSON.parse(localStorage.getItem('wk_sb_cache')||'null');if(_d&&_d.p&&_d.p.length){P=_d.p;if(_d.c&&_d.c.length)CATS=_d.c}}catch(e){}
P=P.filter(function(p){return !p.h});
var fmt=function(n){return'₹'+n.toLocaleString('en-IN')};
var ic={cart:'<svg viewBox="0 0 24 24"><path d="M2.5 5.5h2.4l2 9h10.4l1-7.4 2-1.1"/><circle cx="9.4" cy="18.6" r="1.6"/><circle cx="14.8" cy="18.6" r="1.6"/></svg>',heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.6-9 9-9 9z"/></svg>',arrow:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'};
var stars=function(r,c){return'<div class="st">'+'★'.repeat(Math.round(r))+'<span style="color:#ddd">'+'★'.repeat(5-Math.round(r))+'</span><small>'+r+(c?' ('+c+')':'')+'</small></div>'};
var toast=function(t){var e=$('#ts');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('show')},2200)};
var store=function(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
var cart=store('wk_cart')||[],favs=store('wk_fav')||[];
var byId=function(id){return P.filter(function(p){return p.id==id})[0]};
var img=function(p,w){return'<img loading="lazy" decoding="async" src="'+U(p.i,w)+'" alt="'+p.n+'">'};
function cimg(p){var l=p.ims&&p.ims.length>1?p.ims.slice(0,6):null;if(!l)return img(p,640);return'<div class="ps">'+l.map(function(x,i){return'<img loading="lazy" decoding="async" src="'+U(x,640)+'" alt="'+p.n+'" draggable="false">'}).join('')+'</div><span class="pdt">'+l.map(function(x,i){return'<i'+(i?'':' class="on"')+'></i>'}).join('')+'</span>'}
document.addEventListener('scroll',function(e){var t=e.target;if(!t||!t.classList||!t.classList.contains('ps'))return;var i=Math.round(t.scrollLeft/(t.clientWidth||1)),d=t.nextElementSibling;if(d)[].forEach.call(d.children,function(x,k){x.classList.toggle('on',k==i)})},true);
function card(p,o){var so=p.s===false;return'<article class="card pc" data-open="'+p.id+'"><div class="pimg">'+cimg(p)+(so?'<span class="tag">SOLD OUT</span>':'')+'</div><div class="pinfo'+(so?' off':'')+'"><div class="pt"><b class="pnm">'+esc0(p.n)+'</b><button class="pcart cartb'+(cart.some(function(c){return c.id==p.id})?' in':'')+'" data-add="'+p.id+'"'+(so?' disabled':'')+' aria-label="Add to cart">'+ic.cart+'</button></div><div class="pp"><strong>'+fmt(p.p)+'</strong>'+(p.o?'<s>'+fmt(p.o)+'</s>':'')+'<i class="prt">\u2605 '+(Math.round(p.r*10)/10)+'</i></div></div></article>'}
/* nav */
var hd=$('#hd');
var scT=0;function onScroll(){hd.classList.toggle('sc',scrollY>30);hd.classList.toggle('top',scrollY<=30);if(!scT)scT=requestAnimationFrame(function(){scT=0;document.documentElement.style.setProperty('--p',Math.min(1,Math.max(0,(scrollY-14)/26)).toFixed(3));var hs=$('.hm-s');if(hs)hs.classList.toggle('stuck',hs.getBoundingClientRect().top<=0.5)})}
addEventListener('scroll',onScroll,{passive:true});onScroll();
/* slider under Featured Picks: up to 10 photos, each with its own text and link, rotating */
var SL5=[],hsx=0,hsTm,hsJ='';
try{var _h=JSON.parse(localStorage.getItem('wk_sb_cache')||'null');if(_h&&_h.h&&_h.h.length)SL5=_h.h}catch(e){}
function buildSlider(){var s=$('#slider');if(!s)return;var j=JSON.stringify(SL5);s.hidden=!SL5.length;if(j===hsJ)return;hsJ=j;if(hsx>=SL5.length)hsx=0;
$('#bslider').innerHTML=SL5.map(function(x,i){var ls=String(x.title||'').split('|');return'<a href="#" class="bs'+(i==hsx?' on':'')+(x.tag||x.title?'':' nt')+'" data-bl="'+i+'"><img src="'+U(x.img,1600)+'" alt="" '+(i?'loading="lazy"':'')+'>'+(x.tag||x.title?'<div class="bt">'+(x.tag?'<small>'+esc0(x.tag)+'</small>':'')+(x.title?'<b>'+ls.map(esc0).join('<br>')+'</b>':'')+'</div>':'')+'</a>'}).join('');
$('#bdots').innerHTML=SL5.length>1?SL5.map(function(x,i){return'<button data-hs="'+i+'" class="'+(i==hsx?'on':'')+'" aria-label="Slide '+(i+1)+'"></button>'}).join(''):'';sauto()}
function sshow(i){hsx=(i+SL5.length)%SL5.length;$$('.bs').forEach(function(e,k){e.classList.toggle('on',k==hsx)});$$('#bdots button').forEach(function(e,k){e.classList.toggle('on',k==hsx)})}
function sauto(){clearInterval(hsTm);if(SL5.length>1)hsTm=setInterval(function(){if(!document.hidden)sshow(hsx+1)},5000)}
var BN=[],bnJ='';
try{var _b=JSON.parse(localStorage.getItem('wk_sb_cache')||'null');if(_b&&_b.b)BN=_b.b}catch(e){}
var CPK=['kitchen','fashion','home','beauty','accessories','gadgets'],CBN={},CSL={};
var BR=[],BRC=[],BRB=[],BRV=null,BRF='all',BRD=false;try{var _cc=JSON.parse(localStorage.getItem('wk_sb_cache')||'null');if(_cc){CBN=_cc.cb||{};CSL=_cc.ch||{}}}catch(e){}
function grp(l){var o={};l.forEach(function(x){if(x.pg)(o[x.pg]=o[x.pg]||[]).push(x)});return o}
function buildPromo(){var c=$('#promo');if(!c)return;var j=JSON.stringify(BN);c.hidden=!BN.length;if(j===bnJ)return;bnJ=j;c.innerHTML=BN.map(function(b,i){return'<a href="#" data-pb="'+i+'"><img src="'+U(b.img,900)+'" alt="" loading="lazy"></a>'}).join('')}
function goBanner(b){var t=b.t,v=b.v;if(t=='category')openShop(v);else if(t=='tab')setF(v,true);else if(t=='product')location.hash='p-'+v;else if(t=='shop')openShop('All');else if(t=='url'){if(/^https?:\/\//.test(v))window.open(v,'_blank','noopener');else if(/^(#|\/(?![\/\\]))/.test(v))location.href=v}}
/* featured / best / categories */


var esc0=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};var cnt=function(c){return P.filter(function(p){return p.c==c}).length};

/* filter */
var cur='All',fl=$('#flt'),pill=null,TABS=[],ALL_LBL='All';
try{var _t=JSON.parse(localStorage.getItem('wk_sb_cache')||'null');if(_t&&_t.t)TABS=_t.t;if(_t&&_t.al)ALL_LBL=_t.al}catch(e){}
function buildTabs(){if(cur!='All'&&TABS.indexOf(cur)<0)cur='All';fl.innerHTML='<span class="pill"></span>'+['All'].concat(TABS).map(function(c){return'<button data-f="'+esc0(c)+'"'+(c==cur?' class="on"':'')+'>'+esc0(c=='All'?ALL_LBL:c)+'</button>'}).join('');pill=$('.pill',fl);var fs=$('#fshop');if(fs)fs.innerHTML=TABS.map(function(c){return'<li><a href="#" data-f="'+esc0(c)+'">'+esc0(c)+'</a></li>'}).join('')+'<li><a href="#best">Best Sellers</a></li><li><a href="#" data-f="All">New Arrivals</a></li>';mp()}
function mp(){var b=$('button.on',fl);if(b&&pill){pill.style.left=b.offsetLeft+'px';pill.style.width=b.offsetWidth+'px'}}
var SK='<div class="sk"></div><div class="sk"></div><div class="sk"></div>';
function emptyNote(){return LD&&!P.length?SK:'<p class="note0">'+(sb?'No products here yet. Please check back soon.':'The store is not connected yet. Add your Supabase keys in assets/js/config.js.')+'</p>'}
function render(){var l=P.filter(function(p){return p.ex!==false&&(cur=='All'?p.ia!==false:p.g==cur)}).sort(byPos('pe'));$('#pgrid').innerHTML=l.length?l.map(function(p){return card(p)}).join(''):emptyNote();obs()}
function setF(c,go){if(c==cur&&!go)return;cur=c;$$('button',fl).forEach(function(b){b.classList.toggle('on',b.dataset.f==c)});mp();var g=$('#pgrid');g.classList.add('out');setTimeout(function(){render();g.classList.remove('out')},250);if(go)goTo('products')}
function goTo(id){var e=$('#'+id);scrollTo({top:e.getBoundingClientRect().top+scrollY-(id=='products'?60:0),behavior:'smooth'})}
document.addEventListener('click',function(e){
var th=e.target.closest('[data-th]');if(th){$('#pimg').src=U(th.dataset.th,1200);$$('.thumbs img').forEach(function(x){x.classList.toggle('on',x==th)});return}
var pb=e.target.closest('[data-pb]');if(pb){e.preventDefault();goBanner(BN[+pb.dataset.pb]);return}
var hd=e.target.closest('[data-hs]');if(hd){sshow(+hd.dataset.hs);sauto();return}
var bl=e.target.closest('[data-bl]');if(bl){e.preventDefault();var sl=SL5[+bl.dataset.bl];goBanner({t:sl.t,v:sl.v});return}
var ct=e.target.closest('[data-cat]');if(ct){openShop(ct.dataset.cat);return}
var f=e.target.closest('[data-f]');if(f){e.preventDefault();setF(f.dataset.f,!f.closest('#flt'));return}
var s=e.target.closest('[data-shop]');if(s){e.preventDefault();openShop('All');return}
var tb=e.target.closest('[data-tb]');if(tb){spPanel(tb.dataset.tb);return}
var sc=e.target.closest('[data-sc]');if(sc){SC=sc.dataset.sc;spPanel();rspg();$('#sp').scrollTop=0;return}
var sp=e.target.closest('[data-sp]');if(sp){SP=sp.dataset.sp;spPanel();rspg();$('#sp').scrollTop=0;return}
if(e.target.closest('[data-clr]')){SC='All';SP='all';rspg();return}
if(!e.target.closest('#stm'))spPanel();
if(e.target.closest('header a[href^="#"]')&&$('#sp').classList.contains('open'))closeAll();
var fv=e.target.closest('[data-fav]');if(fv){e.stopPropagation();var id=+fv.dataset.fav,k=favs.indexOf(id);k>-1?favs.splice(k,1):favs.push(id);store('wk_fav',favs);$$('[data-fav="'+id+'"]').forEach(function(b){b.classList.toggle('on',k<0)});toast(k<0?'Added to favorites':'Removed from favorites');return}
var a=e.target.closest('[data-add]');if(a){e.stopPropagation();var pq=byId(+a.dataset.add);if(pq&&hasVar(pq)){toast('Choose '+(pq.sz&&pq.sz.length?'a size':'a colour')+' first');location.hash='#p-'+pq.id;return}if(pq&&cart.some(function(c){return c.id==pq.id})){toast(pq.n+' is already in your cart');return}add(+a.dataset.add,1);a.classList.add('done');setTimeout(function(){a.classList.remove('done')},1300);return}
var by=e.target.closest('[data-buy]');if(by){e.stopPropagation();var pb2=byId(+by.dataset.buy);if(pb2&&hasVar(pb2)){toast('Choose '+(pb2.sz&&pb2.sz.length?'a size':'a colour')+' first');location.hash='#p-'+pb2.id;return}add(+by.dataset.buy,1);open($('#dr'));return}
var o=e.target.closest('[data-open]');if(o){location.hash='p-'+o.dataset.open;return}
if(e.target.closest('[data-close]')||e.target.id=='ov')closeTop();
});
/* cart */
function save(){store('wk_cart',cart);drawCart()}
function payOpts(){var cod=true,onl=true;cart.forEach(function(c){var p=byId(c.id);if(!p)return;if(p.cod===false)cod=false;if(!p.onl)onl=false});return{cod:cod,onl:onl}}
function curPay(){var o=payOpts();if(CO.pay==='UPI / Card'&&o.onl)return CO.pay;if(CO.pay==='Cash on Delivery'&&o.cod)return CO.pay;return o.cod?'Cash on Delivery':o.onl?'UPI / Card':''}
function payLbl(){return curPay()==='UPI / Card'?'Pay now (UPI / Card)':'Pay on delivery'}
function placeLbl(t){var p=curPay();return p?(p==='UPI / Card'?'Pay & Place Order · ':'Place Order · ')+fmt(t.tot):'Cannot place this order'}
function payRow(title,sub,en,on,val){return'<div class="cod'+(on?' on':'')+(en?'':' off')+'" data-pay="'+val+'"><i></i><div><b>'+title+'</b><span>'+(en?sub:'Not available for the items in your cart')+'</span></div></div>'}
function payHtml(){var o=payOpts(),cur=curPay();if(!o.cod&&!o.onl)return'<div class="demo">Some items in your cart accept only Cash on Delivery and others only online payment, so they cannot be bought together. Please order them separately.</div>';return payRow('Cash on Delivery','Pay in cash when your order arrives'+(codFee()>0?' · extra '+fmt(codFee())+' for Cash on Delivery':''),o.cod,cur==='Cash on Delivery','Cash on Delivery')+(o.onl?payRow('UPI / Card','Pay online with UPI, debit card or credit card',true,cur==='UPI / Card','UPI / Card'):'')}
function payNote(p){var cf=p.cf>0&&p.cod!==false?' <small>(Cash on Delivery adds '+fmt(p.cf)+' per piece)</small>':'';if(p.cod!==false&&p.onl)return'<div class="paynote">Pay by Cash on Delivery or UPI / Card'+cf+'</div>';if(cf)return'<div class="paynote">Pay by Cash on Delivery'+cf+'</div>';if(p.cod===false&&p.onl)return'<div class="paynote warn">Cash on Delivery is not available for this product. Online payment (UPI / Card) only.</div>';return''}
/* calls to the Peedya API running on Cloudflare Workers (API_BASE in assets/js/config.js) */
function apiCall(path,body){var base=String((window.WK_CONFIG||{}).API_BASE||'').replace(/\/$/,'');if(!base)return Promise.reject(new Error('The payment service is not set up yet.'));
return sb.auth.getSession().then(function(x){var t=x&&x.data&&x.data.session?x.data.session.access_token:'';var h={'Content-Type':'application/json'};if(t)h.Authorization='Bearer '+t;return fetch(base+path,{method:'POST',headers:h,body:JSON.stringify(body)})}).then(function(r){return r.json().catch(function(){return{}}).then(function(d){if(!r.ok)throw new Error(d.error||'Something went wrong. Please try again.');return d})})}
function payOnline(t,a,ok,cancel){var fail=function(m){toast(m);cancel&&cancel()};
if(!sb||!(window.WK_CONFIG||{}).API_BASE)return fail('Online payment is not set up yet. Please contact support.');
var items=cart.map(function(c){return{id:c.id,q:c.q}});
apiCall('/create-order',{items:items}).then(function(d){if(!d||!d.order_id)throw new Error('create');return d}).then(function(d){
var go=function(){var rz=new Razorpay({key:d.key_id||(window.WK_CONFIG||{}).RAZORPAY_KEY,amount:d.amount,currency:d.currency,order_id:d.order_id,name:'Peedya',description:'Order payment',prefill:{name:a.name,email:a.email,contact:a.m1},theme:{color:'#111111'},
handler:function(p){apiCall('/verify-payment',{razorpay_order_id:p.razorpay_order_id,razorpay_payment_id:p.razorpay_payment_id,razorpay_signature:p.razorpay_signature}).then(function(v){if(!v||!v.success)throw new Error('verify');ok(p.razorpay_payment_id)}).catch(function(){fail('We could not verify your payment. If money was deducted, contact support with payment ID '+p.razorpay_payment_id)})},
modal:{ondismiss:function(){toast('Payment cancelled');cancel&&cancel()}}});
rz.on('payment.failed',function(x){toast((x&&x.error&&x.error.description)||'Payment failed. Please try again.')});rz.open()};
if(window.Razorpay)return go();var s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=go;s.onerror=function(){fail('Could not load the payment window. Check your internet.')};document.head.appendChild(s)}).catch(function(err){fail(err&&err.message&&err.message!=='create'?err.message:'Could not start the payment. Please try again.')})}
function ck(c){return c.id+'|'+(c.s||'')+'|'+(c.c||'')}
function hasVar(p){return !!((p.sz&&p.sz.length)||(p.col&&p.col.length))}
function vt(c){return(c.s?' · Size '+esc0(c.s):'')+(c.c?' · '+esc0(c.c):'')}
function varHtml(p){var h='';if(p.sz&&p.sz.length)h+='<div class="vsel"><b>Size</b><div class="vopts" id="vsz">'+p.sz.map(function(s){return'<button type="button" class="vo" data-vs="'+esc0(s)+'">'+esc0(s)+'</button>'}).join('')+'</div></div>';if(p.col&&p.col.length)h+='<div class="vsel"><b>Colour: <span id="vcn">Select</span></b><div class="vopts" id="vcl">'+p.col.map(function(c){return'<button type="button" class="vo vc" data-vc="'+esc0(c.n)+'" title="'+esc0(c.n)+'" aria-label="'+esc0(c.n)+'"><i style="background:'+c.h+'"></i></button>'}).join('')+'</div></div>';return h}
var cartTm;function cartAnim(){var b=$('#cb');if(!b)return;clearTimeout(cartTm);b.classList.remove('cart-go');void b.getBoundingClientRect();b.classList.add('cart-go');cartTm=setTimeout(function(){b.classList.remove('cart-go')},1950)}
function cartCount(n){var t=$('#cn'),x=n>99?'99+':String(n),l=x.length,fs=l>2?4.2:l>1?5.4:6.6;t.textContent=x;t.style.fontSize=fs+'px';t.setAttribute('y',(10.4+fs*.36).toFixed(2));$('#cb').classList.toggle('has',n>0)}
function add(id,q,s,c){var k=id+'|'+(s||'')+'|'+(c||''),it=cart.filter(function(x){return ck(x)==k})[0];it?it.q=Math.min(20,it.q+q):cart.push({id:id,q:q,s:s||'',c:c||''});save();cartAnim();toast(byId(id).n+' added to cart')}
function drawCart(){var n=0,t=0;cart=cart.filter(function(c){return byId(c.id)});
$('#ci').innerHTML=cart.length?cart.map(function(c){var p=byId(c.id);n+=c.q;t+=c.q*p.p;return'<div class="ci"><img src="'+U(p.i,200)+'" alt="'+p.n+'"><div><b>'+p.n+'</b><small>'+fmt(p.p)+vt(c)+'</small><div class="q"><button data-q="'+esc0(ck(c))+'" data-d="-1" aria-label="Decrease">−</button><span>'+c.q+'</span><button data-q="'+esc0(ck(c))+'" data-d="1" aria-label="Increase">+</button></div></div><div><b>'+fmt(p.p*c.q)+'</b><button class="rm" data-rm="'+esc0(ck(c))+'">Remove</button></div></div>'}).join(''):'<div class="empty">Your cart is empty.</div>';
cartCount(n);$('#sub').textContent=fmt(t);$$('.cartb').forEach(function(x){x.classList.toggle('in',cart.some(function(c){return c.id==x.dataset.add}))})}
$('#ci').onclick=function(e){var q=e.target.closest('[data-q]'),r=e.target.closest('[data-rm]');
if(q){var it=cart.filter(function(c){return ck(c)==q.dataset.q})[0];it.q=Math.min(20,it.q+ +q.dataset.d);if(it.q<1)cart=cart.filter(function(c){return c!=it});save()}
if(r){cart=cart.filter(function(c){return ck(c)!=r.dataset.rm});save()}};
$('#chk').onclick=function(){if(!cart.length)return toast('Add something to your cart first.');checkout()};
function open(el){var wasSp=$('#sp').classList.contains('open');closeAll(1);if(wasSp&&(el.id=='dr'||el.id=='so'||el.id=='chat'))$('#sp').classList.add('open');el.classList.add('open');if(!el.classList.contains('pv')&&el.id!='so')$('#ov').classList.add('open');document.body.classList.add('lock');if(el.id=='pp'&&location.hash!='#profile')history.replaceState(null,'',location.pathname+location.search+'#profile')}
function closeAll(keep){['dr','so','pv','co','pp','sp','chat','ov'].forEach(function(i){$('#'+i).classList.remove('open')});if(!keep){document.body.classList.remove('lock');if(/^#(p-|profile$)/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}}
$('#cb').onclick=function(){open($('#dr'))};
document.addEventListener('click',function(e){var pp=e.target.closest&&e.target.closest('[data-pwp]');if(!pp)return;var pop=$('.pwpop');pop&&pop.remove();pwAskClear();if(pp.dataset.pwp=='set'){PL={sent:false,m:'',otp:''};rpp();open($('#pp'));setTimeout(function(){var bx=$('#pwbox');if(bx){bx.scrollIntoView({behavior:'smooth',block:'center'});var f=$('#spw');f&&f.focus()}},350)}});
document.addEventListener('keydown',function(e){if(e.key=='Escape')closeTop();if(e.key=='Enter'&&e.target&&e.target.id){var go={ckm:'#co [data-act="send"]',ckw:'#co [data-act="pwgo"]',ckw2:'#co [data-act="pwgo"]',plm:'[data-pl="send"]',plw:'[data-pl="pwgo"]',plw2:'[data-pl="pwgo"]',plcn:'[data-pl="clogin"]',plcc:'[data-pl="clogin"]',spw:'[data-pl="pset"]',spw2:'[data-pl="pset"]'}[e.target.id];var bt=go&&$(go);if(bt){e.preventDefault();bt.click()}}});
/* product view */
var HL=['Quality-checked before dispatch','Secure packaging with tracked delivery','7-day easy returns'];
var PR=CT.productReviews||[];
var T={s:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',r:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0114-5M20 12a8 8 0 01-14 5"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',t:'<svg viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/></svg>',b:'<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="5"/><path d="M9 13l-2 8 5-3 5 3-2-8"/></svg>'};
function dd(n){var d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}
function relHtml(p){return P.filter(function(x){return x.c==p.c&&x.id!=p.id}).concat(P.filter(function(x){return x.c!=p.c}).sort(function(a,b){return b.r-a.r})).slice(0,3).map(function(x){return card(x)}).join('')}
function view(id){var p=byId(id);if(!p)return;var ims=p.ims&&p.ims.length?p.ims:[p.i];SPB=$('#sp').classList.contains('open')?1:($('#pv').classList.contains('open')?SPB:0);
$('#pvg').innerHTML='<div class="pi"><img id="pimg" src="'+U(ims[0],1200)+'" alt="'+p.n+'">'+(ims.length>1?'<div class="thumbs">'+ims.map(function(u,k){return'<img class="'+(k?'':'on')+'" data-th="'+esc0(u)+'" src="'+U(u,200)+'" alt="">'}).join('')+'</div>':'')+'</div><div><div class="crumb">Home / '+p.c+' / '+p.n+'</div><span class="cat">'+p.c+'</span><h2>'+p.n+'</h2><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">'+stars(p.r,p.rc)+'<span class="vp">✓ Verified Purchase reviews</span></div><div class="pr" style="margin-top:16px"><b>'+fmt(p.p)+'</b>'+(p.o?'<s>'+fmt(p.o)+'</s><span class="dsc">Save '+Math.round((1-p.p/p.o)*100)+'%</span>':'')+'</div><small style="color:var(--mut)">Inclusive of all taxes</small>'+varHtml(p)+payNote(p)+'<div class="pva" style="margin-top:18px"><div class="q" style="margin:0"><button id="qm" aria-label="Decrease">−</button><span id="qv">1</span><button id="qp" aria-label="Increase">+</button></div><button class="btn btn-d" id="pb" style="flex:1"'+(p.s===false?' disabled':'')+'>Buy Now</button><button class="btn btn-l" id="pa" aria-label="Add to cart" style="width:52px;padding:0"'+(p.s===false?' disabled':'')+'>'+ic.cart+'</button></div><div class="stk'+(p.s===false?' out':'')+'">'+(p.s===false?'Currently out of stock':(p.stk!=null&&p.stk<=5?'Only '+p.stk+' left in stock':'In stock · ready to ship'))+'</div><p class="desc">'+p.d+'</p><ul class="hls">'+HL.map(function(h){return'<li>'+h+'</li>'}).join('')+'</ul><div class="dl"><b>Estimated delivery:</b> '+dd(7)+' – '+dd(9)+'<br><span style="color:var(--mut)">'+(p.df>0?'Delivery charge '+fmt(p.df):'Free delivery on this product')+'</span></div><div class="tg"><div>'+T.s+'<span><b>Secure payments</b>Cash on Delivery, UPI / Card</span></div><div>'+T.r+'<span><b>7-day easy returns</b>No questions asked</span></div><div>'+T.t+'<span><b>Fast shipping</b>Tracked to your door</span></div><div>'+T.b+'<span><b>100% genuine</b>Quality checked</span></div></div></div>';
var rh=relHtml(p);$('#rel').innerHTML='<div class="tr"><div><b>10K+</b><span>Happy customers</span></div><div><b>4.9/5</b><span>Average rating</span></div><div><b>100%</b><span>Genuine products</span></div><div><b>7 days</b><span>Easy returns</span></div></div>'+(PR.length?'<h3>Customer reviews</h3><div class="rvw">'+PR.map(function(v){return'<div class="rc">'+stars(v[2],0)+'<p>“'+v[1]+'”</p><div class="who"><div class="av">'+v[0][0]+'</div><div><b>'+v[0]+'</b><span class="vp">✓ Verified Purchase</span></div></div></div>'}).join('')+'</div>':'')+(rh?'<h3>You may also like</h3><div class="grid hs">'+rh+'</div>':'');
var q=1,qv=$('#qv');$('#qm').onclick=function(){q=Math.max(1,q-1);qv.textContent=q};$('#qp').onclick=function(){q=Math.min(p.stk!=null?Math.max(1,Math.min(20,p.stk)):20,q+1);qv.textContent=q};
var vs='',vc='';
if($('#vsz'))$('#vsz').onclick=function(e){var b=e.target.closest('[data-vs]');if(!b)return;vs=b.dataset.vs;$$('#vsz .vo').forEach(function(x){x.classList.toggle('on',x==b)})};
if($('#vcl'))$('#vcl').onclick=function(e){var b=e.target.closest('[data-vc]');if(!b)return;vc=b.dataset.vc;$$('#vcl .vo').forEach(function(x){x.classList.toggle('on',x==b)});$('#vcn').textContent=vc};
function okv(){if(p.sz&&p.sz.length&&!vs){toast('Please choose a size');return false}if(p.col&&p.col.length&&!vc){toast('Please choose a colour');return false}return true}
$('#pa').onclick=function(){if(okv())add(p.id,q,vs,vc)};$('#pb').onclick=function(){if(!okv())return;add(p.id,q,vs,vc);location.hash='';open($('#dr'))};
open($('#pv'));$('#pv').scrollTop=0}
$('#pvx').onclick=function(){var b=SPB;SPB=0;closeAll();if(/^#p-/.test(location.hash))history.back();if(b)open($('#sp'))};
function route(){var m=/^#p-(\d+)$/.exec(location.hash);m?(recView(+m[1]),trackView(+m[1]),view(+m[1])):($('#pv').classList.contains('open')&&closeAll(1),$('#pv').classList.remove('open'),!$('#dr').classList.contains('open')&&!$('#so').classList.contains('open')&&!$('#sp').classList.contains('open')&&document.body.classList.remove('lock'))}
addEventListener('hashchange',route);
/* search */
$('#sb').onclick=function(){open($('#so'));$('#si').value='';sr('');setTimeout(function(){$('#si').focus()},300)};
function sr(v){var q=v.trim().toLowerCase().split(/\s+/).filter(Boolean),l;
if(!q.length)l=P.slice(0,3);else{var hit=function(h,t){return h.indexOf(t)>-1||(t.length>3&&t.slice(-1)=='s'&&h.indexOf(t.slice(0,-1))>-1)};
l=P.map(function(p){var nm=(p.n||'').toLowerCase(),hay=(nm+' '+(p.c||'')+' '+(p.g||'')+' '+(p.d||'')+' '+(p.col||[]).map(function(c){return c.n}).join(' ')+' '+(p.sz||[]).join(' ')).toLowerCase(),s=0;
for(var i=0;i<q.length;i++){if(!hit(hay,q[i]))return null;s+=hit(nm,q[i])?3:hit((p.c||'').toLowerCase(),q[i])?2:1}return{p:p,s:s}}).filter(Boolean).sort(function(a,b){return b.s-a.s}).map(function(x){return x.p})}
$('#sr').innerHTML=l.length?l.map(function(p){return card(p)}).join(''):'<p style="color:var(--mut);font-size:18px">No products found.</p>'}
$('#si').oninput=function(){sr(this.value)};
/* reviews */
var R=CT.reviews||[];$('#reviews').hidden=!R.length;
var ri=0,paused=false,RN=R.length,ICO='<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.6-9 9-9 9z"/></svg><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/></svg><svg viewBox="0 0 24 24"><path d="M21 3L3 10l7 3 3 7z"/><path d="M21 3L10 13"/></svg>';
$('#rcards').innerHTML=R.map(function(r){return'<div class="rk"><div class="rh"><span class="qm2">\u201C</span><div class="av">'+r[0][0]+'</div><div><b>'+r[0]+'</b><small>Verified Purchase</small></div></div><div class="stz">'+'\u2605'.repeat(r[2])+'</div><p>'+r[1]+'</p><div class="rf">'+ICO+'</div></div>'}).join('');
function setR(){$$('.rk').forEach(function(el,i){var d=(i-ri+RN)%RN;el.className='rk'+(d==0?' c':d==1?' r':d==RN-1?' l':'')})}
function slide(d){ri=(ri+d+RN)%RN;setR()}
setR();
$('#rn').onclick=function(){slide(1)};$('#rp').onclick=function(){slide(-1)};
var rs=$('#rst'),tx=0;rs.onmouseenter=function(){paused=true};rs.onmouseleave=function(){paused=false};
rs.addEventListener('touchstart',function(e){paused=true;tx=e.touches[0].clientX},{passive:true});
rs.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>40)slide(d<0?1:-1);setTimeout(function(){paused=false},4000)},{passive:true});
setInterval(function(){if(!paused&&!document.hidden)slide(1)},4500);
/* faq */
var Q=CT.faq||[];
$('#fqs').innerHTML=Q.map(function(q,i){return'<div class="fq rv" data-a="up" style="--d:'+i*.06+'s"><button aria-expanded="false">'+q[0]+ic.plus+'</button><div class="fa"><p>'+q[1]+'</p></div></div>'}).join('');
$('#fqs').onclick=function(e){var b=e.target.closest('button');if(!b)return;var it=b.parentNode,o=it.classList.contains('open');$$('.fq',this).forEach(function(x){x.classList.remove('open');$('.fa',x).style.maxHeight=0;$('button',x).setAttribute('aria-expanded','false')});if(!o){it.classList.add('open');var a=$('.fa',it);a.style.maxHeight=a.scrollHeight+'px';b.setAttribute('aria-expanded','true')}};
/* subscribe */
function subm(){var v=$('#mob').value.replace(/[\s-]/g,''),m=$('#msg');m.className='msg';void m.offsetWidth;
var d=v.length>10?v.replace(/^(?:\+91|91|0)/,''):v;
if(!/^[6-9]\d{9}$/.test(d)){m.className='msg err';m.textContent='Please enter a valid 10-digit Indian mobile number.';return}
if(!sb){m.className='msg err';m.textContent='Subscriptions are not available right now. Please try again later.';return}
var b=$('#sbt');b.disabled=true;
sb.from('subscribers').upsert({mobile:d},{onConflict:'mobile',ignoreDuplicates:true}).then(function(r){b.disabled=false;if(r.error){m.className='msg err';m.textContent='Could not subscribe. Please try again.';return}m.className='msg ok';m.textContent='\ud83c\udf89 You\'re subscribed! Watch out for exciting updates.';$('#mob').value=''})}
$('#sbt').onclick=subm;$('#mob').onkeydown=function(e){if(e.key=='Enter')subm()};
/* featured auto-rotate */
function autoRot(ft){var fpz=false,fid;
function fhold(){fpz=true;clearTimeout(fid);fid=setTimeout(function(){fpz=false},4500)}
['touchstart','wheel','pointerdown','keydown'].forEach(function(ev){ft.addEventListener(ev,fhold,{passive:true})});
ft.addEventListener('mouseenter',function(){fpz=true;clearTimeout(fid)});ft.addEventListener('mouseleave',fhold);
setInterval(function(){if(fpz||document.hidden)return;var rc=ft.getBoundingClientRect();if(rc.bottom<0||rc.top>innerHeight)return;var c=$('.card',ft);if(!c)return;var w=c.offsetWidth+(parseFloat(getComputedStyle(ft).columnGap)||0);if(ft.scrollLeft+ft.clientWidth>=ft.scrollWidth-8)ft.scrollTo({left:0,behavior:'smooth'});else ft.scrollBy({left:w,behavior:'smooth'})},3200)}
autoRot($('#fyg'));autoRot($('#bgd'));
/* shop page */
var SC='All',SP='all',SPB=0,SPR=[['all','Any price',0,1e12],['0-99','\u20B90 \u2013 99',0,100],['100-300','\u20B9100 \u2013 300',100,301],['301-500','\u20B9301 \u2013 500',301,501],['501-1000','\u20B9501 \u2013 1,000',501,1001],['1001-2000','\u20B91,001 \u2013 2,000',1001,2001],['2001+','Above \u20B92,000',2001,1e12]],SCATS=['All','Electronics','Kitchen','Fashion','Accessories','Footwear','Books','Beauty'];
function rspg(){var r=SPR.filter(function(x){return x[0]==SP})[0]||SPR[0],l=P.filter(function(p){return(SC=='All'||p.c==SC)&&p.p>=r[2]&&p.p<r[3]}).sort(byPos('ps'));spLabels();$('#spn').textContent=l.length+' product'+(l.length==1?'':'s');$('#spg').innerHTML=l.length?l.map(function(p){return card(p)}).join(''):(P.length?'<p class="note0">No products match these filters. <button type="button" class="stclr" data-clr>Clear filters</button></p>':emptyNote())}
function rsp(){SCATS=['All'].concat(CATS.map(function(c){return c.n}).concat(P.map(function(p){return p.c})).filter(function(c,i,a){return a.indexOf(c)==i&&P.some(function(p){return p.c==c})}));if(SCATS.indexOf(SC)<0)SC='All';
var chev='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
$('#spb').innerHTML='<div class="stb"><button type="button" class="stbn" data-tb="cat"><span><small>Category</small><b id="stc"></b></span>'+chev+'</button><button type="button" class="stbn" data-tb="price"><span><small>Filter by price</small><b id="stp"></b></span>'+chev+'</button></div><div class="stm" id="stm" hidden></div>';rspg()}
function spLabels(){var c=$('#stc'),p=$('#stp');if(c)c.textContent=SC=='All'?'All categories':SC;if(p)p.textContent=(SPR.filter(function(r){return r[0]==SP})[0]||SPR[0])[1]}
function spPanel(k){var m=$('#stm');if(!m)return;if(!k||(m.dataset.k==k&&!m.hidden)){m.hidden=true;m.dataset.k='';$$('.stbn').forEach(function(b){b.classList.remove('on')});return}
m.dataset.k=k;m.innerHTML=k=='cat'?SCATS.map(function(c){var n=c=='All'?P.length:P.filter(function(p){return p.c==c}).length;return'<button type="button" data-sc="'+esc0(c)+'" class="'+(c==SC?'on':'')+'"><span>'+(c=='All'?'All categories':esc0(c))+'</span><small>'+n+'</small></button>'}).join(''):SPR.map(function(r){var n=P.filter(function(p){return(SC=='All'||p.c==SC)&&p.p>=r[2]&&p.p<r[3]}).length;return'<button type="button" data-sp="'+r[0]+'" class="'+(r[0]==SP?'on':'')+'"><span>'+r[1]+'</span><small>'+n+'</small></button>'}).join('');
m.hidden=false;$$('.stbn').forEach(function(b){b.classList.toggle('on',b.dataset.tb==k)})}
function mpS(){var f=$('#spb .filters');if(!f)return;var b=$('button.on',f),p=$('.pill',f);if(b&&p){p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}}
addEventListener('resize',mpS);
function openShop(c){SC=c||'All';SP='all';rsp();open($('#sp'));$('#sp').scrollTop=0;mpS()}
function closeTop(){if($('#sp').classList.contains('open')&&($('#dr').classList.contains('open')||$('#so').classList.contains('open')||$('#chat').classList.contains('open'))){['dr','so','chat','ov'].forEach(function(i){$('#'+i).classList.remove('open')})}else closeAll()}
/* account session + live data (Supabase) */
/* Customers log in with their mobile number + a password (no SMS). Behind the scenes the number becomes a private login id
   (number@domain). The domain is only a label, set CUSTOMER_EMAIL_DOMAIN in assets/js/config.js if you need another one. */
var MDOM=(window.WK_CONFIG||{}).CUSTOMER_EMAIL_DOMAIN||'peedya.in';
var RM='',RUID='',RPROF=null,RORD=[],MSGS=[],RLOAD=false,_dt,RCARD=null,CSHOW=false,RGUEST=false;
var sess=function(){return RM||null},profOf=function(m){return m&&m==RM?RPROF:null};
function deb(f){clearTimeout(f._t);f._t=setTimeout(f,400)}
function mapO(r){return{id:r.id,t:Date.parse(r.created_at),at:r.accepted_at?Date.parse(r.accepted_at):null,ac:r.status=='pending'?0:r.status=='rejected'?-1:1,st:r.stage,trk:r.tracking_id,pay:r.payment,pref:r.pay_ref,sub:+r.subtotal,sh:+r.shipping,cf:+r.cod_fee||0,tot:+r.total,a:r.address,items:r.items}}
function byPos(k){return function(a,b){return(a[k]||0)-(b[k]||0)||a.id-b.id}}
function mapP(r){var sn=function(s){return String(s==null?'':s).replace(/[<>"]/g,'')};return{id:r.id,sid:r.seller_id||'',n:sn(r.name),c:sn(r.category),g:r.audience,p:+r.price,o:+r.old_price||0,r:+r.rating,rc:r.reviews,i:sn(r.image),ims:(r.images&&r.images.length?r.images:[r.image]).map(sn),d:sn(r.description),sz:Array.isArray(r.sizes)?r.sizes.map(sn):[],col:Array.isArray(r.colors)?r.colors.map(function(c){return{n:sn(c.n),h:/^#[0-9a-fA-F]{6}$/.test(c.h)?c.h:'#999999'}}):[],stk:r.stock==null?null:+r.stock,cod:r.pay_cod!==false,cf:+r.cod_fee||0,df:+r.delivery_fee||0,onl:!!r.pay_online,feat:r.featured,best:r.best_seller,ca:Date.parse(r.created_at)||0,s:r.in_stock,ex:r.in_explore!==false,ia:r.in_all!==false,pe:r.pos_explore||0,ps:r.pos_shop||0,pf:r.pos_featured||0,pb:r.pos_best||0}}
function mobOf(u){if(!u)return'';var em=String(u.email||'').toLowerCase(),sf='@'+String(MDOM).toLowerCase();if(em.slice(-sf.length)==sf){var n=em.slice(0,-sf.length);if(/^[6-9]\d{9}$/.test(n))return n}if(u.is_anonymous&&u.user_metadata&&/^[6-9]\d{9}$/.test(u.user_metadata.mobile||''))return u.user_metadata.mobile;return u.phone?String(u.phone).replace(/^\+?91/,''):''}
function authSet(s){var u=s&&s.user,m=mobOf(u);RGUEST=!!(u&&u.is_anonymous);RUID=u?u.id:'';if(m!==RM){RM=m;RPROF=null;RORD=[];MSGS=[];RLOAD=false}if(RM)loadAcct();chatUI();if($('#pp').classList.contains('open'))rpp()}
function loadAcct(){if(!sb||!RM)return;Promise.all([sb.from('profiles').select('*').eq('user_id',RUID).maybeSingle(),sb.from('orders').select('*').eq('user_id',RUID).order('created_at',{ascending:false}),sb.from('messages').select('*').eq('user_id',RUID).order('created_at'),sb.rpc('get_my_card')]).then(function(x){RCARD=null;var cd=x[3]&&!x[3].error?x[3].data:null;if(cd)RCARD=Array.isArray(cd)?cd[0]:cd;var p=x[0].data;RPROF=p?{name:p.name,m:p.mobile,m2:p.mobile2,email:p.email,a:p.address,since:Date.parse(p.created_at)}:null;RORD=(x[1].data||[]).map(mapO);MSGS=x[2].data||[];RLOAD=true;chatUI();if($('#pp').classList.contains('open'))rpp()}).catch(function(){})}
/* messages (customer <-> store) */
function tmf(t){return new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}
function unreadN(){return MSGS.filter(function(m){return m.sender=='admin'&&!m.customer_read}).length}
function chatUI(){var show=!!RM&&(RORD.length>0||MSGS.length>0),u=unreadN();$('#mb').hidden=!show;$('#mbn').textContent=u;$('#mbn').hidden=!u;if($('#chat').classList.contains('open'))rchat()}
function rchat(){var b=$('#cm');b.innerHTML=MSGS.length?MSGS.map(function(m){return'<div class="bb '+(m.sender=='customer'?'me':'ad')+'"><span>'+esc(m.body)+'</span><small>'+tmf(m.created_at)+'</small></div>'}).join(''):'<div class="empty">No messages yet. We will message you here about your order.</div>';b.scrollTop=b.scrollHeight}
function markRead(){if(!unreadN())return;sb.rpc('mark_messages_read').then(function(){MSGS.forEach(function(m){if(m.sender=='admin')m.customer_read=true});chatUI()})}
function loadMsgs(){if(!sb||!RM)return;var n0=MSGS.filter(function(m){return m.sender=='admin'}).length;sb.from('messages').select('*').eq('user_id',RUID).order('created_at').then(function(r){if(r.error)return;MSGS=r.data||[];var n1=MSGS.filter(function(m){return m.sender=='admin'}).length;var op=$('#chat').classList.contains('open');if(n1>n0&&!op)toast('New message from WebKit');chatUI();if(op)markRead()})}
function sendMsg(){var t=$('#cmi'),b=t.value.trim();if(!b||!sb||!RUID)return;$('#cms').disabled=true;sb.from('messages').insert({user_id:RUID,sender:'customer',body:b}).select('*').single().then(function(r){$('#cms').disabled=false;if(r.error){toast('Could not send. Please try again.');return}MSGS.push(r.data);t.value='';rchat()})}
$('#mb').onclick=function(){open($('#chat'));rchat();markRead()};
$('#cms').onclick=sendMsg;$('#cmi').onkeydown=function(e){if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();sendMsg()}};
function sbLoad(){if(!sb)return;Promise.all([sb.from('products').select('*').order('id'),sb.from('categories').select('*').order('sort').order('id'),sb.from('explore_tabs').select('*').order('sort').order('id'),sb.from('hero_slides').select('*').order('sort').order('id'),sb.from('promo_banners').select('*').order('sort').order('id'),sb.from('site_settings').select('*')]).then(function(x){if(x[0].error||x[1].error){LD=false;paint();return}if(!x[2].error)TABS=x[2].data.map(function(t){return t.name});if(x[5]&&!x[5].error){var al=x[5].data.filter(function(s){return s.key=='explore_all_label'})[0];ALL_LBL=al&&al.value?String(al.value).replace(/[<>"]/g,''):'All'}if(!x[3].error){var ns=x[3].data.map(function(s){return{img:s.image,tag:s.tag,title:s.title,t:s.link_type||'none',v:s.link_value||'',pg:String(s.page||'').toLowerCase()}});SL5=ns.filter(function(s){return!s.pg});CSL=grp(ns)}if(!x[4].error){var nb=x[4].data.map(function(b){return{img:b.image,t:b.link_type,v:b.link_value,pg:String(b.page||'').toLowerCase()}});BN=nb.filter(function(b){return!b.pg});CBN=grp(nb)}LD=false;P=x[0].data.filter(function(r){return r.visible!==false&&(r.status||'approved')==='approved'}).map(mapP);var nc=x[1].data.map(function(c){return{n:c.name,img:c.image,h:c.home_order,m:String(c.main_cat||'').toLowerCase()}});CATS=nc;try{localStorage.setItem('wk_sb_cache',JSON.stringify({p:P,c:CATS,t:TABS,al:ALL_LBL,h:SL5,b:BN,ch:CSL,cb:CBN}))}catch(e){}paint();if($('#sp').classList.contains('open'))rsp();if(/^#p-/.test(location.hash))route()}).catch(function(){LD=false;paint()})}
/* checkout + profile */
var CO={},ST=['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','Uttarakhand','West Bengal','Other state / UT'];
var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var fd=function(ts){return new Date(ts).toLocaleDateString('en-IN',{day:'numeric',month:'short'})};
var MOB=/^[6-9]\d{9}$/,codFee=function(){var f=0;cart.forEach(function(c){var p=byId(c.id);if(p)f+=(p.cf||0)*c.q});return f},TOT=function(){var sub=0;cart.forEach(function(c){sub+=c.q*byId(c.id).p});var sh=0,seen={};cart.forEach(function(c){var p=byId(c.id);if(p&&!seen[p.id]){seen[p.id]=1;sh+=p.df||0}});var cf=curPay()==='Cash on Delivery'?codFee():0;return{sub:sub,sh:sh,cf:cf,tot:sub+sh+cf}};
function stp(n){return'<div class="stp">'+['Mobile','Details','Confirm'].map(function(l,i){return'<div class="'+(i+1<=n?'on':'')+'"><i>'+(i+1<n?'✓':i+1)+'</i>'+l+'</div>'}).join('<hr>')+'</div>'}
function F(id,l,v,a){return'<label class="f">'+l+'<input id="'+id+'" value="'+esc(v)+'" '+(a||'')+'><em class="fe"></em></label>'}
function chk(id,ok,msg){var l=$('#'+id).closest('.f');l.classList.toggle('bad',!ok);$('.fe',l).textContent=ok?'':msg;return ok}
function checkout(){var m=sess();CO={s:m?2:1,sent:false,m:m||''};rco();open($('#co'));$('#co').scrollTop=0}
function rco(){var h,pf=profOf(CO.m)||{},a=pf.a||{},t=TOT();if(CO.s==3&&RGUEST&&!CO.pwA){CO.pwA=1;pwAskSet()}
if(CO.s==1){var pw=CO.ph==='pw',nw=pw&&!CO.ex;h='<div class="cw one">'+stp(1)+'<div class="cbx"><h2>'+(!pw?'Your mobile number':'Enter your password')+'</h2><p class="sm">'+(!pw?'Enter your mobile number to place your order. No OTP or password is needed.':'+91 '+esc(CO.m)+' already has a password. Enter it to continue with your account, or order as a guest.')+'</p>'+
(!pw?'<label class="f">Mobile number<div class="fld"><span>+91</span><input id="ckm" type="tel" inputmode="numeric" data-num="10" value="'+esc(CO.m)+'" placeholder="Enter 10-digit number"></div></label><button class="btn btn-d" data-act="send">Continue</button>':
'<label class="f">'+(nw?'Create password':'Password')+'<input id="ckw" type="password" autocomplete="'+(nw?'new-password':'current-password')+'" placeholder="'+(nw?'At least 6 characters':'Your password')+'"></label>'+(nw?'<label class="f">Confirm password<input id="ckw2" type="password" autocomplete="new-password" placeholder="Type the password again"></label>':'')+'<button class="btn btn-d" data-act="pwgo">Log in &amp; continue</button><button class="lnk" data-act="guest">Order as a guest instead</button><button class="lnk" data-act="chg">Change number</button>')+
'<div class="fe" id="coe" style="margin-top:12px;text-align:center"></div></div></div>'}
else if(CO.s==2){h='<div class="cw two"><div class="cbx"><h2>Delivery details</h2><p class="sm">Your number: +91 '+esc(CO.m)+' ✓</p><h3 style="margin-top:0">Contact</h3>'+F('ckn','Full name',pf.name,'autocomplete="name"')+F('cke','Email address',pf.email,'type="email" autocomplete="email"')+'<div class="fr">'+F('ck1','Mobile number',CO.m,'readonly')+F('ck2','WhatsApp number',pf.m2,'type="tel" inputmode="numeric" data-num="10" placeholder="10-digit WhatsApp number"')+'</div><h3>Delivery address</h3>'+F('cka','House / Flat no., Building',a.a1)+F('ckb','Street, Area, Locality',a.a2)+F('ckl','Landmark (optional)',a.l)+'<div class="fr">'+F('ckc','City / Town',a.c)+F('ckp','PIN code',a.p,'inputmode="numeric" data-num="6"')+'</div><label class="f">State<select id="cks"><option value="">Select state</option>'+ST.map(function(x){return'<option'+(a.s==x?' selected':'')+'>'+x+'</option>'}).join('')+'</select><em class="fe"></em></label><h3>Payment method</h3>'+payHtml()+'<button class="btn btn-d" data-act="place" id="plb">'+placeLbl(t)+'</button></div>'+
'<div class="cbx sumb"><h2 style="font-size:20px;margin-bottom:18px">Order summary</h2>'+cart.map(function(c){var p=byId(c.id);return'<div class="sl"><img src="'+U(p.i,200)+'" alt=""><b>'+p.n+'<br><small style="color:var(--mut);font-weight:400">Qty '+c.q+vt(c)+'</small></b><span>'+fmt(p.p*c.q)+'</span></div>'}).join('')+'<div class="tt"><span>Subtotal</span><span>'+fmt(t.sub)+'</span></div><div class="tt"><span>Delivery</span><span>'+(t.sh?fmt(t.sh):'Free')+'</span></div><div class="tt" id="cfr"'+(t.cf?'':' hidden')+'><span>Cash on Delivery charge</span><span id="cfv">'+fmt(t.cf)+'</span></div><div class="tt g"><span id="ptl">'+payLbl()+'</span><span id="ptt">'+fmt(t.tot)+'</span></div></div></div>'}
else{var o=CO.o;h='<div class="cw one">'+stp(3)+'<div class="cbx" style="text-align:center"><div class="ok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></div><h2>Order placed!</h2><p class="sm">Thank you, '+esc(o.a.name)+'. Your order <b>#'+o.id+'</b> has been placed and is awaiting confirmation from the store.<br>'+(o.pay==='UPI / Card'?'Paid '+fmt(o.tot)+' online (UPI / Card).':'Pay '+fmt(o.tot)+' in cash on delivery.')+' Expected by '+fd(o.t+7*864e5)+' – '+fd(o.t+9*864e5)+'.</p><div class="demo" style="background:#e6f4ea;border-color:#bfe3cb;color:#1e7a43">Your profile has been created with your name and mobile number.</div><button class="btn btn-d" data-act="track">Track Order in Profile</button><button class="lnk" data-act="shop">Continue shopping</button></div></div>'}
$('#cof').innerHTML=h}
function numIn(e){var n=+e.target.dataset.num;if(!n)return;var v=e.target.value.replace(/\D/g,'');if(n==10&&v.length>10&&v.slice(0,2)=='91')v=v.slice(2);e.target.value=v.slice(0,n)}
$('#co').addEventListener('input',numIn);$('#pp').addEventListener('input',numIn);
$('#co').addEventListener('click',function(e){var py=e.target.closest('[data-pay]');if(py){if(py.classList.contains('off'))return;CO.pay=py.dataset.pay;$$('#co [data-pay]').forEach(function(x){x.classList.toggle('on',x==py)});var tt=TOT(),pb=$('#plb');if(pb)pb.textContent=placeLbl(tt);var cr=$('#cfr');if(cr){cr.hidden=!tt.cf;$('#cfv').textContent=fmt(tt.cf);$('#ptt').textContent=fmt(tt.tot)}var pl=$('#ptl');if(pl)pl.textContent=payLbl();return}var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,er=$('#coe');
if(a=='send'){var m=$('#ckm').value;if(!MOB.test(m)){er.textContent='Please enter a valid 10-digit Indian mobile number.';return}if(!sb){er.textContent='Ordering is not available right now. Please try again later.';return}
b.disabled=true;er.textContent='';custExists(m).then(function(ex){if(ex){b.disabled=false;CO.m=m;CO.ex=true;CO.ph='pw';rco();var f=$('#ckw');f&&f.focus();return}return guestLogin(m).then(function(s){b.disabled=false;authSet(s);CO.m=m;CO.s=2;rco();$('#co').scrollTop=0})}).catch(function(x){b.disabled=false;er.textContent=x.message||'Something went wrong. Please try again.'})}
else if(a=='guest'){b.disabled=true;er.textContent='';guestLogin(CO.m).then(function(s){b.disabled=false;authSet(s);CO.s=2;rco();$('#co').scrollTop=0}).catch(function(x){b.disabled=false;er.textContent=x.message})}
else if(a=='chg'){CO.ph='m';rco()}
else if(a=='pwgo'){var pw=$('#ckw').value,pw2=$('#ckw2');if(pw.length<6){er.textContent='The password must be at least 6 characters.';return}if(pw2&&pw2.value!==pw){er.textContent='The two passwords do not match.';return}b.disabled=true;er.textContent='';custAuth(CO.m,pw,!CO.ex).then(function(s){b.disabled=false;authSet(s);CO.s=2;rco();$('#co').scrollTop=0}).catch(function(x){b.disabled=false;er.textContent=x.message})}
else if(a=='place')place();
else if(a=='track'){rpp();open($('#pp'))}
else if(a=='shop')closeAll()});
function place(){var g=function(i){return $('#'+i).value.trim()},m1=CO.m,m2=g('ck2'),em=g('cke');
var ok=[chk('ckn',g('ckn').length>=2,'Enter your full name'),chk('cke',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em),'Enter a valid email address'),chk('ck2',MOB.test(m2),'Enter a valid 10-digit WhatsApp number'),chk('cka',g('cka').length>=3,'Enter house / flat details'),chk('ckb',g('ckb').length>=3,'Enter street / area'),chk('ckc',g('ckc').length>=2,'Enter your city'),chk('cks',!!$('#cks').value,'Select your state'),chk('ckp',/^[1-9]\d{5}$/.test(g('ckp')),'Enter a valid 6-digit PIN code')];
if(ok.indexOf(false)>-1){var f=$('.f.bad input,.f.bad select');f&&f.focus();return}
if(!cart.length)return toast('Your cart is empty.');
var a={name:g('ckn'),email:em,m1:m1,m2:m2,a1:g('cka'),a2:g('ckb'),l:g('ckl'),c:g('ckc'),s:$('#cks').value,p:g('ckp')};
if(!sb||!RUID)return toast('Please verify your mobile number again.');
var btn=$('[data-act="place"]'),lbl=btn.textContent;var pay=curPay();if(!pay)return toast('These items cannot be bought together. Please order them separately.');
var send=function(ref){btn.disabled=true;btn.textContent='Placing order…';
sb.from('profiles').upsert({user_id:RUID,name:a.name,mobile:m1,mobile2:m2,email:em,address:{a1:a.a1,a2:a.a2,l:a.l,c:a.c,s:a.s,p:a.p}}).then(function(r){if(r.error)throw r.error;return sb.from('orders').insert({address:a,payment:pay,pay_ref:ref||null,items:cart.map(function(c){return{id:c.id,q:c.q,s:c.s||'',c:c.c||''}})}).select('*').single()}).then(function(r){if(r.error)throw r.error;CO.o=mapO(r.data);cart=[];save();CO.s=3;rco();$('#co').scrollTop=0;loadAcct()}).catch(function(err){btn.disabled=false;btn.textContent=lbl;var em0=(err&&err.message)||'';toast(/Invalid item/.test(em0)?'Some items are unavailable. Please review your cart.':/^(Only \d+ left|Please choose|Cash on Delivery is not|Online payment is not)/.test(em0)?em0:'Could not place the order. Please try again.'+(ref?' Keep your payment reference: '+ref:''))})};
if(pay==='UPI / Card')payOnline(TOT(),a,send,function(){btn.disabled=false});else send('')}
var SL=['Order Placed','Packed','Shipped','Out for Delivery','Delivered'],TH=[0,24,72,168,216];
var PL={sent:false,m:'',otp:''};
/* guest ordering: the phone number is enough; the browser gets a private guest account that remembers the number */
function guestLogin(m){return sb.auth.getSession().then(function(x){var s=x&&x.data&&x.data.session;if(s&&s.user&&s.user.is_anonymous)return s;return sb.auth.signInAnonymously().then(function(r){if(r.error)throw new Error(/anonymous/i.test(r.error.message||'')?'Ordering is not switched on yet. In Supabase turn on Authentication > Providers > Anonymous sign-ins.':(r.error.message||'Could not start. Please try again.'));return r.data.session})}).then(function(){return sb.auth.updateUser({data:{mobile:m}})}).then(function(r){if(r.error)throw new Error(r.error.message||'Could not save the number.');return sb.auth.getSession()}).then(function(x){return x.data.session})}
/* protect a guest account: give the number a password (the guest account becomes a normal account, orders stay) */
function pwBox(){if(!RGUEST)return'';return'<div class="pwbox" id="pwbox"><b>Protect your account</b><p>You are using +91 '+esc(RM)+' without a password. Set a password so only you can see your orders, and you can log in from any phone or computer with this number.</p><label class="f">Create password<input id="spw" type="password" autocomplete="new-password" placeholder="At least 6 characters"></label><label class="f">Confirm password<input id="spw2" type="password" autocomplete="new-password" placeholder="Type the password again"></label><button class="btn btn-d" data-pl="pset">Set password</button><div class="fe" id="spe" style="margin-top:10px"></div></div>'}
var PWK='wk_pwask';
function pwAskSet(){try{localStorage.setItem(PWK,String(Date.now()+60000))}catch(e){}}
function pwAskClear(){try{localStorage.removeItem(PWK)}catch(e){}}
function pwAskCheck(){var at=0;try{at=+localStorage.getItem(PWK)||0}catch(e){}if(!at||Date.now()<at||!RGUEST||!RM||$('.pwpop'))return;var d=document.createElement('div');d.className='pwpop';d.innerHTML='<div class="pwcard" role="dialog" aria-modal="true"><h3>Protect your account</h3><p>You placed an order with +91 '+esc(RM)+' but have not set a password. Set one now so only you can see your orders, and you can log in from any phone or computer.</p><button class="btn btn-d" data-pwp="set">Set password</button><button class="lnk" data-pwp="later">Later</button></div>';document.body.appendChild(d)}
setInterval(pwAskCheck,4000);
/* mobile + password accounts */
function custExists(m){return sb.rpc('customer_exists',{p_mobile:m}).then(function(r){if(r.error)throw new Error('Could not check this number. Please try again.');return r.data===true})}
function custAuth(m,pw,create){var em=m+'@'+MDOM;
if(create)return sb.auth.signUp({email:em,password:pw,options:{data:{mobile:m}}}).then(function(r){if(r.error){throw new Error(/registered|exists/i.test(r.error.message||'')?'This number already has an account. Please go back and enter its password.':/invalid/i.test(r.error.message||'')&&/email/i.test(r.error.message||'')?'The login id was rejected. Set CUSTOMER_EMAIL_DOMAIN in config.js to a real domain.':(r.error.message||'Could not create the account.'))}if(!r.data.session)throw new Error('The account was created but login is off: in Supabase turn off Authentication > Providers > Email > "Confirm email".');var s=r.data.session;s.fresh=true;return s});
return sb.auth.signInWithPassword({email:em,password:pw}).then(function(r){if(r.error)throw new Error(/invalid|credentials/i.test(r.error.message||'')?'Wrong password. Please try again.':(r.error.message||'Could not log in.'));return r.data.session})}

/* Peedya virtual card: tier and points grow with the number of orders */
var TIERS=[['New',0],['Normal',10],['Classic',50],['Silver',100],['Gold',500],['Premium',1000]];
function tierOf(n){var t=0;TIERS.forEach(function(x,i){if(n>=x[1])t=i});return t}
function fmtCard(n){return String(n).replace(/(\d{4})(?=\d)/g,'$1 ')}
function cardHtml(P2,O){if(!RCARD)return'';var n=O.filter(function(o){return o.ac!==-1}).length,ti=tierOf(n),T=TIERS[ti],nx=TIERS[ti+1],pts=n*10,num=String(RCARD.card_number||''),code=String(RCARD.security_code||'');
var shown=CSHOW?fmtCard(num):'\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 '+num.slice(-4);
var pct=nx?Math.min(100,Math.round((n-T[1])/(nx[1]-T[1])*100)):100;
return'<div class="vcw"><div class="vc t'+ti+'"><div class="vct"><b>Peedya</b><span class="vtier">'+T[0]+'</span></div><div class="vchip"></div><div class="vcn">'+shown+'</div><div class="vcb"><div><small>CARD HOLDER</small><b>'+esc(P2.name).toUpperCase()+'</b><span>+91 '+esc(RM)+'</span></div><div class="vcv"><small>SECURITY CODE</small><b>'+(CSHOW?esc(code):'\u2022\u2022\u2022')+'</b></div></div></div>'
+'<div class="vcm"><button type="button" class="lnk" data-pl="cshow">'+(CSHOW?'Hide card details':'Show card details')+'</button><button type="button" class="lnk" data-pl="cnew">Change security code</button></div>'
+'<div class="vcp"><div class="vcs"><div><b>'+pts+'</b><small>Points</small></div><div><b>'+n+'</b><small>Order'+(n==1?'':'s')+'</small></div><div><b>'+T[0]+'</b><small>Card level</small></div></div>'
+'<div class="vcbar"><i style="width:'+pct+'%"></i></div><p>'+(n==0?'No orders yet. Place your first order to start earning points.':nx?(nx[1]-n)+' more order'+(nx[1]-n==1?'':'s')+' to reach '+nx[0]+' (at '+nx[1]+' orders).':'You have reached the top level. Thank you for shopping with Peedya!')+'</p><p class="vcl">Levels: Normal 10 \u00b7 Classic 50 \u00b7 Silver 100 \u00b7 Gold 500 \u00b7 Premium 1000 orders. You earn 10 points for every order.</p></div></div>'}
function rpp(){var m=sess(),h;
if(!m&&PL.card){h='<div class="cw one"><div class="cbx"><h2>Log in with your card</h2><p class="sm">Enter the 16-digit number and the 3-digit security code of your Peedya card.</p><label class="f">Card number<input id="plcn" inputmode="numeric" autocomplete="off" data-num="16" placeholder="16-digit card number"></label><label class="f">Security code<input id="plcc" type="password" inputmode="numeric" autocomplete="off" data-num="3" placeholder="3 digits"></label><button class="btn btn-d" data-pl="clogin">Log in</button><button class="lnk" data-pl="cmode">Use mobile number and password instead</button><div class="fe" id="ple" style="margin-top:12px;text-align:center"></div></div></div>'}
else if(!m){var pw=PL.ph==='pw',nw=pw&&!PL.ex;h='<div class="cw one"><div class="cbx"><h2>'+(!pw?'Log in':nw?'Create a password':'Enter your password')+'</h2><p class="sm">'+(!pw?'Enter your mobile number to access your profile, orders and tracking.':nw?'This number is new. Choose a password for +91 '+esc(PL.m)+' to create your account.':'Enter the password for +91 '+esc(PL.m)+'.')+'</p>'+(!pw?'<label class="f">Mobile number<div class="fld"><span>+91</span><input id="plm" type="tel" inputmode="numeric" data-num="10" value="'+esc(PL.m)+'" placeholder="Enter 10-digit number"></div></label><button class="btn btn-d" data-pl="send">Continue</button><button class="lnk" data-pl="cmode">Log in with card number instead</button>':'<label class="f">'+(nw?'Create password':'Password')+'<input id="plw" type="password" autocomplete="'+(nw?'new-password':'current-password')+'" placeholder="'+(nw?'At least 6 characters':'Your password')+'"></label>'+(nw?'<label class="f">Confirm password<input id="plw2" type="password" autocomplete="new-password" placeholder="Type the password again"></label>':'')+'<button class="btn btn-d" data-pl="pwgo">'+(nw?'Create account':'Log in')+'</button><button class="lnk" data-pl="chg">Change number</button>')+'<div class="fe" id="ple" style="margin-top:12px;text-align:center"></div><p class="sm" style="margin:18px 0 0;text-align:center">New here? Enter your number and choose a password to create your account.</p></div></div>'}
else if(!RLOAD){h='<div class="cw one"><div class="cbx" style="text-align:center">Loading your account…</div></div>'}
else{var P2=profOf(m)||{name:'WebKit Customer',m:m,m2:'',email:'',a:null,since:Date.now()},O=RORD,a=P2.a;
h='<div class="cw one" style="max-width:860px"><div class="cbx" style="margin-bottom:24px"><div class="ph"><div class="pav">'+esc(P2.name[0]).toUpperCase()+'</div><div style="flex:1"><b>'+esc(P2.name)+'</b><span>+91 '+esc(P2.m)+(P2.email?' · '+esc(P2.email):'')+'</span><span>Member since '+new Date(P2.since).toLocaleDateString('en-IN',{month:'short',year:'numeric'})+' · '+O.length+' order'+(O.length==1?'':'s')+'</span></div><button class="btn btn-l" data-pl="out" style="min-height:40px;padding:8px 18px">Log out</button></div>'+(a?'<div class="ob" style="margin-top:20px"><div><b>Saved address</b>'+esc(a.a1)+', '+esc(a.a2)+(a.l?', '+esc(a.l):'')+'<br>'+esc(a.c)+', '+esc(a.s)+' – '+esc(a.p)+'</div><div><b>WhatsApp number</b>+91 '+esc(P2.m2)+'</div></div>':'')+'</div>'+pwBox()+cardHtml(P2,O)+'<h2 style="font-size:24px;margin-bottom:16px">My Orders</h2>'+
(O.length?O.map(function(o){var bt=o.at||o.t,pd=o.ac===0,rj=o.ac===-1,hrs=(Date.now()-bt)/36e5,ix=0;TH.forEach(function(x,i){if(hrs>=x)ix=i});if(o.st!=null)ix=+o.st;var q=o.a;
return'<div class="oc"><div class="oh"><div><b>Order #'+o.id+'</b><small>Placed on '+fd(o.t)+' · Tracking ID '+o.trk+'</small></div><span class="bd'+(ix==4&&!pd&&!rj?' d':'')+'">'+(pd?'Awaiting confirmation':rj?'Cancelled':SL[ix])+'</span></div><div class="oi">'+o.items.map(function(it){return'<div><img src="'+U(it.i,120)+'" alt=""><span>'+esc(it.n)+' × '+it.q+(it.s||it.c?' <small>('+esc([it.s?'Size '+it.s:'',it.c||''].filter(Boolean).join(', '))+')</small>':'')+'</span></div>'}).join('')+'</div>'+(pd||rj?'<div class="demo" style="margin:18px 0">'+(pd?'We have received your order. Tracking starts once the store confirms it.':'This order was cancelled by the store.')+'</div>':'<div class="tl">'+SL.map(function(l,i){return'<div class="'+(i<=ix?'dn':'')+'"><b>'+l+'</b>'+(i<=ix?fd(bt+TH[i]*36e5):'Expected '+fd(bt+TH[i]*36e5))+'</div>'}).join('')+'</div>')+'<div class="ob"><div><b>Shipping to</b>'+esc(q.name)+'<br>'+esc(q.a1)+', '+esc(q.a2)+(q.l?', '+esc(q.l):'')+'<br>'+esc(q.c)+', '+esc(q.s)+' – '+esc(q.p)+'<br>+91 '+esc(q.m1)+' / +91 '+esc(q.m2)+'</div><div><b>Payment &amp; delivery</b>'+o.pay+' · pay '+fmt(o.tot)+' on delivery<br>Items '+fmt(o.sub)+' · Delivery '+(o.sh?fmt(o.sh):'Free')+(o.cf?' · COD charge '+fmt(o.cf):'')+'<br>Carrier: WebKit Express<br>Estimated delivery: '+fd(bt+7*864e5)+' – '+fd(bt+9*864e5)+'</div></div></div>'}).join(''):'<div class="cbx" style="text-align:center">No orders found for this number yet.</div>')+'</div>'}
$('#ppf').innerHTML=h}
$('#pp').addEventListener('click',function(e){var b=e.target.closest('[data-pl]');if(!b)return;var a=b.dataset.pl,er=$('#ple');
if(a=='send'){var m=$('#plm').value;if(!MOB.test(m)){er.textContent='Please enter a valid 10-digit Indian mobile number.';return}if(!sb){er.textContent='Login is not available right now. Please try again later.';return}
b.disabled=true;er.textContent='';custExists(m).then(function(ex){b.disabled=false;PL.m=m;PL.ex=ex;PL.ph='pw';rpp();var f=$('#plw');f&&f.focus()}).catch(function(x){b.disabled=false;er.textContent=x.message||'Something went wrong. Please try again.'})}
else if(a=='chg'){PL.ph='m';rpp()}
else if(a=='pwgo'){var pw=$('#plw').value,pw2=$('#plw2');if(pw.length<6){er.textContent='The password must be at least 6 characters.';return}if(pw2&&pw2.value!==pw){er.textContent='The two passwords do not match.';return}b.disabled=true;er.textContent='';custAuth(PL.m,pw,!PL.ex).then(function(s){b.disabled=false;PL={sent:false,m:'',otp:''};authSet(s);toast(s&&s.fresh?'Account created':'Logged in')}).catch(function(x){b.disabled=false;er.textContent=x.message})}
else if(a=='cmode'){PL.card=!PL.card;rpp()}
else if(a=='pset'){var sp=$('#spw').value,sp2=$('#spw2').value,se=$('#spe');if(sp.length<6){se.textContent='The password must be at least 6 characters.';return}if(sp!==sp2){se.textContent='The two passwords do not match.';return}b.disabled=true;se.textContent='';
sb.auth.updateUser({email:RM+'@'+MDOM,password:sp}).then(function(r){if(r.error)throw new Error(/registered|already|exists/i.test(r.error.message||'')?'This number already has a password on another account. Log out, then log in with that password.':(r.error.message||'Could not set the password.'));return sb.auth.refreshSession()}).then(function(x){b.disabled=false;var s=x&&x.data&&x.data.session;if(!s||(s.user&&s.user.is_anonymous)){se.textContent='Almost done, but the account is not ready: in Supabase turn off Authentication > Providers > Email > "Confirm email".';return}pwAskClear();authSet(s);toast('Password set. Your account is protected.')}).catch(function(x){b.disabled=false;se.textContent=x.message})}
else if(a=='clogin'){var cn=$('#plcn').value.replace(/\D/g,''),cc=$('#plcc').value;if(cn.length!=16||cc.length!=3){er.textContent='Enter the 16-digit card number and the 3-digit security code.';return}if(!sb){er.textContent='Login is not available right now.';return}b.disabled=true;er.textContent='';
apiCall('/card-login',{card:cn,code:cc}).then(function(r){if(!r||!r.token_hash)throw new Error('Could not log in with the card. Please try again.');return sb.auth.verifyOtp({token_hash:r.token_hash,type:'magiclink'})}).then(function(v){b.disabled=false;if(v.error)throw new Error('Could not log in. Please try again.');PL={sent:false,m:'',otp:''};toast('Logged in')}).catch(function(x){b.disabled=false;er.textContent=x.message})}
else if(a=='cshow'){CSHOW=!CSHOW;rpp()}
else if(a=='cnew'){if(!confirm('Make a new 3-digit security code? The old one will stop working.'))return;sb.rpc('reset_my_card_code').then(function(r){if(r.error){toast(r.error.message,1);return}if(RCARD)RCARD.security_code=r.data;CSHOW=true;rpp();toast('New security code created')})}
else if(a=='out'){sb&&sb.auth.signOut().then(function(){PL={sent:false,m:'',otp:''};RCARD=null;CSHOW=false;rpp();toast('Logged out')})}});
/* scroll animations (repeatable, direction aware) */
var io=new IntersectionObserver(function(es){es.forEach(function(e){var t=e.target;
if(e.isIntersecting){t.classList.remove('above');t.classList.add('in')}
else{t.classList.remove('in');t.classList.toggle('above',e.boundingClientRect.top<0)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
function obs(){$$('.rv:not([data-o])').forEach(function(e){e.dataset.o=1;io.observe(e)});}
/* recently viewed / suggested */
var DEM={},RVK='pd_recent';
function recGet(){try{var a=JSON.parse(localStorage.getItem(RVK)||'[]');return Array.isArray(a)?a.filter(function(x){return typeof x=='number'}):[]}catch(e){return[]}}
function recView(id){try{var a=recGet().filter(function(x){return x!=id});a.unshift(id);localStorage.setItem(RVK,JSON.stringify(a.slice(0,12)))}catch(e){}}
function bought(p){return DEM[p.id]||0}
function demand(p){return bought(p)*5+(p.rc||0)+(p.best?3:0)+(p.feat?1:0)}
function topBuy(){return topBy(demand,P.filter(function(p){return p.s!==false}),10)}
function paintFY(){var fl=topBuy();$('#fyg').innerHTML=fl.map(function(p){return card(p,{desc:1})}).join('');$('#foryou').hidden=!fl.length}
/* trending page: 1) sold in the last 24 hours, 2) most viewed, 3) newest upload; all products are listed */
var TS={sales:{},views:{},at:0};
function trackView(id){try{var k='pd_vw_'+id;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');if(sb&&sb.rpc)Promise.resolve(sb.rpc('track_product_view',{p_id:id})).then(function(){},function(){})}catch(e){}}
function loadTrend(force){if(!sb||!sb.rpc){paintTrend();return}if(!force&&Date.now()-TS.at<60000)return;TS.at=Date.now();
Promise.all([sb.rpc('product_demand_24h'),sb.rpc('product_views_rank')].map(function(q){return Promise.resolve(q).then(function(r){return r&&!r.error&&r.data?r.data:[]},function(){return[]})})).then(function(x){TS.sales={};x[0].forEach(function(r){TS.sales[r.product_id]=+r.units});TS.views={};x[1].forEach(function(r){TS.views[r.product_id]=+r.views});paintTrend()})}
function paintTrend(){var g=$('#tgrid');if(!g)return;
function s(p){return TS.sales[p.id]||0}function v(p){return TS.views[p.id]||0}function t(p){return s(p)?0:v(p)?1:2}
var L=P.slice().sort(function(a,b){return t(a)-t(b)||s(b)-s(a)||v(b)-v(a)||(b.ca||0)-(a.ca||0)||b.id-a.id});
g.innerHTML=L.map(function(p){return card(p,{desc:1})}).join('')}
/* category page: category list (photo + name), products of the chosen category */
var CTS=null;
function ctProds(){return P.filter(function(p){return p.c==CTS}).sort(function(a,b){return(b.ca||0)-(a.ca||0)||b.id-a.id}).map(function(p){return card(p,{desc:1})}).join('')}
function paintCat(){var n=$('#ctn');if(!n)return;var L=CATS.map(function(c){return c.n}).filter(function(c){return P.some(function(p){return p.c==c})});P.forEach(function(p){if(p.c&&L.indexOf(p.c)<0)L.push(p.c)});
var CN={};L.forEach(function(c){CN[c]=P.filter(function(p){return p.c==c}).length});L=L.map(function(c,i){return[c,i]}).sort(function(a,b){return CN[b[0]]-CN[a[0]]||a[1]-b[1]}).map(function(x){return x[0]});
if(L.indexOf(CTS)<0)CTS=L[0]||null;
n.innerHTML=L.map(function(c){var m=CATS.filter(function(x){return x.n==c})[0],f=P.filter(function(p){return p.c==c})[0],src=m&&m.img?m.img:(f?f.i:'');return'<button type="button" data-ct="'+esc0(c)+'" class="'+(c==CTS?'on':'')+'"><i>'+(src?'<img loading="lazy" src="'+esc0(U(src,160))+'" alt="">':'')+'</i><span>'+esc0(c)+'</span></button>'}).join('');
$('#ctp').innerHTML=CTS?ctProds():''}
document.addEventListener('click',function(e){var b=e.target.closest('#ctn [data-ct]');if(!b)return;CTS=b.dataset.ct;$$('#ctn [data-ct]').forEach(function(x){x.classList.toggle('on',x==b)});$('#ctp').innerHTML=ctProds();if(scrollY>0)scrollTo({top:0,behavior:'smooth'});try{b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}catch(x){}});
/* category pages (Kitchen, Fashion, Home, Beauty, Accessories, Gadgets): promo banners, For you, slider - each set in Admin */
function cpBuild(k){var t=$('#tp-cat-'+k),box=t&&$('.tpi',t);if(!box)return null;if(box.dataset.b)return box;box.dataset.b=1;
box.innerHTML='<div class="promo cpromo" hidden></div><section class="cfy" hidden><div class="wrap"><div class="fy-title">For you</div><div class="fy-frame"><div class="ftrack fyg"></div></div></div></section><section class="csub" hidden><div class="wrap"><div class="fy-title">Shop by category</div><div class="subrow"></div></div></section><section class="cslw" hidden><div class="wrap"><div class="bslider cbsl" data-k="'+k+'" data-i="0"></div><div class="bdots"></div></div></section>';autoRot($('.fyg',box));return box}
function paintCP(){CPK.forEach(function(k){var t0=$('#tp-cat-'+k),b0=t0&&$('.tpi',t0);if(!b0||(!t0.classList.contains('open')&&!b0.dataset.b))return;var box=cpBuild(k);if(!box)return;var nm=catName(k.charAt(0).toUpperCase()+k.slice(1)),ln=String(nm).toLowerCase(),bn=CBN[k]||[],sl=CSL[k]||[],subs=CATS.filter(function(c){return c.m==k&&P.some(function(p){return p.c==c.n})}),sn={};subs.forEach(function(c){sn[String(c.n).toLowerCase()]=1});sn[ln]=1;var fy=topBy(demand,P.filter(function(p){return sn[String(p.c).toLowerCase()]&&p.s!==false}),10),pr=$('.cpromo',box),fs=$('.cfy',box),ss=$('.cslw',box),su=$('.csub',box),j;
j=JSON.stringify(bn);if(pr.dataset.j!==j){pr.dataset.j=j;pr.innerHTML=bn.map(function(b,i){return'<a href="#" data-cpb="'+k+'|'+i+'"><img src="'+U(b.img,900)+'" alt="" loading="lazy"></a>'}).join('')}pr.hidden=!bn.length;
j=JSON.stringify(fy);if(fs.dataset.j!==j){fs.dataset.j=j;$('.fyg',fs).innerHTML=fy.map(function(p){return card(p,{desc:1})}).join('')}fs.hidden=!fy.length;
j=JSON.stringify(sl);if(ss.dataset.j!==j){ss.dataset.j=j;var b=$('.cbsl',ss);b.dataset.i=0;b.innerHTML=sl.map(function(x,i){var ls=String(x.title||'').split('|');return'<a href="#" class="cbs'+(i?'':' on')+(x.tag||x.title?'':' nt')+'" data-cbl="'+k+'|'+i+'"><img src="'+U(x.img,1600)+'" alt="" '+(i?'loading="lazy"':'')+'>'+(x.tag||x.title?'<div class="bt">'+(x.tag?'<small>'+esc0(x.tag)+'</small>':'')+(x.title?'<b>'+ls.map(esc0).join('<br>')+'</b>':'')+'</div>':'')+'</a>'}).join('');$('.bdots',ss).innerHTML=sl.length>1?sl.map(function(x,i){return'<button data-cd="'+k+'|'+i+'" class="'+(i?'':'on')+'" aria-label="Slide '+(i+1)+'"></button>'}).join(''):''}ss.hidden=!sl.length;
j=JSON.stringify(subs);if(su.dataset.j!==j){su.dataset.j=j;$('.subrow',su).innerHTML=subs.map(function(c){var f=P.filter(function(p){return p.c==c.n})[0],src=c.img||(f?f.i:'');return'<div class="cc" data-cat="'+esc0(c.n)+'" title="'+esc0(c.n)+'" aria-label="'+esc0(c.n)+'">'+(src?'<img loading="lazy" decoding="async" src="'+U(src,400)+'" alt="'+esc0(c.n)+'">':'')+'<em class="cn">'+esc0(c.n)+'</em></div>'}).join('')}su.hidden=!subs.length})}
var CPO=new MutationObserver(function(){paintCP()});CPK.forEach(function(k){var t=$('#tp-cat-'+k);if(t)CPO.observe(t,{attributes:true,attributeFilter:['class']})});
function cshow(k,i){var t=$('#tp-cat-'+k),b=t&&$('.cbsl',t);if(!b)return;var l=$$('.cbs',b),n=l.length;if(!n)return;i=(i%n+n)%n;b.dataset.i=i;l.forEach(function(e,x){e.classList.toggle('on',x==i)});$$('[data-cd]',t).forEach(function(e,x){e.classList.toggle('on',x==i)})}
setInterval(function(){if(document.hidden)return;CPK.forEach(function(k){var t=$('#tp-cat-'+k);if(!t||!t.classList.contains('open'))return;var b=$('.cbsl',t);if(b&&$$('.cbs',b).length>1)cshow(k,(+b.dataset.i||0)+1)})},5000);
document.addEventListener('click',function(e){var a=e.target.closest('[data-cpb],[data-cbl],[data-cd]');if(!a)return;e.preventDefault();e.stopPropagation();var d=(a.dataset.cpb||a.dataset.cbl||a.dataset.cd).split('|'),k=d[0],i=+d[1],x;
if(a.dataset.cd){cshow(k,i);return}x=(a.dataset.cpb?CBN:CSL)[k];x=x&&x[i];if(x)goBanner({t:x.t,v:x.v})},true);
function topBy(fn,list,n){return list.slice().sort(function(a,b){return fn(b)-fn(a)||a.id-b.id}).slice(0,n)}
function paintSug(){var N=10,rv=$('#rvg'),sg=$('#sgg');if(!rv||!sg)return;var rec=recGet().map(byId).filter(Boolean),a=rec.length?rec.slice(0,N):topBy(function(p){return bought(p)||(p.rc||0)/1000},P,N),used={};a.forEach(function(p){used[p.id]=1});var rest=P.filter(function(p){return !used[p.id]&&p.s!==false}),b=topBy(demand,rest.length>=4?rest:P,N);
rv.innerHTML=a.map(function(p){return card(p,{desc:1})}).join('');$('#recent').hidden=!a.length;sg.innerHTML=b.map(function(p){return card(p,{desc:1})}).join('');$('#suggest').hidden=!b.length}
function loadDem(){if(!sb||!sb.rpc)return;try{sb.rpc('product_demand').then(function(r){if(r&&!r.error&&r.data){DEM={};r.data.forEach(function(x){DEM[x.product_id]=+x.units});paintSug();paintFY();paintCP();obs()}}).catch(function(){})}catch(e){}}
function paint(){buildTabs();buildPromo();buildSlider();var bl=P.filter(function(p){return p.best}).sort(byPos('pb')),hc=CATS.filter(function(c){return c.h>0&&P.some(function(p){return p.c==c.n})}).sort(function(a,b){return a.h-b.h});
paintFY();paintCP();paintTrend();paintCat();if(BR.length||BRV)brPaint();
$('#bgd').innerHTML=bl.map(function(p){return card(p,{tag:1,desc:1,rc:1})}).join('');$('#best').hidden=!bl.length;
var ch=hc.map(function(c,i){return'<div class="cc" data-cat="'+esc0(c.n)+'" title="'+esc0(c.n)+'" aria-label="'+esc0(c.n)+'"><img loading="lazy" src="'+U(c.img,600)+'" alt="'+esc0(c.n)+'"><em class=\"cn\">'+esc0(c.n)+'</em></div>'}),hf=Math.ceil(ch.length/2);$('#cats').innerHTML='<div class="crow">'+ch.slice(0,hf).join('')+'</div>'+(ch.length>hf?'<div class="crow">'+ch.slice(hf).join('')+'</div>':'');$('#cats').hidden=!hc.length;$('#cats').style.setProperty('--cols',Math.max(1,Math.min(6,Math.ceil(hc.length/2))));
paintSug();render();drawCart();obs()}
paint();loadDem();loadTrend(true);

if(sb){sb.auth.onAuthStateChange(function(ev,ss){if(ev=='TOKEN_REFRESHED')return;setTimeout(function(){authSet(ss)},0)});
sb.channel('wk-live').on('postgres_changes',{event:'*',schema:'public',table:'products'},function(){deb(sbLoad)}).on('postgres_changes',{event:'*',schema:'public',table:'categories'},function(){deb(sbLoad)}).on('postgres_changes',{event:'*',schema:'public',table:'explore_tabs'},function(){deb(sbLoad)}).on('postgres_changes',{event:'*',schema:'public',table:'hero_slides'},function(){deb(sbLoad)}).on('postgres_changes',{event:'*',schema:'public',table:'promo_banners'},function(){deb(sbLoad)}).on('postgres_changes',{event:'*',schema:'public',table:'site_settings'},function(){deb(sbLoad)}).on('postgres_changes',{event:'*',schema:'public',table:'orders'},function(){deb(loadAcct)}).on('postgres_changes',{event:'*',schema:'public',table:'messages'},function(){deb(loadMsgs)}).subscribe();sbLoad()}
addEventListener('load',mp);addEventListener('resize',mp);mp();route();
/* keep the profile page open after a refresh */
if(location.hash=='#profile'){PL={sent:false,m:'',otp:''};rpp();open($('#pp'))}

/* ===== home: category icons, voice search, bottom navigation ===== */
var TPG=$$('.tpage'),BNK='home';
function catName(n){var all=CATS.map(function(c){return c.n}).concat(P.map(function(p){return p.c})),l=n.toLowerCase(),i;for(i=0;i<all.length;i++)if(String(all[i]).toLowerCase()==l)return all[i];for(i=0;i<all.length;i++)if(String(all[i]).toLowerCase().indexOf(l)>-1)return all[i];return n}
$('#hcat').addEventListener('click',function(e){var b=e.target.closest('[data-hc]');if(!b)return;var k=b.dataset.hc;if(k=='foryou'){if(anyTp()){bnOpen('home');return}var t=$('#foryou');if(t)scrollTo({top:Math.max(0,t.getBoundingClientRect().top+scrollY-76),behavior:'smooth'});return}hcOpen('cat-'+k.toLowerCase())});
/* camera search v2: take or pick a photo, find the products that look like it (colour + shape + pattern, background ignored, mirrored photos ok) */
var VSURL='',VSN=0,IMV='wk_imf2',IMS={},IMT=0,IMQ=[],IMBUSY=0,vsf=document.createElement('input');vsf.type='file';vsf.accept='image/*';vsf.style.display='none';document.body.appendChild(vsf);
try{IMS=JSON.parse(localStorage.getItem(IMV)||'{}')}catch(e){IMS={}}
document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.hs-cam');if(!c)return;e.preventDefault();e.stopPropagation();vsf.value='';vsf.click();imWarm(true)},true);
function imSave(){clearTimeout(IMT);IMT=setTimeout(function(){try{var k=Object.keys(IMS);if(k.length>500)k.slice(0,k.length-500).forEach(function(x){delete IMS[x]});localStorage.setItem(IMV,JSON.stringify(IMS))}catch(e){IMS={}}},1200)}
function imR(a){return a.map(function(v){return Math.round(v*1000)/1000})}
function imFeatPix(d,S){var N=S*S,g=new Float32Array(N),wf=new Float32Array(N),i,x,y,k,br=[],bg=[],bb=[],srt=function(a){a.sort(function(p,q){return p-q});return a[a.length>>1]};
for(i=0;i<S;i++)[[i,0],[i,S-1],[0,i],[S-1,i]].forEach(function(c){k=(c[1]*S+c[0])*4;br.push(d[k]);bg.push(d[k+1]);bb.push(d[k+2])});
var R=srt(br),G=srt(bg),B=srt(bb),hist=[],mask=[],mc=[],tot=0;for(i=0;i<28;i++)hist.push(0);for(i=0;i<64;i++){mask.push(0);mc.push(0)}
for(y=0;y<S;y++)for(x=0;x<S;x++){k=(y*S+x)*4;var r=d[k],gg=d[k+1],b=d[k+2];g[y*S+x]=.299*r+.587*gg+.114*b;
var dd=Math.sqrt((r-R)*(r-R)+(gg-G)*(gg-G)+(b-B)*(b-B))/441.7,f=Math.min(1,Math.max(0,(dd-.06)/.16));wf[y*S+x]=f;
var dx=(x-S/2)/(S/2),dy=(y-S/2)/(S/2),w=f*Math.max(.35,1-Math.sqrt(dx*dx+dy*dy)*.6)+.02,rr=r/255,g2=gg/255,b2=b/255,mx=Math.max(rr,g2,b2),mn=Math.min(rr,g2,b2),sat=mx?(mx-mn)/mx:0,bin,hh;
if(sat<.18)bin=Math.min(3,Math.floor(mx*4));else{if(mx==rr)hh=((g2-b2)/(mx-mn)+6)%6;else if(mx==g2)hh=(b2-rr)/(mx-mn)+2;else hh=(rr-g2)/(mx-mn)+4;bin=4+Math.min(11,Math.floor(hh*2))*2+(mx<.5?0:1)}
hist[bin]+=w;tot+=w;var ci=Math.floor(y*8/S)*8+Math.floor(x*8/S);mask[ci]+=f;mc[ci]++}
for(i=0;i<64;i++)mask[i]/=mc[i];for(i=0;i<28;i++)hist[i]/=tot;
var ed=[];for(i=0;i<32;i++)ed.push(0);
for(y=1;y<S-1;y++)for(x=1;x<S-1;x++){var p=y*S+x,gx=g[p+1]-g[p-1],gy=g[p+S]-g[p-S],m=Math.sqrt(gx*gx+gy*gy);if(m<4)continue;var a=Math.atan2(gy,gx);if(a<0)a+=Math.PI;ed[((y<S/2?0:2)+(x<S/2?0:1))*8+Math.min(7,Math.floor(a/Math.PI*8))]+=m*Math.max(wf[p],wf[p+1],wf[p-1],wf[p+S],wf[p-S])}
var n=0,n2=0;for(i=0;i<32;i++)n+=ed[i]*ed[i];n=Math.sqrt(n)||1;for(i=0;i<32;i++)ed[i]/=n;for(i=0;i<64;i++)n2+=mask[i]*mask[i];n2=Math.sqrt(n2)||1;for(i=0;i<64;i++)mask[i]/=n2;
return{h:imR(hist),m:imR(mask),e:imR(ed)}}
function imFlip(f){var m=[],e=[],r,c,b,cell,fc;for(r=0;r<8;r++)for(c=0;c<8;c++)m[r*8+c]=f.m[r*8+7-c];for(cell=0;cell<4;cell++){fc=(cell>>1)*2+(1-(cell&1));for(b=0;b<8;b++)e[cell*8+b]=f.e[fc*8+7-b]}return{h:f.h,m:m,e:e}}
function imSim(a,b){var s=0,c=0,e=0,i;for(i=0;i<28;i++)s+=Math.min(a.h[i],b.h[i]);for(i=0;i<64;i++)c+=a.m[i]*b.m[i];for(i=0;i<32;i++)e+=a.e[i]*b.e[i];c=Math.max(0,(c-.5)/.5);e=Math.max(0,(e-.6)/.4);return .45*s+.25*c+.3*e}
function imPix(src){var S=48,cv=document.createElement('canvas');cv.width=cv.height=S;var x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,S,S);try{return x.getImageData(0,0,S,S).data}catch(e){return null}}
function imLoad(src){return new Promise(function(res){var im=new Image();im.crossOrigin='anonymous';im.decoding='async';im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=src})}
function imURLs(p){var l=[p.i].concat((p.ims||[]).slice(0,3)),o=[];l.forEach(function(u){if(u&&o.indexOf(u)<0)o.push(u)});return o}
function imUrl(u){return U(u,160)}
function imOne(u){var k=imUrl(u);if(IMS.hasOwnProperty(k))return Promise.resolve(IMS[k]);return imLoad(k).then(function(im){var f=null;if(im){var d=imPix(im);if(d)f=imFeatPix(d,48)}IMS[k]=f||0;imSave();return IMS[k]})}
function imProd(p){return Promise.all(imURLs(p).map(imOne)).then(function(a){return a.filter(Boolean)})}
function imWarm(now){if(IMBUSY)return;var l=[];P.forEach(function(p){imURLs(p).forEach(function(u){if(!IMS.hasOwnProperty(imUrl(u)))l.push(u)})});if(!l.length)return;IMBUSY=1;var i=0,step=function(){if(i>=l.length){IMBUSY=0;return}var b=l.slice(i,i+(now?8:3));i+=b.length;Promise.all(b.map(imOne)).then(function(){(now?step:function(){(window.requestIdleCallback||function(f){setTimeout(f,120)})(step,{timeout:900})})()})};step()}
addEventListener('load',function(){setTimeout(function(){imWarm(false)},5000)});
function imQuery(file){if(window.createImageBitmap)return createImageBitmap(file,{resizeWidth:96,resizeHeight:96,resizeQuality:'medium'}).then(function(b){var d=imPix(b);if(b.close)b.close();return d}).catch(function(){return imQueryImg(file)});return imQueryImg(file)}
function imQueryImg(file){return imLoad(VSURL).then(function(im){return im?imPix(im):null})}
vsf.onchange=function(){var file=vsf.files&&vsf.files[0];if(!file)return;if(!/^image\//.test(file.type)){toast('Please choose a photo');return}
var tok=++VSN;if(VSURL)URL.revokeObjectURL(VSURL);VSURL=URL.createObjectURL(file);open($('#so'));$('#si').value='';
var head=function(msg){return'<div class="vsh" style="grid-column:1/-1"><img src="'+VSURL+'" alt=""><div><b>Products like your photo</b><small>'+msg+'</small></div></div>'};
$('#sr').innerHTML=head('Looking at your photo\u2026');imWarm(true);
imQuery(file).then(function(d){if(tok!=VSN)return;var q=d&&imFeatPix(d,48);if(!q){$('#sr').innerHTML=head('Could not read this photo. Please try another one.');return}
var qf=imFlip(q),list=P.slice(),i=0,done=0,res=[];
function fin(){if(tok!=VSN)return;res.sort(function(a,b){return b.s-a.s});var best=res[0],top=best&&best.s>=.42?res.filter(function(x){return x.s>=Math.max(.42,best.s*.85)}).slice(0,12):[];
$('#sr').innerHTML=top.length?head('Found '+top.length+' similar product'+(top.length==1?'':'s'))+top.map(function(x){return card(x.p)}).join(''):head('No similar product found in our store.')}
function next(){if(tok!=VSN)return;if(i>=list.length)return fin();var b=list.slice(i,i+10);i+=10;Promise.all(b.map(function(p){return imProd(p).then(function(fs){done++;var s=0;fs.forEach(function(f){s=Math.max(s,imSim(q,f),imSim(qf,f))});if(fs.length)res.push({p:p,s:s})})})).then(function(){if(tok!=VSN)return;var sm=$('#sr .vsh small');if(sm)sm.textContent='Checking products '+Math.min(done,list.length)+' of '+list.length+'\u2026';next()})}
next()})};
/* listening animation: glowing orb on the mic button + a light running around the search / category box (home page only, not while the bar is stuck at the top) */
var OB=document.createElement('div');OB.className='orbbox';OB.innerHTML='<span class="gw"><i></i></span><i class="rg"></i>';document.body.appendChild(OB);
function orbSync(){var m=$('#hmic'),h=$('.hm-s'),c=$('#hcat'),on=false;
if(m&&h&&c&&m.classList.contains('on')&&!h.classList.contains('stuck')&&!document.documentElement.classList.contains('tpn')&&c.offsetParent){var a=h.getBoundingClientRect(),d=c.getBoundingClientRect();OB.style.left=(a.left+10+scrollX)+'px';OB.style.top=(a.top-4+scrollY)+'px';OB.style.width=(a.width-20)+'px';OB.style.height=(d.bottom-a.top+4)+'px';on=true}
OB.classList.toggle('on',on)}
if($('#hmic'))new MutationObserver(orbSync).observe($('#hmic'),{attributes:true,attributeFilter:['class']});
var orbT=0;addEventListener('scroll',function(){if(orbT||!OB.classList.contains('on'))return;orbT=requestAnimationFrame(function(){orbT=0;orbSync()})},{passive:true});addEventListener('resize',orbSync);
/* voice search v2: live words while you speak, picks the best of 5 guesses using the store's own product words, stops by itself when you finish */
var VR=null,VV=null,VVn=-1,VCAP=document.createElement('div');VCAP.id='vcap';document.body.appendChild(VCAP);
function vcap(t,hide){clearTimeout(vcap.t);VCAP.textContent=t||'';VCAP.classList.toggle('on',!!t);if(hide)vcap.t=setTimeout(function(){VCAP.classList.remove('on')},hide)}
function vWords(t){return String(t||'').toLowerCase().split(/[^a-z0-9\u0d00-\u0d7f]+/).filter(function(w){return w.length>2})}
function vVocab(){if(VV&&VVn==P.length)return VV;var o={};P.forEach(function(p){vWords(p.n+' '+p.c).forEach(function(w){o[w]=1})});CATS.forEach(function(c){vWords(c.n).forEach(function(w){o[w]=1})});VVn=P.length;return VV=o}
function lev1(a,b){if(a==b)return true;var la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;var i=0,j=0,e=0;while(i<la&&j<lb){if(a[i]==b[j]){i++;j++;continue}if(++e>1)return false;if(la>lb)i++;else if(lb>la)j++;else{i++;j++}}return e+(la-i)+(lb-j)<=1}
function vScore(t,conf){var v=vVocab(),s=0;vWords(t).forEach(function(w){if(v[w])s+=2;else for(var k in v)if(lev1(k,w)){s+=1;break}});return s+(conf||0)}
var VT=0;
function vEnd(b,keepCap){clearTimeout(VT);var o=VR;VR=null;if(o){o.onresult=o.onend=o.onerror=o.onspeechend=o.onnomatch=o.onstart=null;try{o.abort()}catch(x){}}b.classList.remove('on');if(!keepCap)vcap('')}
$('#hmic').onclick=function(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition,b=this;if(!SR){toast('Voice search is not supported on this browser');return}
if(VR&&b.classList.contains('on')&&!VR._done){var cur=VR;try{cur.stop()}catch(x){}setTimeout(function(){if(VR===cur)vEnd(b)},700);return}
vEnd(b);
try{navigator.permissions&&navigator.permissions.query({name:'microphone'}).then(function(p){if(p.state=='denied')toast('Microphone is blocked. Please allow it in your browser settings')}).catch(function(){})}catch(x){}
var lg=String(navigator.language||'en-IN').toLowerCase(),r=new SR(),got=false;r.lang=/^ml/.test(lg)?'ml-IN':/^hi/.test(lg)?'hi-IN':/^ta/.test(lg)?'ta-IN':'en-IN';r.interimResults=true;r.continuous=false;r.maxAlternatives=5;VR=r;b.classList.add('on');vcap('Listening\u2026');
var fin=function(delay){setTimeout(function(){if(VR===r)vEnd(b,got)},delay)};
r.onstart=function(){clearTimeout(VT);VT=setTimeout(function(){if(VR===r)vEnd(b)},15000)};
r.onresult=function(e){var res=e.results[e.results.length-1];if(!res.isFinal){vcap(res[0].transcript||'Listening\u2026');return}
var bt='',bs=-1,i,t,sc;for(i=0;i<res.length;i++){t=String(res[i].transcript||'').replace(/[<>"]/g,'').trim();if(!t)continue;sc=vScore(t,res[i].confidence||0);if(sc>bs){bs=sc;bt=t}}
if(!bt)return;got=true;r._done=true;vcap(bt,900);open($('#so'));$('#si').value=bt;sr(bt);fin(500)};
r.onspeechend=function(){try{r.stop()}catch(x){}fin(1500)};
r.onnomatch=function(){toast('Could not understand. Please try again')};
r.onerror=function(e){var m={'not-allowed':'Please allow microphone access','service-not-allowed':'Please allow microphone access','audio-capture':'No microphone found','network':'Voice search needs internet','no-speech':'Did not hear anything. Tap the mic and speak'}[e.error];if(m)toast(m);else if(e.error!='aborted')toast('Could not hear you. Please try again');fin(0)};
r.onend=function(){if(VR===r){vEnd(b,got);if(got)vcap(VCAP.textContent,700)}};
var go=function(n){try{r.start()}catch(x){if(n<2)setTimeout(function(){if(VR===r)go(n+1)},250);else vEnd(b)}};go(0)};
function bnSet(k){BNK=k;var i=['home','pages','category','trending','profile'].indexOf(k);$$('[data-bn]').forEach(function(a){var on=a.dataset.bn==k;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});$('#bn').style.setProperty('--i',i)}
var PGR=/^(pages|category|trending|cat-(kitchen|fashion|home|beauty|accessories|gadgets))$/;
function bnHash(k){try{var h=PGR.test(k)?'#'+k:'';if(h||PGR.test(location.hash.slice(1)))history.replaceState(null,'',h||location.pathname+location.search)}catch(e){}}
function anyTp(){return TPG.some(function(t){return t.classList.contains('open')})}
function hcOpen(n){skShow('cat');closeAll();tpClose();var t=$('#tp-'+n);if(t){scrollTo({top:0,behavior:'instant'});t.classList.add('open')}bnHash(n);bnSet('home')}
function tpClose(){TPG.forEach(function(t){t.classList.remove('open')})}
var SK=$('#sk'),skT=0;
function skShow(k){clearTimeout(skT);SK.classList.toggle('cat',k=='cat');SK.style.setProperty('--skbg','#faf9f7');SK.classList.add('on');skT=setTimeout(function(){SK.classList.remove('on')},520)}
function bnOpen(k){var from=BNK;
if(k==from&&k!='profile'&&!(k=='home'&&anyTp())){if(k=='home'){if($('#sp').classList.contains('open'))closeAll();scrollTo({top:0,behavior:'smooth'})}return}
if(k!='profile')skShow(k);
closeAll();tpClose();BNK=k;
if(k=='home')scrollTo({top:0,behavior:'instant'});
else if(k=='profile'){PL={sent:false,m:'',otp:''};rpp();open($('#pp'))}
else{var t=$('#tp-'+k);if(t){scrollTo({top:0,behavior:'instant'});t.classList.add('open');if(k=='trending')loadTrend()}}
bnHash(k);bnSet(k)}
document.addEventListener('click',function(e){var a=e.target.closest('#bn [data-bn],#dn [data-bn]');if(a)bnOpen(a.dataset.bn)});
function bnSync(){var k='home',o=false,nv=false,cur='';if($('#pp').classList.contains('open'))k='profile';else TPG.forEach(function(t){if(t.classList.contains('open')){o=true;var n=t.id.slice(3);if(/^cat-/.test(n))cur=n.slice(4);else{k=n;nv=true}}});var rt=document.documentElement.classList;rt.toggle('tpo',o);rt.toggle('tpn',nv);$$('#hcat .hc').forEach(function(b){b.classList.toggle('on',cur?b.dataset.hc.toLowerCase()==cur:b.dataset.hc=='foryou')});bnSet(k)}
[$('#pp')].concat(TPG).forEach(function(el){new MutationObserver(bnSync).observe(el,{attributes:true,attributeFilter:['class']})});
bnSet('home');
if(PGR.test(location.hash.slice(1))){var hk=location.hash.slice(1);if(/^cat-/.test(hk))hcOpen(hk);else bnOpen(hk)}
})();
/* ===== v20: search bars - "Search" stays, the item name changes one by one ===== */
/* Pages page: brands (sellers who switched their page ON in the seller dashboard) */
function brLoad(){if(!sb)return;Promise.all([sb.rpc('public_brands'),sb.from('seller_categories').select('seller_id,name,product_ids,sort').order('sort'),sb.from('seller_banners').select('id,seller_id,image,link_type,link_value,sort').order('sort')]).then(function(x){if(x[0].error)return;BR=x[0].data||[];BRC=x[1].error?[]:x[1].data;BRB=x[2].error?[]:x[2].data;BRD=true;brPaint()}).catch(function(){})}
function brPaint(){var box=$('#tp-pages .tpi');if(!box)return;var ini=function(n){return esc0(String(n||'B').trim().charAt(0).toUpperCase())},bg=function(u,w){return u?' style="background-image:url(\''+U(u,w).replace(/'/g,'%27')+'\')"':''},cnt=function(id){return P.filter(function(p){return p.sid==id}).length},b=BRV&&BR.filter(function(x){return x.user_id==BRV})[0];
if(BRV&&!b){BRV=null}
if(!b){box.innerHTML='<div class="brh"><h2>Brands</h2><p>Discover the brands selling on Peedya</p></div>'+(BR.length?'<div class="brl">'+BR.map(function(x){var n=cnt(x.user_id);return'<article class="brc" data-br="'+x.user_id+'"><div class="brcv"'+bg(x.cover_photo,800)+'></div><div class="brm"><div class="brav"'+bg(x.profile_photo,200)+'>'+(x.profile_photo?'':ini(x.brand_name))+'</div><div class="brt"><b>'+esc0(x.brand_name)+'</b><span>by '+esc0(x.seller_name)+'</span></div><span class="brn">'+n+' product'+(n==1?'':'s')+'</span></div>'+(x.about?'<p>'+esc0(x.about)+'</p>':'')+'</article>'}).join('')+'</div>':'<p class="bre">'+(BRD?'No brands yet. Check back soon.':'Loading brands\u2026')+'</p>');return}
var bns=BRB.filter(function(x){return x.seller_id==b.user_id}),cats=BRC.filter(function(c){return c.seller_id==b.user_id}),f=BRF=='all'?null:cats.filter(function(c){return String(c.name)==BRF})[0],ids=f?f.product_ids:null,list=P.filter(function(p){return p.sid==b.user_id&&(!ids||ids.indexOf(p.id)>=0)});
box.innerHTML='<button type="button" class="brb" data-brback>\u2190 All brands</button><div class="brd"><div class="brcv big"'+bg(b.cover_photo,1200)+'></div><div class="brm big"><div class="brav big"'+bg(b.profile_photo,300)+'>'+(b.profile_photo?'':ini(b.brand_name))+'</div><div class="brt"><b>'+esc0(b.brand_name)+'</b><span>by '+esc0(b.seller_name)+'</span></div></div>'+(b.about?'<p class="bra">'+esc0(b.about)+'</p>':'')+'</div>'
+(bns.length?'<div class="brbn">'+bns.map(function(x,i){return'<a href="#" data-brbn="'+x.id+'"><img src="'+U(x.image,900)+'" alt="" loading="lazy" decoding="async"></a>'}).join('')+'</div>':'')
+(cats.length?'<div class="brcs"><button type="button" class="'+(BRF=='all'?'on':'')+'" data-brc="all">All</button>'+cats.map(function(c){return'<button type="button" class="'+(BRF==c.name?'on':'')+'" data-brc="'+esc0(c.name)+'">'+esc0(c.name)+'</button>'}).join('')+'</div>':'')
+(list.length?'<div class="brg">'+list.map(function(p){return card(p)}).join('')+'</div>':'<p class="bre">No products here yet.</p>')}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-br],[data-brback],[data-brc],[data-brbn]');if(!a||!a.closest('#tp-pages'))return;e.preventDefault();e.stopPropagation();if(a.dataset.brbn){var x=BRB.filter(function(y){return y.id==a.dataset.brbn})[0];if(x&&x.link_type=='product')goBanner({t:'product',v:x.link_value});else if(x&&x.link_type=='category'){BRF=x.link_value;brPaint();var c=$('#tp-pages .brcs');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})}return}if(a.dataset.br){BRV=a.dataset.br;BRF='all'}else if(a.dataset.brback){BRV=null;BRF='all'}else BRF=a.dataset.brc;brPaint();scrollTo({top:0,behavior:'instant'})},true);
(function(){var t=document.getElementById('tp-pages');if(!t)return;new MutationObserver(function(){if(t.classList.contains('open')){brPaint();brLoad()}}).observe(t,{attributes:true,attributeFilter:['class']})})();
(function(){var t=document.getElementById('tp-pages');if(!t)return;var f=function(){document.documentElement.classList.toggle('pgs',t.classList.contains('open'))};new MutationObserver(f).observe(t,{attributes:true,attributeFilter:['class']});f()})();
(function(){var W=['products','fashion','home','kitchen','shoes','slippers','shirts','pants'],i=0,R=document.querySelectorAll('.rw');if(!R.length)return;
for(var k=0;k<R.length;k++){var b=document.createElement('b');b.textContent=W[0];R[k].appendChild(b)}
setInterval(function(){i=(i+1)%W.length;for(var k=0;k<R.length;k++)(function(e){var o=e.lastChild,n=document.createElement('b');n.textContent=W[i];n.className='in';if(o)o.className='out';e.appendChild(n);setTimeout(function(){if(o&&o.parentNode)o.parentNode.removeChild(o);n.className=''},560)})(R[k])},2300)})();
