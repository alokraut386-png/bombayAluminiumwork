// Set dynamic year
(function(){
  var y=document.getElementById('year');
  if(y){ y.textContent=new Date().getFullYear(); }
})();

// Smooth scroll for same-page links
document.addEventListener('click',function(e){
  var a=e.target.closest('a[href^="#"]');
  if(!a) return;
  var id=a.getAttribute('href');
  if(id.length>1){
    var el=document.querySelector(id);
    if(el){
      e.preventDefault();
      window.scrollTo({top:el.getBoundingClientRect().top+window.pageYOffset-72,behavior:'smooth'});
    }
  }
});

// Scroll reveal
var reveal=function(){
  var els=document.querySelectorAll('[data-animate]');
  var vh=window.innerHeight;
  els.forEach(function(el){
    var rect=el.getBoundingClientRect();
    if(rect.top<vh-60){ el.classList.add('in-view'); }
  });
};
['load','scroll'].forEach(function(evt){ window.addEventListener(evt,reveal,{passive:true}); });


