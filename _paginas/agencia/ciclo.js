(function(){
var c=document.querySelector('.ciclo');if(!c)return;
var ets=[].slice.call(c.querySelectorAll('.et')),bs=[].slice.call(c.querySelectorAll('.mapa button')),a=document.getElementById('c-ant'),p=document.getElementById('c-prox'),i=0,prox=p.textContent;
function ir(n){i=n;ets.forEach(function(e,k){e.classList.toggle('on',k===n);});
bs.forEach(function(b){var on=b.dataset.n===ets[n].dataset.no;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
a.disabled=n===0;p.textContent=n===ets.length-1?p.dataset.fim:prox;}
c.classList.add('js');c.querySelector('.nav-c').hidden=false;
bs.forEach(function(b){b.addEventListener('click',function(){ir(+b.dataset.i);});});
a.addEventListener('click',function(){if(i)ir(i-1);});
p.addEventListener('click',function(){ir(i===ets.length-1?5:i+1);});
ir(0);
})();
