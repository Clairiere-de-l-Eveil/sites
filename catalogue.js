/*
 * Catalogue établi à partir de la mosaïque de photographies Facebook.
 * priceCents : null = sur demande ; renseigner un nombre entier de centimes
 * d'euros lorsque le tarif est confirmé pour ce modèle.
 * crop : zone carrée de la photo publique d'origine, [x, y, côté].
 */
const CATALOGUE = [
  {id:"bracelet-multicolore", name:"Bracelet aux pierres multicolores", category:"bracelets", categoryName:"Bracelets", description:"Des perles aux couleurs lumineuses et contrastées.", crop:[276,3,242], priceCents:null},
  {id:"bracelet-violet", name:"Bracelet aux nuances violettes", category:"bracelets", categoryName:"Bracelets", description:"Une harmonie de perles violettes et claires.", crop:[556,104,219], priceCents:null},
  {id:"bracelet-turquoise", name:"Bracelet turquoise et multicolore", category:"bracelets", categoryName:"Bracelets", description:"Un assemblage de perles aux teintes joyeuses.", crop:[723,9,217], priceCents:null},
  {id:"boucles-symboles", name:"Boucles d’oreilles symboliques", category:"bijoux", categoryName:"Bijoux", description:"Des motifs célestes et végétaux dans des pendentifs ronds.", crop:[0,278,239], priceCents:null},
  {id:"colliers-pendentifs", name:"Colliers à pendentifs", category:"bijoux", categoryName:"Bijoux", description:"Une sélection de colliers aux pendentifs délicats.", crop:[1,6,228], priceCents:null},
  {id:"collier-rose", name:"Collier aux pierres roses", category:"bijoux", categoryName:"Bijoux", description:"Un pendentif aux formes douces et aux nuances rosées.", crop:[0,579,209], priceCents:null},
  {id:"suspension-lune", name:"Suspension Lune", category:"deco", categoryName:"Décoration", description:"Un croissant de lune décoré de perles et de breloques.", crop:[254,270,258], priceCents:null},
  {id:"attrape-reves", name:"Attrape-rêves rosé", category:"deco", categoryName:"Décoration", description:"Un objet décoratif lumineux aux détails délicats.", image:"assets/creation.jpg", priceCents:null},
  {id:"porte-cles", name:"Porte-clés et breloques", category:"accessoires", categoryName:"Accessoires", description:"Des accessoires inspirés des pierres et de la nature.", crop:[282,543,245], priceCents:null}
];
const ShopModel = (() => {
  const clean = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const money = n => new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n/100);
  const knownPrice = p => Number.isInteger(p.priceCents) && p.priceCents >= 0;
  const price = p => knownPrice(p) ? money(p.priceCents) : "Sur demande";
  const byId = new Map(CATALOGUE.map(p => [p.id,p]));
  function filter(category, search) {
    const terms=clean(search).split(/\s+/).filter(Boolean);
    return CATALOGUE.filter(p=>(category==="all"||p.category===category)&&terms.every(t=>clean([p.name,p.categoryName,p.description].join(" ")).includes(t)));
  }
  function sanitizeCart(cart) {
    const out={};
    if(cart && typeof cart==="object"&&!Array.isArray(cart)) for(const [id,q] of Object.entries(cart)) if(byId.has(id)&&Number.isInteger(q)&&q>0)out[id]=Math.min(99,q);
    return out;
  }
  const lines=cart=>Object.entries(sanitizeCart(cart)).map(([id,qty])=>({product:byId.get(id),qty}));
  const count=cart=>lines(cart).reduce((sum,line)=>sum+line.qty,0);
  function total(cart) {
    const selection=lines(cart);
    return {amount:selection.reduce((s,l)=>s+(knownPrice(l.product)?l.product.priceCents*l.qty:0),0), allKnown:selection.every(l=>knownPrice(l.product))};
  }
  function message(cart,note) {
    const sel=lines(cart);
    if(!sel.length)return "";
    const items=sel.map(({product:p,qty})=>"- "+qty+" × "+p.name+(knownPrice(p)?" ("+price(p)+" / pièce)":"")).join("\n");
    const extra=String(note||"").trim().slice(0,500);
    return "Bonjour La Clairière de l’Éveil !\n\nJe souhaite me renseigner sur les créations suivantes :\n"+items+"\n\n"+(extra?"Précisions : "+extra+"\n\n":"")+"Pourriez-vous me confirmer leur disponibilité, les tarifs et les modalités de livraison ou de retrait ?\n\nMerci beaucoup !";
  }
  return {filter, sanitizeCart, lines, count, total, price, money, message, byId};
})();
if(typeof module!=="undefined"&&module.exports)module.exports={CATALOGUE,ShopModel};
