'use strict';
const $=q=>document.querySelector(q);
const all=q=>Array.from(document.querySelectorAll(q));
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const cake=$('#cake'),cover=$('#finish'),swatches=all('[data-color]');
const type=$('#type'),amount=$('#amount'),taste=$('#taste'),date=$('#date');
const flavors=[
 ['Малиновый пломбир','Ванильный бисквит, крем со вкусом пломбира и малиновая начинка. Ягодная кислинка оттеняет сливочную сладость.','#e3ad65','#c91948'],
 ['Шоколадка','Классический вариант для тех, кто любит насыщенный шоколадный вкус. Степень сладости и состав крема уточните у Ольги.','#74361e','#472015'],
 ['Карамелька','Мягкий карамельный вкус для любителей сладкой классики. Уточните у кондитера, какие варианты декора подойдут к начинке.','#db9954','#b24d10'],
 ['Красный бархат','Яркий контраст красных коржей и светлого крема. Такой разрез особенно красиво смотрится на праздничном столе.','#aa1834','#e87577']
];
const honey=['Со сметанным кремом','Фисташковый','Карамельный','Шоколадный','Малиновый','Кокосовый'];
const products=[
 ['Вес, кг',1800,'кг',2],['Количество, шт.',1250,'шт.',1],['Количество, шт.',140,'шт.',6],
 ['Вес, кг',0,'кг',2],['Вес, кг',0,'кг',3],['Количество, шт.',0,'шт.',1]
];
const money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n)+' ₽';
function estimate(index,n){
 const [,rate,unit]=products[index];
 if(!rate)return ['Индивидуальный расчёт','Цена по запросу'];
 if(!Number.isFinite(n)||n<=0)return ['Предварительная стоимость','Укажите количество'];
 return [money(rate)+' × '+n.toLocaleString('ru-RU')+' '+unit,'от '+money(rate*n)];
}
function total(){
 const [basis,sum]=estimate(type.selectedIndex,amount.valueAsNumber);
 $('#basis').textContent=basis;$('#total').textContent=sum;
}
let chosen=0;
function selectProduct(index){
 type.selectedIndex=index;const [unit,,measure,initial]=products[index];
 $('#unit').textContent=unit;amount.step=amount.min=measure==='кг'?'0.1':'1';amount.value=initial;
 const options=index===3?honey:index===5?[]:flavors.map(f=>f[0]).concat(['Клубничка','Наполеон','Птичье молоко']);
 taste.replaceChildren(...options.concat('Обсудить с кондитером').map(label=>new Option(label,label)));
 taste.selectedIndex=[0,4].includes(index)?chosen:options.length;
 total();
}
type.onchange=()=>selectProduct(type.selectedIndex);
amount.oninput=total;
function chooseFlavor(index){
 chosen=index;
 const [,desc,crumb,jam]=flavors[index];
 $('#slice').style.setProperty('--crumb',crumb);$('#slice').style.setProperty('--jam',jam);
 $('#description').textContent=desc;
 Array.from($('#tastes').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
 if([0,4].includes(type.selectedIndex))taste.selectedIndex=index;
}
flavors.forEach(([name],i)=>{
 const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>chooseFlavor(i);$('#tastes').append(btn);
});
selectProduct(0);chooseFlavor(0);
$('#useTaste').onclick=()=>{if(![0,4].includes(type.selectedIndex))selectProduct(0);taste.selectedIndex=chosen};
taste.onchange=()=>{if([0,4].includes(type.selectedIndex)&&taste.selectedIndex<flavors.length)chooseFlavor(taste.selectedIndex)};
function color(i){
 swatches.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 if(!swatches[i])return;
 cover.selectedIndex=i;
 cake.src='media/'+swatches[i].dataset.color+'.webp';
 cake.alt=swatches[i].getAttribute('aria-label')+' торт с вишней и кремовыми гирляндами';
}
swatches.forEach((b,i)=>b.onclick=()=>color(i));
cover.onchange=()=>color(cover.selectedIndex);
all('[data-product]').forEach(card=>{
 card.onclick=()=>{selectProduct(Number(card.dataset.product));$('#order').scrollIntoView();type.focus({preventScroll:true})};
 if(motion){
 card.onpointermove=e=>{
 if(e.pointerType!=='mouse')return;
 const r=card.getBoundingClientRect();
 card.style.setProperty('--x',((e.clientY-r.top)/r.height-.5)*-10+'deg');
 card.style.setProperty('--y',((e.clientX-r.left)/r.width-.5)*10+'deg');
 };
 card.onpointerleave=()=>card.removeAttribute('style');
 }
});
function updateDate(){date.min=new Date(Date.now()+7*3600000).toISOString().slice(0,10)}
updateDate();date.onfocus=updateDate;
function request(kind,n,unit,day,flavor,decor,wish){
 return ['Здравствуйте, Ольга Валентиновна! Хочу обсудить заказ.',kind+', '+n.toLocaleString('ru-RU')+' '+unit,
 day?'Дата — '+day.split('-').reverse().join('.')+'.':'Дату уточню отдельно.',
 'Начинка — '+flavor.toLowerCase()+'.','Оформление — '+decor.toLowerCase()+'.',wish,
 'Подскажите, пожалуйста, сможете ли принять заказ и сколько он будет стоить?'].filter(Boolean).join('\n');
}
const dialog=$('dialog'),result=$('#result');
$('form').onsubmit=e=>{
 e.preventDefault();updateDate();if(!e.target.reportValidity())return;
 result.value=request(type.value,amount.valueAsNumber,products[type.selectedIndex][2],date.value,taste.value,cover.value,$('#wish').value.trim());
 $('[role=status]').textContent='';dialog.showModal();
};
$('#close').onclick=()=>dialog.close();
$('#copy').onclick=async()=>{
 const status=$('[role=status]');
 try{await navigator.clipboard.writeText(result.value);status.textContent='Скопировано. Откройте VK и вставьте сообщение.'}
 catch{result.focus();result.select();status.textContent='Скопируйте выделенный текст вручную.'}
};
function menu(open){
 $('#menu').classList.toggle('open',open);$('#burger').setAttribute('aria-expanded',String(open));$('#burger').textContent=open?'×':'☰';
}
$('#burger').onclick=()=>menu(!$('#menu').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const canvas=$('#spark'),ctx=canvas.getContext('2d');
ctx.lineWidth=1.2;ctx.strokeStyle='#ffcbac50';
for(const r of [424,434]){ctx.beginPath();ctx.arc(500,505,r,Math.PI*.67,Math.PI*2.33);ctx.stroke()}
for(const [x,y,r] of [[120,272,32],[172,230,12],[821,177,21],[910,573,29],[84,624,16],[703,80,11]]){
 ctx.beginPath();ctx.moveTo(x,y-r*1.35);
 for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])ctx.quadraticCurveTo(x,y,x+r*a,y+r*b*1.35);
 ctx.fillStyle='#ffdbb9';ctx.fill();
}
if(motion){
 let x=0,y=0,tx=0,ty=0,frame=0;
 function move(){
 x+=(tx-x)*.095;y+=(ty-y)*.095;
 cake.style.transform='translate3d('+x+'px,'+y+'px,0)';
 canvas.style.transform='translate3d('+(-x*.65)+'px,'+(-y*.65)+'px,0)';
 frame=Math.abs(tx-x)+Math.abs(ty-y)>.025?requestAnimationFrame(move):0;
 }
 function point(a,b){tx=a;ty=b;if(!frame)move()}
 $('.hero').onpointermove=e=>{
 if(e.pointerType!=='mouse')return;
 const r=e.currentTarget.getBoundingClientRect();
 point(((e.clientX-r.left)/r.width-.5)*22,((e.clientY-r.top)/r.height-.5)*15);
 };
 $('.hero').onpointerleave=()=>point(0,0);
}
