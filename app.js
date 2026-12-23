const KEY = "saldo-investimentos-v1";
const COLORS = ["#397b52","#7da889","#b7cbb9","#d3a85d","#6d8eae","#b47b73","#8e82ae"];
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(n)||0);
const number = n => new Intl.NumberFormat("pt-BR",{maximumFractionDigits:6}).format(Number(n)||0);
const dateToday = () => new Date().toISOString().slice(0,10);
const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now())+Math.random();
const seed = {
  assets:[
    {id:"seed-mxrf11",ticker:"MXRF11",name:"Maxi Renda FII",type:"FII",qty:130,price:8.77,avg:8.77,dividend:.095},
    {id:"seed-rzag11",ticker:"RZAG11",name:"Riza Agro FII",type:"FII",qty:100,price:7.53,avg:7.53,dividend:.12},
    {id:"seed-vghf11",ticker:"VGHF11",name:"Valora Hedge Fund",type:"FII",qty:0,price:3.89,avg:3.89,dividend:.07},
    {id:"seed-gare11",ticker:"GARE11",name:"Guardian Real Estate",type:"FII",qty:0,price:7.95,avg:7.95,dividend:.08},
    {id:"seed-knsc11",ticker:"KNSC11",name:"Kinea Securities",type:"FII",qty:0,price:8.36,avg:8.36,dividend:.09}
  ],
  transactions:[], hidden:false, seeded:true
};
let state = load();
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.assets))return x;}catch(e){}return structuredClone(seed);}
function save(){localStorage.setItem(KEY,JSON.stringify(state));}
function totals(){const active=state.assets.filter(a=>a.qty>0);const market=active.reduce((s,a)=>s+a.qty*a.price,0);const cost=active.reduce((s,a)=>s+a.qty*a.avg,0);const monthly=active.reduce((s,a)=>s+a.qty*a.dividend,0);return {active,market,cost,monthly,profit:market-cost};}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2600);}
function render(){
 const t=totals();$("totalValue").textContent=state.hidden?"••••••":money(t.market);$("investedValue").textContent=state.hidden?"••••••":money(t.cost);$("monthlyIncome").textContent=state.hidden?"••••":money(t.monthly);$("annualIncome").textContent=state.hidden?"••••":money(t.monthly*12);$("profitValue").textContent=state.hidden?"••••":money(t.profit);
 $("profitValue").className=t.profit>=0?"positive":"negative";$("assetCount").textContent=`${t.active.length} ${t.active.length===1?"ativo":"ativos"}`;$("portfolioChange").textContent=t.cost?`${t.profit>=0?"+":""}${((t.profit/t.cost)*100).toFixed(2).replace(".",",")}%`:"Posições iniciais";
 $("portfolioRows").innerHTML="";$("emptyPortfolio").hidden=t.active.length>0;
 t.active.forEach(a=>{const tr=document.createElement("tr");const pl=(a.price-a.avg)*a.qty;tr.innerHTML=`<td><div class="asset-name"><span class="asset-avatar">${esc(a.ticker.slice(0,3))}</span><span><strong>${esc(a.ticker)}</strong><small>${esc(a.type)}</small></span></div></td><td>${number(a.qty)}</td><td>${money(a.price)}</td><td><strong>${money(a.qty*a.price)}</strong><br><small class="${pl>=0?"positive":"negative"}">${pl>=0?"+":""}${money(pl)}</small></td><td>${money(a.qty*a.dividend)}</td><td><div class="row-actions"><button class="icon-action" data-action="buy" data-id="${a.id}" title="Comprar">＋</button><button class="icon-action" data-action="sell" data-id="${a.id}" title="Retirar">−</button><button class="icon-action" data-action="edit" data-id="${a.id}" title="Editar">✎</button></div></td>`;$("portfolioRows").appendChild(tr);});
 $("allocationTotal").textContent=state.hidden?"••••":money(t.market).replace(",00","");renderAllocation(t.active,t.market);renderActivity();
}
function renderAllocation(assets,total){const legend=$("allocationLegend");legend.innerHTML="";if(!assets.length){$("donut").style.background="#e6ece7";return;}let cursor=0;const parts=assets.map((a,i)=>{const pct=total?a.qty*a.price/total*100:0;const start=cursor;cursor+=pct;return `${COLORS[i%COLORS.length]} ${start}% ${cursor}%`;});$("donut").style.background=`conic-gradient(${parts.join(",")})`;assets.slice().sort((a,b)=>b.qty*b.price-a.qty*a.price).slice(0,6).forEach(a=>{const i=assets.indexOf(a),el=document.createElement("div");el.className="legend-item";el.innerHTML=`<span class="legend-dot" style="background:${COLORS[i%COLORS.length]}"></span><span>${esc(a.ticker)}</span><b>${total?(a.qty*a.price/total*100).toFixed(1).replace(".",","):"0"}%</b>`;legend.appendChild(el);});}
function renderActivity(){const list=$("activityList");list.innerHTML="";const tx=state.transactions.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);$("emptyActivity").hidden=tx.length>0;tx.forEach(x=>{const a=state.assets.find(z=>z.id===x.assetId);const row=document.createElement("div");row.className="activity-row";row.innerHTML=`<span class="activity-symbol ${x.type==="venda"?"sell":""}">${x.type==="venda"?"↗":"↙"}</span><div><strong>${x.type==="venda"?"Retirada":"Compra"} · ${esc(a?.ticker||x.ticker)}</strong><small>${number(x.qty)} cotas · ${new Date(x.date+"T12:00:00").toLocaleDateString("pt-BR")}</small></div><span class="activity-date"></span><span class="activity-amount ${x.type==="venda"?"negative":"positive"}">${x.type==="venda"?"−":"+"}${money(x.qty*x.price)}</span>`;list.appendChild(row);});}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function openDialog(id){$(id).showModal();}
function closeDialogs(){$$("dialog").forEach(d=>d.close());}
function $$(sel){return [...document.querySelectorAll(sel)];}
function openAsset(a){$("investmentTitle").textContent=a?"Editar investimento":"Adicionar investimento";$("editId").value=a?.id||"";$("assetTicker").value=a?.ticker||"";$("assetType").value=a?.type||"FII";$("assetQty").value=a?.qty??"";$("assetPrice").value=a?.price??"";$("assetAverage").value=a?.avg??"";$("assetDividend").value=a?.dividend??"";openDialog("investmentDialog");}
function openTransaction(assetId,type){const sel=$("transactionAsset");sel.innerHTML=state.assets.map(a=>`<option value="${a.id}">${esc(a.ticker)}</option>`).join("");if(assetId)sel.value=assetId;$("transactionType").value=type||"compra";$("transactionQty").value="";$("transactionPrice").value=state.assets.find(a=>a.id===sel.value)?.price||"";$("transactionDate").value=dateToday();openDialog("transactionDialog");}
$("investmentForm").addEventListener("submit",e=>{e.preventDefault();const id=$("editId").value,ticker=$("assetTicker").value.trim().toUpperCase(),qty=+$("assetQty").value,price=+$("assetPrice").value,avg=$("assetAverage").value===""?price:+$("assetAverage").value,div=+$("assetDividend").value||0;if(!ticker||qty<0||price<0||avg<0){toast("Confira os valores informados.");return;}let a=state.assets.find(x=>x.id===id);if(a)Object.assign(a,{ticker,type:$("assetType").value,qty,price,avg,dividend:div});else state.assets.push({id:uid(),ticker,name:ticker,type:$("assetType").value,qty,price,avg,dividend:div});save();render();closeDialogs();toast("Investimento salvo automaticamente.");});
$("transactionForm").addEventListener("submit",e=>{e.preventDefault();const a=state.assets.find(x=>x.id===$("transactionAsset").value),type=$("transactionType").value,qty=+$("transactionQty").value,price=+$("transactionPrice").value,date=$("transactionDate").value;if(!a||qty<=0||price<0||!date){toast("Confira os dados da movimentação.");return;}if(type==="venda"&&qty>a.qty+1e-8){toast("A retirada não pode superar a quantidade disponível.");return;}if(type==="compra"){const total=a.qty*a.avg+qty*price;a.qty+=qty;a.avg=a.qty?total/a.qty:price;}else{a.qty-=qty;if(a.qty<1e-8)a.qty=0;}a.price=price;state.transactions.push({id:uid(),assetId:a.id,ticker:a.ticker,type,qty,price,date});save();render();closeDialogs();toast("Movimentação registrada.");});
$("portfolioRows").addEventListener("click",e=>{const b=e.target.closest("button[data-action]");if(!b)return;const a=state.assets.find(x=>x.id===b.dataset.id);if(b.dataset.action==="edit")openAsset(a);else openTransaction(a.id,b.dataset.action==="sell"?"venda":"compra");});
$("addBtn").onclick=()=>openAsset();$("emptyAddBtn").onclick=()=>openAsset();$("seeAllBtn").onclick=()=>document.querySelector("#portfolio").scrollIntoView({behavior:"smooth"});$("allActivityBtn").onclick=()=>{const all=state.transactions.slice().sort((a,b)=>b.date.localeCompare(a.date));if(!all.length){toast("Ainda não há movimentações.");return;}const lines=all.map(x=>`${x.date} | ${x.type} | ${x.ticker} | ${number(x.qty)} × ${money(x.price)}`).join("\n");const w=window.open("","_blank");if(w){w.document.write(`<pre style="font:14px monospace;white-space:pre-wrap;padding:24px">${esc(lines)}</pre>`);w.document.title="Histórico de movimentações";}};
$("hideValues").onclick=()=>{state.hidden=!state.hidden;save();render();$("hideValues").textContent=state.hidden?"◎":"◉";};
$("settingsBtn").onclick=()=>openDialog("settingsDialog");
$("settingsForm").addEventListener("submit",e=>{e.preventDefault();closeDialogs();fetchQuotes();toast("Configurações fechadas.");});
$$("[data-close]").forEach(b=>b.onclick=closeDialogs);
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`saldo-backup-${dateToday()}.json`;a.click();URL.revokeObjectURL(url);toast("Backup exportado.");};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!Array.isArray(x.assets)||!Array.isArray(x.transactions))throw Error();if(!confirm("Importar este backup substituirá os dados atuais deste navegador. Continuar?"))return;state=x;save();render();updateQuoteStatus();toast("Backup restaurado.");}catch(err){toast("Arquivo inválido. Selecione um backup do Saldo.");}e.target.value="";};
async function fetchQuotes(){
 const tickers=state.assets.filter(a=>a.type!=="Cripto").map(a=>a.ticker);
 const unique=[...new Set(tickers)].filter(t=>/^[A-Z0-9]{4,12}$/.test(t));
 if(!unique.length)return;
 try{
  const r=await fetch(`/.netlify/functions/quotes?symbols=${encodeURIComponent(unique.join(","))}`);
  if(!r.ok)throw Error(r.status===503?"Configure BRAPI_TOKEN no Netlify":"API");
  const data=await r.json();
  (data.results||[]).forEach(q=>{const a=state.assets.find(x=>x.ticker.toUpperCase()===q.symbol?.toUpperCase());if(a&&Number(q.regularMarketPrice)>0)a.price=Number(q.regularMarketPrice);});
  save();render();$("quoteStatus").textContent="Cotações conectadas";$("lastUpdate").textContent="Atualizado agora";
 }catch(e){$("quoteStatus").textContent="Cotação indisponível";$("lastUpdate").textContent=e.message==="Configure BRAPI_TOKEN no Netlify"?"Configure a API":"Tente novamente"; }
}
function updateQuoteStatus(){$("quoteStatus").textContent="Cotações automáticas";$("lastUpdate").textContent="Verificando API"; }
setInterval(()=>fetchQuotes(),10000);
$("footerDate").textContent=new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"});
updateQuoteStatus();render();fetchQuotes();
