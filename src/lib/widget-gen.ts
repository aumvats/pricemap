import type { PricingRow, Project } from "@/types";

export function generateWidgetJS(
  project: Project,
  rows: PricingRow[]
): string {
  const pricingData = rows.map((row) => ({
    cc: row.country.cca2,
    name: row.country.name,
    symbol: row.country.currencySymbol,
    code: row.country.currencyCode,
    prices: row.totalsWithTax,
    tiers: project.tiers.map((t) => t.name),
  }));

  const theme = project.widget_theme;
  const isDark = theme === "dark";

  // Widget uses safe DOM methods (createElement, textContent) — no innerHTML
  return `(function(){
  var d=document;
  var data=${JSON.stringify(pricingData)};
  var tzMap=${JSON.stringify(getTzSubset())};
  var isDark=${isDark};

  function detect(){
    try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;return tzMap[tz]||null}catch(e){return null}
  }

  function fmt(n,code){
    try{return new Intl.NumberFormat('en-US',{style:'currency',currency:code,minimumFractionDigits:2}).format(n)}
    catch(e){return code+' '+n.toFixed(2)}
  }

  function el(tag,styles,text){
    var e=d.createElement(tag);
    if(styles)Object.assign(e.style,styles);
    if(text)e.textContent=text;
    return e;
  }

  function render(){
    var els=d.querySelectorAll('[data-pricemap]');
    if(!els.length)return;
    var cc=detect();
    var row=cc?data.find(function(r){return r.cc===cc}):null;
    if(!row)row=data.find(function(r){return r.code==='USD'})||data[0];
    if(!row)return;

    var bg=isDark?'#1e293b':'#ffffff';
    var border=isDark?'#334155':'#e2e8f0';
    var text=isDark?'#f8fafc':'#0f172a';
    var sub=isDark?'#94a3b8':'#64748b';

    els.forEach(function(container){
      container.textContent='';
      var wrap=el('div',{fontFamily:'Inter,system-ui,sans-serif',background:bg,border:'1px solid '+border,borderRadius:'12px',padding:'16px',maxWidth:'320px'});
      wrap.appendChild(el('div',{fontSize:'13px',color:sub,marginBottom:'8px'},'Pricing for '+row.name));
      row.tiers.forEach(function(tier,i){
        var line=el('div',{display:'flex',justifyContent:'space-between',alignItems:'baseline',padding:'8px 0',borderTop:i>0?'1px solid '+border:'none'});
        line.appendChild(el('span',{fontSize:'15px',color:text,fontWeight:'500'},tier));
        line.appendChild(el('span',{fontFamily:"'JetBrains Mono',monospace",fontSize:'15px',color:text,fontWeight:'600'},fmt(row.prices[i],row.code)));
        wrap.appendChild(line);
      });
      var footer=el('div',{fontSize:'11px',color:sub,marginTop:'8px',textAlign:'center'});
      footer.textContent='Includes local tax \\u00B7 Powered by PriceMap';
      wrap.appendChild(footer);
      container.appendChild(wrap);
    });
  }

  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',render);else render();
})();`;
}

function getTzSubset(): Record<string, string> {
  return {
    "Europe/Berlin":"DE","Europe/Paris":"FR","Europe/Rome":"IT","Europe/Madrid":"ES",
    "Europe/London":"GB","Europe/Stockholm":"SE","Europe/Copenhagen":"DK",
    "Europe/Warsaw":"PL","Europe/Prague":"CZ","Europe/Budapest":"HU",
    "Europe/Zurich":"CH","Europe/Oslo":"NO","Europe/Amsterdam":"NL",
    "Europe/Brussels":"BE","Europe/Vienna":"AT","Europe/Lisbon":"PT",
    "Europe/Dublin":"IE","Europe/Helsinki":"FI","Europe/Athens":"GR",
    "Europe/Bucharest":"RO","Europe/Sofia":"BG","Europe/Zagreb":"HR",
    "Asia/Tokyo":"JP","Australia/Sydney":"AU","Pacific/Auckland":"NZ",
    "Asia/Singapore":"SG","Asia/Seoul":"KR","Asia/Kolkata":"IN",
    "Asia/Shanghai":"CN","Asia/Hong_Kong":"HK","Asia/Bangkok":"TH",
    "Asia/Manila":"PH","America/New_York":"US","America/Chicago":"US",
    "America/Denver":"US","America/Los_Angeles":"US","America/Toronto":"CA",
    "America/Vancouver":"CA","America/Mexico_City":"MX","America/Sao_Paulo":"BR",
    "Africa/Johannesburg":"ZA","Asia/Jerusalem":"IL","Europe/Istanbul":"TR"
  };
}
