(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[90317,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={bindSnapshot:function(){return k},createAsyncLocalStorage:function(){return i},createSnapshot:function(){return l},getOrCreateGlobalAsyncLocalStorage:function(){return j}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=Error("Invariant: AsyncLocalStorage accessed in runtime where it is not available");class g{disable(){throw f}getStore(){}run(){throw f}exit(){throw f}enterWith(){throw f}static bind(a){return a}}let h="u">typeof globalThis&&globalThis.AsyncLocalStorage;function i(){return h?new h:new g}function j(a){let b=Symbol.for(`@next/${a}@16.5.3`),c=globalThis;return c[b]??=i()}function k(a){return h?h.bind(a):g.bind(a)}function l(){return h?h.snapshot():function(a,...b){return a(...b)}}},42344,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"workAsyncStorageInstance",{enumerable:!0,get:function(){return d}});let d=(0,a.r(90317).getOrCreateGlobalAsyncLocalStorage)("work-async-storage")},63599,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"workAsyncStorage",{enumerable:!0,get:function(){return d.workAsyncStorageInstance}});let d=a.r(42344)},70703,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"default",{enumerable:!0,get:function(){return e}});let d=a.r(55682)._(a.r(69093));function e(a,b){let c={};"function"==typeof a&&(c.loader=a);let e={...c,...b};return(0,d.default)({...e,modules:e.loadableGenerated?.modules})}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},9885,(a,b,c)=>{function d(a){return a.split("/").map(a=>encodeURIComponent(a)).join("/")}Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"encodeURIPath",{enumerable:!0,get:function(){return d}})},67585,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"BailoutToCSRForNextDynamic",{enumerable:!0,get:function(){return g}});let d=a.r(71645),e=a.r(74080);a.r(32061);let f=a.r(49354).createReactBrowserBailoutReason.bind(null,"next/dynamic");function g({children:a}){return(0,d.use)((0,e.browser)(f)),a}},69093,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"default",{enumerable:!0,get:function(){return j}});let d=a.r(43476),e=a.r(71645),f=a.r(67585),g=a.r(52157);function h(a){return{default:a&&"default"in a?a.default:a}}let i={loader:()=>Promise.resolve(h(()=>null)),loading:null,ssr:!0},j=function(a){let b={...i,...a},c=(0,e.lazy)(()=>b.loader().then(h)),j=b.loading;function k(a){let h=j?(0,d.jsx)(j,{isLoading:!0,pastDelay:!0,error:null}):null,i=!b.ssr||!!b.loading,k=i?e.Suspense:e.Fragment,l=b.ssr?(0,d.jsxs)(d.Fragment,{children:["u"<typeof window?(0,d.jsx)(g.PreloadChunks,{moduleIds:b.modules}):null,(0,d.jsx)(c,{...a})]}):(0,d.jsx)(f.BailoutToCSRForNextDynamic,{children:(0,d.jsx)(c,{...a})});return(0,d.jsx)(k,{...i?{fallback:h}:{},children:l})}return k.displayName="LoadableComponent",k}},52157,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"PreloadChunks",{enumerable:!0,get:function(){return i}});let d=a.r(43476),e=a.r(74080),f=a.r(63599),g=a.r(9885),h=a.r(43369);function i({moduleIds:a}){if("u">typeof window)return null;let b=f.workAsyncStorage.getStore();if(void 0===b)return null;let c=[];if(b.reactLoadableManifest&&a){let d=b.reactLoadableManifest;for(let b of a){if(!d[b])continue;let a=d[b].files;c.push(...a)}}if(0===c.length)return null;let j=(0,h.getAssetTokenQuery)();return(0,d.jsx)(d.Fragment,{children:c.map(a=>{let c=`${b.assetPrefix}/_next/${(0,g.encodeURIPath)(a)}${j}`;return a.endsWith(".css")?(0,d.jsx)("link",{precedence:"dynamic",href:c,rel:"stylesheet",as:"style",nonce:b.nonce},a):((0,e.preload)(c,{as:"script",fetchPriority:"low",nonce:b.nonce}),null)})})}},49354,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={createReactBrowserBailoutReason:function(){return g},getReactBrowserBailoutReason:function(){return h},isNextBrowserBailoutError:function(){return i}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=Symbol.for("next.browser-bailout-reason");function g(a){return{$$typeof:f,reason:a}}function h(a){let b=a?.cause;return b?.$$typeof===f?b.reason:void 0}function i(a){return void 0!==h(a)}},49229,a=>{var b=a.i(43476),c=a.i(71645),d=a.i(56420);let e={name:"arrow-left-right",size:24,node:[["path",{d:"M8 3 4 7l4 4",key:"9rb6wj"}],["path",{d:"M4 7h16",key:"6tx8e3"}],["path",{d:"m16 21 4-4-4-4",key:"siv7j2"}],["path",{d:"M20 17H4",key:"h6l3hr"}]]};e.node;let f=(0,d.f)(e),g={name:"external-link",size:24,node:[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]};g.node;let h=(0,d.f)(g);var i=a.i(19082),j=a.i(22297),k=a.i(33663),l=a.i(38286),m=a.i(13320),n=a.i(81254);let o={economy:"Economy",premium:"Premium economy",business:"Business",first:"First"},p=a=>`${a.city} (${a.code})`,q=a=>{let b=a.match(/\(([A-Z]{3})\)\s*$/)?.[1]??a.trim().toUpperCase();if(i.h[b])return i.h[b];let c=a.trim().length>2?i.R.filter(b=>(0,k.T)(b.city).startsWith((0,k.T)(a.trim()))):[];return 1===c.length?c[0]:void 0};a.s(["FlightsView",0,function(){let[a,d]=(0,c.useState)(""),[e,g]=(0,c.useState)(""),[r,s]=(0,c.useState)(!0),[t,u]=(0,c.useState)(""),[v,w]=(0,c.useState)(""),[x,y]=(0,c.useState)(1),[z,A]=(0,c.useState)("economy"),[B,C]=(0,c.useState)({}),[D,E]=(0,c.useState)(null),F=(0,k.k)(new Date),G=(0,c.useMemo)(()=>D&&{points:[D.from,D.to].map((a,b)=>({ref:a.code,kind:b?"exp":"dest",lat:a.lat,lng:a.lng,title:p(a)})),route:[(0,k.y)(D.from,D.to)]},[D]),H=D?(0,k.w)(D.from,D.to):0,I=Math.round(H/850*60+35),J=D&&j.v.filter(a=>a.airport===D.to.code);return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(n.S,{onQuery:a=>{let b=i.h[a.get("to")??""],c=i.h[a.get("from")??""];b&&g(p(b)),c&&d(p(c)),u(b=>a.get("out")??(b||(0,k.b)((0,k.k)(new Date),30))),w(b=>a.get("back")??(b||(0,k.b)((0,k.k)(new Date),35)))}}),(0,b.jsx)(l.PageHead,{title:"Find your flight",children:"Set the route once, then compare it across the big flight search sites."}),(0,b.jsxs)("div",{className:"wrap pb-24",children:[(0,b.jsxs)("form",{noValidate:!0,onSubmit:b=>{b.preventDefault();let c=q(a),f=q(e),h={};c||(h.from="Choose an airport from the list."),f||(h.to="Choose an airport from the list."),c&&f&&c.code===f.code&&(h.to="Choose a different airport from the origin."),(0,k.Y)(t)?t<F&&(h.out="This date has passed."):h.out="Choose a departure date.",r&&((0,k.Y)(v)?v<t&&(h.back="The return is before the departure."):h.back="Choose a return date."),C(h),c&&f&&!Object.keys(h).length&&(d(p(c)),g(p(f)),E({from:c,to:f,out:t,back:r?v:"",pax:x,cabin:z}),setTimeout(()=>document.getElementById("results")?.scrollIntoView({block:"start"}),60))},className:"border border-line bg-white p-5 md:p-8",children:[(0,b.jsxs)("fieldset",{className:"mb-5 flex gap-6",children:[(0,b.jsx)("legend",{className:"sr-only",children:"Journey type"}),[[!0,"Return"],[!1,"One way"]].map(([a,c])=>(0,b.jsxs)("label",{className:"flex min-h-11 items-center gap-2",children:[(0,b.jsx)("input",{type:"radio",name:"trip",className:"size-5 accent-ocean-deep",checked:r===a,onChange:()=>s(a)}),c]},c))]}),(0,b.jsx)("datalist",{id:"airports",children:i.R.map(a=>(0,b.jsx)("option",{value:p(a),children:a.country},a.code))}),(0,b.jsxs)("div",{className:"grid items-start gap-4 md:grid-cols-[1fr_auto_1fr]",children:[(0,b.jsx)(l.Field,{label:"From",error:B.from,children:(0,b.jsx)("input",{list:"airports",className:"field",placeholder:"City or airport code",value:a,onChange:a=>d(a.target.value)})}),(0,b.jsx)("button",{type:"button",className:"icon-btn mx-auto md:mt-8","aria-label":"Swap origin and destination",onClick:()=>{d(e),g(a)},children:(0,b.jsx)(f,{size:18,className:"rotate-90 md:rotate-0"})}),(0,b.jsx)(l.Field,{label:"To",error:B.to,children:(0,b.jsx)("input",{list:"airports",className:"field",placeholder:"City or airport code",value:e,onChange:a=>g(a.target.value)})})]}),(0,b.jsxs)("div",{className:"mt-4 grid grid-cols-2 items-start gap-4 lg:grid-cols-4",children:[(0,b.jsx)(l.Field,{label:"Departure",error:B.out,children:(0,b.jsx)("input",{type:"date",className:"field",min:F,value:t,onChange:a=>{u(a.target.value),v<a.target.value&&w((0,k.b)(a.target.value||F,5))}})}),(0,b.jsx)(l.Field,{label:"Return",error:r?B.back:"",children:(0,b.jsx)("input",{type:"date",className:"field disabled:opacity-50",disabled:!r,min:t||F,value:r?v:"",onChange:a=>w(a.target.value)})}),(0,b.jsx)(l.Field,{label:"Passengers",children:(0,b.jsx)("select",{className:"field",value:x,onChange:a=>y(+a.target.value),children:[1,2,3,4,5,6,7,8,9].map(a=>(0,b.jsxs)("option",{value:a,children:[a," ",1===a?"adult":"adults"]},a))})}),(0,b.jsx)(l.Field,{label:"Cabin",children:(0,b.jsx)("select",{className:"field",value:z,onChange:a=>A(a.target.value),children:Object.entries(o).map(([a,c])=>(0,b.jsx)("option",{value:a,children:c},a))})})]}),(0,b.jsx)("button",{className:"btn btn-solid mt-6 w-full sm:w-auto",children:"Search flights"})]}),(0,b.jsx)("div",{className:"mt-6",children:(0,b.jsx)(l.Note,{title:"No fares are shown here",children:"VOYAGE is not connected to an airline data provider, so we do not display prices, schedules or seats. We work out the distance and pass your search to sites that hold live fares."})}),D&&G&&(0,b.jsxs)("section",{id:"results",className:"scroll-mt-28 pt-14","aria-live":"polite",children:[(0,b.jsxs)("h2",{className:"t-h2",children:[D.from.city," to ",D.to.city]}),(0,b.jsxs)("p",{className:"mt-2 text-mute-deep",children:[(0,k.W)(D.out),D.back&&` to ${(0,k.W)(D.back)}`,", ",D.pax," ",1===D.pax?"adult":"adults",", ",o[D.cabin].toLowerCase()]}),(0,b.jsxs)("div",{className:"mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("ul",{className:"divide-y divide-line border-y border-line",children:(function(a){let{from:{code:b},to:{code:c},out:d,back:e,pax:f,cabin:g}=a,h=a=>a.slice(2).replace(/-/g,""),i=`Flights from ${b} to ${c} on ${d}${e?` through ${e}`:" one way"}${f>1?` for ${f} adults`:""}${"economy"!==g?` ${o[g].toLowerCase()} class`:""}`;return[["Google Flights",`https://www.google.com/travel/flights?q=${encodeURIComponent(i)}`],["Skyscanner",`https://www.skyscanner.net/transport/flights/${b.toLowerCase()}/${c.toLowerCase()}/${h(d)}/${e?`${h(e)}/`:""}?adultsv2=${f}&cabinclass=${"premium"===g?"premiumeconomy":g}`],["KAYAK",`https://www.kayak.com/flights/${b}-${c}/${d}${e?`/${e}`:""}${"economy"===g?"":`/${g}`}/${f}adults`]]})(D).map(([a,c])=>(0,b.jsx)("li",{children:(0,b.jsxs)("a",{href:c,target:"_blank",rel:"noopener",className:"flex items-center justify-between gap-4 py-5 hover:text-ocean-deep",children:[(0,b.jsxs)("span",{children:[(0,b.jsx)("span",{className:"serif block text-[1.6rem] leading-tight",children:a}),(0,b.jsx)("span",{className:"text-mute-deep",children:"See live fares and times"})]}),(0,b.jsx)(h,{size:20,"aria-hidden":!0})]})},a))}),(0,b.jsxs)("dl",{className:"mt-6 grid grid-cols-2 gap-4",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("dt",{className:"text-mute-deep",children:"Distance"}),(0,b.jsxs)("dd",{className:"serif text-[1.7rem]",children:[Math.round(H).toLocaleString("en-GB")," km"]})]}),(0,b.jsxs)("div",{children:[(0,b.jsx)("dt",{className:"text-mute-deep",children:"Time in the air"}),(0,b.jsxs)("dd",{className:"serif text-[1.7rem]",children:[Math.floor(I/60)," h ",String(I%60).padStart(2,"0")]})]})]}),(0,b.jsx)("p",{className:"mt-2 text-sm text-mute-deep",children:"Estimated for a direct flight along the shortest path. There may be no direct service on this route."}),J&&J.length>0&&(0,b.jsxs)("p",{className:"mt-5",children:["Arriving here for ",J.map(a=>(0,b.jsx)("a",{className:"link",href:`../explore/${a.id}/`,children:a.name},a.id))]})]}),(0,b.jsx)(m.LazyMap,{label:`Route from ${D.from.city} to ${D.to.city}`,inline:!0,points:G.points,route:G.route,className:"h-80 lg:h-[30rem]"})]})]})]})]})}],49229)},13320,a=>{var b=a.i(43476),c=a.i(70703),d=a.i(71645),e=a.i(33663);let f=(0,c.default)(()=>a.A(51716),{loadableGenerated:{modules:[48271]},ssr:!1});a.s(["LazyMap",0,function(a){let c=(0,d.useRef)(null),[g,h]=(0,d.useState)(!1);return(0,d.useEffect)(()=>{let a=new IntersectionObserver(b=>{b[0].isIntersecting&&(h(!0),a.disconnect())},{rootMargin:"300px"});return c.current&&a.observe(c.current),()=>a.disconnect()},[]),(0,b.jsx)("div",{ref:c,className:(0,e.P)("relative bg-[#c9d5d8]",a.className),children:g&&(0,b.jsx)(f,{...a,className:"!absolute inset-0 h-full w-full"})})}])},81254,a=>{var b=a.i(43476),c=a.i(18566),d=a.i(71645);function e({onQuery:a}){let b=(0,c.useSearchParams)(),f=(0,d.useRef)(a),g=b.toString();return f.current=a,(0,d.useEffect)(()=>{f.current(new URLSearchParams(g))},[g]),null}a.s(["S",0,a=>(0,b.jsx)(d.Suspense,{fallback:null,children:(0,b.jsx)(e,{...a})}),"y",0,function(a){let b=new URLSearchParams(Object.entries(a).filter(([,a])=>a)).toString();history.replaceState(history.state,"",location.pathname+(b?`?${b}`:"")+location.hash)}])},38286,a=>{var b=a.i(43476),c=a.i(71645),d=a.i(63676),e=a.i(33663);a.s(["Dialog",0,function({open:a,onClose:f,title:g,children:h,wide:i,plain:j}){let k=(0,c.useRef)(null);return(0,c.useEffect)(()=>{let b=k.current;if(b&&(a&&!b.open&&(b.showModal(),document.documentElement.style.overflow="hidden"),!a&&b.open&&b.close(),a))return()=>{document.documentElement.style.overflow=""}},[a]),(0,b.jsx)("dialog",{ref:k,"aria-label":g,onClose:f,onClick:a=>{a.target===k.current&&f()},className:(0,e.P)("m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto bg-ivory p-0 text-ink backdrop:bg-ink/60",i?"max-w-3xl":"max-w-lg"),children:a&&(0,b.jsxs)("div",{className:"p-6 sm:p-8",children:[(0,b.jsxs)("div",{className:(0,e.P)("flex items-start justify-between gap-4",j?"":"mb-5"),children:[(0,b.jsx)("h2",{className:(0,e.P)("t-h3",j&&"sr-only"),children:g}),(0,b.jsx)("button",{type:"button",className:"icon-btn -mr-2 -mt-2 ml-auto",onClick:f,"aria-label":"Close",children:(0,b.jsx)(d.X,{size:20})})]}),h]})})},"Empty",0,function({title:a,children:c,action:d}){return(0,b.jsxs)("div",{className:"border border-line bg-white px-6 py-14 text-center",children:[(0,b.jsx)("h3",{className:"t-h3",children:a}),c&&(0,b.jsx)("p",{className:"mx-auto mt-3 max-w-md text-mute-deep",children:c}),d&&(0,b.jsx)("div",{className:"mt-6 flex flex-wrap justify-center gap-3",children:d})]})},"Field",0,function({label:a,hint:c,error:d,children:f,className:g}){return(0,b.jsxs)("label",{className:(0,e.P)("block",g),children:[(0,b.jsx)("span",{className:"label",children:a}),f,d?(0,b.jsx)("span",{role:"alert",className:"mt-1.5 block text-sm font-medium text-alert",children:d}):c&&(0,b.jsx)("span",{className:"mt-1.5 block text-sm text-mute-deep",children:c})]})},"Note",0,function({children:a,title:c}){return(0,b.jsxs)("div",{className:"border-l-2 border-gold bg-white px-5 py-4 text-[.96rem]",children:[c&&(0,b.jsx)("strong",{className:"block font-semibold",children:c}),a]})},"PageHead",0,function({title:a,children:c,aside:d}){return(0,b.jsxs)("div",{className:"wrap grid gap-8 pb-10 pt-12 md:pt-16 lg:grid-cols-[1fr_auto] lg:items-end",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("h1",{className:"t-h1 max-w-[16ch]",children:a}),c&&(0,b.jsx)("p",{className:"lead mt-5 max-w-[58ch] text-mute-deep",children:c})]}),d&&(0,b.jsx)("div",{className:"flex flex-wrap gap-3",children:d})]})},"Rail",0,function({label:a,children:d}){let e=(0,c.useRef)(null),f=a=>{let b=e.current;b?.scrollBy({left:a*b.clientWidth*.8,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};return(0,b.jsxs)("div",{children:[(0,b.jsx)("div",{ref:e,className:"scroller pb-5",role:"region","aria-label":a,tabIndex:0,onKeyDown:a=>{a.target===e.current&&("ArrowRight"===a.key&&(a.preventDefault(),f(1)),"ArrowLeft"===a.key&&(a.preventDefault(),f(-1)))},children:d}),(0,b.jsxs)("div",{className:"mt-2 flex gap-2",children:[(0,b.jsx)("button",{type:"button",className:"btn btn-line btn-sm",onClick:()=>f(-1),children:"Previous"}),(0,b.jsx)("button",{type:"button",className:"btn btn-line btn-sm",onClick:()=>f(1),children:"Next"})]})]})}])},19082,a=>{let b=`ABZ,Aberdeen,United Kingdom,57.2,-2.2
AGP,M\xe1laga,Spain,36.67,-4.5
AKL,Auckland,New Zealand,-37.01,174.79
ALC,Alicante,Spain,38.28,-0.56
AMS,Amsterdam,Netherlands,52.31,4.76
AQJ,Aqaba,Jordan,29.61,35.02
ARN,Stockholm,Sweden,59.65,17.92
ATH,Athens,Greece,37.94,23.94
ATL,Atlanta,United States,33.64,-84.43
AUH,Abu Dhabi,United Arab Emirates,24.43,54.65
BCN,Barcelona,Spain,41.3,2.08
BER,Berlin,Germany,52.36,13.5
BHX,Birmingham,United Kingdom,52.45,-1.75
BIO,Bilbao,Spain,43.3,-2.91
BKK,Bangkok,Thailand,13.69,100.75
BLQ,Bologna,Italy,44.53,11.29
BOB,Bora Bora,French Polynesia,-16.44,-151.75
BOG,Bogot\xe1,Colombia,4.7,-74.15
BOM,Mumbai,India,19.09,72.87
BOS,Boston,United States,42.36,-71.01
BRU,Brussels,Belgium,50.9,4.48
BUD,Budapest,Hungary,47.44,19.26
CAI,Cairo,Egypt,30.12,31.41
CDG,Paris Charles de Gaulle,France,49.01,2.55
CPH,Copenhagen,Denmark,55.62,12.65
CPT,Cape Town,South Africa,-33.97,18.6
CUZ,Cusco,Peru,-13.54,-71.94
DAD,Da Nang,Vietnam,16.04,108.2
DBV,Dubrovnik,Croatia,42.56,18.27
DEL,Delhi,India,28.56,77.1
DFW,Dallas Fort Worth,United States,32.9,-97.04
DOH,Doha,Qatar,25.27,51.61
DPS,Denpasar Bali,Indonesia,-8.75,115.17
DUB,Dublin,Ireland,53.42,-6.27
DUS,D\xfcsseldorf,Germany,51.29,6.77
DXB,Dubai,United Arab Emirates,25.25,55.36
EDI,Edinburgh,United Kingdom,55.95,-3.37
EZE,Buenos Aires,Argentina,-34.82,-58.54
FCO,Rome Fiumicino,Italy,41.8,12.25
FRA,Frankfurt,Germany,50.03,8.57
GRO,Girona,Spain,41.9,2.76
GRU,S\xe3o Paulo,Brazil,-23.43,-46.47
GVA,Geneva,Switzerland,46.24,6.11
HAM,Hamburg,Germany,53.63,9.99
HEL,Helsinki,Finland,60.32,24.96
HKG,Hong Kong,Hong Kong,22.31,113.92
HND,Tokyo Haneda,Japan,35.55,139.78
IBZ,Ibiza,Spain,38.87,1.37
ICN,Seoul Incheon,South Korea,37.46,126.44
INN,Innsbruck,Austria,47.26,11.34
INV,Inverness,United Kingdom,57.54,-4.05
IST,Istanbul,T\xfcrkiye,41.28,28.75
JFK,New York JFK,United States,40.64,-73.78
JNB,Johannesburg,South Africa,-26.14,28.25
JRO,Kilimanjaro,Tanzania,-3.43,37.07
JTR,Santorini,Greece,36.4,25.48
KEF,Reykjavik,Iceland,63.99,-22.61
KIX,Osaka Kansai,Japan,34.43,135.24
KUL,Kuala Lumpur,Malaysia,2.75,101.71
LAX,Los Angeles,United States,33.94,-118.41
LGW,London Gatwick,United Kingdom,51.15,-0.19
LHR,London Heathrow,United Kingdom,51.47,-0.45
LIM,Lima,Peru,-12.02,-77.11
LIS,Lisbon,Portugal,38.77,-9.13
LJU,Ljubljana,Slovenia,46.22,14.46
LPA,Gran Canaria,Spain,27.93,-15.39
LYS,Lyon,France,45.73,5.08
MAD,Madrid,Spain,40.47,-3.56
MAH,Menorca,Spain,39.86,4.22
MAN,Manchester,United Kingdom,53.35,-2.27
MEL,Melbourne,Australia,-37.67,144.84
MEX,Mexico City,Mexico,19.44,-99.07
MIA,Miami,United States,25.79,-80.29
MRS,Marseille,France,43.44,5.21
MUC,Munich,Germany,48.35,11.79
MXP,Milan Malpensa,Italy,45.63,8.72
NAP,Naples,Italy,40.88,14.29
NBO,Nairobi,Kenya,-1.32,36.93
NCE,Nice,France,43.66,7.22
OPO,Porto,Portugal,41.24,-8.68
ORD,Chicago O'Hare,United States,41.98,-87.9
ORY,Paris Orly,France,48.72,2.38
OSL,Oslo,Norway,60.19,11.1
OVD,Asturias,Spain,43.56,-6.03
PDL,Ponta Delgada,Portugal,37.74,-25.7
PEK,Beijing,China,40.08,116.58
PMI,Palma de Mallorca,Spain,39.55,2.74
PNT,Puerto Natales,Chile,-51.67,-72.53
PPT,Papeete Tahiti,French Polynesia,-17.55,-149.61
PRG,Prague,Czechia,50.1,14.26
PVG,Shanghai Pudong,China,31.14,121.81
RAK,Marrakech,Morocco,31.61,-8.04
SCL,Santiago,Chile,-33.39,-70.79
SCQ,Santiago de Compostela,Spain,42.9,-8.42
SEA,Seattle,United States,47.45,-122.31
SFO,San Francisco,United States,37.62,-122.38
SIN,Singapore,Singapore,1.36,103.99
SVJ,Svolv\xe6r,Norway,68.24,14.67
SVQ,Seville,Spain,37.42,-5.89
SYD,Sydney,Australia,-33.95,151.18
TFN,Tenerife North,Spain,28.48,-16.34
TIV,Tivat,Montenegro,42.4,18.72
TLS,Toulouse,France,43.63,1.37
TPE,Taipei,Taiwan,25.08,121.23
VCE,Venice,Italy,45.51,12.35
VIE,Vienna,Austria,48.11,16.57
VLC,Valencia,Spain,39.49,-0.48
WAW,Warsaw,Poland,52.17,20.97
YUL,Montr\xe9al,Canada,45.47,-73.74
YVR,Vancouver,Canada,49.19,-123.18
YYC,Calgary,Canada,51.11,-114.02
YYZ,Toronto,Canada,43.68,-79.63
ZAG,Zagreb,Croatia,45.74,16.07
ZAZ,Zaragoza,Spain,41.67,-1.04
ZQN,Queenstown,New Zealand,-45.02,168.74
ZRH,Z\xfcrich,Switzerland,47.46,8.55`.split("\n").map(a=>{let[b,c,d,e,f]=a.split(",");return{code:b,city:c,country:d,lat:+e,lng:+f}}),c=Object.fromEntries(b.map(a=>[a.code,a]));a.s(["R",0,b,"h",0,c])}]})(),51716,a=>{a.v(b=>Promise.all(["static/chunks/2onuoye2b_g2z.css","static/chunks/12ms0ovt1tr30.js"].map(b=>a.l(b))).then(()=>b(48271)))}]);