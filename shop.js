(() => {
  "use strict";
  const storageKey="clairiere-panier-v1";
  const $=selector=>document.querySelector(selector);
  const model=ShopModel;
  let cart={};
  try { cart=model.sanitizeCart(JSON.parse(localStorage.getItem(storageKey)||"{}")); } catch {}
  let category="all";
  let search="";
  let toastTimer;
  const grid=$('#product-grid'), searchInput=$('#shop-search'), dialog=$('#cart-dialog'), orderPanel=$('#order-panel');
  const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a;};
  function button(label, cls, handler) { const b=el('button',cls,label);b.type="button";b.addEventListener('click',handler);return b; }
  function productPhoto(product, cls) {
    const photo=el('div',cls||'product-photo');
    photo.setAttribute('role','img');photo.setAttribute('aria-label',product.name);
    if(product.crop) {
      const [x,y,size]=product.crop;
      photo.style.backgroundImage='url("assets/facebook-cover.jpg")';
      photo.style.backgroundSize=(940/size*100)+'% auto';
      photo.style.backgroundPosition=(x/(940-size)*100)+'% '+(y/(788-size)*100)+'%';
    } else {
      photo.style.backgroundImage='url("'+product.image+'")';
      photo.style.backgroundSize='cover';
      photo.style.backgroundPosition='center';
    }
    return photo;
  }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(cart)); } catch {}
    updateCount();
  }
  function updateCount(){
    const n=model.count(cart);
    document.querySelectorAll('.cart-count').forEach(e=>e.textContent=n);
    $('.cart-trigger').setAttribute('aria-label','Ouvrir mon panier, '+n+' article'+(n>1?'s':''));
    $('#cart-title-count').textContent=n?'('+n+')':'';
  }
  function announce(message) {
    const t=$('#shop-toast'); clearTimeout(toastTimer);
    t.textContent=message;t.hidden=false;
    toastTimer=setTimeout(()=>{t.hidden=true;},3000);
  }
  function addProduct(id){
    if((cart[id]||0)>=99){announce("La quantité maximale est de 99.");return;}
    cart[id]=(cart[id]||0)+1;save();renderCart();
    announce(model.byId.get(id).name+" ajouté au panier");
  }
  function renderProducts(){
    const list=model.filter(category,search);
    grid.replaceChildren();
    for(const p of list){
      const card=el('article','product-card');
      const photo=productPhoto(p);
      const info=el('div','product-info');
      info.append(el('span','product-category',p.categoryName),el('h3','product-name',p.name),el('p','product-description',p.description));
      const foot=el('div','product-footer');
      const label=el('span','product-price',model.price(p));foot.append(label);
      const add=button('Ajouter','product-add',()=>addProduct(p.id));add.setAttribute('aria-label','Ajouter '+p.name+' au panier');
      foot.append(add); info.append(foot);card.append(photo,info);grid.append(card);
    }
    $('#catalog-count').textContent=list.length+' création'+(list.length!==1?'s':'');
    $('#empty-results').hidden=!!list.length;
    $('#clear-filters').hidden=category==='all'&&!search.trim();
    document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
  }
  function resetFilters(){category='all';search='';searchInput.value='';renderProducts();}
  document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;renderProducts();}));
  searchInput.addEventListener('input',()=>{search=searchInput.value;renderProducts();});
  $('#clear-filters').addEventListener('click',resetFilters);
  $('#show-all').addEventListener('click',resetFilters);
  function updateMessage(){$('#order-message').value=model.message(cart,$('#order-note').value); $('#copy-feedback').textContent='';}
  function changeQuantity(id,amount,focusTarget) {
    const n=(cart[id]||0)+amount;
    if(n<=0)delete cart[id];else cart[id]=Math.min(99,n);
    save();renderCart();
    const target=dialog.querySelector('[data-control="'+focusTarget+'"][data-id="'+id+'"]');
    if(target&&!target.disabled)target.focus();
    else if(model.count(cart))$('#prepare-order').focus();
    else $('#browse-products').focus();
  }
  function renderCart(){
    updateCount();const lines=model.lines(cart), n=model.count(cart);
    $('#cart-empty').hidden=!!lines.length;$('#cart-content').hidden=!lines.length;
    if(!lines.length){orderPanel.hidden=true;return;}
    const list=$('#cart-items');list.replaceChildren();
    for(const {product:p,qty} of lines){
      const row=el('li','cart-item');row.append(productPhoto(p,'cart-thumbnail'));
      const info=el('div','cart-item-info');info.append(el('h3','cart-item-name',p.name),el('p','cart-price',model.price(p)));
      const controls=el('div','cart-item-controls');
      const step=el('div','quantity-control');
      const minus=button('−','qty-button',()=>changeQuantity(p.id,-1,'minus'));minus.setAttribute('aria-label','Diminuer la quantité de '+p.name);minus.dataset.control='minus';minus.dataset.id=p.id;
      const plus=button('+','qty-button',()=>changeQuantity(p.id,1,'plus'));plus.setAttribute('aria-label','Augmenter la quantité de '+p.name);plus.dataset.control='plus';plus.dataset.id=p.id;plus.disabled=qty===99;
      const display=el('span','qty-value',String(qty));display.setAttribute('aria-label',qty+' exemplaire'+(qty>1?'s':''));
      step.append(minus,display,plus);
      const remove=button('Retirer','remove-item',()=>changeQuantity(p.id,-qty,'remove'));remove.dataset.control='remove';remove.dataset.id=p.id;remove.setAttribute('aria-label','Retirer '+p.name);
      controls.append(step,remove);info.append(controls);row.append(info);list.append(row);
    }
    $('#cart-summary-count').textContent=n+' article'+(n>1?'s':'');
    const total=model.total(cart);
    $('#cart-total').textContent=total.allKnown?model.money(total.amount):(total.amount>0?model.money(total.amount)+' + tarifs à confirmer':'Tarifs sur demande');
    updateMessage();
  }
  $('.cart-trigger').addEventListener('click',()=>{renderCart();if(!dialog.open)dialog.showModal();});
  $('.cart-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  $('#browse-products').addEventListener('click',()=>{dialog.close();location.hash='boutique';});
  $('#prepare-order').addEventListener('click',()=>{orderPanel.hidden=false;updateMessage();$('#order-note').focus();orderPanel.scrollIntoView({block:'start',behavior:'smooth'});});
  $('#order-note').addEventListener('input',updateMessage);
  $('#copy-order').addEventListener('click',async ()=>{
    const area=$('#order-message'), msg=area.value, feedback=$('#copy-feedback');
    try {
      if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(msg);
      feedback.textContent='Message copié ! Ouvrez Facebook ou Instagram, puis collez-le dans votre conversation.';
    } catch {
      area.focus();area.select();area.setSelectionRange(0,area.value.length);
      feedback.textContent='Le message est sélectionné. Copiez-le, puis ouvrez Facebook ou Instagram pour le coller.';
    }
  });
  renderProducts();renderCart();
})();
