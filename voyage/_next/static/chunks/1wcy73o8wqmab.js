(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[90317,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={bindSnapshot:function(){return k},createAsyncLocalStorage:function(){return i},createSnapshot:function(){return l},getOrCreateGlobalAsyncLocalStorage:function(){return j}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=Error("Invariant: AsyncLocalStorage accessed in runtime where it is not available");class g{disable(){throw f}getStore(){}run(){throw f}exit(){throw f}enterWith(){throw f}static bind(a){return a}}let h="u">typeof globalThis&&globalThis.AsyncLocalStorage;function i(){return h?new h:new g}function j(a){let b=Symbol.for(`@next/${a}@16.5.3`),c=globalThis;return c[b]??=i()}function k(a){return h?h.bind(a):g.bind(a)}function l(){return h?h.snapshot():function(a,...b){return a(...b)}}},42344,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"workAsyncStorageInstance",{enumerable:!0,get:function(){return d}});let d=(0,a.r(90317).getOrCreateGlobalAsyncLocalStorage)("work-async-storage")},63599,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"workAsyncStorage",{enumerable:!0,get:function(){return d.workAsyncStorageInstance}});let d=a.r(42344)},70703,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"default",{enumerable:!0,get:function(){return e}});let d=a.r(55682)._(a.r(69093));function e(a,b){let c={};"function"==typeof a&&(c.loader=a);let e={...c,...b};return(0,d.default)({...e,modules:e.loadableGenerated?.modules})}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},9885,(a,b,c)=>{function d(a){return a.split("/").map(a=>encodeURIComponent(a)).join("/")}Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"encodeURIPath",{enumerable:!0,get:function(){return d}})},67585,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"BailoutToCSRForNextDynamic",{enumerable:!0,get:function(){return g}});let d=a.r(71645),e=a.r(74080);a.r(32061);let f=a.r(49354).createReactBrowserBailoutReason.bind(null,"next/dynamic");function g({children:a}){return(0,d.use)((0,e.browser)(f)),a}},69093,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"default",{enumerable:!0,get:function(){return j}});let d=a.r(43476),e=a.r(71645),f=a.r(67585),g=a.r(52157);function h(a){return{default:a&&"default"in a?a.default:a}}let i={loader:()=>Promise.resolve(h(()=>null)),loading:null,ssr:!0},j=function(a){let b={...i,...a},c=(0,e.lazy)(()=>b.loader().then(h)),j=b.loading;function k(a){let h=j?(0,d.jsx)(j,{isLoading:!0,pastDelay:!0,error:null}):null,i=!b.ssr||!!b.loading,k=i?e.Suspense:e.Fragment,l=b.ssr?(0,d.jsxs)(d.Fragment,{children:["u"<typeof window?(0,d.jsx)(g.PreloadChunks,{moduleIds:b.modules}):null,(0,d.jsx)(c,{...a})]}):(0,d.jsx)(f.BailoutToCSRForNextDynamic,{children:(0,d.jsx)(c,{...a})});return(0,d.jsx)(k,{...i?{fallback:h}:{},children:l})}return k.displayName="LoadableComponent",k}},52157,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"PreloadChunks",{enumerable:!0,get:function(){return i}});let d=a.r(43476),e=a.r(74080),f=a.r(63599),g=a.r(9885),h=a.r(43369);function i({moduleIds:a}){if("u">typeof window)return null;let b=f.workAsyncStorage.getStore();if(void 0===b)return null;let c=[];if(b.reactLoadableManifest&&a){let d=b.reactLoadableManifest;for(let b of a){if(!d[b])continue;let a=d[b].files;c.push(...a)}}if(0===c.length)return null;let j=(0,h.getAssetTokenQuery)();return(0,d.jsx)(d.Fragment,{children:c.map(a=>{let c=`${b.assetPrefix}/_next/${(0,g.encodeURIPath)(a)}${j}`;return a.endsWith(".css")?(0,d.jsx)("link",{precedence:"dynamic",href:c,rel:"stylesheet",as:"style",nonce:b.nonce},a):((0,e.preload)(c,{as:"script",fetchPriority:"low",nonce:b.nonce}),null)})})}},49354,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={createReactBrowserBailoutReason:function(){return g},getReactBrowserBailoutReason:function(){return h},isNextBrowserBailoutError:function(){return i}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=Symbol.for("next.browser-bailout-reason");function g(a){return{$$typeof:f,reason:a}}function h(a){let b=a?.cause;return b?.$$typeof===f?b.reason:void 0}function i(a){return void 0!==h(a)}},34485,a=>{var b=a.i(43476),c=a.i(22016),d=a.i(71645),e=a.i(19082),f=a.i(27225),g=a.i(7471),h=a.i(33663),i=a.i(54050),j=a.i(11181),k=a.i(70721),l=a.i(20141),m=a.i(41768),n=a.i(38286),o=a.i(81254);let p=a=>/invalid login/i.test(a)?"That email and password do not match an account.":/already registered/i.test(a)?"There is already an account with this email. Sign in instead.":/not confirmed/i.test(a)?"Confirm your email first. The link is in the message we sent you.":/rate|seconds/i.test(a)?"Too many attempts. Wait a minute and try again.":/fetch|network/i.test(a)?"The account service could not be reached. Check your connection.":a;function q(){let[a,c]=(0,d.useState)("in"),[e,f]=(0,d.useState)(""),[i,k]=(0,d.useState)(""),[l,m]=(0,d.useState)(""),[o,q]=(0,d.useState)(""),[r,s]=(0,d.useState)(!1),t=a=>{c(a),m(""),q("")};return(0,b.jsxs)("form",{noValidate:!0,onSubmit:async b=>{if(b.preventDefault(),m(""),q(""),!(0,j.emailOk)(e))return m("Enter a full email address.");if("in"===a&&!i)return m("Enter your password.");if("up"===a&&i.length<10)return m("Use at least 10 characters for the password.");s(!0);try{let{auth:b}=await (0,g.t)(),c=`${location.origin}${h.S}/account/`;if("in"===a){let{error:a}=await b.signInWithPassword({email:e,password:i});if(a)throw a}if("up"===a){let{data:a,error:d}=await b.signUp({email:e,password:i,options:{emailRedirectTo:c}});if(d)throw d;a.session||q("Check your inbox. Open the link we sent to confirm your email.")}if("forgot"===a){let{error:a}=await b.resetPasswordForEmail(e,{redirectTo:`${c}?reset=1`});if(a)throw a;q("If there is an account for that email, a reset link is on its way.")}}catch(a){m(p(a.message))}finally{s(!1)}},className:"grid gap-4 bg-white p-6 md:p-8",children:[(0,b.jsx)("h2",{className:"t-h3",children:"in"===a?"Sign in":"up"===a?"Create an account":"Reset your password"}),(0,b.jsx)(n.Field,{label:"Email",children:(0,b.jsx)("input",{type:"email",autoComplete:"email",className:"field",value:e,onChange:a=>f(a.target.value)})}),"forgot"!==a&&(0,b.jsx)(n.Field,{label:"Password",hint:"up"===a?"At least 10 characters.":void 0,children:(0,b.jsx)("input",{type:"password",autoComplete:"up"===a?"new-password":"current-password",className:"field",value:i,onChange:a=>k(a.target.value)})}),l&&(0,b.jsx)("p",{role:"alert",className:"font-medium text-alert",children:l}),o&&(0,b.jsx)("p",{role:"status",className:"font-medium text-ocean-deep",children:o}),(0,b.jsx)("button",{className:"btn btn-solid",disabled:r,children:"in"===a?"Sign in":"up"===a?"Create account":"Send reset link"}),(0,b.jsxs)("p",{className:"flex flex-wrap gap-x-6 gap-y-2",children:["in"!==a&&(0,b.jsx)("button",{type:"button",className:"link min-h-11",onClick:()=>t("in"),children:"Sign in"}),"up"!==a&&(0,b.jsx)("button",{type:"button",className:"link min-h-11",onClick:()=>t("up"),children:"Create an account"}),"forgot"!==a&&(0,b.jsx)("button",{type:"button",className:"link min-h-11",onClick:()=>t("forgot"),children:"Forgot your password?"})]})]})}function r({done:a}){let[c,e]=(0,d.useState)(""),[h,i]=(0,d.useState)("");return(0,b.jsxs)("form",{noValidate:!0,className:"grid max-w-md gap-4 bg-white p-6",onSubmit:async b=>{if(b.preventDefault(),c.length<10)return i("Use at least 10 characters.");try{let{error:b}=await (await (0,g.t)()).auth.updateUser({password:c});if(b)throw b;(0,f.K)("Password changed."),a()}catch(a){i(p(a.message))}},children:[(0,b.jsx)("h2",{className:"t-h3",children:"Choose a new password"}),(0,b.jsx)(n.Field,{label:"New password",error:h,children:(0,b.jsx)("input",{type:"password",autoComplete:"new-password",className:"field",value:c,onChange:a=>e(a.target.value)})}),(0,b.jsx)("button",{className:"btn btn-solid",children:"Change password"})]})}function s(){let{profile:a}=(0,f.f)(),c=(0,f.U)(),[h,i]=(0,d.useState)(!1),[j,k]=(0,d.useState)({name:a.name,home:a.home,bio:a.bio});return(0,d.useEffect)(()=>k({name:a.name,home:a.home,bio:a.bio}),[a.name,a.home,a.bio]),(0,b.jsxs)("form",{className:"grid gap-5 md:grid-cols-[auto_1fr] md:gap-10",onSubmit:a=>{a.preventDefault(),(0,f.D)({name:j.name.trim(),home:j.home.trim(),bio:j.bio.trim()}),(0,f.K)("Profile saved.")},children:[(0,b.jsxs)("div",{className:"flex items-center gap-4 md:block",children:[a.avatar?(0,b.jsx)("img",{src:a.avatar,alt:"Your profile photo",className:"size-28 rounded-full object-cover md:size-36"}):(0,b.jsx)("span",{"aria-hidden":!0,className:"serif grid size-28 place-items-center rounded-full bg-sand text-[3rem] md:size-36",children:(a.name||"V")[0].toUpperCase()}),(0,b.jsxs)("div",{className:"md:mt-4",children:[(0,b.jsxs)("label",{className:"link cursor-pointer py-2 focus-within:outline-2",children:[h?"Uploading":a.avatar?"Change photo":"Add a photo",(0,b.jsx)("input",{type:"file",accept:"image/*",className:"sr-only",disabled:h,onChange:a=>{(async a=>{if(a){if(!a.type.startsWith("image/"))return(0,f.K)("Choose an image file, such as a JPEG or PNG.");i(!0);try{let b=await async function(a){let b=await createImageBitmap(a),c=Math.min(b.width,b.height),d=document.createElement("canvas");return d.width=d.height=256,d.getContext("2d").drawImage(b,(b.width-c)/2,(b.height-c)/2,c,c,0,0,256,256),new Promise((a,b)=>d.toBlob(c=>c?a(c):b(Error("image")),"image/jpeg",.85))}(a);if(c){let a=await (0,g.t)(),d=`${c.id}/avatar-${Date.now()}.jpg`,{error:e}=await a.storage.from("voyage-avatars").upload(d,b,{contentType:"image/jpeg"});if(e)throw e;(0,f.D)({avatar:a.storage.from("voyage-avatars").getPublicUrl(d).data.publicUrl})}else(0,f.D)({avatar:await new Promise(a=>{let c=new FileReader;c.onload=()=>a(c.result),c.readAsDataURL(b)})});(0,f.K)("Profile photo updated.")}catch{(0,f.K)("That image could not be used. Try a JPEG or PNG.")}finally{i(!1)}}})(a.target.files?.[0]),a.target.value=""}})]}),a.avatar&&(0,b.jsx)("button",{type:"button",className:"link ml-4 py-2",onClick:()=>(0,f.D)({avatar:""}),children:"Remove"})]})]}),(0,b.jsxs)("div",{className:"grid gap-4 sm:grid-cols-2",children:[(0,b.jsx)(n.Field,{label:"Name",children:(0,b.jsx)("input",{className:"field",autoComplete:"name",maxLength:60,value:j.name,onChange:a=>k({...j,name:a.target.value})})}),(0,b.jsxs)(n.Field,{label:"Home city",children:[(0,b.jsx)("input",{className:"field",list:"home-city",maxLength:60,value:j.home,onChange:a=>k({...j,home:a.target.value})}),(0,b.jsx)("datalist",{id:"home-city",children:e.R.map(a=>(0,b.jsx)("option",{value:a.city},a.code))})]}),(0,b.jsx)(n.Field,{label:"How you like to travel",className:"sm:col-span-2",children:(0,b.jsx)("textarea",{className:"field",rows:3,maxLength:300,placeholder:"Slowly, by train, with one good dinner",value:j.bio,onChange:a=>k({...j,bio:a.target.value})})}),(0,b.jsxs)("div",{className:"flex flex-wrap items-center gap-6 sm:col-span-2",children:[(0,b.jsx)("button",{className:"btn btn-solid",children:"Save profile"}),(0,b.jsx)(m.F,{})]})]})]})}a.s(["Account",0,function(){let a=(0,f.f)(),e=(0,f.U)(),j=(0,f.l)(),[m,p]=(0,d.useState)(!1),[t,u]=(0,d.useState)(!1),[v,w]=(0,d.useState)(!1);(0,d.useEffect)(()=>{p((0,g.c)())},[]);let x=b=>a.saves.filter(a=>a.startsWith(b));return(0,b.jsxs)("div",{className:"wrap pb-24 pt-12 md:pt-16",children:[(0,b.jsx)(o.S,{onQuery:a=>u(a.has("reset"))}),(0,b.jsx)("h1",{className:"t-h1",children:a.profile.name?`Hello, ${a.profile.name.split(" ")[0]}`:"Your VOYAGE"}),(0,b.jsx)("p",{className:"lead mt-4 max-w-[56ch] text-mute-deep",children:e?`Signed in as ${e.email}.`:m?"Sign in to keep your trips on every device.":"Your trips, saved places and collections, kept in this browser."}),(0,b.jsx)("nav",{"aria-label":"On this page",className:"mt-8 flex gap-7 overflow-x-auto border-b border-line",children:[["Trips","trips",a.trips.length],["Saved places","saved",a.saves.length],["Collections","collections",a.collections.length],["Profile","profile",null]].map(([a,c,d])=>(0,b.jsxs)("a",{href:`#${c}`,className:"shrink-0 py-3 hover:text-ocean-deep",children:[a,null!==d&&(0,b.jsx)("span",{className:"ml-1.5 text-mute-deep",children:d})]},c))}),j?(0,b.jsxs)(b.Fragment,{children:[t&&e&&(0,b.jsx)("div",{className:"mt-10",children:(0,b.jsx)(r,{done:()=>{u(!1),history.replaceState(null,"",location.pathname)}})}),m&&!e&&(0,b.jsxs)("div",{className:"mt-10 grid gap-10 lg:grid-cols-[1fr_1.1fr]",children:[(0,b.jsx)(q,{}),(0,b.jsxs)("div",{className:"self-center",children:[(0,b.jsx)("h2",{className:"t-h2",children:"Everything you have planned comes with you"}),(0,b.jsx)("p",{className:"lead mt-4 max-w-[44ch] text-mute-deep",children:"Trips and saved places already in this browser are added to your account when you sign in."})]})]}),!m&&(0,b.jsx)("div",{className:"mt-8",children:(0,b.jsx)(n.Note,{title:"Accounts are not open yet",children:"You can use everything here without one. Your data stays on this device, so clearing your browser will erase it. Download a copy below if it matters to you."})}),(0,b.jsxs)("section",{id:"trips",className:"scroll-mt-28 pt-16",children:[(0,b.jsxs)("div",{className:"mb-8 flex flex-wrap items-end justify-between gap-4",children:[(0,b.jsx)("h2",{className:"t-h2",children:"My trips"}),(0,b.jsx)(c.default,{className:"btn btn-line btn-sm",href:"/planner/?new=1",children:"New trip"})]}),a.trips.length?(0,b.jsx)(l.TripCards,{trips:a.trips}):(0,b.jsx)(n.Empty,{title:"No trips yet",action:(0,b.jsx)(c.default,{className:"btn btn-solid",href:"/planner/?new=1",children:"Plan a trip"}),children:"Your itineraries will appear here."})]}),(0,b.jsxs)("section",{id:"saved",className:"scroll-mt-28 pt-20",children:[(0,b.jsx)("h2",{className:"t-h2 mb-8",children:"Saved places"}),a.saves.length?(0,b.jsx)("div",{className:"space-y-12",children:[["dest:","Destinations"],["stay:","Stays"],["exp:","Experiences"]].filter(([a])=>x(a).length).map(([a,c])=>(0,b.jsxs)("div",{children:[(0,b.jsx)("h3",{className:"t-h3 mb-5",children:c}),(0,b.jsx)("div",{className:"grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4",children:x(a).map(a=>(0,b.jsx)(i.RefCard,{item:a,children:(0,b.jsx)("button",{type:"button",className:"link mt-1 py-1 text-[.94rem]","aria-label":`Remove ${(0,h.f)(a)?.title} from saved`,onClick:()=>(0,f.e)(a),children:"Remove"})},a))})]},a))}):(0,b.jsx)(n.Empty,{title:"Nothing saved yet",action:(0,b.jsx)(c.default,{className:"btn btn-line",href:"/explore/",children:"Explore destinations"}),children:"Use the bookmark on any place to keep it here."})]}),(0,b.jsxs)("section",{id:"collections",className:"scroll-mt-28 pt-20",children:[(0,b.jsx)("h2",{className:"t-h2 mb-8",children:"My collections"}),(0,b.jsx)(k.MyCollections,{})]}),(0,b.jsxs)("section",{id:"profile",className:"scroll-mt-28 pt-20",children:[(0,b.jsx)("h2",{className:"t-h2 mb-8",children:"Profile"}),(0,b.jsx)(s,{}),(0,b.jsxs)("div",{className:"mt-14 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line pt-6",children:[(0,b.jsx)("button",{type:"button",className:"link min-h-11",onClick:()=>{let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify((0,f.g)(),null,2)],{type:"application/json"})),a.download="voyage-data.json",a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),2e3)},children:"Download my data"}),e?(0,b.jsx)("button",{type:"button",className:"link min-h-11",onClick:async()=>{await (await (0,g.t)()).auth.signOut({scope:"local"}),(0,f.K)("Signed out.")},children:"Sign out"}):(0,b.jsx)("button",{type:"button",className:"link min-h-11",onClick:()=>w(!0),children:"Erase data in this browser"})]})]}),(0,b.jsxs)(n.Dialog,{open:v,onClose:()=>w(!1),title:"Erase everything?",children:[(0,b.jsx)("p",{children:"Trips, saved places, collections and your profile will be deleted from this browser. This cannot be undone."}),(0,b.jsxs)("div",{className:"mt-6 flex flex-wrap gap-3",children:[(0,b.jsx)("button",{type:"button",className:"btn btn-solid",onClick:()=>{(0,f.k)(),w(!1),(0,f.K)("Your data was erased from this browser.")},children:"Erase my data"}),(0,b.jsx)("button",{type:"button",className:"btn btn-line",onClick:()=>w(!1),children:"Keep it"})]})]})]}):(0,b.jsx)("p",{role:"status",className:"py-10",children:"Loading"})]})}])},13320,a=>{var b=a.i(43476),c=a.i(70703),d=a.i(71645),e=a.i(33663);let f=(0,c.default)(()=>a.A(51716),{loadableGenerated:{modules:[48271]},ssr:!1});a.s(["LazyMap",0,function(a){let c=(0,d.useRef)(null),[g,h]=(0,d.useState)(!1);return(0,d.useEffect)(()=>{let a=new IntersectionObserver(b=>{b[0].isIntersecting&&(h(!0),a.disconnect())},{rootMargin:"300px"});return c.current&&a.observe(c.current),()=>a.disconnect()},[]),(0,b.jsx)("div",{ref:c,className:(0,e.P)("relative bg-[#c9d5d8]",a.className),children:g&&(0,b.jsx)(f,{...a,className:"!absolute inset-0 h-full w-full"})})}])},19082,a=>{let b=`ABZ,Aberdeen,United Kingdom,57.2,-2.2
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