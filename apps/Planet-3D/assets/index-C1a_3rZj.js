(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e;(function(e){e.Unimplemented=`UNIMPLEMENTED`,e.Unavailable=`UNAVAILABLE`})(e||(e={}));var t=class extends Error{constructor(e,t,n){super(e),this.message=e,this.code=t,this.data=n}},n=e=>{var t,n;return e!=null&&e.androidBridge?`android`:(n=(t=e==null?void 0:e.webkit)==null?void 0:t.messageHandlers)!=null&&n.bridge?`ios`:`web`},r=r=>{let i=r.CapacitorCustomPlatform||null,a=r.Capacitor||{},o=a.Plugins=a.Plugins||{},s=()=>i===null?n(r):i.name,c=()=>s()!==`web`,l=e=>{let t=f.get(e);return!!(t!=null&&t.platforms.has(s())||u(e))},u=e=>{var t;return(t=a.PluginHeaders)==null?void 0:t.find(t=>t.name===e)},d=e=>r.console.error(e),f=new Map;return a.convertFileSrc||(a.convertFileSrc=e=>e),a.getPlatform=s,a.handleError=d,a.isNativePlatform=c,a.isPluginAvailable=l,a.registerPlugin=(n,r={})=>{let c=f.get(n);if(c)return console.warn(`Capacitor plugin "${n}" already registered. Cannot register plugins twice.`),c.proxy;let l=s(),d=u(n),p,m=async()=>(!p&&l in r?p=p=typeof r[l]==`function`?await r[l]():r[l]:i!==null&&!p&&`web`in r&&(p=p=typeof r.web==`function`?await r.web():r.web),p),h=(r,i)=>{var o,s;if(d){let e=d==null?void 0:d.methods.find(e=>i===e.name);if(e)return e.rtype===`promise`?e=>a.nativePromise(n,i.toString(),e):(e,t)=>a.nativeCallback(n,i.toString(),e,t);if(r)return(o=r[i])==null?void 0:o.bind(r)}else if(r)return(s=r[i])==null?void 0:s.bind(r);else throw new t(`"${n}" plugin is not implemented on ${l}`,e.Unimplemented)},g=r=>{let i,a=(...a)=>{let o=m().then(o=>{let s=h(o,r);if(s){let e=s(...a);return i=e==null?void 0:e.remove,e}throw new t(`"${n}.${r}()" is not implemented on ${l}`,e.Unimplemented)});return r===`addListener`&&(o.remove=async()=>i()),o};return a.toString=()=>`${r.toString()}() { [capacitor code] }`,Object.defineProperty(a,"name",{value:r,writable:!1,configurable:!1}),a},_=g(`addListener`),v=g(`removeListener`),y=(e,t)=>{let n=_({eventName:e},t),r=async()=>{let r=await n;v({eventName:e,callbackId:r},t)},i=new Promise(e=>n.then(()=>e({remove:r})));return i.remove=async()=>{console.warn(`Using addListener() without 'await' is deprecated.`),await r()},i},b=new Proxy({},{get(e,t){switch(t){case`$$typeof`:return;case`toJSON`:return()=>({});case`addListener`:return d?y:_;case`removeListener`:return v;default:return g(t)}}});return o[n]=b,f.set(n,{name:n,proxy:b,platforms:new Set([...Object.keys(r),...d?[l]:[]])}),b},a.Exception=t,a.DEBUG=!!a.DEBUG,a.isLoggingEnabled=!!a.isLoggingEnabled,a},i=(e=>e.Capacitor=r(e))(typeof globalThis<`u`?globalThis:typeof self<`u`?self:typeof window<`u`?window:typeof global<`u`?global:{}),a=i.registerPlugin,o=class{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let n=!1;this.listeners[e]||(this.listeners[e]=[],n=!0),this.listeners[e].push(t);let r=this.windowListeners[e];return r&&!r.registered&&this.addWindowListener(r),n&&this.sendRetainedArgumentsForEvent(e),Promise.resolve({remove:async()=>this.removeListener(e,t)})}async removeAllListeners(){this.listeners={};for(let e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,n){let r=this.listeners[e];if(r)r.forEach(e=>e(t));else if(n){let n=this.retainedEventArguments[e];n||(n=[]),n.push(t),this.retainedEventArguments[e]=n}}hasListeners(e){var t;return!!((t=this.listeners[e])!=null&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:e=>{this.notifyListeners(t,e)}}}unimplemented(t=`not implemented`){return new i.Exception(t,e.Unimplemented)}unavailable(t=`not available`){return new i.Exception(t,e.Unavailable)}async removeListener(e,t){let n=this.listeners[e];if(!n)return;let r=n.indexOf(t);r!==-1&&this.listeners[e].splice(r,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){let t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(t=>{this.notifyListeners(e,t)}))}},s=e=>encodeURIComponent(e).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),c=e=>e.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent),l=class extends o{async getCookies(){let e=document.cookie,t={};return e.split(`;`).forEach(e=>{if(e.length<=0)return;let[n,r]=e.replace(/=/,`CAP_COOKIE`).split(`CAP_COOKIE`);n=c(n).trim(),r=c(r).trim(),t[n]=r}),t}async setCookie(e){try{let t=s(e.key),n=s(e.value),r=e.expires?`; expires=${e.expires.replace(`expires=`,``)}`:``,i=(e.path||`/`).replace(`path=`,``),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:``;document.cookie=`${t}=${n||``}${r}; path=${i}; ${a};`}catch(e){return Promise.reject(e)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(e){return Promise.reject(e)}}async clearCookies(){try{let e=document.cookie.split(`;`)||[];for(let t of e)document.cookie=t.replace(/^ +/,``).replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}};a(`CapacitorCookies`,{web:()=>new l});var u=async e=>new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{let e=r.result;t(e.indexOf(`,`)>=0?e.split(`,`)[1]:e)},r.onerror=e=>n(e),r.readAsDataURL(e)}),d=(e={})=>{let t=Object.keys(e);return Object.keys(e).map(e=>e.toLocaleLowerCase()).reduce((n,r,i)=>(n[r]=e[t[i]],n),{})},f=(e,t=!0)=>e?Object.entries(e).reduce((e,n)=>{let[r,i]=n,a,o;return Array.isArray(i)?(o=``,i.forEach(e=>{a=t?encodeURIComponent(e):e,o+=`${r}=${a}&`}),o.slice(0,-1)):(a=t?encodeURIComponent(i):i,o=`${r}=${a}`),`${e}&${o}`},``).substr(1):null,p=(e,t={})=>{let n=Object.assign({method:e.method||`GET`,headers:e.headers},t),r=d(e.headers)[`content-type`]||``;if(typeof e.data==`string`)n.body=e.data;else if(r.includes(`application/x-www-form-urlencoded`)){let t=new URLSearchParams;for(let[n,r]of Object.entries(e.data||{}))t.set(n,r);n.body=t.toString()}else if(r.includes(`multipart/form-data`)||e.data instanceof FormData){let t=new FormData;if(e.data instanceof FormData)e.data.forEach((e,n)=>{t.append(n,e)});else for(let n of Object.keys(e.data))t.append(n,e.data[n]);n.body=t;let r=new Headers(n.headers);r.delete(`content-type`),n.headers=r}else(r.includes(`application/json`)||typeof e.data==`object`)&&(n.body=JSON.stringify(e.data));return n},m=class extends o{async request(e){let t=p(e,e.webFetchExtra),n=f(e.params,e.shouldEncodeUrlParams),r=n?`${e.url}?${n}`:e.url,i=await fetch(r,t),a=i.headers.get(`content-type`)||``,{responseType:o=`text`}=i.ok?e:{};a.includes(`application/json`)&&(o=`json`);let s,c;switch(o){case`arraybuffer`:case`blob`:c=await i.blob(),s=await u(c);break;case`json`:s=await i.json();break;default:s=await i.text()}let l={};return i.headers.forEach((e,t)=>{l[t]=e}),{data:s,headers:l,status:i.status,url:i.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:`GET`}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:`POST`}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:`PUT`}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:`PATCH`}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:`DELETE`}))}};a(`CapacitorHttp`,{web:()=>new m});var h;(function(e){e.Dark=`DARK`,e.Light=`LIGHT`,e.Default=`DEFAULT`})(h||(h={}));var g;(function(e){e.StatusBar=`StatusBar`,e.NavigationBar=`NavigationBar`})(g||(g={}));var _=class extends o{async setStyle(){this.unavailable(`not available for web`)}async setAnimation(){this.unavailable(`not available for web`)}async show(){this.unavailable(`not available for web`)}async hide(){this.unavailable(`not available for web`)}};a(`SystemBars`,{web:()=>new _});var v=`modulepreload`,y=function(e,t){return new URL(e,t).href},b={},x=function(e){return e.pathname.endsWith(`.css`)},S=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},C=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=(i==null?void 0:i.nonce)||(i==null?void 0:i.getAttribute(`nonce`));function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=y(t,n);let r=s(t),i=x(r);return S(b,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:v,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{let i=a=>{t.removeEventListener(`load`,i),t.removeEventListener(`error`,i),a.type===`error`?n(Error(`Unable to preload CSS for ${r}`)):e(a)};t.addEventListener(`load`,i),t.addEventListener(`error`,i)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},w=a(`App`,{web:()=>C(()=>import(`./web-Dgj0ujzm.js`).then(e=>new e.AppWeb),[],import.meta.url)}),T,E,D,O,k,A,j,M,N,P=1e3,F=1001,I=1002,L=1003,ee=1004,te=1005,ne=1006,re=1007,ie=1008,ae=1009,R=1010,z=1011,oe=1012,se=1013,ce=1014,le=1015,ue=1016,de=1017,fe=1018,pe=1020,me=35902,he=35899,ge=1021,_e=1022,ve=1023,ye=1026,be=1027,xe=1028,Se=1029,Ce=1030,we=1031,Te=1033,Ee=33776,De=33777,Oe=33778,ke=33779,B=35840,Ae=35841,je=35842,Me=35843,V=36196,Ne=37492,H=37496,U=37488,Pe=37489,Fe=37490,Ie=37491,Le=37808,Re=37809,ze=37810,Be=37811,Ve=37812,He=37813,Ue=37814,We=37815,Ge=37816,Ke=37817,qe=37818,Je=37819,Ye=37820,Xe=37821,Ze=36492,Qe=36494,$e=36495,et=36283,tt=36284,nt=36285,rt=36286,it=2300,at=2301,ot=2302,st=2303,ct=2400,lt=2401,ut=2402,dt=3200,ft=`srgb`,pt=`srgb-linear`,mt=`linear`,ht=`srgb`,gt=7680,_t=35044,vt=35048,yt=2e3;function bt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function xt(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function St(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Ct(){let e=St(`canvas`);return e.style.display=`block`,e}var wt={};function Tt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Et(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function W(...e){e=Et(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function G(...e){e=Et(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Dt(...e){let t=e.join(` `);t in wt||(wt[t]=!0,W(...e))}function Ot(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var kt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},At=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},jt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Mt=1234567,Nt=Math.PI/180,Pt=180/Math.PI;function Ft(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(jt[e&255]+jt[e>>8&255]+jt[e>>16&255]+jt[e>>24&255]+`-`+jt[t&255]+jt[t>>8&255]+`-`+jt[t>>16&15|64]+jt[t>>24&255]+`-`+jt[n&63|128]+jt[n>>8&255]+`-`+jt[n>>16&255]+jt[n>>24&255]+jt[r&255]+jt[r>>8&255]+jt[r>>16&255]+jt[r>>24&255]).toLowerCase()}function K(e,t,n){return Math.max(t,Math.min(n,e))}function It(e,t){return(e%t+t)%t}function Lt(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function Rt(e,t,n){return e===t?0:(n-e)/(t-e)}function zt(e,t,n){return(1-n)*e+n*t}function Bt(e,t,n,r){return zt(e,t,1-Math.exp(-n*r))}function Vt(e,t=1){return t-Math.abs(It(e,t*2)-t)}function Ht(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Ut(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function Wt(e,t){return e+Math.floor(Math.random()*(t-e+1))}function Gt(e,t){return e+Math.random()*(t-e)}function Kt(e){return e*(.5-Math.random())}function qt(e){e!==void 0&&(Mt=e);let t=Mt+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Jt(e){return e*Nt}function Yt(e){return e*Pt}function Xt(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Zt(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Qt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function $t(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:W(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function en(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function tn(e,t){if(t.constructor===Float32Array)return e;let n=en(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function nn(e,t){if(t.constructor===Float32Array)return e;let n=en(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var rn={DEG2RAD:Nt,RAD2DEG:Pt,generateUUID:Ft,clamp:K,euclideanModulo:It,mapLinear:Lt,inverseLerp:Rt,lerp:zt,damp:Bt,pingpong:Vt,smoothstep:Ht,smootherstep:Ut,randInt:Wt,randFloat:Gt,randFloatSpread:Kt,seededRandom:qt,degToRad:Jt,radToDeg:Yt,isPowerOfTwo:Xt,ceilPowerOfTwo:Zt,floorPowerOfTwo:Qt,setQuaternionFromProperEuler:$t,normalize:nn,denormalize:tn};j=Symbol.iterator;var q=class{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=K(this.x,e.x,t.x),this.y=K(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=K(this.x,e,t),this.y=K(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(K(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(K(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[j](){yield this.x,yield this.y}};T=q,T.prototype.isVector2=!0;var an=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:W(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(K(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};M=Symbol.iterator;var J=class{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(sn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(sn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=K(this.x,e.x,t.x),this.y=K(this.y,e.y,t.y),this.z=K(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=K(this.x,e,t),this.y=K(this.y,e,t),this.z=K(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(K(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return on.copy(this).projectOnVector(e),this.sub(on)}reflect(e){return this.sub(on.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(K(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[M](){yield this.x,yield this.y,yield this.z}};E=J,E.prototype.isVector3=!0;var on=new J,sn=new an,Y=class{constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Dt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(cn.makeScale(e,t)),this}rotate(e){return Dt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(cn.makeRotation(-e)),this}translate(e,t){return Dt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(cn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};D=Y,D.prototype.isMatrix3=!0;var cn=new Y,ln=new Y().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),un=new Y().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function dn(){let e={enabled:!0,workingColorSpace:pt,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=fn(e.r),e.g=fn(e.g),e.b=fn(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=pn(e.r),e.g=pn(e.g),e.b=pn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?mt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[pt]:{primaries:t,whitePoint:r,transfer:mt,toXYZ:ln,fromXYZ:un,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ft},outputColorSpaceConfig:{drawingBufferColorSpace:ft}},[ft]:{primaries:t,whitePoint:r,transfer:ht,toXYZ:ln,fromXYZ:un,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ft}}}),e}var X=dn();function fn(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function pn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var mn,hn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{mn===void 0&&(mn=St(`canvas`)),mn.width=e.width,mn.height=e.height;let t=mn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=mn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=St(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=fn(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(fn(t[e]/255)*255):t[e]=fn(t[e]);return{data:t,width:e.width,height:e.height}}return W(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},gn=0,_n=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:gn++}),this.uuid=Ft(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(vn(r[t].image)):e.push(vn(r[t]))}else e=vn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function vn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?hn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(W(`Texture: Unable to serialize Texture.`),{})}var yn=0,bn=new J,xn=class e extends At{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=F,i=F,a=ne,o=ie,s=ve,c=ae,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:yn++}),this.uuid=Ft(),this.name=``,this.source=new _n(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new q(0,0),this.repeat=new q(1,1),this.center=new q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Y,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(bn).x}get height(){return this.source.getSize(bn).y}get depth(){return this.source.getSize(bn).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){W(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case P:e.x-=Math.floor(e.x);break;case F:e.x=e.x<0?0:1;break;case I:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case P:e.y-=Math.floor(e.y);break;case F:e.y=e.y<0?0:1;break;case I:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};xn.DEFAULT_IMAGE=null,xn.DEFAULT_MAPPING=300,xn.DEFAULT_ANISOTROPY=1,N=Symbol.iterator;var Sn=class{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=K(this.x,e.x,t.x),this.y=K(this.y,e.y,t.y),this.z=K(this.z,e.z,t.z),this.w=K(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=K(this.x,e,t),this.y=K(this.y,e,t),this.z=K(this.z,e,t),this.w=K(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(K(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[N](){yield this.x,yield this.y,yield this.z,yield this.w}};O=Sn,O.prototype.isVector4=!0;var Cn=class extends At{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ne,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Sn(0,0,e,t),this.scissorTest=!1,this.viewport=new Sn(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new xn({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:ne,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new _n(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},wn=class extends Cn{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Tn=class extends xn{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=L,this.minFilter=L,this.wrapR=F,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},En=class extends xn{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=L,this.minFilter=L,this.wrapR=F,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Dn=class e{constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/On.setFromMatrixColumn(e,0).length(),i=1/On.setFromMatrixColumn(e,1).length(),a=1/On.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(An,e,jn)}lookAt(e,t,n){let r=this.elements;return Pn.subVectors(e,t),Pn.lengthSq()===0&&(Pn.z=1),Pn.normalize(),Mn.crossVectors(n,Pn),Mn.lengthSq()===0&&(Math.abs(n.z)===1?Pn.x+=1e-4:Pn.z+=1e-4,Pn.normalize(),Mn.crossVectors(n,Pn)),Mn.normalize(),Nn.crossVectors(Pn,Mn),r[0]=Mn.x,r[4]=Nn.x,r[8]=Pn.x,r[1]=Mn.y,r[5]=Nn.y,r[9]=Pn.y,r[2]=Mn.z,r[6]=Nn.z,r[10]=Pn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=On.set(r[0],r[1],r[2]).length(),o=On.set(r[4],r[5],r[6]).length(),s=On.set(r[8],r[9],r[10]).length();i<0&&(a=-a),kn.copy(this);let c=1/a,l=1/o,u=1/s;return kn.elements[0]*=c,kn.elements[1]*=c,kn.elements[2]*=c,kn.elements[4]*=l,kn.elements[5]*=l,kn.elements[6]*=l,kn.elements[8]*=u,kn.elements[9]*=u,kn.elements[10]*=u,t.setFromRotationMatrix(kn),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=yt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=yt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};k=Dn,k.prototype.isMatrix4=!0;var On=new J,kn=new Dn,An=new J(0,0,0),jn=new J(1,1,1),Mn=new J,Nn=new J,Pn=new J,Fn=new Dn,In=new an,Ln=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(K(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-K(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(K(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-K(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(K(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-K(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:W(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Fn.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Fn,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return In.setFromEuler(this),this.setFromQuaternion(In,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ln.DEFAULT_ORDER=`XYZ`;var Rn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},zn=0,Bn=new J,Vn=new an,Hn=new Dn,Un=new J,Wn=new J,Gn=new J,Kn=new an,qn=new J(1,0,0),Jn=new J(0,1,0),Yn=new J(0,0,1),Xn={type:`added`},Zn={type:`removed`},Qn={type:`childadded`,child:null},$n={type:`childremoved`,child:null},er=class e extends At{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zn++}),this.uuid=Ft(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new J,n=new Ln,r=new an,i=new J(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Dn},normalMatrix:{value:new Y}}),this.matrix=new Dn,this.matrixWorld=new Dn,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Rn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vn.setFromAxisAngle(e,t),this.quaternion.multiply(Vn),this}rotateOnWorldAxis(e,t){return Vn.setFromAxisAngle(e,t),this.quaternion.premultiply(Vn),this}rotateX(e){return this.rotateOnAxis(qn,e)}rotateY(e){return this.rotateOnAxis(Jn,e)}rotateZ(e){return this.rotateOnAxis(Yn,e)}translateOnAxis(e,t){return Bn.copy(e).applyQuaternion(this.quaternion),this.position.add(Bn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(qn,e)}translateY(e){return this.translateOnAxis(Jn,e)}translateZ(e){return this.translateOnAxis(Yn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Un.copy(e):Un.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Wn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hn.lookAt(Wn,Un,this.up):Hn.lookAt(Un,Wn,this.up),this.quaternion.setFromRotationMatrix(Hn),r&&(Hn.extractRotation(r.matrixWorld),Vn.setFromRotationMatrix(Hn),this.quaternion.premultiply(Vn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(G(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Xn),Qn.child=e,this.dispatchEvent(Qn),Qn.child=null):G(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Zn),$n.child=e,this.dispatchEvent($n),$n.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Xn),Qn.child=e,this.dispatchEvent(Qn),Qn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wn,e,Gn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wn,Kn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};er.DEFAULT_UP=new J(0,1,0),er.DEFAULT_MATRIX_AUTO_UPDATE=!0,er.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var tr=class extends er{constructor(){super(),this.isGroup=!0,this.type=`Group`}},nr={type:`move`},rr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new tr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new tr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new J,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new J),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new tr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new J,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new J,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(nr)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new tr;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ir={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ar={h:0,s:0,l:0},or={h:0,s:0,l:0};function sr(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Z=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ft){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,X.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=X.workingColorSpace){return this.r=e,this.g=t,this.b=n,X.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=X.workingColorSpace){if(e=It(e,1),t=K(t,0,1),n=K(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=sr(i,r,e+1/3),this.g=sr(i,r,e),this.b=sr(i,r,e-1/3)}return X.colorSpaceToWorking(this,r),this}setStyle(e,t=ft){function n(t){t!==void 0&&parseFloat(t)<1&&W(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:W(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);W(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ft){let n=ir[e.toLowerCase()];return n===void 0?W(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fn(e.r),this.g=fn(e.g),this.b=fn(e.b),this}copyLinearToSRGB(e){return this.r=pn(e.r),this.g=pn(e.g),this.b=pn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ft){return X.workingToColorSpace(cr.copy(this),e),Math.round(K(cr.r*255,0,255))*65536+Math.round(K(cr.g*255,0,255))*256+Math.round(K(cr.b*255,0,255))}getHexString(e=ft){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=X.workingColorSpace){X.workingToColorSpace(cr.copy(this),t);let n=cr.r,r=cr.g,i=cr.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=X.workingColorSpace){return X.workingToColorSpace(cr.copy(this),t),e.r=cr.r,e.g=cr.g,e.b=cr.b,e}getStyle(e=ft){X.workingToColorSpace(cr.copy(this),e);let t=cr.r,n=cr.g,r=cr.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ar),this.setHSL(ar.h+e,ar.s+t,ar.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ar),e.getHSL(or);let n=zt(ar.h,or.h,t),r=zt(ar.s,or.s,t),i=zt(ar.l,or.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},cr=new Z;Z.NAMES=ir;var lr=class extends er{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ln,this.environmentIntensity=1,this.environmentRotation=new Ln,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ur=new J,dr=new J,fr=new J,pr=new J,mr=new J,hr=new J,gr=new J,_r=new J,vr=new J,yr=new J,br=new Sn,xr=new Sn,Sr=new Sn,Cr=class e{constructor(e=new J,t=new J,n=new J){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ur.subVectors(e,t),r.cross(ur);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ur.subVectors(r,t),dr.subVectors(n,t),fr.subVectors(e,t);let a=ur.dot(ur),o=ur.dot(dr),s=ur.dot(fr),c=dr.dot(dr),l=dr.dot(fr),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,pr)!==null&&pr.x>=0&&pr.y>=0&&pr.x+pr.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,pr)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,pr.x),s.addScaledVector(a,pr.y),s.addScaledVector(o,pr.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return br.setScalar(0),xr.setScalar(0),Sr.setScalar(0),br.fromBufferAttribute(e,t),xr.fromBufferAttribute(e,n),Sr.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(br,i.x),a.addScaledVector(xr,i.y),a.addScaledVector(Sr,i.z),a}static isFrontFacing(e,t,n,r){return ur.subVectors(n,t),dr.subVectors(e,t),ur.cross(dr).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ur.subVectors(this.c,this.b),dr.subVectors(this.a,this.b),ur.cross(dr).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;mr.subVectors(r,n),hr.subVectors(i,n),_r.subVectors(e,n);let s=mr.dot(_r),c=hr.dot(_r);if(s<=0&&c<=0)return t.copy(n);vr.subVectors(e,r);let l=mr.dot(vr),u=hr.dot(vr);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(mr,a);yr.subVectors(e,i);let f=mr.dot(yr),p=hr.dot(yr);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(hr,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return gr.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(gr,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(mr,a).addScaledVector(hr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},wr=class{constructor(e=new J(1/0,1/0,1/0),t=new J(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Er.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Er.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Er.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Er):Er.fromBufferAttribute(r,t),Er.applyMatrix4(e.matrixWorld),this.expandByPoint(Er);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Dr.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Dr.copy(e.boundingBox)),Dr.applyMatrix4(e.matrixWorld),this.union(Dr)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Er),Er.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Pr),Fr.subVectors(this.max,Pr),Or.subVectors(e.a,Pr),kr.subVectors(e.b,Pr),Ar.subVectors(e.c,Pr),jr.subVectors(kr,Or),Mr.subVectors(Ar,kr),Nr.subVectors(Or,Ar);let t=[0,-jr.z,jr.y,0,-Mr.z,Mr.y,0,-Nr.z,Nr.y,jr.z,0,-jr.x,Mr.z,0,-Mr.x,Nr.z,0,-Nr.x,-jr.y,jr.x,0,-Mr.y,Mr.x,0,-Nr.y,Nr.x,0];return!Rr(t,Or,kr,Ar,Fr)||(t=[1,0,0,0,1,0,0,0,1],!Rr(t,Or,kr,Ar,Fr))?!1:(Ir.crossVectors(jr,Mr),t=[Ir.x,Ir.y,Ir.z],Rr(t,Or,kr,Ar,Fr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Er).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Er).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Tr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Tr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Tr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Tr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Tr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Tr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Tr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Tr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Tr)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Tr=[new J,new J,new J,new J,new J,new J,new J,new J],Er=new J,Dr=new wr,Or=new J,kr=new J,Ar=new J,jr=new J,Mr=new J,Nr=new J,Pr=new J,Fr=new J,Ir=new J,Lr=new J;function Rr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Lr.fromArray(e,a);let o=i.x*Math.abs(Lr.x)+i.y*Math.abs(Lr.y)+i.z*Math.abs(Lr.z),s=t.dot(Lr),c=n.dot(Lr),l=r.dot(Lr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var zr=new J,Br=new q,Vr=0,Hr=class extends At{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Vr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=_t,this.updateRanges=[],this.gpuType=le,this.version=0,this._normalizationScale=e===void 0?void 0:en(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Br.fromBufferAttribute(this,t),Br.applyMatrix3(e),this.setXY(t,Br.x,Br.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zr.fromBufferAttribute(this,t),zr.applyMatrix3(e),this.setXYZ(t,zr.x,zr.y,zr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zr.fromBufferAttribute(this,t),zr.applyMatrix4(e),this.setXYZ(t,zr.x,zr.y,zr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zr.fromBufferAttribute(this,t),zr.applyNormalMatrix(e),this.setXYZ(t,zr.x,zr.y,zr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zr.fromBufferAttribute(this,t),zr.transformDirection(e),this.setXYZ(t,zr.x,zr.y,zr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?tn(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?nn(e,this.array):Math.round(e*t)}},Ur=class extends Hr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Wr=class extends Hr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Gr=class extends Hr{constructor(e,t,n){super(new Float32Array(e),t,n)}},Kr=new wr,qr=new J,Jr=new J,Yr=class{constructor(e=new J,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Kr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;qr.subVectors(e,this.center);let t=qr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(qr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Jr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(qr.copy(e.center).add(Jr)),this.expandByPoint(qr.copy(e.center).sub(Jr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Xr=0,Zr=new Dn,Qr=new er,$r=new J,ei=new wr,ti=new wr,ni=new J,ri=class e extends At{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xr++}),this.uuid=Ft(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(bt(e)?Wr:Ur)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Y().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Zr.makeRotationFromQuaternion(e),this.applyMatrix4(Zr),this}rotateX(e){return Zr.makeRotationX(e),this.applyMatrix4(Zr),this}rotateY(e){return Zr.makeRotationY(e),this.applyMatrix4(Zr),this}rotateZ(e){return Zr.makeRotationZ(e),this.applyMatrix4(Zr),this}translate(e,t,n){return Zr.makeTranslation(e,t,n),this.applyMatrix4(Zr),this}scale(e,t,n){return Zr.makeScale(e,t,n),this.applyMatrix4(Zr),this}lookAt(e){return Qr.lookAt(e),Qr.updateMatrix(),this.applyMatrix4(Qr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($r).negate(),this.translate($r.x,$r.y,$r.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Gr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&W(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)G(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new J(-1/0,-1/0,-1/0),new J(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ei.setFromBufferAttribute(n),this.morphTargetsRelative?(ni.addVectors(this.boundingBox.min,ei.min),this.boundingBox.expandByPoint(ni),ni.addVectors(this.boundingBox.max,ei.max),this.boundingBox.expandByPoint(ni)):(this.boundingBox.expandByPoint(ei.min),this.boundingBox.expandByPoint(ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&G(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)G(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new J,1/0);else if(e){let n=this.boundingSphere.center;if(ei.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ti.setFromBufferAttribute(n),this.morphTargetsRelative?(ni.addVectors(ei.min,ti.min),ei.expandByPoint(ni),ni.addVectors(ei.max,ti.max),ei.expandByPoint(ni)):(ei.expandByPoint(ti.min),ei.expandByPoint(ti.max))}ei.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)ni.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(ni));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)ni.fromBufferAttribute(a,t),o&&($r.fromBufferAttribute(e,t),ni.add($r)),r=Math.max(r,n.distanceToSquared(ni))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&G(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){G(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Hr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new J,s[e]=new J;let l=new J,u=new J,d=new J,f=new q,p=new q,m=new q,h=new J,g=new J;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new J,b=new J,x=new J,S=new J;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Hr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new J,i=new J,a=new J,o=new J,s=new J,c=new J,l=new J,u=new J;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ni.fromBufferAttribute(e,t),ni.normalize(),e.setXYZ(t,ni.x,ni.y,ni.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Hr(a,r,i)}if(this.index===null)return W(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ii=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=_t,this.updateRanges=[],this.version=0,this.uuid=Ft()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ai(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ai(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function ai(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=Ft()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var oi=new J,si=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:en(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)oi.fromBufferAttribute(this,t),oi.applyMatrix4(e),this.setXYZ(t,oi.x,oi.y,oi.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)oi.fromBufferAttribute(this,t),oi.applyNormalMatrix(e),this.setXYZ(t,oi.x,oi.y,oi.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)oi.fromBufferAttribute(this,t),oi.transformDirection(e),this.setXYZ(t,oi.x,oi.y,oi.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Tt(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Hr(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Tt(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?tn(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?nn(e,this.data.array):Math.round(e*t)}},ci=new J,li=new J,ui=new Y,di=class{constructor(e=new J(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ci.subVectors(n,t).cross(li.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ci),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ui.getNormalMatrix(e),r=this.coplanarPoint(ci).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},fi=0,pi=class extends At{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:fi++}),this.uuid=Ft(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Z(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gt,this.stencilZFail=gt,this.stencilZPass=gt,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){W(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Z().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new di().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new q().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new q().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},mi=class extends pi{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new Z(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},hi,gi=new J,_i=new J,vi=new J,yi=new q,bi=new q,xi=new Dn,Si=new J,Ci=new J,wi=new J,Ti=new q,Ei=new q,Di=new q,Oi=class extends er{constructor(e=new mi){if(super(),this.isSprite=!0,this.type=`Sprite`,hi===void 0){hi=new ri;let e=new ii(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);hi.setIndex([0,1,2,0,2,3]),hi.setAttribute(`position`,new si(e,3,0,!1)),hi.setAttribute(`uv`,new si(e,2,3,!1))}this.geometry=hi,this.material=e,this.center=new q(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&G(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),_i.setFromMatrixScale(this.matrixWorld),xi.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),vi.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&_i.multiplyScalar(-vi.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ki(Si.set(-.5,-.5,0),vi,a,_i,r,i),ki(Ci.set(.5,-.5,0),vi,a,_i,r,i),ki(wi.set(.5,.5,0),vi,a,_i,r,i),Ti.set(0,0),Ei.set(1,0),Di.set(1,1);let o=e.ray.intersectTriangle(Si,Ci,wi,!1,gi);if(o===null&&(ki(Ci.set(-.5,.5,0),vi,a,_i,r,i),Ei.set(0,1),o=e.ray.intersectTriangle(Si,wi,Ci,!1,gi),o===null))return;let s=e.ray.origin.distanceTo(gi);s<e.near||s>e.far||t.push({distance:s,point:gi.clone(),uv:Cr.getInterpolation(gi,Si,Ci,wi,Ti,Ei,Di,new q),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ki(e,t,n,r,i,a){yi.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?bi.copy(yi):(bi.x=a*yi.x-i*yi.y,bi.y=i*yi.x+a*yi.y),e.copy(t),e.x+=bi.x,e.y+=bi.y,e.applyMatrix4(xi)}var Ai=new J,ji=new J,Mi=new J,Ni=new J,Pi=class{constructor(e=new J,t=new J(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ai)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ai.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ai.copy(this.origin).addScaledVector(this.direction,t),Ai.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ji.copy(e).add(t).multiplyScalar(.5),Mi.copy(t).sub(e).normalize(),Ni.copy(this.origin).sub(ji);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Mi),o=Ni.dot(this.direction),s=-Ni.dot(Mi),c=Ni.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ji).addScaledVector(Mi,d),f}intersectSphere(e,t){if(e.radius<0)return null;Ai.subVectors(e.center,this.origin);let n=Ai.dot(this.direction),r=Ai.dot(Ai)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Ai)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,L=T-P*D,ee=E-F*D,te=O-P*A,ne=k-F*A,re=j-P*N,ie=M-F*N,ae=re*ne-ie*te,R=L*ie-ee*re,z=te*ee-ne*L;if(r){if(ae<0||R<0||z<0)return null}else if((ae<0||R<0||z<0)&&(ae>0||R>0||z>0))return null;let oe=ae+R+z;if(oe===0)return null;let se=I*(ae*D+R*A+z*N);return(oe>0?se<0:se>0)?null:this.at(se/oe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Fi=class extends pi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Z(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ln,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ii=new Dn,Li=new Pi,Ri=new Yr,zi=new J,Bi=new J,Vi=new J,Hi=new J,Ui=new J,Wi=new J,Gi=new J,Ki=new J,qi=class extends er{constructor(e=new ri,t=new Fi){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Wi.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ui.fromBufferAttribute(s,e),a?Wi.addScaledVector(Ui,r):Wi.addScaledVector(Ui.sub(t),r))}t.add(Wi)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ri.copy(n.boundingSphere),Ri.applyMatrix4(i),Li.copy(e.ray).recast(e.near),Ri.containsPoint(Li.origin)===!1&&(Li.intersectSphere(Ri,zi)===null||Li.origin.distanceToSquared(zi)>(e.far-e.near)**2)||(Ii.copy(i).invert(),Li.copy(e.ray).applyMatrix4(Ii),(n.boundingBox===null||Li.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Li)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Yi(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Yi(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Yi(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Yi(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ji(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Ki.copy(s),Ki.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Ki);return l<n.near||l>n.far?null:{distance:l,point:Ki.clone(),object:e}}function Yi(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Bi),e.getVertexPosition(c,Vi),e.getVertexPosition(l,Hi);let u=Ji(e,t,n,r,Bi,Vi,Hi,Gi);if(u){let e=new J;Cr.getBarycoord(Gi,Bi,Vi,Hi,e),i&&(u.uv=Cr.getInterpolatedAttribute(i,s,c,l,e,new q)),a&&(u.uv1=Cr.getInterpolatedAttribute(a,s,c,l,e,new q)),o&&(u.normal=Cr.getInterpolatedAttribute(o,s,c,l,e,new J),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new J,materialIndex:0};Cr.getNormal(Bi,Vi,Hi,t.normal),u.face=t,u.barycoord=e}return u}var Xi=class extends xn{constructor(e=null,t=1,n=1,r,i,a,o,s,c=L,l=L,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Zi=new Yr,Qi=new q(.5,.5),$i=new J,ea=class{constructor(e=new di,t=new di,n=new di,r=new di,i=new di,a=new di){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Zi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Zi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Zi)}intersectsSprite(e){return Zi.center.set(0,0,0),Zi.radius=.7071067811865476+Qi.distanceTo(e.center),Zi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Zi)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if($i.x=r.normal.x>0?e.max.x:e.min.x,$i.y=r.normal.y>0?e.max.y:e.min.y,$i.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint($i)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ta=new Dn,na=class e{constructor(){this.coordinateSystem=yt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];ta.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new ea),n[e].setFromProjectionMatrix(ta,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new ea),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},ra=class extends pi{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new Z(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ia=new Dn,aa=new Pi,oa=new Yr,sa=new J,ca=class extends er{constructor(e=new ri,t=new ra){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),oa.copy(n.boundingSphere),oa.applyMatrix4(r),oa.radius+=i,e.ray.intersectsSphere(oa)===!1)return;ia.copy(r).invert(),aa.copy(e.ray).applyMatrix4(ia);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);sa.fromBufferAttribute(l,n),la(sa,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)sa.fromBufferAttribute(l,a),la(sa,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function la(e,t,n,r,i,a,o){let s=aa.distanceSqToPoint(e);if(s<n){let n=new J;aa.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var ua=class extends xn{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},da=class extends xn{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},fa=class extends xn{constructor(e,t,n=ce,r,i,a,o=L,s=L,c,l=ye,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _n(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},pa=class extends fa{constructor(e,t=ce,n=301,r,i,a=L,o=L,s,c=ye){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ma=class extends xn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ha=class e extends ri{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Gr(c,3)),this.setAttribute(`normal`,new Gr(l,3)),this.setAttribute(`uv`,new Gr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new J;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ga=class e extends ri{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Gr(p,3)),this.setAttribute(`normal`,new Gr(m,3)),this.setAttribute(`uv`,new Gr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},_a=class e extends ri{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new J,d=new J,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Gr(p,3)),this.setAttribute(`normal`,new Gr(m,3)),this.setAttribute(`uv`,new Gr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function va(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(ba(i))i.isRenderTargetTexture?(W(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(ba(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ya(e){let t={};for(let n=0;n<e.length;n++){let r=va(e[n]);for(let e in r)t[e]=r[e]}return t}function ba(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function xa(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Sa(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:X.workingColorSpace}var Ca={clone:va,merge:ya},wa=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ta=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ea=class extends pi{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wa,this.fragmentShader=Ta,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=va(e.uniforms),this.uniformsGroups=xa(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Z().setHex(r.value);break;case`v2`:this.uniforms[n].value=new q().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new J().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Sn().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Dn().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Da=class extends Ea{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Oa=class extends pi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=dt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ka=class extends pi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Aa(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ja(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Ma=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Na=class extends Ma{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ct,endingEnd:ct}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case lt:i=e,o=2*t-n;break;case ut:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case lt:a=e,s=2*n-t;break;case ut:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Pa=class extends Ma{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Fa=class extends Ma{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Ia=class extends Ma{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=za(n,t,g,y,r);i[p]=La(x,o,_,b,m)}return i}};function La(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Ra(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function za(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=La(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Ra(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ba=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Aa(t,this.TimeBufferType),this.values=Aa(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Aa(e.times,Array),values:Aa(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ja(e.settings)&&(n.settings={inTangents:Aa(e.settings.inTangents,Array),outTangents:Aa(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Fa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Pa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Na(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ia(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case it:t=this.InterpolantFactoryMethodDiscrete;break;case at:t=this.InterpolantFactoryMethodLinear;break;case ot:t=this.InterpolantFactoryMethodSmooth;break;case st:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return W(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return it;case this.InterpolantFactoryMethodLinear:return at;case this.InterpolantFactoryMethodSmooth:return ot;case this.InterpolantFactoryMethodBezier:return st}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ja(this.settings)&&(Va(this.settings.inTangents,e),Va(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ja(this.settings)&&(Ha(this.settings.inTangents,e),Ha(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(G(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(G(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){G(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){G(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&xt(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){G(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ot,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,ja(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Va(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Ha(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ba.prototype.ValueTypeName=``,Ba.prototype.TimeBufferType=Float32Array,Ba.prototype.ValueBufferType=Float32Array,Ba.prototype.DefaultInterpolation=at;var Ua=class extends Ba{constructor(e,t,n){super(e,t,n)}};Ua.prototype.ValueTypeName=`bool`,Ua.prototype.ValueBufferType=Array,Ua.prototype.DefaultInterpolation=it,Ua.prototype.InterpolantFactoryMethodLinear=void 0,Ua.prototype.InterpolantFactoryMethodSmooth=void 0;var Wa=class extends Ba{constructor(e,t,n,r){super(e,t,n,r)}};Wa.prototype.ValueTypeName=`color`;var Ga=class extends Ba{constructor(e,t,n,r){super(e,t,n,r)}};Ga.prototype.ValueTypeName=`number`;var Ka=class extends Ma{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)an.slerpFlat(i,0,a,c-o,a,c,s);return i}},qa=class extends Ba{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Ka(this.times,this.values,this.getValueSize(),e)}};qa.prototype.ValueTypeName=`quaternion`,qa.prototype.InterpolantFactoryMethodSmooth=void 0;var Ja=class extends Ba{constructor(e,t,n){super(e,t,n)}};Ja.prototype.ValueTypeName=`string`,Ja.prototype.ValueBufferType=Array,Ja.prototype.DefaultInterpolation=it,Ja.prototype.InterpolantFactoryMethodLinear=void 0,Ja.prototype.InterpolantFactoryMethodSmooth=void 0;var Ya=class extends Ba{constructor(e,t,n,r){super(e,t,n,r)}};Ya.prototype.ValueTypeName=`vector`;var Xa=new J,Za=new an,Qa=new J,$a=class extends er{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Dn,this.projectionMatrix=new Dn,this.projectionMatrixInverse=new Dn,this.coordinateSystem=yt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Xa,Za,Qa),Qa.x===1&&Qa.y===1&&Qa.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xa,Za,Qa.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Xa,Za,Qa),Qa.x===1&&Qa.y===1&&Qa.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xa,Za,Qa.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},eo=new J,to=new q,no=new q,ro=class extends $a{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Pt*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Nt*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Pt*2*Math.atan(Math.tan(Nt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){eo.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(eo.x,eo.y).multiplyScalar(-e/eo.z),eo.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(eo.x,eo.y).multiplyScalar(-e/eo.z)}getViewSize(e,t){return this.getViewBounds(e,to,no),t.subVectors(no,to)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Nt*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},io=class extends $a{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ao=-90,oo=1,so=class extends er{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ro(ao,oo,e,t);r.layers=this.layers,this.add(r);let i=new ro(ao,oo,e,t);i.layers=this.layers,this.add(i);let a=new ro(ao,oo,e,t);a.layers=this.layers,this.add(a);let o=new ro(ao,oo,e,t);o.layers=this.layers,this.add(o);let s=new ro(ao,oo,e,t);s.layers=this.layers,this.add(s);let c=new ro(ao,oo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},co=class extends ro{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},lo=`\\[\\]\\.:\\/`,uo=RegExp(`[\\[\\]\\.:\\/]`,`g`),fo=`[^\\[\\]\\.:\\/]`,po=`[^`+lo.replace(`\\.`,``)+`]`,mo=`((?:WC+[\\/:])*)`.replace(`WC`,fo),ho=`(WCOD+)?`.replace(`WCOD`,po),go=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,fo),_o=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,fo),vo=RegExp(`^`+mo+ho+go+_o+`$`),yo=[`material`,`materials`,`bones`,`map`],bo=class{constructor(e,t,n){let r=n||xo.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},xo=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(uo,``)}static parseTrackName(e){let t=vo.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);yo.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){W(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){G(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){G(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){G(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){G(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){G(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){G(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){G(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;G(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){G(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){G(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};xo.Composite=bo,xo.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},xo.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},xo.prototype.GetterByBindingType=[xo.prototype._getValue_direct,xo.prototype._getValue_array,xo.prototype._getValue_arrayElement,xo.prototype._getValue_toArray],xo.prototype.SetterByBindingTypeAndVersioning=[[xo.prototype._setValue_direct,xo.prototype._setValue_direct_setNeedsUpdate,xo.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[xo.prototype._setValue_array,xo.prototype._setValue_array_setNeedsUpdate,xo.prototype._setValue_array_setMatrixWorldNeedsUpdate],[xo.prototype._setValue_arrayElement,xo.prototype._setValue_arrayElement_setNeedsUpdate,xo.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[xo.prototype._setValue_fromArray,xo.prototype._setValue_fromArray_setNeedsUpdate,xo.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],A=class{constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},A.prototype.isMatrix2=!0;function So(e,t,n,r){let i=Co(r);switch(n){case ge:return e*t;case xe:return e*t/i.components*i.byteLength;case Se:return e*t/i.components*i.byteLength;case Ce:return e*t*2/i.components*i.byteLength;case we:return e*t*2/i.components*i.byteLength;case _e:return e*t*3/i.components*i.byteLength;case ve:return e*t*4/i.components*i.byteLength;case Te:return e*t*4/i.components*i.byteLength;case Ee:case De:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Oe:case ke:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ae:case Me:return Math.max(e,16)*Math.max(t,8)/4;case B:case je:return Math.max(e,8)*Math.max(t,8)/2;case V:case Ne:case U:case Pe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case H:case Fe:case Ie:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Re:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ze:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Be:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Ve:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case He:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Ue:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case We:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Ge:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ke:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case qe:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Je:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ye:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Xe:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ze:case Qe:case $e:return Math.ceil(e/4)*Math.ceil(t/4)*16;case et:case tt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case nt:case rt:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Co(e){switch(e){case ae:case R:return{byteLength:1,components:1};case oe:case z:case ue:return{byteLength:2,components:1};case de:case fe:return{byteLength:2,components:4};case ce:case se:case le:return{byteLength:4,components:1};case me:case he:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?W(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function wo(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function To(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},$={common:{diffuse:{value:new Z(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Y}},envmap:{envMap:{value:null},envMapRotation:{value:new Y},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Y}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Y}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Y},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Y},normalScale:{value:new q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Y},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Y}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Y}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Y}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Z(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Z(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0},uvTransform:{value:new Y}},sprite:{diffuse:{value:new Z(16777215)},opacity:{value:1},center:{value:new q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}}},Eo={basic:{uniforms:ya([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:Q.meshbasic_vert,fragmentShader:Q.meshbasic_frag},lambert:{uniforms:ya([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new Z(0)},envMapIntensity:{value:1}}]),vertexShader:Q.meshlambert_vert,fragmentShader:Q.meshlambert_frag},phong:{uniforms:ya([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new Z(0)},specular:{value:new Z(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Q.meshphong_vert,fragmentShader:Q.meshphong_frag},standard:{uniforms:ya([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new Z(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag},toon:{uniforms:ya([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new Z(0)}}]),vertexShader:Q.meshtoon_vert,fragmentShader:Q.meshtoon_frag},matcap:{uniforms:ya([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:Q.meshmatcap_vert,fragmentShader:Q.meshmatcap_frag},points:{uniforms:ya([$.points,$.fog]),vertexShader:Q.points_vert,fragmentShader:Q.points_frag},dashed:{uniforms:ya([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Q.linedashed_vert,fragmentShader:Q.linedashed_frag},depth:{uniforms:ya([$.common,$.displacementmap]),vertexShader:Q.depth_vert,fragmentShader:Q.depth_frag},normal:{uniforms:ya([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:Q.meshnormal_vert,fragmentShader:Q.meshnormal_frag},sprite:{uniforms:ya([$.sprite,$.fog]),vertexShader:Q.sprite_vert,fragmentShader:Q.sprite_frag},background:{uniforms:{uvTransform:{value:new Y},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Q.background_vert,fragmentShader:Q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Y}},vertexShader:Q.backgroundCube_vert,fragmentShader:Q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Q.cube_vert,fragmentShader:Q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Q.equirect_vert,fragmentShader:Q.equirect_frag},distance:{uniforms:ya([$.common,$.displacementmap,{referencePosition:{value:new J},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Q.distance_vert,fragmentShader:Q.distance_frag},shadow:{uniforms:ya([$.lights,$.fog,{color:{value:new Z(0)},opacity:{value:1}}]),vertexShader:Q.shadow_vert,fragmentShader:Q.shadow_frag}};Eo.physical={uniforms:ya([Eo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Y},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Y},clearcoatNormalScale:{value:new q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Y},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Y},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Y},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Y},sheen:{value:0},sheenColor:{value:new Z(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Y},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Y},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Y},transmissionSamplerSize:{value:new q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Y},attenuationDistance:{value:0},attenuationColor:{value:new Z(0)},specularColor:{value:new Z(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Y},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Y},anisotropyVector:{value:new q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Y}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag};var Do={r:0,b:0,g:0},Oo=new Dn,ko=new Y;ko.set(-1,0,0,0,1,0,0,0,1);function Ao(e,t,n,r,i,a){let o=new Z(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new qi(new ha(1,1,1),new Ea({name:`BackgroundCubeMaterial`,uniforms:va(Eo.backgroundCube.uniforms),vertexShader:Eo.backgroundCube.vertexShader,fragmentShader:Eo.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Oo.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ko),l.material.toneMapped=X.getTransfer(i.colorSpace)!==ht,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new qi(new ga(2,2),new Ea({name:`BackgroundMaterial`,uniforms:va(Eo.background.uniforms),vertexShader:Eo.background.vertexShader,fragmentShader:Eo.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=X.getTransfer(i.colorSpace)!==ht,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Do,Sa(e)),n.buffers.color.setClear(Do.r,Do.g,Do.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function jo(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Mo(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function No(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(W(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&W(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&W(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Po(e){let t=this,n=null,r=0,i=!1,a=!1,o=new di,s=new Y,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Fo=class extends wn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ua(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ha(5,5,5),i=new Ea({name:`CubemapFromEquirect`,uniforms:va(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new qi(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ne),new so(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Io=256,Lo=3,Ro=20,zo=256,Bo=16,Vo=3,Ho=new J,Uo=new Z,Wo=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new so(1,10,null),this._boxMesh=new qi(new ha(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Ho}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Uo));let h=new so(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Xo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Io,Qt(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Io:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Go(e,!1,!1),n=Math.log2(e)-Lo;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Go(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zo()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Xo()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=qo(),this._integrationMaterial=Jo());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Bo);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Vo)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(zo*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Yo());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Go(e,t,n){return new Fo(e,{minFilter:ie,generateMipmaps:t,type:ue,colorSpace:pt,depthBuffer:n})}function Ko(e,t,n){return new Ea({name:e,uniforms:t,vertexShader:Q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function qo(){return Ko(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${zo}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Jo(){return Ko(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Bo}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Yo(){return Ko(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ro}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Xo(){return Ko(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Zo(){return Ko(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Qo(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Fo(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Wo(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Wo(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function $o(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Dt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function es(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Wr:Ur)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function ts(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function ns(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:G(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function rs(e,t,n){let r=new WeakMap,i=new Sn;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Tn(h,p,m,u);g.type=le,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new q(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function is(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var as={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function os(e,t,n,r,i,a){let o=new wn(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ri;u.setAttribute(`position`,new Gr([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Gr([0,2,0,0,2,0],2));let d=new Da({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new qi(u,d),p=new io(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new wn(t,n,{type:ue,depthBuffer:!1,stencilBuffer:!1}),c=new wn(t,n,{type:ue,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new fa(t,n),a===!0&&(l.format=be,l.type=pe)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},X.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=as[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var ss=new xn,cs=new fa(1,1),ls=new pa(1),us=new Tn,ds=new En,fs=new ua,ps=[],ms=[],hs=new Float32Array(16),gs=new Float32Array(9),_s=new Float32Array(4);function vs(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ps[i];if(a===void 0&&(a=new Float32Array(i),ps[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ys(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function bs(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function xs(e,t){let n=ms[t];n===void 0&&(n=new Int32Array(t),ms[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Ss(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Cs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ys(n,t))return;e.uniform2fv(this.addr,t),bs(n,t)}}function ws(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ys(n,t))return;e.uniform3fv(this.addr,t),bs(n,t)}}function Ts(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ys(n,t))return;e.uniform4fv(this.addr,t),bs(n,t)}}function Es(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ys(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),bs(n,t)}else{if(ys(n,r))return;_s.set(r),e.uniformMatrix2fv(this.addr,!1,_s),bs(n,r)}}function Ds(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ys(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),bs(n,t)}else{if(ys(n,r))return;gs.set(r),e.uniformMatrix3fv(this.addr,!1,gs),bs(n,r)}}function Os(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ys(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),bs(n,t)}else{if(ys(n,r))return;hs.set(r),e.uniformMatrix4fv(this.addr,!1,hs),bs(n,r)}}function ks(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function As(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ys(n,t))return;e.uniform2iv(this.addr,t),bs(n,t)}}function js(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ys(n,t))return;e.uniform3iv(this.addr,t),bs(n,t)}}function Ms(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ys(n,t))return;e.uniform4iv(this.addr,t),bs(n,t)}}function Ns(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Ps(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ys(n,t))return;e.uniform2uiv(this.addr,t),bs(n,t)}}function Fs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ys(n,t))return;e.uniform3uiv(this.addr,t),bs(n,t)}}function Is(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ys(n,t))return;e.uniform4uiv(this.addr,t),bs(n,t)}}function Ls(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Rs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Ls(cs):ss,n.setTexture2D(t||a,i)}function zs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||ds,i)}function Bs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Ls(ls):fs,n.setTextureCube(t||a,i)}function Vs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||us,i)}function Hs(e){switch(e){case 5126:return Ss;case 35664:return Cs;case 35665:return ws;case 35666:return Ts;case 35674:return Es;case 35675:return Ds;case 35676:return Os;case 5124:case 35670:return ks;case 35667:case 35671:return As;case 35668:case 35672:return js;case 35669:case 35673:return Ms;case 5125:return Ns;case 36294:return Ps;case 36295:return Fs;case 36296:return Is;case 35678:case 36198:case 36298:case 36306:case 35682:return Rs;case 35679:case 36299:case 36307:return zs;case 35680:case 36300:case 36308:case 36293:return Bs;case 36289:case 36303:case 36311:case 36292:return Vs}}function Us(e,t){e.uniform1fv(this.addr,t)}function Ws(e,t){let n=vs(t,this.size,2);e.uniform2fv(this.addr,n)}function Gs(e,t){let n=vs(t,this.size,3);e.uniform3fv(this.addr,n)}function Ks(e,t){let n=vs(t,this.size,4);e.uniform4fv(this.addr,n)}function qs(e,t){let n=vs(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Js(e,t){let n=vs(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ys(e,t){let n=vs(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Xs(e,t){e.uniform1iv(this.addr,t)}function Zs(e,t){e.uniform2iv(this.addr,t)}function Qs(e,t){e.uniform3iv(this.addr,t)}function $s(e,t){e.uniform4iv(this.addr,t)}function ec(e,t){e.uniform1uiv(this.addr,t)}function tc(e,t){e.uniform2uiv(this.addr,t)}function nc(e,t){e.uniform3uiv(this.addr,t)}function rc(e,t){e.uniform4uiv(this.addr,t)}function ic(e,t,n){let r=this.cache,i=t.length,a=xs(n,i);ys(r,a)||(e.uniform1iv(this.addr,a),bs(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Ls(cs):ss;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function ac(e,t,n){let r=this.cache,i=t.length,a=xs(n,i);ys(r,a)||(e.uniform1iv(this.addr,a),bs(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||ds,a[e])}function oc(e,t,n){let r=this.cache,i=t.length,a=xs(n,i);ys(r,a)||(e.uniform1iv(this.addr,a),bs(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Ls(ls):fs;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function sc(e,t,n){let r=this.cache,i=t.length,a=xs(n,i);ys(r,a)||(e.uniform1iv(this.addr,a),bs(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||us,a[e])}function cc(e){switch(e){case 5126:return Us;case 35664:return Ws;case 35665:return Gs;case 35666:return Ks;case 35674:return qs;case 35675:return Js;case 35676:return Ys;case 5124:case 35670:return Xs;case 35667:case 35671:return Zs;case 35668:case 35672:return Qs;case 35669:case 35673:return $s;case 5125:return ec;case 36294:return tc;case 36295:return nc;case 36296:return rc;case 35678:case 36198:case 36298:case 36306:case 35682:return ic;case 35679:case 36299:case 36307:return ac;case 35680:case 36300:case 36308:case 36293:return oc;case 36289:case 36303:case 36311:case 36292:return sc}}var lc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Hs(t.type)}},uc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=cc(t.type)}},dc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},fc=/(\w+)(\])?(\[|\.)?/g;function pc(e,t){e.seq.push(t),e.map[t.id]=t}function mc(e,t,n){let r=e.name,i=r.length;for(fc.lastIndex=0;;){let a=fc.exec(r),o=fc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){pc(n,l===void 0?new lc(s,e,t):new uc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new dc(s),pc(n,e)),n=e}}}var hc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);mc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function gc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var _c=37297,vc=0;function yc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var bc=new Y;function xc(e){X._getMatrix(bc,X.workingColorSpace,e);let t=`mat3( ${bc.elements.map(e=>e.toFixed(4))} )`;switch(X.getTransfer(e)){case mt:return[t,`LinearTransferOETF`];case ht:return[t,`sRGBTransferOETF`];default:return W(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Sc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+yc(e.getShaderSource(t),r)}return i}function Cc(e,t){let n=xc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var wc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Tc(e,t){let n=wc[t];return n===void 0?(W(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Ec=new J;function Dc(){return X.getLuminanceCoefficients(Ec),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Ec.x.toFixed(4)}, ${Ec.y.toFixed(4)}, ${Ec.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Oc(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(jc).join(`
`)}function kc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Ac(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function jc(e){return e!==``}function Mc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Nc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Pc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fc(e){return e.replace(Pc,Ic)}function Ic(e,t){let n=Q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Fc(n)}var Lc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Rc(e){return e.replace(Lc,zc)}function zc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Bc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Vc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Hc(e){return Vc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Uc={302:`ENVMAP_MODE_REFRACTION`};function Wc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Uc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Gc={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Kc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Gc[e.combine]||`ENVMAP_BLENDING_NONE`}function qc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Hc(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Wc(n),d=Kc(n),f=Oc(n),p=kc(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(jc).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(jc).join(`
`),g.length>0&&(g+=`
`)):(h=[Bc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(jc).join(`
`),g=[Bc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Q.tonemapping_pars_fragment,n.toneMapping===0?``:Tc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Q.colorspace_pars_fragment,Cc(`linearToOutputTexel`,n.outputColorSpace),Dc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(jc).join(`
`)),o=Fc(o),o=Mc(o,n),o=Nc(o,n),s=Fc(s),s=Mc(s,n),s=Nc(s,n),o=Rc(o),s=Rc(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=gc(i,i.VERTEX_SHADER,v),x=gc(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Sc(i,b,`vertex`),n=Sc(i,x,`fragment`);G(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):W(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new hc(i,m),w=Ac(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,_c)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=vc++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Jc=0,Yc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Xc(e),t.set(e,n)),n}},Xc=class{constructor(e){this.id=Jc++,this.code=e,this.usedTimes=0}};function Zc(e){return e===1030||e===37490||e===36285}function Qc(e,t,n,r,i,a){let o=new Rn,s=new Yc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&W(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Eo[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,L=I&&b.isPMREMTexture===!0,ee=!!i.aoMap,te=!!i.lightMap,ne=!!i.bumpMap&&i.wireframe===!1,re=!!i.normalMap,ie=!!i.displacementMap,ae=!!i.emissiveMap,R=!!i.metalnessMap,z=!!i.roughnessMap,oe=i.anisotropy>0,se=i.clearcoat>0,ce=i.diffuseRoughness>0,le=i.dispersion>0,ue=i.retroreflectivity>0,de=i.iridescence>0,fe=i.sheen>0,pe=i.transmission>0,me=oe&&!!i.anisotropyMap,he=se&&!!i.clearcoatMap,ge=se&&!!i.clearcoatNormalMap,_e=se&&!!i.clearcoatRoughnessMap,ve=ce&&!!i.diffuseRoughnessMap,ye=de&&!!i.iridescenceMap,be=de&&!!i.iridescenceThicknessMap,xe=fe&&!!i.sheenColorMap,Se=fe&&!!i.sheenRoughnessMap,Ce=!!i.specularMap,we=!!i.specularColorMap,Te=!!i.specularIntensityMap,Ee=pe&&!!i.transmissionMap,De=pe&&!!i.thicknessMap,Oe=!!i.gradientMap,ke=!!i.alphaMap,B=i.alphaTest>0,Ae=!!i.alphaHash,je=!!i.extensions,Me=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Me=e.toneMapping);let V=L?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ne={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:X.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:L,envMapMaxLod:L?V.length-1:null,envMapSize:L?V[0].width:null,aoMap:ee,lightMap:te,bumpMap:ne,normalMap:re,displacementMap:ie,emissiveMap:ae,normalMapObjectSpace:re&&i.normalMapType===1,normalMapTangentSpace:re&&i.normalMapType===0,packedNormalMap:re&&i.normalMapType===0&&Zc(i.normalMap.format),metalnessMap:R,roughnessMap:z,anisotropy:oe,anisotropyMap:me,clearcoat:se,clearcoatMap:he,clearcoatNormalMap:ge,clearcoatRoughnessMap:_e,diffuseRoughness:ce,diffuseRoughnessMap:ve,dispersion:le,retroreflection:ue,iridescence:de,iridescenceMap:ye,iridescenceThicknessMap:be,sheen:fe,sheenColorMap:xe,sheenRoughnessMap:Se,specularMap:Ce,specularColorMap:we,specularIntensityMap:Te,transmission:pe,transmissionMap:Ee,thicknessMap:De,gradientMap:Oe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ke,alphaTest:B,alphaHash:Ae,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:ee&&p(i.aoMap.channel),lightMapUv:te&&p(i.lightMap.channel),bumpMapUv:ne&&p(i.bumpMap.channel),normalMapUv:re&&p(i.normalMap.channel),displacementMapUv:ie&&p(i.displacementMap.channel),emissiveMapUv:ae&&p(i.emissiveMap.channel),metalnessMapUv:R&&p(i.metalnessMap.channel),roughnessMapUv:z&&p(i.roughnessMap.channel),anisotropyMapUv:me&&p(i.anisotropyMap.channel),clearcoatMapUv:he&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ge&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:_e&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ve&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ye&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:be&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Se&&p(i.sheenRoughnessMap.channel),specularMapUv:Ce&&p(i.specularMap.channel),specularColorMapUv:we&&p(i.specularColorMap.channel),specularIntensityMapUv:Te&&p(i.specularIntensityMap.channel),transmissionMapUv:Ee&&p(i.transmissionMap.channel),thicknessMapUv:De&&p(i.thicknessMap.channel),alphaMapUv:ke&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(re||oe),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||ke),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&re===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Me,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&X.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ae&&i.emissiveMap.isVideoTexture===!0&&X.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:je&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(je&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ne.vertexUv1s=c.has(1),Ne.vertexUv2s=c.has(2),Ne.vertexUv3s=c.has(3),c.clear(),Ne}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Eo[t];n=Ca.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new qc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function $c(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function el(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function tl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function nl(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||el),r.length>1&&r.sort(t||tl),i.length>1&&i.sort(t||tl)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function rl(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new nl,e.set(t,[i])):n>=r.length?(i=new nl,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function il(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new J,color:new Z};break;case`SpotLight`:n={position:new J,direction:new J,color:new Z,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new J,color:new Z,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new J,skyColor:new Z,groundColor:new Z};break;case`RectAreaLight`:n={color:new Z,position:new J,halfWidth:new J,halfHeight:new J}}return e[t.id]=n,n}}}function al(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ol=0;function sl(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function cl(e){let t=new il,n=al(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new J);let i=new J,a=new Dn,o=new Dn;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(sl);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=$.LTC_FLOAT_1,r.rectAreaLTC2=$.LTC_FLOAT_2):(r.rectAreaLTC1=$.LTC_HALF_1,r.rectAreaLTC2=$.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ol++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function ll(e){let t=new cl(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function ul(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new ll(e),t.set(n,[a])):r>=i.length?(a=new ll(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var dl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fl=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,pl=[new J(1,0,0),new J(-1,0,0),new J(0,1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1)],ml=[new J(0,-1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1),new J(0,-1,0),new J(0,-1,0)],hl=new Dn,gl=new J,_l=new J;function vl(e,t,n){let r=new ea,i=new q,a=new q,o=new Sn,s=new Oa,c=new ka,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Ea({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new q},radius:{value:4}},vertexShader:dl,fragmentShader:fl}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ri;m.setAttribute(`position`,new Hr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new qi(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(W(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){W(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){W(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new wn(i.x,i.y,{format:Ce,type:ue,minFilter:ne,magFilter:ne,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new fa(i.x,i.y,le),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ye,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=L,d.map.depthTexture.magFilter=L}else l.isPointLight?(d.map=new Fo(i.x),d.map.depthTexture=new pa(i.x,ce)):(d.map=new wn(i.x,i.y),d.map.depthTexture=new fa(i.x,i.y,ce)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ye,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=ne,d.map.depthTexture.magFilter=ne):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=L,d.map.depthTexture.magFilter=L);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&4294967294?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),gl.setFromMatrixPosition(l.matrixWorld),e.position.copy(gl),_l.copy(e.position),_l.add(pl[t]),e.up.copy(ml[t]),e.lookAt(_l),e.updateMatrixWorld(),n.makeTranslation(-gl.x,-gl.y,-gl.z),hl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(hl,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new wn(i.x,i.y,{format:Ce,type:ue}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function yl(e,t){function n(){let t=!1,n=new Sn,r=null,i=new Sn(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?R(e.DEPTH_TEST):z(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=kt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?R(e.STENCIL_TEST):z(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Z(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,L={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new Sn().fromArray(ee),re=new Sn().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),R(e.DEPTH_TEST),o.setFunc(3),pe(!1),me(1),R(e.CULL_FACE),de(0);function R(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function z(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function oe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function se(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ce(t){return h!==t&&(e.useProgram(t),h=t,!0)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(z(e.BLEND),g=!1);else if(g===!1&&(R(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:G(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:G(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:G(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:G(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a=a||n,o=o||r,s=s||i,(n!==v||a!==x)&&(e.blendEquationSeparate(le[n],le[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function fe(t,n){t.side===2?z(e.CULL_FACE):R(e.CULL_FACE);let r=t.side===1;n&&(r=!r),pe(r),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ge(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?R(e.SAMPLE_ALPHA_TO_COVERAGE):z(e.SAMPLE_ALPHA_TO_COVERAGE)}function pe(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function me(t){t===0?z(e.CULL_FACE):(R(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function he(t){t!==k&&(N&&e.lineWidth(t),k=t)}function ge(t,n,r){t?(R(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):z(e.POLYGON_OFFSET_FILL)}function _e(t){t?R(e.SCISSOR_TEST):z(e.SCISSOR_TEST)}function ve(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function ye(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=L[r];i===void 0&&(i={type:void 0,texture:void 0},L[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)}function be(){let t=L[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function xe(){try{e.compressedTexImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Se(){try{e.compressedTexImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Ce(){try{e.texSubImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function we(){try{e.texSubImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Te(){try{e.compressedTexSubImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Ee(){try{e.compressedTexSubImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function De(){try{e.texStorage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Oe(){try{e.texStorage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function ke(){try{e.texImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function B(){try{e.texImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Ae(t){return d[t]===void 0?e.getParameter(t):d[t]}function je(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Me(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))}function V(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))}function Ne(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function H(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function U(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,L={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Z(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:R,disable:z,bindFramebuffer:oe,drawBuffers:se,useProgram:ce,setBlending:de,setMaterial:fe,setFlipSided:pe,setCullFace:me,setLineWidth:he,setPolygonOffset:ge,setScissorTest:_e,activeTexture:ve,bindTexture:ye,unbindTexture:be,compressedTexImage2D:xe,compressedTexImage3D:Se,texImage2D:ke,texImage3D:B,pixelStorei:je,getParameter:Ae,updateUBOMapping:Ne,uniformBlockBinding:H,texStorage2D:De,texStorage3D:Oe,texSubImage2D:Ce,texSubImage3D:we,compressedTexSubImage2D:Te,compressedTexSubImage3D:Ee,scissor:Me,viewport:V,reset:U}}function bl(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new q,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):St(`canvas`)}function v(e,t,n){let r=1,i=U(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),W(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&W(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];W(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||W(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?mt:X.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,W(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),ae(e)}function j(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&N(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function N(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function ae(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let R=0;function z(){R=0}function oe(){return R}function se(e){R=e}function ce(){let e=R;return e>=i.maxTextures&&W(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),R+=1,e}function le(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ue(t,i){let a=r.get(t);if(t.isVideoTexture&&Ne(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)W(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)W(`WebGLRenderer: Texture marked for update but image is incomplete`);else{Se(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function de(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?Se(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function fe(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?Se(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function pe(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?Ce(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let me={[P]:e.REPEAT,[F]:e.CLAMP_TO_EDGE,[I]:e.MIRRORED_REPEAT},he={[L]:e.NEAREST,[ee]:e.NEAREST_MIPMAP_NEAREST,[te]:e.NEAREST_MIPMAP_LINEAR,[ne]:e.LINEAR,[re]:e.LINEAR_MIPMAP_NEAREST,[ie]:e.LINEAR_MIPMAP_LINEAR},ge={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function _e(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&W(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,me[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,me[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,me[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,he[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,he[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ge[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ve(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=le(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ye(e,t,n){return Math.floor(Math.floor(e/n)/t)}function xe(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ye(n.start,r.width,4),c=ye(t.start,r.width,4);n.start<=i+1&&a===c&&ye(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function Se(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ve(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=X.getPrimaries(X.workingColorSpace),r=o.colorSpace===``?null:X.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=H(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);_e(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===be,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&xe(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=So(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=So(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=U(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=U(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Ce(t,o,s){if(o.image.length!==6)return;let c=ve(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=X.getPrimaries(X.workingColorSpace),r=o.colorSpace===``?null:X.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=H(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);_e(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===be,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=U(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function we(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),V(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Me(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Te(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;V(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);V(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ee(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?pe(i.depthTexture,0):ue(i.depthTexture,0);let u=c.__webglTexture,d=Me(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)V(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)V(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function De(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Ee(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?Ee(i.__webglFramebuffer[0],t,0):Ee(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),Te(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),Te(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Oe(t,n,i){let a=r.get(t);n!==void 0&&we(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&De(t)}function ke(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&V(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Me(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),Te(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),_e(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)we(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else we(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),_e(c,a),we(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),_e(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)we(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else we(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&De(t)}function B(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}}let Ae=[];function je(t){if(t.samples>0){if(V(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Ae.length=0,Ae.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Ae.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ae))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Me(e){return Math.min(i.maxSamples,e.samples)}function V(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Ne(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function H(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(X.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&W(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):G(`WebGLTextures: Unsupported texture color space:`,n)),t}function U(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=ce,this.resetTextureUnits=z,this.getTextureUnits=oe,this.setTextureUnits=se,this.setTexture2D=ue,this.setTexture2DArray=de,this.setTexture3D=fe,this.setTextureCube=pe,this.rebindTextures=Oe,this.setupRenderTarget=ke,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=De,this.setupFrameBufferTexture=we,this.useMultisampledRTT=V,this.dispose=j}function xl(e,t){function n(n,r=``){let i,a=X.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Sl=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cl=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,wl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ma(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ea({vertexShader:Sl,fragmentShader:Cl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new qi(new ga(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Tl=class extends At{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new wl,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new q,C=null,w=null,T=new ro;T.viewport=new Sn;let E=new ro;E.viewport=new Sn;let D=[T,E],O=new co,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new rr,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new rr,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new rr,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ee.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?be:ye,a=_.stencil?pe:ce);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new wn(d.textureWidth,d.textureHeight,{format:ve,type:ae,depthTexture:new fa(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new wn(f.framebufferWidth,f.framebufferHeight,{format:ve,type:ae,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ee.setContext(r),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Pt*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null;function L(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new ro,o.layers.enable(n),o.viewport=new Sn,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new ma,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ee=new wo;ee.setAnimationLoop(L),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},El=new Dn,Dl=new Y;Dl.set(-1,0,0,0,1,0,0,0,1);function Ol(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Sa(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(El.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Dl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function kl(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?W(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):W(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Al=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),jl=null;function Ml(){return jl===null&&(jl=new Xi(Al,16,16,Ce,ue),jl.name=`DFG_LUT`,jl.minFilter=ne,jl.magFilter=ne,jl.wrapS=F,jl.wrapT=F,jl.generateMipmaps=!1,jl.needsUpdate=!0),jl}var Nl=class{constructor(e={}){let{canvas:t=Ct(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ae}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Te,we,Se]),g=new Set([ae,ce,oe,pe,de,fe]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=ft;let j=0,M=0,N=null,P=-1,F=null,I=new Sn,L=new Sn,ee=null,te=new Z(0),ne=0,re=t.width,R=t.height,z=1,se=null,le=null,me=new Sn(0,0,re,R),he=new Sn(0,0,re,R),ge=!1,_e=new ea,ve=new na,ye=!1,be=!1,xe=new Dn,Ce=new J,Ee=new Sn,De={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Oe=!1;function ke(){return N===null?z:1}let B=n;function Ae(e,n){return t.getContext(e,n)}let je,Me,V,Ne,H,U,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He,Ue,We,Ge,Ke,qe,Je,Ye,Xe;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,$e,!1),t.addEventListener(`webglcontextrestored`,et,!1),t.addEventListener(`webglcontextcreationerror`,tt,!1),B===null){let t=`webgl2`;if(B=Ae(t,e),B===null)throw Ae(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Ze()}catch(e){throw t.removeEventListener(`webglcontextlost`,$e,!1),t.removeEventListener(`webglcontextrestored`,et,!1),t.removeEventListener(`webglcontextcreationerror`,tt,!1),G(`WebGLRenderer: `+e.message),e}function Ze(){je=new $o(B),je.init(),Je=new xl(B,je),Me=new No(B,je,e,Je),V=new yl(B,je),Me.reversedDepthBuffer&&d&&V.buffers.depth.setReversed(!0),O=B.createFramebuffer(),k=B.createFramebuffer(),A=B.createFramebuffer(),Ne=new ns(B),H=new $c,U=new bl(B,je,V,H,Me,Je,Ne),Pe=new Qo(T),Fe=new To(B),Ye=new jo(B,Fe),Ie=new es(B,Fe,Ne,Ye),Le=new is(B,Ie,Fe,Ye,Ne),Ge=new rs(B,Me,U),He=new Po(H),Re=new Qc(T,Pe,je,Me,Ye,He),ze=new Ol(T,H),Be=new rl,Ve=new ul(je),We=new Ao(T,Pe,V,Le,p,s),Ue=new vl(T,Le,Me),Xe=new kl(B,Ne,Me,V),Ke=new Mo(B,je,Ne),qe=new ts(B,je,Ne),Ne.programs=Re.programs,T.capabilities=Me,T.extensions=je,T.properties=H,T.renderLists=Be,T.shadowMap=Ue,T.state=V,T.info=Ne}m!==1009&&(w=new os(m,t.width,t.height,o,r,i));let Qe=new Tl(T,B);this.xr=Qe,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=je.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=je.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(e){e!==void 0&&(z=e,this.setSize(re,R,!1))},this.getSize=function(e){return e.set(re,R)},this.setSize=function(e,n,r=!0){Qe.isPresenting?W(`WebGLRenderer: Can't change size while VR device is presenting.`):(re=e,R=n,t.width=Math.floor(e*z),t.height=Math.floor(n*z),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(re*z,R*z).floor()},this.setDrawingBufferSize=function(e,n,r){re=e,R=n,z=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)G(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){W(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(me)},this.setViewport=function(e,t,n,r){e.isVector4?me.set(e.x,e.y,e.z,e.w):me.set(e,t,n,r),V.viewport(I.copy(me).multiplyScalar(ke()).round())},this.getScissor=function(e){return e.copy(he)},this.setScissor=function(e,t,n,r){e.isVector4?he.set(e.x,e.y,e.z,e.w):he.set(e,t,n,r),V.scissor(L.copy(he).multiplyScalar(ke()).round())},this.getScissorTest=function(){return ge},this.setScissorTest=function(e){V.setScissorTest(ge=e)},this.setOpaqueSort=function(e){se=e},this.setTransparentSort=function(e){le=e},this.getClearColor=function(e){return e.copy(We.getClearColor())},this.setClearColor=function(){We.setClearColor(...arguments)},this.getClearAlpha=function(){return We.getClearAlpha()},this.setClearAlpha=function(){We.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=We.getClearColor(),r=We.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,B.clearBufferuiv(B.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,B.clearBufferiv(B.COLOR,0,v))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,$e,!1),t.removeEventListener(`webglcontextrestored`,et,!1),t.removeEventListener(`webglcontextcreationerror`,tt,!1),We.dispose(),Be.dispose(),Ve.dispose(),U.dispose(),H.dispose(),Pe.dispose(),Le.dispose(),Ie.dispose(),Ye.dispose(),Xe.dispose(),Re.dispose(),Qe.dispose(),Qe.removeEventListener(`sessionstart`,ct),Qe.removeEventListener(`sessionend`,lt),ut.stop()};function $e(e){e.preventDefault(),Tt(`WebGLRenderer: Context Lost.`),E=!0}function et(){Tt(`WebGLRenderer: Context Restored.`),E=!1;let e=Ne.autoReset,t=Ue.enabled,n=Ue.autoUpdate,r=Ue.needsUpdate,i=Ue.type;Ze(),Ne.autoReset=e,Ue.enabled=t,Ue.autoUpdate=n,Ue.needsUpdate=r,Ue.type=i}function tt(e){G(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function nt(e){let t=e.target;t.removeEventListener(`dispose`,nt),rt(t)}function rt(e){it(e),H.remove(e)}function it(e){let t=H.get(e).programs;t!==void 0&&(t.forEach(function(e){Re.releaseProgram(e)}),e.isShaderMaterial&&Re.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=De);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=wt(e,t,n,r,i);V.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ie.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Ye.setup(i,r,s,n,c);let h,g=Ke;if(c!==null&&(h=Fe.get(c),g=qe,g.setIndex(h)),i.isMesh)r.wireframe===!0?(V.setLineWidth(r.wireframeLinewidth*ke()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),V.setLineWidth(e*ke()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(je.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Fe.get(c).bytesPerElement:1,o=H.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function at(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),ye===!0&&He.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,vt(e,t,r),e.side=0,e.needsUpdate=!0,vt(e,t,r),e.side=2):vt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Ve.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),be=this.localClippingEnabled,ye=He.init(this.clippingPlanes,be),ye===!0&&He.setGlobalState(this.clippingPlanes,t),D!==null&&Ue.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];at(o,n,t,e),r.add(o)}else at(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=H.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}je.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ot=null;function st(e){ot&&ot(e)}function ct(){ut.stop()}function lt(){ut.start()}let ut=new wo;ut.setAnimationLoop(st),typeof self<`u`&&ut.setContext(self),this.setAnimationLoop=function(e){ot=e,Qe.setAnimationLoop(e),e===null?ut.stop():ut.start()},Qe.addEventListener(`sessionstart`,ct),Qe.addEventListener(`sessionend`,lt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){G(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Qe.enabled===!0&&Qe.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Qe.enabled===!0&&Qe.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Qe.cameraAutoUpdate===!0&&Qe.updateCamera(t),t=Qe.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Ve.get(e,C.length),x.init(t),x.state.textureUnits=U.getTextureUnits(),C.push(x),xe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?ve.setFromArrayCamera(t):_e.setFromProjectionMatrix(xe,yt,t.reversedDepth),be=this.localClippingEnabled,ye=He.init(this.clippingPlanes,be),b=Be.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Qe.enabled===!0&&Qe.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&dt(e,t,-1/0,T.sortObjects)}dt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(se,le),Oe=Qe.enabled===!1||Qe.isPresenting===!1||Qe.hasDepthSensing()===!1,Oe&&We.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ye===!0&&He.beginShadows();let i=x.state.shadowsArray;if(Ue.render(i,e,t),ye===!0&&He.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];mt(n,r,e,a)}Oe&&We.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];pt(b,e,n,n.viewport)}}else r.length>0&&mt(n,r,e,t),Oe&&We.render(e),pt(b,e,t)}N!==null&&M===0&&(U.updateMultisampleRenderTarget(N),U.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Ye.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],U.setTextureUnits(x.state.textureUnits),ye===!0&&He.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function dt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?ve:_e;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Ee.setFromMatrixPosition(e.matrixWorld).applyMatrix4(xe);let i=Le.update(e),a=e.material;a.visible&&b.push(e,i,a,n,Ee.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?ve:_e;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Le.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ee.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ee.copy(e.boundingSphere.center)),Ee.applyMatrix4(e.matrixWorld).applyMatrix4(xe)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,Ee.z,s,t)}}else a.visible&&b.push(e,i,a,n,Ee.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)dt(i[e],t,n,r)}function pt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),ye===!0&&He.setGlobalState(T.clippingPlanes,n),r&&V.viewport(I.copy(r)),i.length>0&&ht(i,t,n),a.length>0&&ht(a,t,n),o.length>0&&ht(o,t,n),V.buffers.depth.setTest(!0),V.buffers.depth.setMask(!0),V.buffers.color.setMask(!0),V.setPolygonOffset(!1)}function mt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=je.has(`EXT_color_buffer_half_float`)||je.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new wn(1,1,{generateMipmaps:!0,type:e?ue:ae,minFilter:ie,samples:Math.max(4,Me.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:X.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(te),ne=T.getClearAlpha(),ne<1&&T.setClearColor(16777215,.5),T.clear(),Oe&&We.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),ye===!0&&He.setGlobalState(T.clippingPlanes,r),ht(e,n,r),U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a),je.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,gt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(te,ne),d!==void 0&&(r.viewport=d),T.toneMapping=u}function ht(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&gt(o,t,n,s,l,c)}}function gt(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function _t(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function vt(e,t,n){t.isScene!==!0&&(t=De);let r=H.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=Re.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=Re.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Pe.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,nt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return St(e,s),d}else s.uniforms=Re.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=Re.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=He.uniform),St(e,s),r.needsLights=Dt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=_t(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function bt(e,t,n,r,i){let a=H.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=vt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function xt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=hc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function St(e,t){let n=H.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function wt(e,t,n,r,i){t.isScene!==!0&&(t=De),U.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:X.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Pe.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=H.get(r),b=x.state.lights;if(ye===!0&&(be===!0||e!==F)){let t=e===F&&r.id===P;He.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==He.numPlanes||v.numIntersection!==He.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===_t(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?bt(r,t,i,s,h):vt(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(V.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){V.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(B,`projectionMatrix`,e.projectionMatrix),A.setValue(B,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(B,Ce.setFromMatrixPosition(e.matrixWorld)),Me.logarithmicDepthBuffer&&A.setValue(B,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(B,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(B,`sunShadowMap`,b.state.sunShadowMap,U),b.state.directionalShadowMap.length>0&&A.setValue(B,`directionalShadowMap`,b.state.directionalShadowMap,U),b.state.spotShadowMap.length>0&&A.setValue(B,`spotShadowMap`,b.state.spotShadowMap,U),b.state.pointShadowMap.length>0&&A.setValue(B,`pointShadowMap`,b.state.pointShadowMap,U)),i.isSkinnedMesh){A.setOptional(B,i,`bindMatrix`),A.setOptional(B,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(B,`boneTexture`,e.boneTexture,U))}i.isBatchedMesh&&(A.setOptional(B,i,`batchingTexture`),A.setValue(B,`batchingTexture`,i._matricesTexture,U),A.setOptional(B,i,`batchingIdTexture`),A.setValue(B,`batchingIdTexture`,i._indirectTexture,U),A.setOptional(B,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(B,`batchingColorTexture`,i._colorsTexture,U));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Ge.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(B,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Ml()),O){if(A.setValue(B,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&Et(j,k),a&&r.fog===!0&&ze.refreshFogUniforms(j,a),ze.refreshMaterialUniforms(j,r,z,R,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}hc.upload(B,xt(v),j,U)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(hc.upload(B,xt(v),j,U),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(B,`center`,i.center),A.setValue(B,`modelViewMatrix`,i.modelViewMatrix),A.setValue(B,`normalMatrix`,i.normalMatrix),A.setValue(B,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Xe.update(n,w),Xe.bind(n,w)}}return w}function Et(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Dt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=H.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),H.get(e.texture).__webglTexture=t,H.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=H.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=H.get(e);if(o.__useDefaultFramebuffer!==void 0){V.bindFramebuffer(B.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),L.copy(e.scissor),ee=e.scissorTest,V.viewport(I),V.scissor(L),V.setScissorTest(ee),P=-1;return}if(o.__webglFramebuffer===void 0)U.setupRenderTarget(e);else if(o.__hasExternalTextures)U.rebindTextures(e,H.get(e.texture).__webglTexture,H.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&H.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);U.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=H.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&U.useMultisampledRTT(e)===!1?H.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),L.copy(e.scissor),ee=e.scissorTest}else I.copy(me).multiplyScalar(z).floor(),L.copy(he).multiplyScalar(z).floor(),ee=ge;if(n!==0&&(r=O),V.bindFramebuffer(B.FRAMEBUFFER,r)&&V.drawBuffers(e,r),V.viewport(I),V.scissor(L),V.setScissorTest(ee),i){let r=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=H.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}P=-1};function kt(e){let t=H.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Me.textureFormatReadable(e.format),t.__typeReadable=Me.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){V.bindFramebuffer(B.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let u=kt(o);if(u.__formatReadable===!1){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&B.readPixels(t,n,r,i,Je.convert(c),Je.convert(l),a)}finally{let e=N===null?null:H.get(N).__webglFramebuffer;V.bindFramebuffer(B.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){V.bindFramebuffer(B.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let d=kt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,f),B.bufferData(B.PIXEL_PACK_BUFFER,a.byteLength,B.STREAM_READ),B.readPixels(t,n,r,i,Je.convert(l),Je.convert(u),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);let p=N===null?null:H.get(N).__webglFramebuffer;V.bindFramebuffer(B.FRAMEBUFFER,p);let m=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Ot(B,m,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,f),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,a),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(f),B.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;U.setTexture2D(e,0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),V.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Je.convert(t.format),_=Je.convert(t.type),v;t.isData3DTexture?(U.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(U.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(U.setTexture2D(t,0),v=B.TEXTURE_2D),V.activeTexture(B.TEXTURE0),V.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),V.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),V.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=V.getParameter(B.UNPACK_ROW_LENGTH),b=V.getParameter(B.UNPACK_IMAGE_HEIGHT),x=V.getParameter(B.UNPACK_SKIP_PIXELS),S=V.getParameter(B.UNPACK_SKIP_ROWS),C=V.getParameter(B.UNPACK_SKIP_IMAGES);V.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),V.pixelStorei(B.UNPACK_SKIP_PIXELS,l),V.pixelStorei(B.UNPACK_SKIP_ROWS,u),V.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=H.get(e),r=H.get(t),h=H.get(n.__renderTarget),g=H.get(r.__renderTarget);V.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.DEPTH_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||H.has(e)){let n=H.get(e),r=H.get(t);V.bindFramebuffer(B.READ_FRAMEBUFFER,k),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.COLOR_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);V.pixelStorei(B.UNPACK_ROW_LENGTH,y),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),V.pixelStorei(B.UNPACK_SKIP_PIXELS,x),V.pixelStorei(B.UNPACK_SKIP_ROWS,S),V.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&B.generateMipmap(v),V.unbindTexture()},this.initRenderTarget=function(e){H.get(e).__webglFramebuffer===void 0&&U.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?U.setTextureCube(e,0):e.isData3DTexture?U.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?U.setTexture2DArray(e,0):U.setTexture2D(e,0),V.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,V.reset(),Ye.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return yt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=X._getDrawingBufferColorSpace(e),t.unpackColorSpace=X._getUnpackColorSpace()}},Pl=Math.PI/180,Fl=Math.PI*2,Il=2451545,Ll=149597870.7,Rl=299792.458,zl=132712440018,Bl=23.4392911*Pl,Vl=864e5,Hl=2440587.5,Ul=e=>e/Vl+Hl,Wl=e=>(e-Hl)*Vl,Gl=()=>Ul(Date.now());function Kl(e){return e%=Fl,e<=-Math.PI?e+=Fl:e>Math.PI&&(e-=Fl),e}function ql(e,t){e=Kl(e);let n=t<.8?e:Math.PI*Math.sign(e||1);for(let r=0;r<40;r++){let r=(n-t*Math.sin(n)-e)/(1-t*Math.cos(n));if(n-=r,Math.abs(r)<1e-13)break}return n}var Jl=class{constructor(e){this.base=e.base,this.rate=e.rate,this.a=0,this.e=0,this.M=0,this.n=0,this.P=[0,0,0],this.Q=[0,0,0],this.periodDays=0,this._jd=NaN,this.setEpoch(Il)}setEpoch(e){if(e===this._jd)return this;this._jd=e;let t=(e-Il)/36525,n=this.base,r=this.rate,i=n[0]+r[0]*t,a=Math.min(.97,Math.max(0,n[1]+r[1]*t)),o=(n[2]+r[2]*t)*Pl,s=(n[3]+r[3]*t)*Pl,c=(n[4]+r[4]*t)*Pl,l=(n[5]+r[5]*t)*Pl,u=c-l,d=Math.cos(u),f=Math.sin(u),p=Math.cos(l),m=Math.sin(l),h=Math.cos(o),g=Math.sin(o);return this.P[0]=d*p-f*m*h,this.P[1]=d*m+f*p*h,this.P[2]=f*g,this.Q[0]=-f*p-d*m*h,this.Q[1]=-f*m+d*p*h,this.Q[2]=d*g,this.a=i,this.e=a,this.M=Kl(s-c),this.n=r[3]*Pl/36525,this.periodDays=Fl/this.n,this.I=o,this.node=l,this.wbar=c,this}positionAtE(e,t,n=0){let r=this.a,i=this.e,a=r*(Math.cos(e)-i),o=r*Math.sqrt(1-i*i)*Math.sin(e);return t[n]=this.P[0]*a+this.Q[0]*o,t[n+1]=this.P[1]*a+this.Q[1]*o,t[n+2]=this.P[2]*a+this.Q[2]*o,t}positionAtM(e,t,n=0){return this.positionAtE(ql(e,this.e),t,n)}position(e,t,n=0){return this.setEpoch(e),this.positionAtM(this.M,t,n)}speedAt(e){return Math.sqrt(zl*(2/(e*Ll)-1/(this.a*Ll)))}};function Yl(e,t,n=[0,0,0]){let r=e*Pl,i=t*Pl,a=Math.cos(i)*Math.cos(r),o=Math.cos(i)*Math.sin(r),s=Math.sin(i),c=Math.cos(Bl),l=Math.sin(Bl);return n[0]=a,n[1]=c*o+l*s,n[2]=-l*o+c*s,n}function Xl(e,t=[0,0,0],n=0){let r=e[0],i=e[1],a=e[2];return t[n]=r,t[n+1]=a,t[n+2]=-i,t}var Zl={id:`sun`,name:`Sun`,kind:`star`,color:`#ffcc66`,radiusKm:695700,pole:[286.13,63.87],rotationHours:609.12,summary:`G-type main-sequence star`,stats:{radiusKm:695700,massEarth:333e3,gravity:274,dayHours:609.12,tilt:7.25,tempC:5500,moons:null},extra:[[`Core temperature`,`≈ 15 million °C`],[`Age`,`≈ 4.6 billion years`],[`Light to Earth`,`8 min 20 s`]],facts:[`Holds 99.86 % of all the mass in the solar system.`,`Every second it fuses about 600 million tonnes of hydrogen into helium.`,`Its surface rotates faster at the equator (25 days) than near the poles (≈ 35 days).`]},Ql=[{id:`mercury`,name:`Mercury`,kind:`planet`,order:1,color:`#b9b2a8`,radiusKm:2439.7,orbit:{base:[.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593],rate:[37e-8,1906e-8,-.00594749,149472.67411175,.16047689,-.12534081]},pole:[281.01,61.42],rotationHours:1407.6,surface:{kind:`mercury`,size:1024,seed:11},atmosphere:null,summary:`Rocky planet · 1st from the Sun`,stats:{radiusKm:2439.7,massEarth:.0553,gravity:3.7,dayHours:1407.6,tilt:.03,tempC:167,moons:0},extra:[[`Temperature range`,`−173 °C to 427 °C`],[`Solar day`,`176 Earth days`]],facts:[`The fastest planet, racing around the Sun at about 47 km/s.`,`One sunrise-to-sunrise day lasts two of its years.`,`Closest to the Sun, but not the hottest planet: with no air, its nights fall to −173 °C.`]},{id:`venus`,name:`Venus`,kind:`planet`,order:2,color:`#f0c87a`,radiusKm:6051.8,orbit:{base:[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255],rate:[39e-7,-4107e-8,-7889e-7,58517.81538729,.00268329,-.27769418]},pole:[272.76,67.16],rotationHours:-5832.5,surface:{kind:`venus`,size:1024,seed:23},atmosphere:{color:`#ffd59a`,strength:1.1,glow:.9},summary:`Rocky planet · 2nd from the Sun`,stats:{radiusKm:6051.8,massEarth:.815,gravity:8.87,dayHours:-5832.5,tilt:177.4,tempC:464,moons:0},extra:[[`Surface pressure`,`92 × Earth`],[`Atmosphere`,`96.5 % carbon dioxide`]],facts:[`The hottest planet: a runaway greenhouse keeps the surface near 464 °C.`,`It spins backwards, and one rotation takes longer than its year.`,`Clouds of sulfuric acid make it the brightest planet in our sky.`]},{id:`earth`,name:`Earth`,kind:`planet`,order:3,color:`#5aa8ff`,radiusKm:6371,orbit:{base:[1.00000261,.01671123,-1531e-8,100.46457166,102.93768193,0],rate:[562e-8,-4392e-8,-.01294668,35999.37244981,.32327364,0]},pole:[0,90],rotationHours:23.9345,surface:{kind:`earth`,size:2048,seed:3},clouds:{kind:`earthClouds`,size:1024},night:{kind:`earthNight`,size:1024},atmosphere:{color:`#6cb6ff`,strength:1.15,glow:1},summary:`Rocky planet · 3rd from the Sun`,stats:{radiusKm:6371,massEarth:1,gravity:9.81,dayHours:23.9345,tilt:23.44,tempC:15,moons:1},extra:[[`Surface water`,`71 %`],[`Atmosphere`,`78 % N₂, 21 % O₂`]],facts:[`The only world known to host life.`,`Oceans cover 71 % of its surface.`,`Its magnetic field deflects the solar wind and paints the auroras.`]},{id:`mars`,name:`Mars`,kind:`planet`,order:4,color:`#ff7a4d`,radiusKm:3389.5,orbit:{base:[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891],rate:[1847e-8,7882e-8,-.00813131,19140.30268499,.44441088,-.29257343]},pole:[317.68,52.89],rotationHours:24.6229,surface:{kind:`mars`,size:1024,seed:41},atmosphere:{color:`#ffae84`,strength:.45,glow:.35},summary:`Rocky planet · 4th from the Sun`,stats:{radiusKm:3389.5,massEarth:.107,gravity:3.71,dayHours:24.6229,tilt:25.19,tempC:-65,moons:2},extra:[[`Tallest volcano`,`Olympus Mons, ≈ 22 km`],[`Atmosphere`,`95 % CO₂, 0.6 % of Earth’s pressure`]],facts:[`Olympus Mons is the tallest volcano in the solar system, about 22 km high.`,`Its red colour is iron oxide (rust) in the dust.`,`Valles Marineris is a canyon system about 4,000 km long.`]},{id:`jupiter`,name:`Jupiter`,kind:`planet`,order:5,color:`#e8b98a`,radiusKm:69911,orbit:{base:[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909],rate:[-11607e-8,-13253e-8,-.00183714,3034.74612775,.21252668,.20469106]},pole:[268.06,64.5],rotationHours:9.925,surface:{kind:`jupiter`,size:2048,seed:5},atmosphere:{color:`#ffe0b8`,strength:.45,glow:.35},rings:{kind:`jupiter`,inner:1.4,outer:1.81,opacity:.07},summary:`Gas giant · 5th from the Sun`,stats:{radiusKm:69911,massEarth:317.8,gravity:24.79,dayHours:9.925,tilt:3.13,tempC:-110,moons:`95+`},extra:[[`Great Red Spot`,`a storm wider than Earth`],[`Shortest day`,`9 h 56 m`]],facts:[`More than twice as massive as all the other planets combined.`,`The Great Red Spot is a storm wider than Earth that has raged for centuries.`,`Its moon Ganymede is bigger than the planet Mercury.`]},{id:`saturn`,name:`Saturn`,kind:`planet`,order:6,color:`#f2d79b`,radiusKm:58232,orbit:{base:[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448],rate:[-.0012506,-50991e-8,.00193609,1222.49362201,-.41897216,-.28867794]},pole:[40.59,83.54],rotationHours:10.656,surface:{kind:`saturn`,size:1024,seed:6},atmosphere:{color:`#ffe9bf`,strength:.4,glow:.3},rings:{kind:`saturn`,inner:1.24,outer:2.33,opacity:1},summary:`Gas giant · 6th from the Sun`,stats:{radiusKm:58232,massEarth:95.2,gravity:10.44,dayHours:10.656,tilt:26.73,tempC:-140,moons:274},extra:[[`Ring span`,`≈ 280,000 km`],[`Density`,`0.69 g/cm³ (less than water)`]],facts:[`Less dense than water: it would float in a big enough bathtub.`,`Its rings are mostly water ice, about 280,000 km wide yet often only tens of metres thick.`,`A six-sided jet stream, the Hexagon, circles its north pole.`]},{id:`uranus`,name:`Uranus`,kind:`planet`,order:7,color:`#9fe3ee`,radiusKm:25362,orbit:{base:[19.18916464,.04725744,.77263783,313.23810451,170.9542763,74.01692503],rate:[-.00196176,-4397e-8,-.00242939,428.48202785,.40805281,.04240589]},pole:[257.31,-15.18],rotationHours:-17.24,surface:{kind:`uranus`,size:1024,seed:7},atmosphere:{color:`#bff6ff`,strength:.75,glow:.6},rings:{kind:`uranus`,inner:1.6,outer:2.02,opacity:.55},summary:`Ice giant · 7th from the Sun`,stats:{radiusKm:25362,massEarth:14.5,gravity:8.87,dayHours:-17.24,tilt:97.77,tempC:-195,moons:`28+`},extra:[[`Seasons`,`42 years of daylight, then 42 of night`],[`Discovered`,`1781, William Herschel`]],facts:[`It rolls around the Sun on its side, tilted 98°.`,`Each pole gets about 42 years of sunlight followed by 42 years of darkness.`,`Methane in its atmosphere absorbs red light, giving its blue-green tint.`]},{id:`neptune`,name:`Neptune`,kind:`planet`,order:8,color:`#5b7fff`,radiusKm:24622,orbit:{base:[30.06992276,.00859048,1.77004347,-55.12002969,44.96476227,131.78422574],rate:[26291e-8,5105e-8,35372e-8,218.45945325,-.32241464,-.00508664]},pole:[299.36,43.46],rotationHours:16.11,surface:{kind:`neptune`,size:1024,seed:8},atmosphere:{color:`#7aa5ff`,strength:.85,glow:.65},rings:{kind:`neptune`,inner:1.65,outer:2.6,opacity:.22},summary:`Ice giant · 8th from the Sun`,stats:{radiusKm:24622,massEarth:17.1,gravity:11.15,dayHours:16.11,tilt:28.32,tempC:-200,moons:16},extra:[[`Fastest winds`,`≈ 2,100 km/h`],[`Discovered`,`1846, by prediction`]],facts:[`Home to the fastest winds measured in the solar system, about 2,100 km/h.`,`The first planet found by mathematics before it was seen (1846).`,`It completed its first full orbit since discovery in 2011.`]},{id:`pluto`,name:`Pluto`,kind:`dwarf`,order:9,color:`#d8b48c`,radiusKm:1188.3,orbit:{base:[39.48211675,.2488273,17.14001206,238.92903833,224.06891629,110.30393684],rate:[-31596e-8,517e-7,4818e-8,145.20780515,-.04062942,-.01183482]},pole:[132.99,-6.16],rotationHours:-153.29,surface:{kind:`pluto`,size:1024,seed:9},atmosphere:{color:`#a8c8ff`,strength:.35,glow:.25},summary:`Dwarf planet · Kuiper Belt`,stats:{radiusKm:1188.3,massEarth:.0022,gravity:.62,dayHours:-153.29,tilt:122.53,tempC:-225,moons:5},extra:[[`Visited`,`New Horizons flyby, 2015`],[`Reclassified`,`Dwarf planet, 2006`]],facts:[`Reclassified as a dwarf planet in 2006.`,`Its bright “heart”, Tombaugh Regio, is a vast glacier of nitrogen ice.`,`Pluto and Charon orbit a point in space between them.`]}],$l=[{id:`moon`,name:`Moon`,parent:`earth`,color:`#d8d4cc`,radiusKm:1737.4,a:384400,period:27.321661,inc:5.145,node:125.044,nodeRate:-.0529539,L0:218.316,ref:`ecliptic`,surface:{kind:`moon`,size:1024,seed:31},stats:{radiusKm:1737.4,gravity:1.62,tempC:-20,periodDays:27.32,distanceKm:384400},facts:[`Always shows the same face to Earth.`,`Its gravity drives most of Earth’s ocean tides.`,`Twelve people walked on it between 1969 and 1972.`]},{id:`phobos`,name:`Phobos`,parent:`mars`,color:`#a99b8c`,radiusKm:11.27,a:9376,period:.31891,inc:1.08,L0:35,ref:`equator`,shape:[1.15,.81,1],surface:{kind:`rock`,size:512,seed:51,palette:[`#4b4440`,`#8a7e74`],craters:1.2},stats:{radiusKm:11.27,gravity:.0057,tempC:-40,periodDays:.319,distanceKm:9376},facts:[`Orbits faster than Mars spins, so it rises in the west.`,`Slowly spiralling inward; it may break into a ring in ≈ 50 million years.`]},{id:`deimos`,name:`Deimos`,parent:`mars`,color:`#b8a998`,radiusKm:6.2,a:23463.2,period:1.26244,inc:1.79,L0:210,ref:`equator`,shape:[1.26,.82,.97],surface:{kind:`rock`,size:512,seed:52,palette:[`#5a524b`,`#9c9083`],craters:.7},stats:{radiusKm:6.2,gravity:.003,tempC:-40,periodDays:1.262,distanceKm:23463},facts:[`One of the smallest known moons, about 12 km across.`,`Probably a captured asteroid, or debris from an ancient impact on Mars.`]},{id:`io`,name:`Io`,parent:`jupiter`,color:`#f0d860`,radiusKm:1821.6,a:421700,period:1.769138,inc:.05,L0:106.07719,ref:`equator`,surface:{kind:`io`,size:512,seed:61},stats:{radiusKm:1821.6,gravity:1.8,tempC:-130,periodDays:1.769,distanceKm:421700},facts:[`The most volcanically active world known, with over 400 active volcanoes.`,`Tidal flexing by Jupiter heats its interior.`]},{id:`europa`,name:`Europa`,parent:`jupiter`,color:`#e6d8bf`,radiusKm:1560.8,a:671034,period:3.551181,inc:.47,L0:175.73161,ref:`equator`,surface:{kind:`europa`,size:512,seed:62},stats:{radiusKm:1560.8,gravity:1.31,tempC:-160,periodDays:3.551,distanceKm:671034},facts:[`A global salt-water ocean lies beneath its icy shell.`,`Its ocean may hold twice as much water as all of Earth’s.`]},{id:`ganymede`,name:`Ganymede`,parent:`jupiter`,color:`#b3a796`,radiusKm:2634.1,a:1070412,period:7.154553,inc:.2,L0:120.55883,ref:`equator`,surface:{kind:`ganymede`,size:512,seed:63},stats:{radiusKm:2634.1,gravity:1.43,tempC:-163,periodDays:7.155,distanceKm:1070412},facts:[`The largest moon in the solar system, bigger than Mercury.`,`The only moon known to have its own magnetic field.`]},{id:`callisto`,name:`Callisto`,parent:`jupiter`,color:`#8f8475`,radiusKm:2410.3,a:1882709,period:16.689017,inc:.192,L0:84.44459,ref:`equator`,surface:{kind:`rock`,size:512,seed:64,palette:[`#3d352d`,`#8c7f70`],craters:1.6,specks:1},stats:{radiusKm:2410.3,gravity:1.24,tempC:-139,periodDays:16.689,distanceKm:1882709},facts:[`One of the most heavily cratered surfaces in the solar system.`,`Its surface is about 4 billion years old.`]},{id:`enceladus`,name:`Enceladus`,parent:`saturn`,color:`#f4f8ff`,radiusKm:252.1,a:237948,period:1.370218,inc:.009,L0:200,ref:`equator`,surface:{kind:`enceladus`,size:512,seed:71},stats:{radiusKm:252.1,gravity:.113,tempC:-198,periodDays:1.37,distanceKm:237948},facts:[`Geysers at its south pole spray water ice into space.`,`The most reflective body in the solar system.`]},{id:`rhea`,name:`Rhea`,parent:`saturn`,color:`#cfc9c0`,radiusKm:763.8,a:527108,period:4.518212,inc:.345,L0:80,ref:`equator`,surface:{kind:`rock`,size:512,seed:72,palette:[`#77726b`,`#d6d1c8`],craters:1.3},stats:{radiusKm:763.8,gravity:.26,tempC:-195,periodDays:4.518,distanceKm:527108},facts:[`Saturn’s second-largest moon, made mostly of water ice.`]},{id:`titan`,name:`Titan`,parent:`saturn`,color:`#f0a850`,radiusKm:2574.7,a:1221870,period:15.945421,inc:.3485,L0:300,ref:`equator`,surface:{kind:`titan`,size:512,seed:73},atmosphere:{color:`#ffb35c`,strength:1.2,glow:.9},stats:{radiusKm:2574.7,gravity:1.35,tempC:-179,periodDays:15.945,distanceKm:1221870},facts:[`The only moon with a thick atmosphere, denser than Earth’s.`,`Lakes and seas of liquid methane dot its poles.`]},{id:`miranda`,name:`Miranda`,parent:`uranus`,color:`#c2c2c2`,radiusKm:235.8,a:129390,period:1.413479,inc:4.232,L0:30,ref:`equator`,surface:{kind:`rock`,size:512,seed:81,palette:[`#6a6a6a`,`#cfcfcf`],craters:.8,patches:1},stats:{radiusKm:235.8,gravity:.079,tempC:-187,periodDays:1.413,distanceKm:129390},facts:[`Verona Rupes, a cliff about 20 km high, may be the tallest in the solar system.`]},{id:`titania`,name:`Titania`,parent:`uranus`,color:`#c9bfb4`,radiusKm:788.4,a:435910,period:8.705872,inc:.34,L0:140,ref:`equator`,surface:{kind:`rock`,size:512,seed:82,palette:[`#5e5852`,`#b8ada2`],craters:1.1},stats:{radiusKm:788.4,gravity:.38,tempC:-203,periodDays:8.706,distanceKm:435910},facts:[`The largest moon of Uranus, named after the fairy queen in A Midsummer Night’s Dream.`]},{id:`oberon`,name:`Oberon`,parent:`uranus`,color:`#b6aa9e`,radiusKm:761.4,a:583520,period:13.463239,inc:.058,L0:260,ref:`equator`,surface:{kind:`rock`,size:512,seed:83,palette:[`#4e4640`,`#a3978a`],craters:1.4},stats:{radiusKm:761.4,gravity:.35,tempC:-203,periodDays:13.463,distanceKm:583520},facts:[`The outermost large moon of Uranus, old and heavily cratered.`]},{id:`triton`,name:`Triton`,parent:`neptune`,color:`#e8d6d0`,radiusKm:1353.4,a:354759,period:-5.876854,inc:23,L0:0,ref:`equator`,surface:{kind:`triton`,size:512,seed:91},atmosphere:{color:`#d8e6ff`,strength:.3,glow:.2},stats:{radiusKm:1353.4,gravity:.78,tempC:-235,periodDays:5.877,distanceKm:354759},facts:[`Orbits backwards: probably a captured Kuiper Belt object.`,`Nitrogen geysers erupt from its frozen surface.`]},{id:`charon`,name:`Charon`,parent:`pluto`,color:`#b4aea8`,radiusKm:606,a:19591,period:6.3872,inc:0,L0:90,ref:`equator`,surface:{kind:`charon`,size:512,seed:99},stats:{radiusKm:606,gravity:.29,tempC:-220,periodDays:6.387,distanceKm:19591},facts:[`Half the size of Pluto; the two are tidally locked, always facing each other.`,`Its reddish north pole, Mordor Macula, is stained by gas escaping Pluto.`]}],eu={earth:.5,mars:.6,jupiter:.9,saturn:.9,uranus:.9,neptune:.9,pluto:.9};[...Ql,...$l];var tu=.07;function nu(e){return 30*Math.sqrt(Math.max(0,e))}function ru(e){return 30*e}function iu(e,t){let n=nu(e);return n+(ru(e)-n)*t}function au(e){return Math.max(tu,Math.sqrt(e/6371))}function ou(e,t,n,r){return e*(1.8+r*Math.log(n/t))}var su=2.4;function cu(e){let t=Math.hypot(e[0],e[1],e[2])||1;return e[0]/=t,e[1]/=t,e[2]/=t,e}function lu(e,t,n=[0,0,0]){let r=e[1]*t[2]-e[2]*t[1],i=e[2]*t[0]-e[0]*t[2],a=e[0]*t[1]-e[1]*t[0];return n[0]=r,n[1]=i,n[2]=a,n}var uu=class{constructor(e,t=null){this.def=e,this.id=e.id,this.name=e.name,this.kind=e.kind||(t?`moon`:`planet`),this.parent=t,this.children=[],this.color=e.color,this.radius=e.kind===`star`?5:au(e.radiusKm),this.pos=[0,0,0],this.helio=[0,0,0],this.orbit=e.orbit?new Jl(e.orbit):null,this.spin=0,this.spinRate=e.rotationHours?Fl/(e.rotationHours/24):0,this.tidallyLocked=!!t;let n=e.pole||t&&t.def.pole||[270,66.56],r=Yl(n[0],n[1]),i=cu(lu([0,0,1],r));(!isFinite(i[0])||Math.hypot(...i)<.5)&&(i=[1,0,0]);let a=lu(r,i);if(this.pole=Xl(r),this.eqNode=Xl(i),this.eqNinety=Xl(a),this.poleEcl=r,this.nodeEcl=i,this.ninetyEcl=a,t){let n=eu[t.id]??.9;this.orbitRadius=ou(t.radius,t.def.radiusKm,e.a,n),this.meanMotion=Fl/e.period,this.L0=(e.L0||0)*Pl,this.inc=(e.inc||0)*Pl,this.node0=(e.node||0)*Pl,this.nodeRate=(e.nodeRate||0)*Pl,this.periodDays=Math.abs(e.period),this.local=[0,0,0]}else this.orbit&&(this.periodDays=this.orbit.periodDays)}moonDirection(e,t=[0,0,0],n=0){let r=e-Il,i=this.L0+this.meanMotion*r+n,a=this.node0+this.nodeRate*r,o=i-a,s=Math.cos(this.inc),c=Math.sin(this.inc),l=Math.cos(a),u=Math.sin(a),d=Math.cos(o),f=Math.sin(o),p=l*d-u*f*s,m=u*d+l*f*s,h=f*c;if(this.def.ref===`ecliptic`)t[0]=p,t[1]=h,t[2]=-m;else{let e=this.parent,n=e.eqNode,r=e.eqNinety,i=e.pole;t[0]=n[0]*p+r[0]*m+i[0]*h,t[1]=n[1]*p+r[1]*m+i[1]*h,t[2]=n[2]*p+r[2]*m+i[2]*h}return t}get sunDistanceAU(){return Math.hypot(this.helio[0],this.helio[1],this.helio[2])}get orbitalSpeed(){return this.parent?Fl*this.def.a/(this.periodDays*86400):this.orbit?this.orbit.speedAt(this.sunDistanceAU):0}},du=class{constructor(){this.sun=new uu(Zl),this.planets=Ql.map(e=>new uu(e)),this.byId=new Map,this.byId.set(`sun`,this.sun);for(let e of this.planets)this.byId.set(e.id,e);this.moons=$l.map(e=>{let t=this.byId.get(e.parent),n=new uu(e,t);return t.children.push(n),this.byId.set(n.id,n),n}),this.bodies=[this.sun,...this.planets,...this.moons],this.blend=0,this.jd=Il,this._tmp=[0,0,0]}get(e){return this.byId.get(e)}sceneDistance(e){return iu(e,this.blend)}helioToScene(e,t,n=0){let r=Math.hypot(e[0],e[1],e[2]),i=r>0?iu(r,this.blend)/r:0;return t[n]=e[0]*i,t[n+1]=e[2]*i,t[n+2]=-e[1]*i,t}update(e,t=this.blend){this.jd=e,this.blend=t;for(let t of this.planets)t.orbit.position(e,t.helio),this.helioToScene(t.helio,t.pos);let n=this._tmp;for(let t of this.moons){let r=t.parent;t.moonDirection(e,n);let i=t.orbitRadius;t.local[0]=n[0]*i,t.local[1]=n[1]*i,t.local[2]=n[2]*i,t.pos[0]=r.pos[0]+t.local[0],t.pos[1]=r.pos[1]+t.local[1],t.pos[2]=r.pos[2]+t.local[2];let a=t.def.a/Ll;t.helio[0]=r.helio[0]+n[0]*a,t.helio[1]=r.helio[1]-n[2]*a,t.helio[2]=r.helio[2]+n[1]*a}}advanceSpin(e,t){let n=su*t;for(let t of this.bodies){if(!t.spinRate||t.tidallyLocked)continue;let r=t.spinRate*e;r>n?r=n:r<-n&&(r=-n),t.spin=(t.spin+r)%Fl}}initSpin(e){for(let t of this.bodies)t.spinRate&&!t.tidallyLocked&&(t.spin=t.spinRate*(e-Il)%Fl)}trailPoints(e,t,n,r){let i=e.orbit;i.setEpoch(this.jd);let a=t*Fl,o=this._tmp;for(let e=0;e<n;e++){let t=e/(n-1),s=i.M-a*(1-t);i.positionAtM(s,o),this.helioToScene(o,r,e*3)}return r}orbitPoints(e,t,n){let r=e.orbit;r.setEpoch(this.jd);let i=this._tmp;for(let e=0;e<t;e++){let a=e/(t-1)*Fl;r.positionAtE(a,i),this.helioToScene(i,n,e*3)}return n}moonOrbitPoints(e,t,n){let r=this._tmp,i=e.orbitRadius;for(let a=0;a<t;a++){let o=a/(t-1)*Fl;e.moonDirection(this.jd,r,o-(e.L0+e.meanMotion*(this.jd-Il))),n[a*3]=r[0]*i,n[a*3+1]=r[1]*i,n[a*3+2]=r[2]*i}return n}distanceAU(e,t){return Math.hypot(e.helio[0]-t.helio[0],e.helio[1]-t.helio[1],e.helio[2]-t.helio[2])}},fu=`
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p, int octaves) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    sum += amp * snoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    amp *= 0.5;
  }
  return sum;
}

float ridged(vec3 p, int octaves) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    sum += amp * (1.0 - abs(snoise(p)));
    p = p * 2.07 + vec3(4.3, 1.1, 7.9);
    amp *= 0.5;
  }
  return sum;
}

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

// Sum of crater profiles from a jittered 3D cell grid sampled on the sphere:
// negative in bowls, positive on rims. density = fraction of cells with a crater.
float craters(vec3 p, float density) {
  vec3 ip = floor(p);
  vec3 fp = fract(p);
  float h = 0.0;
  for (int z = -1; z <= 1; z++)
  for (int y = -1; y <= 1; y++)
  for (int x = -1; x <= 1; x++) {
    vec3 o = vec3(float(x), float(y), float(z));
    vec3 r = hash33(ip + o);
    if (r.z > density) continue;
    vec3 c = o + r - fp;
    float rad = 0.22 + 0.32 * fract(r.x * 7.13 + r.y * 3.71);
    float d = length(c) / rad;
    if (d < 1.6) {
      float bowl = d < 1.0 ? (d * d - 1.0) : 0.0;
      float rim = exp(-pow((d - 1.0) * 4.5, 2.0)) * 0.55;
      h += bowl * 0.75 + rim;
    }
  }
  return h;
}

// Distance-based cell pattern (F1) for spots and cantaloupe terrain.
vec2 cells(vec3 p) {
  vec3 ip = floor(p);
  vec3 fp = fract(p);
  float d1 = 9.0, id = 0.0;
  for (int z = -1; z <= 1; z++)
  for (int y = -1; y <= 1; y++)
  for (int x = -1; x <= 1; x++) {
    vec3 o = vec3(float(x), float(y), float(z));
    vec3 r = hash33(ip + o);
    float d = length(o + r - fp);
    if (d < d1) { d1 = d; id = r.x; }
  }
  return vec2(d1, id);
}

vec3 rotateAround(vec3 v, vec3 axis, float ang) {
  float c = cos(ang), s = sin(ang);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}
`,pu={rock:0,moon:1,venus:3,earth:4,earthClouds:5,earthNight:6,mars:7,jupiter:8,saturn:9,uranus:10,neptune:11,pluto:12,io:13,europa:14,ganymede:15,titan:16,enceladus:17,triton:18,charon:19,sky:20},mu=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,hu=`
precision highp float;
varying vec2 vUv;
uniform int uKind;
uniform vec3 uSeed;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec4 uParams;
uniform vec4 uRegion;
uniform vec3 uGalPole;
uniform vec3 uGalCenter;

${fu}

const float PI = 3.14159265359;

vec3 dirFromUv(vec2 uv) {
  float phi = uv.x * 2.0 * PI;
  float theta = (1.0 - uv.y) * PI;
  return vec3(-cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta));
}

vec3 dirLL(float latDeg, float lonDeg) {
  float la = radians(latDeg), lo = radians(lonDeg);
  return vec3(-cos(lo) * cos(la), sin(la), sin(lo) * cos(la));
}

vec3 hex(float r, float g, float b) { return vec3(r, g, b) / 255.0; }

// Swirl the domain around an axis inside an elliptical storm.
vec3 storm(vec3 p, vec3 c, float size, float twist, out float inside) {
  float d = acos(clamp(dot(p, c), -1.0, 1.0)) / size;
  // Squash north-south: storms are wider than tall.
  vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), c));
  float dy = dot(p - c, vec3(0.0, 1.0, 0.0));
  float dx = dot(p - c, east);
  float e = length(vec2(dx / size, dy / (size * 0.55)));
  inside = 1.0 - smoothstep(0.75, 1.05, e);
  float amt = twist * exp(-e * e * 1.6);
  return rotateAround(p, c, amt);
}

// ---------------------------------------------------------------- rocky ---
vec4 kRock(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 2.6 + s, 5);
  float m = fbm(p * 11.0 + s * 1.7, 4);
  float c = craters(p * 5.0 + s, 0.55) * 0.55
          + craters(p * 11.0 + s * 2.0, 0.6) * 0.35
          + craters(p * 26.0 + s * 3.0, 0.7) * 0.2;
  c *= uParams.x;
  float t = 0.5 + 0.38 * n + 0.12 * m + 0.16 * c;
  if (uParams.z > 0.0) {
    // Patchwork terrain (Miranda).
    float patchN = fbm(p * 1.4 + s * 0.3, 3);
    t += 0.22 * smoothstep(-0.05, 0.05, patchN) - 0.1;
    t += 0.08 * sin(dot(p, vec3(18.0, 5.0, 9.0)) + patchN * 12.0) * step(0.0, patchN);
  }
  vec3 col = mix(uColA, uColB, clamp(t, 0.0, 1.0));
  if (uParams.y > 0.0) {
    // Bright fresh-ice crater specks (Callisto).
    float sp = max(0.0, craters(p * 34.0 + s * 5.0, 0.35));
    col = mix(col, vec3(0.92, 0.9, 0.86), clamp(sp * 0.9, 0.0, 0.85));
  }
  return vec4(col, clamp(0.5 + 0.22 * n + 0.28 * c, 0.0, 1.0));
}

vec4 kMoon(vec3 p) {
  vec3 s = uSeed;
  // Maria concentrate on the near side (local -X faces the parent).
  float mare = fbm(p * 1.5 + s, 5) + 0.32 * dot(p, vec3(-1.0, 0.1, 0.0)) - 0.02;
  float maria = smoothstep(0.02, 0.12, mare);
  float n = fbm(p * 6.0 + s * 2.0, 4);
  float c = craters(p * 5.0 + s, 0.5) * 0.6 + craters(p * 12.0 + s * 2.0, 0.6) * 0.35
          + craters(p * 28.0 + s * 3.0, 0.7) * 0.18;
  c *= mix(1.0, 0.35, maria);
  vec3 high = hex(196.0, 190.0, 180.0);
  vec3 low = hex(88.0, 86.0, 84.0);
  vec3 col = mix(high, low, maria * 0.85);
  col *= 0.86 + 0.14 * n + 0.15 * c;
  // A young rayed crater in the south (Tycho).
  vec3 ty = dirLL(-43.0, 349.0);
  float dt = acos(clamp(dot(p, ty), -1.0, 1.0));
  vec3 ref = normalize(cross(ty, vec3(0.0, 1.0, 0.0)));
  float ang = atan(dot(p, cross(ty, ref)), dot(p, ref));
  float rays = pow(max(0.0, snoise(vec3(ang * 6.0, 0.0, 2.0))), 2.0) * exp(-dt * 2.6);
  col += vec3(0.5) * (rays * 0.6 + exp(-dt * dt * 900.0) * 0.6);
  return vec4(col, clamp(0.5 + 0.3 * c + 0.15 * n - 0.1 * maria, 0.0, 1.0));
}

// ---------------------------------------------------------------- Venus ---
vec4 kVenus(vec3 p) {
  vec3 s = uSeed;
  vec3 w = vec3(fbm(p * 1.8 + s, 4), fbm(p * 1.8 + s + 5.2, 4), fbm(p * 1.8 + s + 9.1, 4));
  float lon = atan(p.z, -p.x);
  // The "Y" feature: chevrons pointing west from the equator.
  float chevron = sin(lon * 1.0 + abs(p.y) * 5.0 + w.x * 2.0);
  float bands = fbm(vec3(p.x * 1.6, p.y * 7.0, p.z * 1.6) + w * 0.9 + s, 5);
  float t = 0.55 + 0.55 * bands + 0.12 * chevron;
  vec3 col = mix(hex(186.0, 142.0, 82.0), hex(246.0, 230.0, 190.0), clamp(t, 0.0, 1.0));
  col = mix(col, hex(252.0, 244.0, 222.0), smoothstep(0.7, 1.0, abs(p.y)) * 0.5);
  return vec4(col, 1.0);
}

// ---------------------------------------------------------------- Earth ---
float earthHeight(vec3 p) {
  vec3 s = uSeed;
  vec3 w = vec3(fbm(p * 1.2 + s, 4), fbm(p * 1.2 + s + 3.1, 4), fbm(p * 1.2 + s + 7.7, 4));
  return fbm(p * 1.5 + w * 0.75 + s, 6) + 0.1 * fbm(p * 8.0 + s, 4) - 0.02;
}

vec4 kEarth(vec3 p) {
  vec3 s = uSeed;
  float h = earthHeight(p);
  float lat = abs(p.y);
  float land = smoothstep(0.035, 0.05, h);
  vec3 deep = hex(8.0, 30.0, 74.0);
  vec3 shallow = hex(24.0, 104.0, 160.0);
  vec3 ocean = mix(deep, shallow, smoothstep(-0.18, 0.04, h));
  float moist = fbm(p * 2.2 + s + 11.0, 4) * 0.9 + 0.55
              - 0.75 * exp(-pow((lat - 0.42) / 0.13, 2.0))
              + 0.25 * exp(-pow(lat / 0.15, 2.0));
  vec3 desert = hex(200.0, 168.0, 108.0);
  vec3 grass = hex(84.0, 120.0, 52.0);
  vec3 forest = hex(36.0, 74.0, 34.0);
  vec3 tundra = hex(122.0, 118.0, 96.0);
  vec3 rockC = hex(110.0, 94.0, 76.0);
  vec3 landC = mix(desert, grass, smoothstep(0.25, 0.55, moist));
  landC = mix(landC, forest, smoothstep(0.6, 0.95, moist));
  landC = mix(landC, tundra, smoothstep(0.62, 0.8, lat));
  landC = mix(landC, rockC, smoothstep(0.32, 0.55, h) * 0.8);
  landC *= 0.9 + 0.2 * fbm(p * 18.0 + s, 3);
  vec3 col = mix(ocean, landC, land);
  float ice = smoothstep(0.88, 0.93, lat + 0.04 * fbm(p * 6.0 + s, 3));
  ice = max(ice, smoothstep(0.8, 0.86, -p.y + 0.05 * fbm(p * 5.0, 3)));
  ice = max(ice, land * smoothstep(0.42, 0.6, h) * smoothstep(0.55, 0.75, lat));
  col = mix(col, hex(236.0, 242.0, 248.0), ice);
  float spec = (1.0 - land) * (1.0 - ice);
  return vec4(col, spec);
}

vec4 kEarthClouds(vec3 p) {
  vec3 s = uSeed + 20.0;
  float lat = abs(p.y);
  vec3 w = vec3(fbm(p * 2.0 + s, 3), fbm(p * 2.0 + s + 4.0, 3), fbm(p * 2.0 + s + 8.0, 3));
  vec3 q = vec3(p.x * 1.0, p.y * 1.8, p.z * 1.0);
  float c = fbm(q * 2.6 + w * 1.1 + s, 6);
  float cover = c + 0.22 * exp(-pow(lat / 0.12, 2.0))
                  + 0.2 * exp(-pow((lat - 0.78) / 0.14, 2.0))
                  - 0.16 * exp(-pow((lat - 0.42) / 0.12, 2.0)) + 0.02;
  float a = smoothstep(0.02, 0.42, cover);
  a *= 0.75 + 0.25 * fbm(p * 22.0 + s, 3);
  return vec4(vec3(1.0), clamp(a, 0.0, 1.0));
}

vec4 kEarthNight(vec3 p) {
  vec3 s = uSeed;
  float h = earthHeight(p);
  float land = smoothstep(0.04, 0.06, h);
  float coast = exp(-pow((h - 0.05) / 0.08, 2.0));
  float lat = abs(p.y);
  float regions = smoothstep(-0.05, 0.25, fbm(p * 3.0 + s + 40.0, 3));
  float city = pow(max(0.0, fbm(p * 46.0 + s, 3) + 0.15), 2.2) * 3.0;
  float lights = land * city * (0.35 + 0.65 * regions + 0.6 * coast) * (1.0 - smoothstep(0.7, 0.82, lat));
  lights *= 1.0 - smoothstep(0.42, 0.6, h);
  vec3 col = hex(255.0, 190.0, 110.0) * clamp(lights, 0.0, 1.0);
  return vec4(col, 1.0);
}

// ----------------------------------------------------------------- Mars ---
vec4 kMars(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 2.2 + s, 6);
  float dark = smoothstep(0.02, 0.22, fbm(p * 1.3 + s + 5.0, 4) - 0.18 * p.y);
  vec3 col = mix(hex(196.0, 104.0, 58.0), hex(150.0, 72.0, 40.0), 0.5 + 0.6 * n);
  col = mix(col, hex(92.0, 50.0, 34.0), dark * 0.7);
  // Valles Marineris: a dark gash just south of the equator.
  float lon = atan(p.z, -p.x);
  float vm = exp(-pow((p.y + 0.14 + 0.03 * snoise(p * 6.0 + s)) / 0.018, 2.0))
           * smoothstep(0.0, 0.25, lon + 1.2) * (1.0 - smoothstep(0.85, 1.15, lon + 1.2));
  col = mix(col, hex(70.0, 36.0, 26.0), vm * 0.8);
  // Tharsis volcanoes as bright-rimmed spots.
  float om = exp(-pow(acos(clamp(dot(p, dirLL(18.0, 226.0)), -1.0, 1.0)) / 0.05, 2.0));
  col = mix(col, hex(214.0, 150.0, 108.0), om * 0.6);
  float c = craters(p * 7.0 + s, 0.45) * 0.5 + craters(p * 16.0 + s * 2.0, 0.5) * 0.25;
  col *= 0.95 + 0.12 * c;
  float capN = smoothstep(0.962, 0.975, p.y + 0.012 * fbm(p * 8.0 + s, 3));
  float capS = smoothstep(0.975, 0.985, -p.y + 0.01 * fbm(p * 8.0 + s + 2.0, 3));
  col = mix(col, hex(244.0, 238.0, 232.0), max(capN, capS));
  return vec4(col, clamp(0.5 + 0.3 * n + 0.25 * c * (1.0 - max(capN, capS)) + 0.2 * om, 0.0, 1.0));
}

// --------------------------------------------------------- gas giants ---
vec3 jupiterBands(float b, float fine) {
  // Alternating bright zones and darker belts by latitude (sin lat).
  float s1 = sin(b * 23.0 + 0.4);
  float s2 = sin(b * 11.0 + 1.3);
  float belt = smoothstep(-0.2, 0.55, s1 * 0.7 + s2 * 0.45);
  vec3 zone = hex(238.0, 226.0, 204.0);
  vec3 beltC = mix(hex(176.0, 116.0, 74.0), hex(140.0, 92.0, 64.0), smoothstep(0.0, 1.0, s2 * 0.5 + 0.5));
  vec3 col = mix(zone, beltC, belt);
  // Equatorial zone tint.
  col = mix(col, hex(228.0, 200.0, 160.0), exp(-pow(b / 0.06, 2.0)) * 0.6);
  col *= 0.9 + 0.2 * fine;
  return col;
}

vec4 kJupiter(vec3 p) {
  vec3 s = uSeed;
  float inGRS;
  vec3 c = dirLL(-22.0, 60.0);
  vec3 q = storm(p, c, 0.2, 2.6, inGRS);
  float inOval;
  q = storm(q, dirLL(-33.0, 150.0), 0.06, 2.0, inOval);
  float warp = fbm(vec3(q.x * 3.0, q.y * 20.0, q.z * 3.0) + s, 5) * 0.045
             + fbm(q * 7.0 + s, 4) * 0.02;
  float b = q.y + warp;
  float fine = fbm(vec3(q.x * 8.0, q.y * 50.0, q.z * 8.0) + s, 4);
  vec3 col = jupiterBands(b, fine);
  // Festoons and white ovals along belt edges.
  float edge = abs(sin(b * 23.0 + 0.4));
  col = mix(col, hex(250.0, 244.0, 232.0), smoothstep(0.82, 0.98, fbm(q * 14.0 + s, 3) + 0.5) * (1.0 - edge) * 0.5);
  // Great Red Spot.
  vec3 grs = mix(hex(206.0, 108.0, 70.0), hex(226.0, 150.0, 104.0), 0.5 + 0.5 * fine);
  col = mix(col, grs, inGRS * 0.92);
  col = mix(col, hex(250.0, 244.0, 236.0), inOval * 0.85);
  // Mottled bluish-grey poles.
  float pole = smoothstep(0.72, 0.92, abs(p.y));
  col = mix(col, hex(150.0, 140.0, 130.0) * (0.85 + 0.3 * fbm(p * 10.0 + s, 4)), pole * 0.8);
  return vec4(col, 1.0);
}

vec4 kSaturn(vec3 p) {
  vec3 s = uSeed;
  float warp = fbm(vec3(p.x * 2.5, p.y * 18.0, p.z * 2.5) + s, 4) * 0.025;
  float b = p.y + warp;
  float fine = fbm(vec3(p.x * 6.0, p.y * 60.0, p.z * 6.0) + s, 3);
  float s1 = sin(b * 30.0), s2 = sin(b * 13.0 + 0.7);
  float belt = smoothstep(-0.3, 0.8, s1 * 0.5 + s2 * 0.6);
  vec3 col = mix(hex(236.0, 218.0, 170.0), hex(198.0, 164.0, 104.0), belt);
  col *= 0.94 + 0.1 * fine;
  col = mix(col, hex(244.0, 228.0, 186.0), exp(-pow(b / 0.1, 2.0)) * 0.5);
  // Blue-grey north polar region with the hexagon.
  float r = acos(clamp(p.y, -1.0, 1.0));
  float a = atan(p.z, p.x);
  float sector = mod(a + 0.3, PI / 3.0) - PI / 6.0;
  float hexR = r * cos(sector);
  float inHex = 1.0 - smoothstep(0.235, 0.25, hexR);
  col = mix(col, hex(150.0, 160.0, 150.0), smoothstep(0.82, 0.96, p.y) * 0.7);
  col = mix(col, hex(110.0, 120.0, 128.0), inHex * 0.55);
  col = mix(col, hex(90.0, 96.0, 104.0), exp(-pow((hexR - 0.245) / 0.008, 2.0)) * 0.6);
  col = mix(col, hex(172.0, 156.0, 120.0), smoothstep(0.85, 0.97, -p.y) * 0.5);
  return vec4(col, 1.0);
}

vec4 kUranus(vec3 p) {
  vec3 s = uSeed;
  float b = p.y + fbm(vec3(p.x * 2.0, p.y * 12.0, p.z * 2.0) + s, 3) * 0.02;
  vec3 col = mix(hex(150.0, 214.0, 222.0), hex(186.0, 236.0, 240.0), 0.5 + 0.5 * sin(b * 9.0));
  col *= 0.97 + 0.05 * fbm(vec3(p.x * 4.0, p.y * 40.0, p.z * 4.0) + s, 3);
  col = mix(col, hex(210.0, 244.0, 246.0), smoothstep(0.6, 0.95, -p.y) * 0.5);
  col = mix(col, vec3(1.0), smoothstep(0.82, 1.0, fbm(p * 9.0 + s, 3) + 0.4) * exp(-pow((p.y - 0.5) / 0.08, 2.0)) * 0.4);
  return vec4(col, 1.0);
}

vec4 kNeptune(vec3 p) {
  vec3 s = uSeed;
  float inGDS;
  vec3 q = storm(p, dirLL(-22.0, 200.0), 0.13, 1.8, inGDS);
  float b = q.y + fbm(vec3(q.x * 2.5, q.y * 16.0, q.z * 2.5) + s, 4) * 0.035;
  vec3 col = mix(hex(46.0, 84.0, 200.0), hex(70.0, 118.0, 228.0), 0.5 + 0.5 * sin(b * 14.0 + 0.5));
  col *= 0.92 + 0.12 * fbm(vec3(q.x * 5.0, q.y * 40.0, q.z * 5.0) + s, 3);
  col = mix(col, hex(24.0, 40.0, 112.0), inGDS * 0.85);
  // Bright methane-ice cirrus streaks.
  float streak = smoothstep(0.55, 0.8, fbm(vec3(q.x * 3.0, q.y * 34.0, q.z * 3.0) + s + 9.0, 4) + 0.35);
  float lanes = exp(-pow((p.y + 0.48) / 0.07, 2.0)) + exp(-pow((p.y - 0.4) / 0.06, 2.0)) * 0.7;
  float compan = exp(-pow(acos(clamp(dot(p, dirLL(-30.0, 206.0)), -1.0, 1.0)) / 0.05, 2.0));
  col = mix(col, vec3(0.95, 0.97, 1.0), clamp(streak * lanes + compan, 0.0, 0.9));
  col = mix(col, hex(80.0, 120.0, 220.0), smoothstep(0.8, 1.0, abs(p.y)) * 0.3);
  return vec4(col, 1.0);
}

// ---------------------------------------------------------- icy moons ---
vec4 kPluto(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 3.0 + s, 5);
  vec3 col = mix(hex(178.0, 140.0, 104.0), hex(222.0, 196.0, 160.0), 0.5 + 0.6 * n);
  // Dark reddish equatorial belt (Cthulhu Macula).
  float lon = atan(p.z, -p.x);
  float belt = exp(-pow((p.y + 0.05 + 0.08 * fbm(p * 4.0 + s, 3)) / 0.22, 2.0))
             * smoothstep(-0.2, 0.4, sin(lon * 1.0 + 1.2) + 0.4 * fbm(p * 2.0 + s, 3));
  col = mix(col, hex(84.0, 44.0, 32.0), belt * 0.85);
  // The heart (Tombaugh Regio): implicit heart curve in a local tangent frame.
  vec3 c = dirLL(15.0, 180.0);
  vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), c));
  vec3 north = cross(c, east);
  vec2 h = vec2(dot(p, east), dot(p, north) - 0.04) / 0.36;
  h.x *= 1.0 + 0.08 * snoise(p * 6.0 + s);
  float heartF = pow(h.x * h.x + h.y * h.y - 1.0, 3.0) - h.x * h.x * h.y * h.y * h.y;
  float heart = (1.0 - smoothstep(-0.03, 0.03, heartF)) * step(0.0, dot(p, c));
  float sputnik = heart * (1.0 - smoothstep(-0.05, 0.1, h.x));
  col = mix(col, hex(240.0, 226.0, 206.0), heart * 0.85);
  col = mix(col, hex(250.0, 244.0, 232.0), sputnik * 0.7);
  col = mix(col, hex(216.0, 200.0, 186.0), smoothstep(0.75, 0.95, p.y) * 0.5);
  float cr = craters(p * 8.0 + s, 0.4) * (1.0 - heart);
  col *= 0.95 + 0.1 * cr;
  return vec4(col, clamp(0.5 + 0.25 * n + 0.2 * cr - 0.2 * heart, 0.0, 1.0));
}

vec4 kIo(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 3.0 + s, 5);
  vec3 col = mix(hex(232.0, 208.0, 98.0), hex(244.0, 236.0, 180.0), smoothstep(-0.2, 0.4, n));
  col = mix(col, hex(206.0, 140.0, 60.0), smoothstep(0.15, 0.45, fbm(p * 5.0 + s + 3.0, 4)) * 0.6);
  vec2 cl = cells(p * 7.0 + s);
  float spot = step(0.55, fract(cl.y * 13.7));
  float vent = (1.0 - smoothstep(0.06, 0.12, cl.x)) * spot;
  float halo = (1.0 - smoothstep(0.12, 0.32, cl.x)) * spot * step(0.8, fract(cl.y * 7.3));
  col = mix(col, hex(196.0, 80.0, 44.0), halo * 0.55);
  col = mix(col, hex(40.0, 26.0, 18.0), vent);
  col = mix(col, hex(200.0, 190.0, 160.0), smoothstep(0.8, 0.95, abs(p.y)) * 0.5);
  return vec4(col, 0.5 + 0.2 * n);
}

vec4 kEuropa(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 2.0 + s, 5);
  vec3 col = mix(hex(232.0, 222.0, 200.0), hex(186.0, 150.0, 112.0), smoothstep(0.0, 0.5, n) * 0.7);
  float lines = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec3 q = p * (3.0 + fi * 2.3) + s + fi * 7.1;
    float r = 1.0 - abs(snoise(q + 0.3 * vec3(snoise(q * 2.0), 0.0, 0.0)));
    lines = max(lines, smoothstep(0.955 - fi * 0.01, 0.99, r));
  }
  col = mix(col, hex(140.0, 82.0, 52.0), lines * 0.75);
  float cr = craters(p * 6.0 + s, 0.12);
  col *= 0.97 + 0.06 * cr;
  return vec4(col, 0.5 + 0.1 * lines);
}

vec4 kGanymede(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 2.2 + s, 5);
  float bright = smoothstep(-0.05, 0.1, n);
  vec3 dark = hex(92.0, 80.0, 66.0);
  vec3 light = hex(184.0, 172.0, 154.0);
  float grooves = 0.5 + 0.5 * sin(dot(p, vec3(40.0, 13.0, 27.0)) + fbm(p * 4.0 + s, 3) * 10.0);
  vec3 col = mix(dark, light * (0.9 + 0.12 * grooves), bright);
  float c = craters(p * 9.0 + s, 0.45) * 0.4 + craters(p * 20.0 + s, 0.5) * 0.25;
  col *= 0.94 + 0.14 * c;
  col = mix(col, hex(220.0, 220.0, 220.0), smoothstep(0.75, 0.92, abs(p.y)) * 0.4);
  return vec4(col, clamp(0.5 + 0.2 * n + 0.3 * c, 0.0, 1.0));
}

vec4 kTitan(vec3 p) {
  vec3 s = uSeed;
  float b = p.y + fbm(p * 2.0 + s, 3) * 0.05;
  vec3 col = mix(hex(212.0, 148.0, 68.0), hex(232.0, 176.0, 96.0), 0.5 + 0.5 * sin(b * 6.0));
  col *= 0.95 + 0.08 * fbm(p * 5.0 + s, 3);
  col = mix(col, hex(170.0, 110.0, 50.0), smoothstep(0.7, 0.95, p.y) * 0.6);
  return vec4(col, 1.0);
}

vec4 kEnceladus(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 4.0 + s, 4);
  vec3 col = mix(hex(226.0, 232.0, 238.0), hex(250.0, 252.0, 255.0), 0.5 + 0.5 * n);
  float c = craters(p * 9.0 + s, 0.5) * step(0.0, p.y);
  col *= 0.96 + 0.06 * c;
  float stripes = exp(-pow(sin(p.x * 26.0 + 0.6 * snoise(p * 5.0 + s)) / 0.12, 2.0))
                * smoothstep(-0.78, -0.86, p.y);
  col = mix(col, hex(120.0, 170.0, 200.0), stripes * 0.8);
  return vec4(col, 0.5 + 0.2 * c);
}

vec4 kTriton(vec3 p) {
  vec3 s = uSeed;
  vec2 cl = cells(p * 14.0 + s);
  float melon = smoothstep(0.2, 0.5, cl.x);
  vec3 col = mix(hex(214.0, 190.0, 178.0), hex(232.0, 214.0, 204.0), melon);
  col *= 0.94 + 0.1 * fbm(p * 6.0 + s, 3);
  float cap = smoothstep(0.1, 0.3, -p.y + 0.1 * fbm(p * 5.0 + s, 3));
  col = mix(col, hex(246.0, 230.0, 222.0), cap);
  float streaks = smoothstep(0.6, 0.8, fbm(vec3(p.x * 20.0, p.y * 4.0, p.z * 20.0) + s, 3) + 0.4) * cap;
  col = mix(col, hex(110.0, 90.0, 84.0), streaks * 0.6);
  return vec4(col, 0.5 + 0.2 * melon);
}

vec4 kCharon(vec3 p) {
  vec3 s = uSeed;
  float n = fbm(p * 3.0 + s, 5);
  vec3 col = mix(hex(118.0, 112.0, 108.0), hex(176.0, 170.0, 164.0), 0.5 + 0.6 * n);
  float c = craters(p * 8.0 + s, 0.45) * 0.5 + craters(p * 18.0 + s, 0.5) * 0.25;
  col *= 0.93 + 0.14 * c;
  col = mix(col, hex(112.0, 62.0, 46.0), smoothstep(0.72, 0.9, p.y + 0.06 * fbm(p * 6.0 + s, 3)) * 0.8);
  return vec4(col, clamp(0.5 + 0.2 * n + 0.3 * c, 0.0, 1.0));
}

// ------------------------------------------------------------ Milky Way ---
vec4 kSky(vec3 p) {
  vec3 s = uSeed;
  float sb = dot(p, uGalPole);
  vec3 plane = normalize(p - uGalPole * sb + 1e-6);
  float l = atan(dot(plane, cross(uGalPole, uGalCenter)), dot(plane, uGalCenter));
  float bulge = exp(-l * l / 0.35);
  float width = 0.075 + 0.11 * bulge + 0.02 * fbm(p * 3.0 + s, 3);
  float band = exp(-pow(sb / width, 2.0));
  float halo = exp(-pow(sb / 0.5, 2.0)) * 0.12;
  float n = fbm(p * 5.0 + s, 6) * 0.5 + 0.5;
  float n2 = fbm(p * 13.0 + s * 2.0, 4) * 0.5 + 0.5;
  float dust = smoothstep(0.42, 0.7, fbm(p * 6.0 + s + 3.0, 5) * 0.5 + 0.5 + 0.15 * bulge)
             * exp(-pow((sb + 0.01) / (0.03 + 0.04 * bulge), 2.0));
  float glow = (band * (0.45 + 0.75 * n * n2) * (0.55 + 0.9 * bulge) + halo) * (1.0 - 0.8 * dust);
  vec3 cool = hex(120.0, 140.0, 200.0);
  vec3 warm = hex(236.0, 214.0, 180.0);
  vec3 col = mix(cool, warm, clamp(bulge * 0.9 + 0.2 * n, 0.0, 1.0)) * glow;
  // Faint emission nebulae along the plane.
  float neb = smoothstep(0.62, 0.85, fbm(p * 9.0 + s + 17.0, 4) * 0.5 + 0.5) * band;
  col += hex(220.0, 90.0, 120.0) * neb * 0.35;
  // A whisper of cosmic background so the sky isn't flat black.
  col += hex(10.0, 12.0, 26.0) * (0.6 + 0.4 * fbm(p * 2.0 + s, 3));
  return vec4(col * 0.42, 1.0);
}

void main() {
  vec2 uv = uRegion.xy + vUv * uRegion.zw;
  vec3 p = dirFromUv(uv);
  vec4 o;
  if (uKind == 0) o = kRock(p);
  else if (uKind == 1) o = kMoon(p);
  else if (uKind == 3) o = kVenus(p);
  else if (uKind == 4) o = kEarth(p);
  else if (uKind == 5) o = kEarthClouds(p);
  else if (uKind == 6) o = kEarthNight(p);
  else if (uKind == 7) o = kMars(p);
  else if (uKind == 8) o = kJupiter(p);
  else if (uKind == 9) o = kSaturn(p);
  else if (uKind == 10) o = kUranus(p);
  else if (uKind == 11) o = kNeptune(p);
  else if (uKind == 12) o = kPluto(p);
  else if (uKind == 13) o = kIo(p);
  else if (uKind == 14) o = kEuropa(p);
  else if (uKind == 15) o = kGanymede(p);
  else if (uKind == 16) o = kTitan(p);
  else if (uKind == 17) o = kEnceladus(p);
  else if (uKind == 18) o = kTriton(p);
  else if (uKind == 19) o = kCharon(p);
  else o = kSky(p);
  gl_FragColor = vec4(clamp(o.rgb, 0.0, 1.0), clamp(o.a, 0.0, 1.0));
}
`,gu={mercury:{kind:`rock`,palette:[`#4a433d`,`#b4aa9c`],craters:1.5,specks:.6}};function _u(e){let t=new Z(e);return new J(t.r,t.g,t.b)}var vu=class{constructor(e,{maxSize:t=2048,anisotropy:n=4}={}){this.renderer=e,this.maxSize=t,this.anisotropy=n,this.uniforms={uKind:{value:0},uSeed:{value:new J},uColA:{value:new J(.3,.3,.3)},uColB:{value:new J(.7,.7,.7)},uParams:{value:new Sn(1,0,0,0)},uRegion:{value:new Sn(0,0,1,1)},uGalPole:{value:new J(0,1,0)},uGalCenter:{value:new J(1,0,0)}},this.material=new Ea({vertexShader:mu,fragmentShader:hu,uniforms:this.uniforms,depthTest:!1,depthWrite:!1}),this.scene=new lr;let r=new qi(new ga(2,2),this.material);r.frustumCulled=!1,this.scene.add(r),this.camera=new $a,this.jobs=[],this.all=[],this.pixelBudget=1<<18,this.donePixels=0,this.totalPixels=0}bake(e,{wrapS:t=P}={}){let n=gu[e.kind],r=n?{...e,...n,kind:n.kind}:e,i=Math.min(r.size||1024,this.maxSize),a=Math.max(4,i/2),o=new wn(i,a,{type:ae,format:ve,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!0,minFilter:ie,magFilter:ne,wrapS:t,wrapT:F,anisotropy:this.anisotropy}),s={spec:r,target:o,row:0,width:i,height:a};return this.jobs.push(s),this.all.push(s),this.totalPixels+=i*a,o.texture}get pending(){return this.jobs.length>0}get progress(){return this.totalPixels?this.donePixels/this.totalPixels:1}_setup(e){let t=this.uniforms;t.uKind.value=pu[e.kind]??0;let n=e.seed??1;t.uSeed.value.set(n*17.31%97,n*41.77%89,n*7.13%83);let r=e.palette||[`#555555`,`#aaaaaa`];t.uColA.value.copy(_u(r[0])),t.uColB.value.copy(_u(r[1])),t.uParams.value.set(e.craters??1,e.specks??0,e.patches??0,0),e.galPole&&t.uGalPole.value.fromArray(e.galPole),e.galCenter&&t.uGalCenter.value.fromArray(e.galCenter)}step(){if(!this.jobs.length)return!0;let e=this.renderer,t=e.getRenderTarget(),n=e.autoClear;e.autoClear=!1;let r=this.pixelBudget;for(;r>0&&this.jobs.length;){let t=this.jobs[0];this._setup(t.spec);let n=Math.max(8,Math.min(t.height-t.row,Math.floor(r/t.width)));t.target.viewport.set(0,t.row,t.width,n),this.uniforms.uRegion.value.set(0,t.row/t.height,1,n/t.height),e.setRenderTarget(t.target),e.render(this.scene,this.camera),t.row+=n,r-=n*t.width,this.donePixels+=n*t.width,t.row>=t.height&&(t.target.viewport.set(0,0,t.width,t.height),this.jobs.shift())}return e.setRenderTarget(t),e.autoClear=n,!this.jobs.length}flush(){let e=this.pixelBudget;for(this.pixelBudget=1/0;this.jobs.length;)this.step();this.pixelBudget=e}rebakeAll(){this.jobs=[],this.donePixels=0;for(let e of this.all)e.row=0,this.jobs.push(e)}},yu=4,bu=`
uniform vec4 uOcc[${yu}];
uniform int uOccCount;
uniform vec3 uShadowTint;

float sphereShadow(vec3 P, vec3 L, float distToSun, vec4 occ) {
  vec3 oc = occ.xyz - P;
  float t = dot(oc, L);
  if (t <= 0.0 || t > distToSun) return 1.0;
  float d = length(oc - L * t);
  float pen = occ.w * 0.1 + t * 0.012;
  return smoothstep(occ.w - pen, occ.w + pen, d);
}

vec3 occlusion(vec3 P, vec3 L, float distToSun) {
  float s = 1.0;
  for (int i = 0; i < ${yu}; i++) {
    if (i >= uOccCount) break;
    s *= sphereShadow(P, L, distToSun, uOcc[i]);
  }
  return mix(uShadowTint * 0.18, vec3(1.0), s);
}
`,xu=`
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPosW = wp.xyz;
  vNormalW = normalize(transpose(inverse(mat3(modelMatrix))) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Su=`
uniform sampler2D uMap;
uniform sampler2D uNight;
uniform sampler2D uRingTex;
uniform float uHasNight;
uniform float uBump;
uniform vec2 uTexel;
uniform vec3 uPoleW;
uniform vec3 uCenterW;
uniform float uAmbient;
uniform vec3 uSunColor;
uniform vec3 uAtmoColor;
uniform float uAtmo;
uniform float uSpec;
uniform vec4 uRing; // inner, outer (world), enabled, opacity
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;

${bu}

float ringShadow(vec3 P, vec3 L) {
  if (uRing.z < 0.5) return 1.0;
  float denom = dot(L, uPoleW);
  if (abs(denom) < 1e-4) return 1.0;
  float t = dot(uCenterW - P, uPoleW) / denom;
  if (t <= 0.0) return 1.0;
  float r = length(P + L * t - uCenterW);
  if (r < uRing.x || r > uRing.y) return 1.0;
  float a = texture2D(uRingTex, vec2((r - uRing.x) / (uRing.y - uRing.x), 0.5)).a * uRing.w;
  return 1.0 - a * 0.85;
}

void main() {
  vec3 N = normalize(vNormalW);
  vec4 tex = texture2D(uMap, vUv);
  if (uBump > 0.0) {
    float hx1 = texture2D(uMap, vUv + vec2(uTexel.x, 0.0)).a;
    float hx0 = texture2D(uMap, vUv - vec2(uTexel.x, 0.0)).a;
    float hy1 = texture2D(uMap, vUv + vec2(0.0, uTexel.y)).a;
    float hy0 = texture2D(uMap, vUv - vec2(0.0, uTexel.y)).a;
    vec3 east = cross(uPoleW, N);
    float el = length(east);
    if (el > 1e-3) {
      east /= el;
      vec3 north = cross(N, east);
      N = normalize(N - uBump * ((hx1 - hx0) * east + (hy1 - hy0) * north));
    }
  }
  vec3 Lv = -vPosW;
  float dist = length(Lv);
  vec3 L = Lv / dist;
  vec3 V = normalize(cameraPosition - vPosW);
  float NdotL = dot(N, L);
  vec3 albedo = pow(tex.rgb, vec3(2.2));
  vec3 shade = occlusion(vPosW, L, dist) * ringShadow(vPosW, L);
  float wrap = uAtmo * 0.12;
  float diff = clamp((NdotL + wrap) / (1.0 + wrap), 0.0, 1.0);
  vec3 col = albedo * (uAmbient + uSunColor * diff * shade);
  if (uSpec > 0.0) {
    vec3 H = normalize(L + V);
    float s = pow(max(dot(N, H), 0.0), 70.0) * tex.a * uSpec * diff;
    col += uSunColor * shade * s * vec3(1.0, 0.92, 0.8);
  }
  if (uHasNight > 0.5) {
    float nightMask = smoothstep(0.08, -0.18, NdotL);
    col += pow(texture2D(uNight, vUv).rgb, vec3(2.0)) * nightMask * 1.4;
  }
  if (uAtmo > 0.0) {
    float mu = max(dot(normalize(vNormalW), V), 0.0);
    float fres = pow(1.0 - mu, 2.6);
    float lit = smoothstep(-0.3, 0.45, NdotL);
    vec3 atmo = pow(uAtmoColor, vec3(2.2));
    col = mix(col, atmo * (0.15 + 1.4 * lit), clamp(fres * uAtmo * lit * 0.8, 0.0, 1.0));
    col += atmo * pow(1.0 - mu, 6.0) * lit * 0.25 * uAtmo;
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function Cu(){return{uOcc:{value:Array.from({length:yu},()=>new Sn)},uOccCount:{value:0},uShadowTint:{value:new J(0,0,0)}}}function wu({map:e,night:t=null,bump:n=0,spec:r=0,atmosphere:i=null,ambient:a=.012}){let o=new Z(i?i.color:`#000000`),s=e.image?e.image.width:1024,c=e.image?e.image.height:512;return new Ea({vertexShader:xu,fragmentShader:Su,uniforms:{uMap:{value:e},uNight:{value:t||e},uRingTex:{value:e},uHasNight:{value:+!!t},uBump:{value:n},uTexel:{value:new q(1/s,1/c)},uPoleW:{value:new J(0,1,0)},uCenterW:{value:new J},uAmbient:{value:a},uSunColor:{value:new J(1,.97,.92).multiplyScalar(1.15)},uAtmoColor:{value:new J(o.r,o.g,o.b)},uAtmo:{value:i?i.strength:0},uSpec:{value:r},uRing:{value:new Sn(0,0,0,1)},...Cu()}})}var Tu=`
uniform sampler2D uMap;
uniform vec3 uSunColor;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
${bu}
void main() {
  vec3 N = normalize(vNormalW);
  vec3 Lv = -vPosW;
  float dist = length(Lv);
  vec3 L = Lv / dist;
  float a = texture2D(uMap, vUv).a;
  float NdotL = dot(N, L);
  float lit = smoothstep(-0.12, 0.35, NdotL);
  vec3 shade = occlusion(vPosW, L, dist);
  vec3 col = vec3(0.92, 0.94, 0.97) * (0.01 + uSunColor * lit * shade);
  gl_FragColor = vec4(col, a * (0.25 + 0.75 * lit) * 0.92);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function Eu(e){return new Ea({vertexShader:xu,fragmentShader:Tu,uniforms:{uMap:{value:e},uSunColor:{value:new J(1,.97,.92).multiplyScalar(1.15)},...Cu()},transparent:!0,depthWrite:!1})}var Du=`
uniform vec3 uColor;
uniform float uStrength;
uniform vec3 uCenterW;
uniform float uInner;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 N = normalize(vNormalW);
  // Thickness of the glow shell along the view ray, peaking just outside the limb.
  float mu = abs(dot(N, V));
  float glow = pow(1.0 - mu, 1.5) * smoothstep(0.0, 0.35, mu + 0.02);
  vec3 L = normalize(-uCenterW);
  float lit = smoothstep(-0.45, 0.35, dot(N, L));
  float a = glow * lit * uStrength;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;function Ou(e,t){let n=new Z(e);return new Ea({vertexShader:xu,fragmentShader:Du,uniforms:{uColor:{value:new J(n.r,n.g,n.b)},uStrength:{value:t},uCenterW:{value:new J},uInner:{value:1}},side:1,transparent:!0,depthWrite:!1,blending:2})}var ku=`
varying vec2 vLocal;
varying vec3 vPosW;
void main() {
  vLocal = position.xy;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPosW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Au=`
uniform sampler2D uRingTex;
uniform float uInner;
uniform float uOuter;
uniform float uOpacity;
uniform vec3 uNormalW;
uniform vec3 uCenterW;
uniform float uPlanetR;
uniform vec3 uSunColor;
varying vec2 vLocal;
varying vec3 vPosW;
void main() {
  float r = length(vLocal);
  if (r < uInner || r > uOuter) discard;
  float u = (r - uInner) / (uOuter - uInner);
  vec4 rt = texture2D(uRingTex, vec2(u, 0.5));
  float a = rt.a * uOpacity;
  if (a < 0.003) discard;
  vec3 col = pow(rt.rgb, vec3(2.2));
  vec3 Lv = -vPosW;
  float dist = length(Lv);
  vec3 L = Lv / dist;
  vec3 V = normalize(cameraPosition - vPosW);
  float ln = dot(uNormalW, L);
  float vn = dot(uNormalW, V);
  float lit = 0.25 + 0.75 * pow(abs(ln), 0.3);
  if (ln * vn < 0.0) {
    // Seeing the unlit face: only light diffusing through thin parts.
    lit *= mix(0.55, 0.06, rt.a);
  }
  // The planet's shadow across the rings.
  vec3 oc = uCenterW - vPosW;
  float t = dot(oc, L);
  float sh = 1.0;
  if (t > 0.0) {
    float d = length(oc - L * t);
    sh = smoothstep(uPlanetR * 0.97, uPlanetR * 1.03, d);
  }
  // Forward scattering when looking towards the Sun through the rings.
  float fwd = pow(max(dot(-V, L), 0.0), 12.0) * (1.0 - rt.a) * 0.8;
  vec3 c = col * uSunColor * (lit * (0.04 + 0.96 * sh)) + col * fwd * sh;
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function ju(e,t,n,r){return new Ea({vertexShader:ku,fragmentShader:Au,uniforms:{uRingTex:{value:e},uInner:{value:t},uOuter:{value:n},uOpacity:{value:r},uNormalW:{value:new J(0,1,0)},uCenterW:{value:new J},uPlanetR:{value:1},uSunColor:{value:new J(1,.97,.92).multiplyScalar(1.1)}},side:2,transparent:!0,depthWrite:!1})}var Mu=`
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vLocal = normalize(position);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPosW = wp.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Nu=`
uniform float uTime;
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vPosW;
${fu}
void main() {
  vec3 p = vLocal;
  float t = uTime * 0.02;
  vec3 w = vec3(snoise(p * 3.0 + t), snoise(p * 3.0 + 5.2 - t), snoise(p * 3.0 + 9.7 + t));
  float gran = fbm(p * 9.0 + w * 0.6 + vec3(0.0, t * 2.0, 0.0), 4);
  float cellN = 1.0 - cells(p * 26.0 + w * 0.4 + t).x;
  float spots = smoothstep(0.42, 0.58, fbm(p * 2.2 + vec3(t * 0.5), 4)) * smoothstep(0.55, 0.15, abs(p.y));
  vec3 V = normalize(cameraPosition - vPosW);
  float mu = max(dot(normalize(vNormalW), V), 0.0);
  float limb = 0.32 + 0.68 * pow(mu, 0.55);
  vec3 hot = vec3(1.0, 0.84, 0.52);
  vec3 warm = vec3(0.95, 0.42, 0.08);
  float g = clamp(0.5 + 0.75 * gran + 0.45 * cellN - 0.25, 0.0, 1.0);
  vec3 col = mix(warm, hot, g);
  col *= 1.0 - spots * 0.7;
  col *= limb;
  col = mix(vec3(1.0, 0.36, 0.06), col, smoothstep(0.0, 0.3, mu));
  gl_FragColor = vec4(col * 1.75, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function Pu(){return new Ea({vertexShader:Mu,fragmentShader:Nu,uniforms:{uTime:{value:0}}})}function Fu(e){return new Ea({vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
      }`,fragmentShader:`
      uniform sampler2D uMap;
      uniform float uBrightness;
      varying vec2 vUv;
      void main() {
        vec3 c = texture2D(uMap, vUv).rgb * uBrightness;
        gl_FragColor = vec4(c, 1.0);
      }`,uniforms:{uMap:{value:e},uBrightness:{value:1}},side:1,depthWrite:!1,depthTest:!1})}function Iu(){return new Ea({vertexShader:`
      attribute float aSize;
      attribute vec3 aColor;
      attribute float aPhase;
      uniform float uPixelRatio;
      uniform float uTime;
      uniform float uBrightness;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
        float tw = 1.0 + 0.16 * sin(uTime * (0.8 + aPhase * 1.7) + aPhase * 60.0) * smoothstep(2.0, 5.0, aSize);
        float size = aSize * tw;
        gl_PointSize = max(1.0, size) * uPixelRatio * 1.35;
        vColor = aColor;
        vAlpha = clamp(size, 0.0, 1.0) * uBrightness;
      }`,fragmentShader:`
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r2 = dot(d, d) * 4.0;
        float core = exp(-r2 * 7.0);
        float halo = exp(-r2 * 2.2) * 0.35;
        float a = (core + halo) * vAlpha;
        if (a < 0.01) discard;
        gl_FragColor = vec4(vColor, a);
      }`,uniforms:{uPixelRatio:{value:1},uTime:{value:0},uBrightness:{value:1}},transparent:!0,depthWrite:!1,depthTest:!1,blending:2})}function Lu(){return new Ea({vertexShader:`
      attribute vec3 aColor;
      attribute float aRadius;
      attribute float aVisible;
      uniform float uPixelRatio;
      uniform float uProjScale;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float rpx = aRadius * uProjScale / max(-mv.z, 1e-3);
        vAlpha = (1.0 - smoothstep(1.5, 4.0, rpx)) * aVisible;
        gl_PointSize = 7.0 * uPixelRatio;
        vColor = aColor;
        if (mv.z > 0.0) vAlpha = 0.0;
      }`,fragmentShader:`
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r2 = dot(d, d) * 4.0;
        float a = (exp(-r2 * 9.0) + exp(-r2 * 3.0) * 0.35) * vAlpha;
        if (a < 0.01) discard;
        gl_FragColor = vec4(vColor, a);
      }`,uniforms:{uPixelRatio:{value:1},uProjScale:{value:500}},transparent:!0,depthWrite:!1,blending:2})}function Ru(e,t,n){let r=new Z(e);return new Ea({vertexShader:`
      attribute vec4 aOrbit; // a (AU), mean motion (rad/day), phase, inclination
      attribute vec2 aExtra; // node, size jitter
      uniform float uDays;
      uniform float uBlend;
      uniform float uScaleK;
      uniform float uPixelRatio;
      uniform float uSize;
      varying float vAlpha;
      void main() {
        float ang = aOrbit.z + mod(aOrbit.y * uDays, 6.2831853);
        float r = aOrbit.x;
        float rs = mix(uScaleK * sqrt(r), uScaleK * r, uBlend);
        float z = sin(ang - aExtra.x) * sin(aOrbit.w);
        vec3 p = vec3(cos(ang) * rs, z * rs, -sin(ang) * rs);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * aExtra.y * uPixelRatio;
        vAlpha = smoothstep(0.0, 6.0, -mv.z);
      }`,fragmentShader:`
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float a = (1.0 - smoothstep(0.15, 0.5, length(d))) * uOpacity * vAlpha;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
      }`,uniforms:{uDays:{value:0},uBlend:{value:0},uScaleK:{value:30},uPixelRatio:{value:1},uSize:{value:t},uColor:{value:new J(r.r,r.g,r.b)},uOpacity:{value:n}},transparent:!0,depthWrite:!1,blending:2})}function zu(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Bu(e,t=24){let n=zu(e),r=Array.from({length:t},()=>({f:40+n()*900,p:n()*6.283,a:.3+n()})),i=r.reduce((e,t)=>e+t.a,0);return e=>r.reduce((t,n)=>t+n.a*Math.sin(e*n.f+n.p),0)/i}var Vu=(e,t,n)=>Math.exp(-(((e-t)/n)**2)),Hu=(e,t,n,r=.004)=>1/(1+Math.exp(-(e-t)/r))*(1/(1+Math.exp((e-n)/r))),Uu={saturn(e,t){let n=Hu(e,1.239,1.527)*(.14+.08*t(e*3)),r=Hu(e,1.527,1.95)*(.78+.18*t(e*2)+.08*Math.sin(e*140)),i=Hu(e,1.95,2.025)*.05,a=Hu(e,2.025,2.27)*(.55+.12*t(e*4))*(1-.95*Vu(e,2.214,.0035))*(1-.9*Vu(e,2.265,.0015)),o=Vu(e,2.326,.0025)*.55,s=Math.min(1,n+r+i+a+o),c=e<1.527?[150,136,116]:e<1.95?[226,206,166]:e<2.025?[120,110,96]:e<2.3?[204,186,150]:[210,200,186],l=.88+.12*t(e*7);return[c[0]*l,c[1]*l,c[2]*l,s]},uranus(e){let t=[[1.637,.0016,.5],[1.652,.0016,.5],[1.666,.0016,.5],[1.75,.0028,.7],[1.786,.0028,.7],[1.847,.0018,.6],[1.863,.0018,.6],[1.9,.0022,.7],[2.004,.0055,.95]],n=0;for(let[r,i,a]of t)n+=Vu(e,r,i)*a;return[120,122,128,Math.min(1,n)]},neptune(e,t){let n=Vu(e,1.692,.03)*.25+Vu(e,2.148,.004)*.7+Hu(e,2.15,2.31,.01)*.08+Vu(e,2.31,.003)*.3+Vu(e,2.54,.004)*(.8+.2*t(e));return[150,128,118,Math.min(1,n)]},jupiter(e){let t=Hu(e,1.72,1.806,.006)*.9+Hu(e,1.4,1.72,.03)*.2;return[168,140,116,Math.min(1,t)]}};function Wu(e,t,n,r=1024){let i=Uu[e],a=Bu(e.length*7919+13),o=new Uint8Array(r*4);for(let e=0;e<r;e++){let[s,c,l,u]=i(t+(e+.5)/r*(n-t),a);o[e*4]=Math.max(0,Math.min(255,s)),o[e*4+1]=Math.max(0,Math.min(255,c)),o[e*4+2]=Math.max(0,Math.min(255,l)),o[e*4+3]=Math.max(0,Math.min(255,u*255))}let s=new Xi(o,r,1,ve);return s.generateMipmaps=!0,s.minFilter=ie,s.magFilter=ne,s.wrapS=F,s.wrapT=F,s.needsUpdate=!0,s}var Gu=new Set([`rock`,`mercury`,`moon`,`mars`,`pluto`,`charon`,`ganymede`,`io`,`europa`,`triton`,`enceladus`]),Ku=new Dn,qu=new J,Ju=new J,Yu=new J;function Xu(e,t,n){qu.copy(t).normalize(),Ju.copy(n),Ju.addScaledVector(qu,-Ju.dot(qu)).normalize(),Yu.crossVectors(qu,Ju),Ku.makeBasis(qu,Ju,Yu),e.quaternion.setFromRotationMatrix(Ku)}function Zu(e,t){let n=new _a(1,48,32),r=n.attributes.position,i=new J;for(let n=0;n<r.count;n++){i.fromBufferAttribute(r,n);let a=1+.07*Math.sin(i.x*3.1+t)*Math.sin(i.y*2.7+t*1.3)+.05*Math.sin(i.z*5.3+t*.7)*Math.cos(i.x*4.1)+.025*Math.sin(i.y*9.7+i.z*7.3+t);i.multiplyScalar(a),r.setXYZ(n,i.x*e[0],i.y*e[2],i.z*e[1])}return n.computeVertexNormals(),n}function Qu(e,t=256){let n=document.createElement(`canvas`);n.width=n.height=t;let r=n.getContext(`2d`),i=r.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);for(let[t,n]of e)i.addColorStop(t,n);r.fillStyle=i,r.fillRect(0,0,t,t);let a=new da(n);return a.colorSpace=ft,a}function $u(e=512){let t=document.createElement(`canvas`);t.width=t.height=e;let n=t.getContext(`2d`);n.translate(e/2,e/2),n.globalCompositeOperation=`lighter`;let r=7,i=()=>(r=r*16807%2147483647)/2147483647;for(let t=0;t<90;t++){let t=i()*Math.PI*2,r=e*(.18+i()*.32),a=.6+i()*2.2,o=n.createLinearGradient(0,0,Math.cos(t)*r,Math.sin(t)*r);o.addColorStop(0,`rgba(255,220,170,${.05+i()*.08})`),o.addColorStop(1,`rgba(255,200,140,0)`),n.strokeStyle=o,n.lineWidth=a,n.beginPath(),n.moveTo(0,0),n.lineTo(Math.cos(t)*r,Math.sin(t)*r),n.stroke()}let a=new da(t);return a.colorSpace=ft,a}var ed=class{constructor(e,t){this.body=e,this.group=new tr,this.material=Pu(),this.mesh=new qi(t,this.material),this.mesh.scale.setScalar(e.radius),this.frame=new tr,Xu(this.frame,new J(...e.eqNode),new J(...e.pole)),this.frame.add(this.mesh),this.group.add(this.frame);let n=new mi({map:Qu([[0,`rgba(255,240,210,1)`],[.18,`rgba(255,214,140,0.85)`],[.4,`rgba(255,150,60,0.25)`],[1,`rgba(255,120,40,0)`]]),blending:2,depthWrite:!1,transparent:!0,toneMapped:!1});this.corona=new Oi(n),this.corona.scale.setScalar(e.radius*4.6);let r=new mi({map:Qu([[0,`rgba(255,200,130,0.55)`],[.25,`rgba(255,160,80,0.16)`],[.6,`rgba(255,120,60,0.04)`],[1,`rgba(0,0,0,0)`]]),blending:2,depthWrite:!1,transparent:!0,toneMapped:!1});this.halo=new Oi(r),this.halo.scale.setScalar(e.radius*18);let i=new mi({map:$u(),blending:2,depthWrite:!1,transparent:!0,toneMapped:!1,opacity:.85});this.rays=new Oi(i),this.rays.scale.setScalar(e.radius*9);for(let e of[this.halo,this.rays,this.corona])e.renderOrder=2,this.group.add(e);this.light=1}update(e){this.material.uniforms.uTime.value=e,this.mesh.rotation.y=this.body.spin,this.rays.material.rotation=e*.01;let t=1+.025*Math.sin(e*.7)+.015*Math.sin(e*1.9+1);this.corona.scale.setScalar(this.body.radius*4.6*t)}setCameraDistance(e){let t=rn.smoothstep(e,this.body.radius*1.5,this.body.radius*6);this.halo.material.opacity=.35+.65*t,this.rays.material.opacity=.3+.55*t}},td=class{constructor(e,{baker:t,sphereGeo:n}){this.body=e;let r=e.def;this.group=new tr,this.frame=new tr,this.spinner=new tr,this.group.add(this.frame),this.frame.add(this.spinner),Xu(this.frame,new J(...e.eqNode),new J(...e.pole));let i=r.surface,a=t.bake(i),o=r.night?t.bake(r.night):null,s=i.kind===`earth`,c=Math.min(i.size||1024,t.maxSize);this.material=wu({map:a,night:o,bump:Gu.has(i.kind)?c/1024*2.2:0,spec:+!!s,atmosphere:r.atmosphere,ambient:.008}),this.material.uniforms.uTexel.value.set(1/c,2/c);let l=r.shape?Zu(r.shape,i.seed||1):n;if(this.mesh=new qi(l,this.material),this.mesh.scale.setScalar(e.radius),this.spinner.add(this.mesh),r.clouds&&(this.cloudMaterial=Eu(t.bake(r.clouds)),this.clouds=new qi(n,this.cloudMaterial),this.clouds.scale.setScalar(e.radius*1.012),this.clouds.renderOrder=1,this.spinner.add(this.clouds)),r.atmosphere){let t=r.atmosphere.glow??.5;this.atmoMaterial=Ou(r.atmosphere.color,.55+.6*t),this.atmosphere=new qi(n,this.atmoMaterial),this.atmosphere.scale.setScalar(e.radius*(1.035+.035*t)),this.atmosphere.renderOrder=1,this.group.add(this.atmosphere)}if(r.rings){let t=r.rings;this.ringTex=Wu(t.kind,t.inner,t.outer),this.ringMaterial=ju(this.ringTex,t.inner/t.outer,1,t.opacity),this.ring=new qi(new ga(2,2),this.ringMaterial),this.ring.rotation.x=-Math.PI/2,this.ring.scale.setScalar(t.outer*e.radius),this.ring.renderOrder=3,this.frame.add(this.ring);let n=this.material.uniforms;n.uRingTex.value=this.ringTex,n.uRing.value.set(t.inner*e.radius,t.outer*e.radius,1,t.opacity)}this.occluders=[],this.shadowTint=[0,0,0],this._pole=new J(...e.pole),this._out=new J,this._center=new J}setOccluders(e,t=[0,0,0]){this.occluders=e.slice(0,4),this.shadowTint=t;for(let e of[this.material,this.cloudMaterial])e&&(e.uniforms.uOccCount.value=this.occluders.length,e.uniforms.uShadowTint.value.set(...t))}update(e){let t=this.body;this.group.position.set(t.pos[0],t.pos[1],t.pos[2]),t.tidallyLocked&&t.parent?(this._out.set(t.local[0],t.local[1],t.local[2]),Xu(this.frame,this._out,this._pole)):this.spinner.rotation.y=t.spin,this.clouds&&(this.clouds.rotation.y=e*.004),this._center.copy(this.group.position);let n=this.material.uniforms;n.uCenterW.value.copy(this._center),n.uPoleW.value.copy(this._pole);for(let e of[this.material,this.cloudMaterial]){if(!e)continue;let t=e.uniforms.uOcc.value;for(let e=0;e<this.occluders.length;e++){let n=this.occluders[e];t[e].set(n.pos[0],n.pos[1],n.pos[2],n.radius)}}if(this.atmoMaterial&&this.atmoMaterial.uniforms.uCenterW.value.copy(this._center),this.ringMaterial){let e=this.ringMaterial.uniforms;e.uNormalW.value.copy(this._pole),e.uCenterW.value.copy(this._center),e.uPlanetR.value=t.radius}}},nd=8404,rd=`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`,id=Xl(Yl(192.85948,27.12825)),ad=Xl(Yl(266.4051,-28.93617));function od(){let e=atob(rd),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return new Int16Array(t.buffer)}function sd(e){e=Math.max(-.4,Math.min(2,e));let t=4600*(1/(.92*e+1.7)+1/(.92*e+.62))/100,n,r,i;return t<=66?(n=255,r=99.4708025861*Math.log(t)-161.1195681661,i=t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307):(n=329.698727446*(t-60)**-.1332047592,r=288.1221695283*(t-60)**-.0755148492,i=255),[n,r,i].map(e=>Math.max(0,Math.min(255,e))/255).map(e=>e*.7+.3)}function cd(e){let t=e>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function ld(e){let t=od(),n=9e3,r=nd+n,i=new Float32Array(r*3),a=new Float32Array(r*3),o=new Float32Array(r),s=new Float32Array(r),c=[0,0,0],l=[0,0,0],u=0;for(let n=0;n<nd;n++){let r=t[n*4]/90,d=t[n*4+1]/300,f=t[n*4+2]/1e3,p=t[n*4+3]/1e3;Yl(r,d,c),Xl(c,l),i.set([l[0]*e,l[1]*e,l[2]*e],u*3),a.set(sd(p),u*3),o[u]=Math.max(.45,Math.min(5.5,.55+.62*(6.5-f))),s[u]=n*.618034%1,u++}let d=cd(1234567),f=new J(...id),p=new J(...ad),m=new J().crossVectors(f,p),h=new J;for(let t=0;t<n;t++){if(d()<.55){let e=d()*Math.PI*2,t=(d()+d()+d()-1.5)*.28;h.copy(p).multiplyScalar(Math.cos(e)*Math.cos(t)).addScaledVector(m,Math.sin(e)*Math.cos(t)).addScaledVector(f,Math.sin(t))}else{let e=d()*2-1,t=d()*Math.PI*2,n=Math.sqrt(1-e*e);h.set(n*Math.cos(t),e,n*Math.sin(t))}h.normalize().multiplyScalar(e),i.set([h.x,h.y,h.z],u*3),a.set(sd(d()*1.6-.1),u*3),o[u]=.18+d()*.42,s[u]=d(),u++}let g=new ri;g.setAttribute(`position`,new Hr(i,3)),g.setAttribute(`aColor`,new Hr(a,3)),g.setAttribute(`aSize`,new Hr(o,1)),g.setAttribute(`aPhase`,new Hr(s,1));let _=new ca(g,Iu());return _.frustumCulled=!1,_.renderOrder=-9,_}function ud(e,t,n){let r=e.bake({kind:`sky`,size:n,seed:4,galPole:id,galCenter:ad}),i=new qi(new _a(t,64,32),Fu(r));return i.frustumCulled=!1,i.renderOrder=-10,i}var dd=`
attribute vec3 aPrev;
attribute vec3 aNext;
attribute float aSide;
attribute float aT;
uniform vec2 uResolution;
uniform float uWidth;
uniform float uTaper;
uniform float uNear;
varying float vT;
varying float vSide;
varying float vAlpha;
varying float vDepth;

vec4 clipNear(vec4 v, vec4 other) {
  float nz = -uNear;
  if (v.z <= nz) return v;
  if (other.z >= nz) return v;
  float t = (nz - v.z) / (other.z - v.z);
  return mix(v, other, t);
}

void main() {
  vec4 cv = modelViewMatrix * vec4(position, 1.0);
  vec4 pv = modelViewMatrix * vec4(aPrev, 1.0);
  vec4 nv = modelViewMatrix * vec4(aNext, 1.0);
  vAlpha = 1.0;
  float nz = -uNear;
  if (cv.z > nz) {
    vec4 other = pv.z < nz ? pv : nv;
    if (other.z < nz) cv = clipNear(cv, other);
    else vAlpha = 0.0;
  }
  if (pv.z > nz) pv = cv;
  if (nv.z > nz) nv = cv;
  vec4 c = projectionMatrix * cv;
  vec4 p = projectionMatrix * pv;
  vec4 n = projectionMatrix * nv;
  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  vec2 cs = c.xy / c.w * aspect;
  vec2 ps = p.xy / p.w * aspect;
  vec2 ns = n.xy / n.w * aspect;
  vec2 d1 = cs - ps;
  vec2 d2 = ns - cs;
  float l1 = length(d1), l2 = length(d2);
  vec2 dir;
  if (l1 < 1e-7 && l2 < 1e-7) dir = vec2(1.0, 0.0);
  else if (l1 < 1e-7) dir = d2 / l2;
  else if (l2 < 1e-7) dir = d1 / l1;
  else dir = normalize(d1 / l1 + d2 / l2);
  vec2 normal = vec2(-dir.y, dir.x) / aspect;
  float w = uWidth * mix(uTaper, 1.0, aT);
  c.xy += normal * aSide * w / uResolution.y * c.w;
  gl_Position = c;
  vT = aT;
  vSide = aSide;
  vDepth = -cv.z;
}
`,fd=`
uniform vec3 uColor;
uniform float uOpacity;
uniform float uFade;
uniform float uFadeDepth;
varying float vT;
varying float vSide;
varying float vAlpha;
varying float vDepth;
void main() {
  float a = uOpacity * vAlpha * mix(1.0, pow(vT, 1.7), uFade);
  // Optionally fade the parts of the line close to the camera.
  if (uFadeDepth > 0.0) a *= smoothstep(uFadeDepth * 0.3, uFadeDepth, vDepth);
  float edge = 1.0 - pow(abs(vSide), 3.0);
  a *= edge;
  if (a < 0.002) discard;
  gl_FragColor = vec4(uColor, a);
}
`,pd=class extends qi{constructor(e,{color:t=`#ffffff`,width:n=1.5,opacity:r=1,fade:i=0,taper:a=1}={}){let o=new ri,s=e,c=new Float32Array(s*2*3),l=new Float32Array(s*2*3),u=new Float32Array(s*2*3),d=new Float32Array(s*2),f=new Float32Array(s*2);for(let e=0;e<s;e++)d[e*2]=-1,d[e*2+1]=1;let p=new(s*2>65535?Uint32Array:Uint16Array)((s-1)*6);for(let e=0;e<s-1;e++){let t=e*2;p.set([t,t+1,t+2,t+1,t+3,t+2],e*6)}o.setIndex(new Hr(p,1)),o.setAttribute(`position`,new Hr(c,3).setUsage(vt)),o.setAttribute(`aPrev`,new Hr(l,3).setUsage(vt)),o.setAttribute(`aNext`,new Hr(u,3).setUsage(vt)),o.setAttribute(`aSide`,new Hr(d,1)),o.setAttribute(`aT`,new Hr(f,1).setUsage(vt));let m=new Z(t),h=new Ea({vertexShader:dd,fragmentShader:fd,uniforms:{uResolution:{value:new q(1,1)},uWidth:{value:n},uTaper:{value:a},uNear:{value:.01},uColor:{value:new J(m.r,m.g,m.b)},uOpacity:{value:r},uFade:{value:i},uFadeDepth:{value:0}},transparent:!0,depthWrite:!1,side:2,blending:2});super(o,h),this.maxPoints=s,this.cssWidth=n,this.frustumCulled=!1,this.pointCount=0}setPoints(e,t=e.length/3,n=!1){let r=this.geometry,i=r.attributes.position.array,a=r.attributes.aPrev.array,o=r.attributes.aNext.array,s=r.attributes.aT.array,c=Math.min(t,this.maxPoints);for(let t=0;t<c;t++){let r=t>0?t-1:n?c-2:0,l=t<c-1?t+1:n?1:c-1;for(let n=0;n<2;n++){let u=(t*2+n)*3;i[u]=e[t*3],i[u+1]=e[t*3+1],i[u+2]=e[t*3+2],a[u]=e[r*3],a[u+1]=e[r*3+1],a[u+2]=e[r*3+2],o[u]=e[l*3],o[u+1]=e[l*3+1],o[u+2]=e[l*3+2],s[t*2+n]=c>1?t/(c-1):1}}r.setDrawRange(0,Math.max(0,c-1)*6),r.attributes.position.needsUpdate=!0,r.attributes.aPrev.needsUpdate=!0,r.attributes.aNext.needsUpdate=!0,r.attributes.aT.needsUpdate=!0,this.pointCount=c}setViewport(e,t,n,r){let i=this.material.uniforms;i.uResolution.value.set(e*n,t*n),i.uWidth.value=this.cssWidth*n,i.uNear.value=r}set fadeDepth(e){this.material.uniforms.uFadeDepth.value=e}set color(e){let t=new Z(e);this.material.uniforms.uColor.value.set(t.r,t.g,t.b)}set opacity(e){this.material.uniforms.uOpacity.value=e}get opacity(){return this.material.uniforms.uOpacity.value}},md=.01720209895;function hd(e){let t=e>>>0;return()=>{t=t+2654435769>>>0;let e=t^t>>>16;return e=Math.imul(e,569420461),e^=e>>>15,e=Math.imul(e,1935289751),e^=e>>>15,(e>>>0)/4294967296}}var gd=e=>(e()+e()+e()+e()-2)/.577;function _d(e,t,n,r,i){let a=new Float32Array(e*4),o=new Float32Array(e*2);for(let n=0;n<e;n++){let e=t(n);a.set([e.a,md/e.a**1.5,e.phase,e.inc],n*4),o.set([e.node,e.size],n*2)}let s=new ri;s.setAttribute(`position`,new Hr(new Float32Array(e*3),3)),s.setAttribute(`aOrbit`,new Hr(a,4)),s.setAttribute(`aExtra`,new Hr(o,2));let c=new ca(s,Ru(n,r,i));return c.frustumCulled=!1,c.material.uniforms.uScaleK.value=30,c}function vd(e){let t=hd(20260707),n=[2.502,2.825,2.958,3.279],r=_d(3200,()=>{let e;for(;e=2.06+t()**.85*1.24,!(!n.some(t=>Math.abs(e-t)<.022)||t()<.08););return{a:e,phase:t()*Math.PI*2,inc:Math.abs(gd(t))*7*Pl,node:t()*Math.PI*2,size:.6+t()*.9}},`#c4b49c`,1.35,.32),i=e*Pl,a=_d(900,e=>{let n=e%2==0?1:-1;return{a:5.2026+gd(t)*.05,phase:i+n*60*Pl+gd(t)*11*Pl,inc:Math.abs(gd(t))*10*Pl,node:t()*Math.PI*2,size:.6+t()*.8}},`#d1a77c`,1.3,.34),o=a.geometry.attributes.aOrbit.array;for(let e=0;e<o.length;e+=4)o[e+1]=md/5.2026**1.5;let s=_d(2200,()=>{let e=t(),n;return n=e<.25?39.4+gd(t)*.4:e<.85?42+t()*5.5:48+t()*12,{a:n,phase:t()*Math.PI*2,inc:Math.abs(gd(t))*(e<.85?6:14)*Pl,node:t()*Math.PI*2,size:.6+t()*.9}},`#a9bedf`,1.3,.3),c=new tr;return c.add(r,a,s),c.userData.layers=[r,a,s],c}function yd(e,t,n,r){for(let i of e.userData.layers){let e=i.material.uniforms;e.uDays.value=t,e.uBlend.value=n,e.uPixelRatio.value=r}}var bd=Math.PI*2,xd=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,Sd=(e,t)=>{let n=(t-e)%bd;return n>Math.PI&&(n-=bd),n<-Math.PI&&(n+=bd),n},Cd=class{constructor(e,t){this.camera=e,this.el=t,this.target=new J,this.radius=200,this.radiusGoal=200,this.theta=.6,this.phi=1,this.vTheta=0,this.vPhi=0,this.minRadius=1,this.maxRadius=4e3,this.followFn=null,this.followOffset=new J,this.flight=null,this.lastInteraction=performance.now(),this.autoRotate=!0,this.onTap=null,this.onDoubleTap=null,this.onInteract=null,this.pointers=new Map,this._lastTap=null,this._tmp=new J,this._bind()}_bind(){let e=this.el;e.addEventListener(`pointerdown`,e=>this._down(e)),e.addEventListener(`pointermove`,e=>this._move(e)),e.addEventListener(`pointerup`,e=>this._up(e)),e.addEventListener(`pointercancel`,e=>this._up(e,!0)),e.addEventListener(`wheel`,e=>{e.preventDefault(),this._interacted();let t=Math.exp(Math.sign(e.deltaY)*Math.min(Math.abs(e.deltaY),120)*.0022);this.zoomBy(t)},{passive:!1}),e.addEventListener(`contextmenu`,e=>e.preventDefault())}_interacted(){this.lastInteraction=performance.now(),this.flight&&this.flight.interruptible&&this._abortFlight(),this.onInteract&&this.onInteract()}_down(e){var t,n;(t=(n=this.el).setPointerCapture)==null||t.call(n,e.pointerId),this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t0:performance.now(),moved:0,el:e.target}),this.vTheta=0,this.vPhi=0,this.pointers.size>=2&&(this._wasMulti=!0,this._startPinch()),this._lastMoveT=performance.now()}_startPinch(){let[e,t]=[...this.pointers.values()];this._pinch={dist:Math.hypot(e.x-t.x,e.y-t.y)||1,angle:Math.atan2(t.y-e.y,t.x-e.x),radius:this.radiusGoal,theta:this.theta}}_move(e){let t=this.pointers.get(e.pointerId);if(!t)return;let n=e.clientX-t.x,r=e.clientY-t.y;if(t.x=e.clientX,t.y=e.clientY,t.moved=Math.max(t.moved,Math.hypot(t.x-t.x0,t.y-t.y0)),t.moved<4&&this.pointers.size===1)return;this._interacted();let i=performance.now(),a=Math.max(1,i-this._lastMoveT)/1e3;if(this._lastMoveT=i,this.pointers.size===1){let e=5.2/Math.max(320,Math.min(this.el.clientWidth,this.el.clientHeight)*1.6),t=-n*e*1.6,i=-r*e*1.6;this.theta+=t,this.phi=rn.clamp(this.phi+i,.03,Math.PI-.03),this.vTheta=this.vTheta*.6+t/a*.4,this.vPhi=this.vPhi*.6+i/a*.4}else if(this.pointers.size===2&&this._pinch){let[e,t]=[...this.pointers.values()],n=Math.hypot(e.x-t.x,e.y-t.y)||1,r=Math.atan2(t.y-e.y,t.x-e.x);this.radiusGoal=rn.clamp(this._pinch.radius*(this._pinch.dist/n),this.minRadius,this.maxRadius),this.theta=this._pinch.theta+Sd(this._pinch.angle,r)}}_up(e,t=!1){let n=this.pointers.get(e.pointerId);if(this.pointers.delete(e.pointerId),this.pointers.size===1&&(this._pinch=null,this.vTheta=this.vPhi=0),!n||t)return;let r=performance.now();r-this._lastMoveT>80&&(this.vTheta=0,this.vPhi=0);let i=n.moved<10&&r-n.t0<400&&this.pointers.size===0&&!this._wasMulti;if(this.pointers.size===0&&(this._wasMulti=!1),i){let e=this._lastTap;e&&r-e.t<320&&Math.hypot(e.x-n.x,e.y-n.y)<36?(this._lastTap=null,this.onDoubleTap&&this.onDoubleTap(n.x,n.y,n.el)):(this._lastTap={t:r,x:n.x,y:n.y},this.onTap&&this.onTap(n.x,n.y,n.el))}}get interacting(){return this.pointers.size>0}zoomBy(e){this.radiusGoal=rn.clamp(this.radiusGoal*e,this.minRadius,this.maxRadius)}setRadius(e,t=!1){this.radiusGoal=rn.clamp(e,this.minRadius,this.maxRadius),t&&(this.radius=this.radiusGoal)}get zoomFraction(){let e=Math.log(this.minRadius),t=Math.log(this.maxRadius);return rn.clamp((Math.log(this.radiusGoal)-e)/(t-e),0,1)}set zoomFraction(e){let t=Math.log(this.minRadius),n=Math.log(this.maxRadius);this.setRadius(Math.exp(t+(n-t)*e)),this._interacted()}follow(e){if(e){let t=e();this.followOffset.set(this.target.x-t[0],this.target.y-t[1],this.target.z-t[2])}this.followFn=e}flyTo({to:e,point:t=null,radius:n,theta:r=this.theta,phi:i=this.phi,duration:a=1.8,follow:o=!0,onDone:s=null}){let c=this.target.clone(),l=e?new J(...e()):new J(...t),u=c.distanceTo(l),d=rn.clamp(u/Math.max(this.radius,n,1)-.6,0,1.6)*.35;this.flight={t:0,duration:a,to:e,point:l,fromTarget:c,fromRadius:this.radius,toRadius:rn.clamp(n,this.minRadius,this.maxRadius),fromTheta:this.theta,dTheta:Sd(this.theta,r),fromPhi:this.phi,toPhi:i,arc:d,follow:o,onDone:s,interruptible:!0},this.followFn=null,this.vTheta=this.vPhi=0}_abortFlight(){let e=this.flight;this.flight=null,this.radiusGoal=this.radius,e.follow&&e.to&&this.follow(e.to),e.onDone&&e.onDone(!0)}get flying(){return!!this.flight}update(e){let t=this.flight;if(t){t.t+=e;let n=Math.min(1,t.t/t.duration),r=xd(n),i=t.to?this._tmp.set(...t.to()):t.point;this.target.lerpVectors(t.fromTarget,i,r);let a=Math.log(t.fromRadius)+(Math.log(t.toRadius)-Math.log(t.fromRadius))*r;this.radius=Math.exp(a)*(1+t.arc*Math.sin(Math.PI*r)),this.radiusGoal=this.radius,this.theta=t.fromTheta+t.dTheta*r,this.phi=t.fromPhi+(t.toPhi-t.fromPhi)*r,n>=1&&(this.flight=null,this.radius=this.radiusGoal=t.toRadius,t.follow&&t.to&&(this.followFn=t.to,this.followOffset.set(0,0,0)),t.onDone&&t.onDone(!1))}else{if(!this.interacting){let t=Math.exp(-e*3.5);this.theta+=this.vTheta*e,this.phi=rn.clamp(this.phi+this.vPhi*e,.03,Math.PI-.03),this.vTheta*=t,this.vPhi*=t;let n=(performance.now()-this.lastInteraction)/1e3;this.autoRotate&&n>30&&(this.theta+=e*.02*Math.min(1,(n-30)/6))}let t=Math.log(this.radius),n=Math.log(this.radiusGoal);if(this.radius=Math.exp(t+(n-t)*(1-Math.exp(-e*10))),this.followFn){let t=this.followFn();this.followOffset.multiplyScalar(Math.exp(-e*4)),this.target.set(t[0],t[1],t[2]).add(this.followOffset)}}let n=Math.sin(this.phi);this.camera.position.set(this.target.x+this.radius*n*Math.sin(this.theta),this.target.y+this.radius*Math.cos(this.phi),this.target.z+this.radius*n*Math.cos(this.theta)),this.camera.up.set(0,1,0),this.camera.lookAt(this.target)}},wd=new J,Td=new J,Ed=class{constructor(e,t){this.container=e,this.items=t.map(t=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`label ${t.kind}`,n.dataset.id=t.id,n.innerHTML=`<i style="--c:${t.color}"></i><span>${t.name}</span>`,n.setAttribute(`aria-label`,`Focus ${t.name}`),e.appendChild(n),{body:t,el:n,x:0,y:0,w:0,h:0,shown:!1,measured:!1,sx:-1e4,sy:-1e4}}),this.enabled=!0,this.screen=new Map}project(e,t,n,r=0){let i=n/(2*Math.tan(rn.degToRad(e.fov)/2))/(e.zoom||1);Td.copy(e.position);for(let a of this.items){let o=a.body;wd.set(o.pos[0],o.pos[1],o.pos[2]);let s=wd.distanceTo(Td);wd.project(e);let c=wd.z<1&&wd.z>-1,l=(wd.x*.5+.5)*t,u=(-wd.y*.5+.5)*n+r,d=o.radius*i/Math.max(s,1e-6),f=this.screen.get(o.id);f||this.screen.set(o.id,f={}),f.x=l,f.y=u,f.r=d,f.depth=s,f.visible=c,f.body=o}return this.screen}_occluded(e){for(let t of this.screen.values())if(!(t===e||!t.visible||t.depth>=e.depth)&&!(t.r<3)&&Math.hypot(t.x-e.x,t.y-e.y)<t.r*.98)return!0;return!1}update({width:e,height:t,top:n=0,bottom:r=t,focusId:i,eligible:a}){let o=[],s=[...this.items].sort((e,t)=>this._priority(t,i)-this._priority(e,i));for(let c of s){let s=this.screen.get(c.body.id),l=this.enabled&&s&&s.visible&&a(c.body,s);l&&(s.x<-40||s.x>e+40||s.y<n-4||s.y>r-14)&&(l=!1),l&&this._occluded(s)&&(l=!1);let u=0,d=0;if(l){c.measured||(c.w=c.el.offsetWidth||60,c.h=c.el.offsetHeight||18,c.measured=!0),u=s.x-c.w/2,d=s.y+Math.max(5,Math.min(s.r,t*.4))+4;let e={x0:u-2,y0:d-1,x1:u+c.w+2,y1:d+c.h+1};for(let t of o)if(e.x0<t.x1&&e.x1>t.x0&&e.y0<t.y1&&e.y1>t.y0){l=!1;break}l&&o.push(e)}l&&(Math.abs(u-c.sx)>.3||Math.abs(d-c.sy)>.3)&&(c.el.style.transform=`translate3d(${u.toFixed(1)}px, ${d.toFixed(1)}px, 0)`,c.sx=u,c.sy=d),l!==c.shown&&(c.el.classList.toggle(`on`,l),c.shown=l),c.el.classList.toggle(`focus`,c.body.id===i)}}_priority(e,t){var n,r;let i=e.body;return i.id===t?1e3:i.kind===`star`?900:i.kind===`planet`?500+i.radius:i.kind===`dwarf`?400:t&&(((n=i.parent)==null?void 0:n.id)===t||((r=i.parent)==null?void 0:r.id)===this._parentOf(t))?300+i.radius:100+i.radius}_parentOf(e){var t;let n=this.items.find(t=>t.body.id===e);return n==null||(t=n.body.parent)==null?void 0:t.id}},Dd=class{constructor(e,{vertical:t=!1,value:n=.5,detents:r=[],snap:i=.014,onInput:a=null,format:o=null}={}){this.el=e,this.vertical=t,this.detents=r,this.snap=i,this.onInput=a,this.format=o,e.classList.add(`slider`,t?`v`:`h`),e.setAttribute(`role`,`slider`),e.setAttribute(`tabindex`,`0`),e.setAttribute(`aria-orientation`,t?`vertical`:`horizontal`),e.setAttribute(`aria-valuemin`,`0`),e.setAttribute(`aria-valuemax`,`100`),e.innerHTML=`<div class="track"><div class="fill"></div></div><div class="thumb"></div>`;for(let n of r){let r=document.createElement(`span`);r.className=`tick`,r.style[t?`bottom`:`left`]=`${n*100}%`,e.querySelector(`.track`).appendChild(r)}this.fill=e.querySelector(`.fill`),this.thumb=e.querySelector(`.thumb`),this._value=-1,this.value=n,this._bind()}_bind(){let e=this.el,t=null,n=t=>{let n=e.getBoundingClientRect(),r=this.vertical?1-(t.clientY-n.top-10)/Math.max(1,n.height-20):(t.clientX-n.left-10)/Math.max(1,n.width-20);return Math.min(1,Math.max(0,r))};e.addEventListener(`pointerdown`,r=>{var i;r.preventDefault(),r.stopPropagation(),t=r.pointerId,(i=e.setPointerCapture)==null||i.call(e,r.pointerId),e.classList.add(`active`),this._set(n(r),!0)}),e.addEventListener(`pointermove`,e=>{e.pointerId===t&&this._set(n(e),!0)});let r=n=>{n.pointerId===t&&(t=null,e.classList.remove(`active`))};e.addEventListener(`pointerup`,r),e.addEventListener(`pointercancel`,r),e.addEventListener(`keydown`,e=>{let t=e.shiftKey?.1:.02,n={ArrowRight:t,ArrowUp:t,ArrowLeft:-t,ArrowDown:-t,PageUp:.1,PageDown:-.1};if(e.key in n)this._set(this._value+n[e.key],!0,!1);else if(e.key===`Home`)this._set(0,!0,!1);else if(e.key===`End`)this._set(1,!0,!1);else return;e.preventDefault(),e.stopPropagation()})}_set(e,t,n=!0){if(e=Math.min(1,Math.max(0,e)),n){for(let t of this.detents)if(Math.abs(e-t)<this.snap){e=t;break}}e!==this._value&&(this.value=e,t&&this.onInput&&this.onInput(e))}get value(){return this._value}set value(e){if(e=Math.min(1,Math.max(0,e)),Math.abs(e-this._value)<1e-5)return;this._value=e;let t=`${e*100}%`;this.vertical?(this.fill.style.height=t,this.thumb.style.bottom=`calc(10px + (100% - 20px) * ${e})`):(this.fill.style.width=t,this.thumb.style.left=`calc(10px + (100% - 20px) * ${e})`),this.el.setAttribute(`aria-valuenow`,String(Math.round(e*100))),this.format&&this.el.setAttribute(`aria-valuetext`,this.format(e))}},Od=`−`;function kd(e,t){return t?Od+e:e}function Ad(e,t=0){let n=e<0;return kd(Math.abs(e).toLocaleString(`en-US`,{minimumFractionDigits:t,maximumFractionDigits:t}),n)}function jd(e,t=3){if(e===0)return`0`;let n=e<0,r=Math.abs(e),i=Math.max(0,t-1-Math.floor(Math.log10(r)));return kd(r.toLocaleString(`en-US`,{minimumFractionDigits:Math.min(i,6),maximumFractionDigits:Math.min(i,6)}),n)}var Md=e=>String(Number(e.toPrecision(2)));function Nd(e){let t=e*86400;if(t<1.5)return`Real time`;if(t<59.5)return`${Math.round(t)}× real time`;if(t<3570)return`${Md(t/60)} min/s`;if(t<85680)return`${Md(t/3600)} h/s`;let n=e;return n<1.95?`${Md(n)} day/s`:n<61?`${Md(n)} days/s`:n<362?`${Md(n/30.44)} mo/s`:`${Md(n/365.25)} yr/s`}function Pd(e){let t=e<0,n=Math.abs(e),r;if(n<48){let e=Math.floor(n),t=Math.round((n-e)*60);r=t===60?`${e+1} h`:`${e} h ${t} m`}else r=`${jd(n/24,3)} days`;return t?`${r} (retrograde)`:r}function Fd(e){return e<2?`${jd(e*24,3)} hours`:e<1e3?`${jd(e,3)} days`:`${jd(e/365.25,3)} years`}function Id(e){return`${Ad(e)} °C`}function Ld(e){return e===1?`1 Earth`:e>=1e3?`${Ad(e)} Earths`:`${jd(e,3)} Earths`}function Rd(e){return e<100?`${jd(e,3)} km`:`${Ad(e)} km`}function zd(e){return`${jd(e,3)} m/s²`}function Bd(e){let t=e*Ll,n=t>=1e9?`${jd(t/1e9,3)} B km`:t>=1e6?`${jd(t/1e6,3)} M km`:`${Ad(t)} km`;return`${jd(e,e<10?3:4)} AU · ${n}`}function Vd(e){let t=e*Ll/Rl;if(t<60)return`${jd(t,2)} s`;if(t<3600){let e=Math.floor(t/60);return`${e} min ${Math.round(t-e*60)} s`}let n=Math.floor(t/3600);return`${n} h ${Math.round((t-n*3600)/60)} min`}function Hd(e){return`${jd(e,3)} km/s`}var Ud=[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`];function Wd(e,t){let n=new Date(e);if(isNaN(n.getTime()))return`—`;let r=n.getFullYear(),i=r<=0?`${1-r} BCE`:String(r),a=`${n.getDate()} ${Ud[n.getMonth()]} ${i}`;return t?`${a} · ${String(n.getHours()).padStart(2,`0`)}:${String(n.getMinutes()).padStart(2,`0`)}`:a}var Gd=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]);function Kd(e){let t=e.def.stats||{},n=[];return t.radiusKm&&n.push([`Radius`,Rd(t.radiusKm)]),t.massEarth&&n.push([`Mass`,Ld(t.massEarth)]),t.gravity&&n.push([`Gravity`,zd(t.gravity)]),e.kind===`moon`?(n.push([`Orbit`,Fd(t.periodDays)]),n.push([`From `+e.parent.name,`${Ad(t.distanceKm)} km`]),t.tempC!=null&&n.push([`Mean temp.`,Id(t.tempC)]),n.push([`Rotation`,`Tidally locked`,!0])):e.kind===`star`?(n.push([`Rotation`,Pd(t.dayHours)]),n.push([`Surface`,Id(t.tempC)]),n.push([`Axial tilt`,`${t.tilt}°`])):(t.dayHours&&n.push([`Day`,Pd(t.dayHours)]),e.periodDays&&n.push([`Year`,Fd(e.periodDays)]),t.moons!=null&&n.push([`Moons`,String(t.moons)]),t.tilt!=null&&n.push([`Axial tilt`,`${t.tilt}°`,!0]),t.tempC!=null&&n.push([`Mean temp.`,Id(t.tempC),!0])),n}var qd=class{constructor(e,{onCollapse:t,onExpand:n,onClose:r}){this.root=e,this.body=null,this.expanded=!1,this.factIndex=0,this.onCollapse=t,this.onExpand=n,e.innerHTML=`
      <header class="info-head">
        <span class="swatch"></span>
        <div class="titles"><h2></h2><p class="sub"></p></div>
        <button type="button" class="mini" data-act="more" aria-label="More details" aria-expanded="false">
          <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <button type="button" class="mini" data-act="close" aria-label="Hide panel">
          <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </header>
      <div class="live"></div>
      <dl class="stats"></dl>
      <dl class="stats extra"></dl>
      <p class="fact" role="button" tabindex="0" aria-label="Next fact"></p>`,this.el={swatch:e.querySelector(`.swatch`),title:e.querySelector(`h2`),sub:e.querySelector(`.sub`),live:e.querySelector(`.live`),stats:e.querySelector(`.stats`),extra:e.querySelector(`.extra`),fact:e.querySelector(`.fact`),more:e.querySelector(`[data-act=more]`)},e.querySelector(`[data-act=close]`).addEventListener(`click`,()=>r&&r()),this.el.more.addEventListener(`click`,()=>this.setExpanded(!this.expanded)),e.querySelector(`.info-head .titles`).addEventListener(`click`,()=>this.setExpanded(!this.expanded));let i=()=>{this.expanded||this._showFact(this.factIndex+1)};this.el.fact.addEventListener(`click`,i),this.el.fact.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),i())}),this._factTimer=setInterval(()=>{this.body&&!this.expanded&&!document.hidden&&this._showFact(this.factIndex+1)},9e3)}setExpanded(e){this.expanded=e,this.root.classList.toggle(`expanded`,e),this.el.more.setAttribute(`aria-expanded`,String(e)),this.el.more.setAttribute(`aria-label`,e?`Fewer details`:`More details`),this._renderFacts(),e&&this.onExpand&&this.onExpand(),!e&&this.onCollapse&&this.onCollapse()}show(e){this.body=e;let t=e.def;this.el.swatch.style.setProperty(`--c`,e.color),this.el.title.textContent=e.name,this.el.sub.textContent=t.summary||(e.parent?`Moon of ${e.parent.name}`:``),this.el.stats.innerHTML=Kd(e).map(([e,t,n])=>`<div${n?` class="x"`:``}><dt>${Gd(e)}</dt><dd>${Gd(t)}</dd></div>`).join(``),this.el.extra.innerHTML=(t.extra||[]).map(([e,t])=>`<div class="wide"><dt>${Gd(e)}</dt><dd>${Gd(t)}</dd></div>`).join(``),this.factIndex=0,this._renderFacts(),this._liveKey=``}_renderFacts(){let e=this.body&&this.body.def.facts||[];this.expanded?this.el.fact.innerHTML=e.map(e=>`<span>${Gd(e)}</span>`).join(``):this._showFact(this.factIndex)}_showFact(e){let t=this.body&&this.body.def.facts||[];if(!t.length){this.el.fact.textContent=``;return}if(this.expanded)return;this.factIndex=(e%t.length+t.length)%t.length;let n=this.el.fact;n.classList.remove(`swap`),n.offsetWidth,n.classList.add(`swap`),n.innerHTML=`<span>${Gd(t[this.factIndex])}</span>${t.length>1?`<em>${this.factIndex+1}/${t.length}</em>`:``}`}updateLive(e){let t=this.body;if(!t)return;let n=[],r=e.get(`earth`);if(t.kind===`star`)n.push([`From Earth`,Bd(e.distanceAU(t,r))]),n.push([`Light to Earth`,Vd(e.distanceAU(t,r))]);else{var i;let a=t.sunDistanceAU;if(n.push([`From Sun`,Bd(a)]),n.push([t.parent?`Speed round ${t.parent.name}`:`Orbital speed`,Hd(t.orbitalSpeed)]),t.id!==`earth`&&((i=t.parent)==null?void 0:i.id)!==`earth`){let i=e.distanceAU(t,r);n.push([`From Earth`,Bd(i),!0]),n.push([`Light time from Earth`,Vd(i),!0])}else t.id===`earth`&&n.push([`Sunlight takes`,Vd(a),!0])}let a=n.map(([e,t,n])=>`<div${n?` class="x"`:``}><dt>${Gd(e)}</dt><dd>${Gd(t)}</dd></div>`).join(``);a!==this._liveKey&&(this.el.live.innerHTML=a,this._liveKey=a)}},Jd=e=>document.querySelector(e),Yd=class{constructor({bodies:e,actions:t,speedDetents:n}){this.actions=t,this.hud=Jd(`#hud`),this.loader=Jd(`#loader`),this.toastEl=Jd(`#toast`),this.dateEl=Jd(`#date`),this.pausedTag=Jd(`#paused-tag`),this.speedOut=Jd(`#speed-out`),this.playBtn=Jd(`#btn-play`),this.reverseBtn=Jd(`#btn-reverse`),this.infoEl=Jd(`#info`),this.infoPill=Jd(`#info-pill`),this.trailRail=Jd(`#trail-len`),this.installBtn=document.querySelector(`[data-act=install]`),this.scaleBtn=document.querySelector(`[data-act=scale]`),this.toggleBtns=new Map([...document.querySelectorAll(`[data-toggle]`)].map(e=>[e.dataset.toggle,e])),this.speed=new Dd(Jd(`#speed-slider`),{detents:n,onInput:e=>t.setSpeed(e)}),this.zoom=new Dd(Jd(`#zoom-slider`),{vertical:!0,onInput:e=>t.setZoom(1-e),format:e=>`${Math.round(e*100)} %`}),this.trail=new Dd(Jd(`#trail-slider`),{vertical:!0,onInput:e=>t.setTrailLength(e),format:e=>`${Math.round(e*100)} %`}),this.playBtn.addEventListener(`click`,()=>t.togglePause()),this.reverseBtn.addEventListener(`click`,()=>t.toggleReverse());for(let[e,n]of this.toggleBtns)n.addEventListener(`click`,()=>t.toggle(e));this.scaleBtn.addEventListener(`click`,()=>t.toggleScale()),document.querySelector(`[data-act=now]`).addEventListener(`click`,()=>t.now()),document.querySelector(`[data-act=home]`).addEventListener(`click`,()=>t.home()),this.installBtn.addEventListener(`click`,()=>t.install()),this.infoPill.addEventListener(`click`,()=>t.setInfoOpen(!0)),this.info=new qd(this.infoEl,{onClose:()=>t.setInfoOpen(!1),onExpand:()=>t.layoutChanged(),onCollapse:()=>t.layoutChanged()}),this._buildChips(e),this._toastTimer=0}_buildChips(e){let t=Jd(`#chips`);this.chips=new Map;let n=[];for(let t of e)if(t.kind!==`moon`){n.push(t);for(let e of t.children)n.push(e)}for(let e of n){let n=document.createElement(`button`);n.type=`button`,n.className=`chip ${e.kind}`,n.style.setProperty(`--c`,e.color),n.innerHTML=`<i></i>${e.name}`,n.setAttribute(`aria-label`,`Go to ${e.name}`),n.addEventListener(`click`,()=>this.actions.focus(e.id)),t.appendChild(n),this.chips.set(e.id,{el:n,body:e})}this.chipNav=t}setChipFocus(e){let t=null;for(let{body:n}of this.chips.values())n.id===e&&(t=n.parent?n.parent.id:n.id);for(let{el:n,body:r}of this.chips.values())n.classList.toggle(`active`,r.id===e),r.kind===`moon`&&n.classList.toggle(`show`,!!e&&r.parent.id===t);let n=e&&this.chips.get(e);n&&requestAnimationFrame(()=>{let e=n.el,t=this.chipNav,r=e.offsetLeft-t.clientWidth/2+e.offsetWidth/2;t.scrollTo({left:Math.max(0,r),behavior:`smooth`})})}reflect(e){this.playBtn.classList.toggle(`paused`,e.paused),this.playBtn.setAttribute(`aria-label`,e.paused?`Play`:`Pause`),this.pausedTag.hidden=!e.paused,this.reverseBtn.classList.toggle(`on`,e.reverse),this.reverseBtn.setAttribute(`aria-pressed`,String(e.reverse));for(let[t,n]of this.toggleBtns)n.classList.toggle(`on`,!!e[t]),n.setAttribute(`aria-pressed`,String(!!e[t]));this.scaleBtn.classList.toggle(`on`,e.trueScale),this.scaleBtn.setAttribute(`aria-pressed`,String(e.trueScale)),this.scaleBtn.querySelector(`span`).textContent=e.trueScale?`True`:`Compact`,this.scaleBtn.setAttribute(`aria-label`,e.trueScale?`Distances: true scale`:`Distances: compact`),this.trailRail.classList.toggle(`off`,!e.trails),this.speed.value=e.speedT,this.trail.value=e.trailT,this.speedOut.textContent=(e.reverse?`−`:``)+Nd(e.speedDays),this.speed.el.setAttribute(`aria-valuetext`,this.speedOut.textContent)}setDate(e,t){let n=Wd(e,t);n!==this._date&&(this.dateEl.textContent=n,this._date=n)}setZoom(e){this.zoom.el.classList.contains(`active`)||(this.zoom.value=1-e)}showInfo(e,t){e&&this.info.show(e),this._infoBody=e,this.infoEl.hidden=!(e&&t),this.infoPill.hidden=!(e&&!t),e&&(this.infoPill.querySelector(`span`).textContent=e.name,this.infoPill.style.setProperty(`--c`,e.color))}freeArea(e,t){let n=0,r=0;for(let t of[document.getElementById(`clock`),this.infoEl,this.infoPill]){if(t.hidden||this.hud.classList.contains(`hidden`))continue;let i=t.getBoundingClientRect();i.width!==0&&(t===this.infoEl&&i.width<e*.5?r=Math.max(r,i.right):n=Math.max(n,i.bottom))}let i=t;if(!this.hud.classList.contains(`hidden`)){let e=document.getElementById(`bottom`).getBoundingClientRect();i=Math.min(i,e.top)}return{top:n,bottom:i,left:r,right:e}}toast(e,t=2e3){let n=this.toastEl;n.textContent=e,n.classList.add(`show`),clearTimeout(this._toastTimer),this._toastTimer=setTimeout(()=>n.classList.remove(`show`),t)}setLoading(e,t){let n=this.loader.querySelector(`.bar div`);n.style.width=`${Math.round(e*100)}%`,this.loader.setAttribute(`aria-valuenow`,String(Math.round(e*100))),t&&(document.getElementById(`loader-msg`).textContent=t)}hideLoader(){this.loader.classList.add(`done`)}showLoader(e){this.loader.classList.remove(`done`),this.setLoading(0,e)}setInstallable(e){this.installBtn.hidden=!e}setHudVisible(e){this.hud.classList.toggle(`hidden`,!e)}get hudVisible(){return!this.hud.classList.contains(`hidden`)}},Xd=Math.log10(1/86400),Zd=Math.log10(365.25),Qd=e=>10**(Xd+(Zd-Xd)*e),$d=e=>(Math.log10(e)-Xd)/(Zd-Xd),ef=[1/86400,1/1440,1/24,1,7,30.44,365.25].map($d),tf=Il-1095750,nf=Il+1095750,rf=140,af=360,of=128,sf=`planet3d:prefs:v1`,cf=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,lf=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r));function uf(){try{return JSON.parse(localStorage.getItem(sf))||{}}catch{return{}}}var df=class{constructor({canvas:e,stage:t,labels:n}){this.canvas=e,this.stage=t;let r=uf();this.state={paused:!1,reverse:!1,speedT:r.speedT??$d(2),speedDays:2,trails:r.trails??!0,orbits:r.orbits??!0,labels:r.labels??!0,belts:r.belts??!0,trueScale:r.trueScale??!1,trailT:r.trailT??.42,focus:null,infoOpen:r.infoOpen??!0},this.state.speedDays=Qd(this.state.speedT),this.system=new du,this.jd=Gl(),this.blend=+!!this.state.trueScale,this.system.initSpin(this.jd),this.system.update(this.jd,this.blend),this._initRenderer(),this._initScene(),this.labels=new Ed(n,this.system.bodies),this.labels.enabled=this.state.labels,this.rig=new Cd(this.camera,t),this.rig.onTap=(e,t,n)=>this._onTap(e,t,n),this.rig.onDoubleTap=(e,t,n)=>this._onDoubleTap(e,t,n),this.ui=new Yd({bodies:[this.system.sun,...this.system.planets],actions:this._actions(),speedDetents:ef}),this.ui.reflect(this.state),this.viewOffset={x:0,y:0},this.timeAnim=null,this.blendAnim=null,this._lastOrbitJd=-1/0,this._lastOrbitBlend=-1,this._liveTimer=0,this._frameTimes=[],this._goodWindows=0,this._clock=0,this._last=performance.now(),this.ready=!1,this.rig.theta=-.9,this.rig.phi=.55,this.rig.setRadius(this._homeRadius()*3.2,!0),this.rig.minRadius=3,this.rig.maxRadius=this._maxRadius(),this._bindGlobal(),this._resize()}_initRenderer(){let e=new Nl({canvas:this.canvas,antialias:!0,alpha:!1,powerPreference:`high-performance`,preserveDrawingBuffer:!1});e.setClearColor(131849,1),e.toneMapping=4,e.toneMappingExposure=1.05,e.outputColorSpace=ft,this.renderer=e,this.maxDpr=Math.min(window.devicePixelRatio||1,3),this.dpr=Math.min(this.maxDpr,2);let t=e.getContext(),n=t.getParameter(t.MAX_TEXTURE_SIZE),r=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;this.mobile=r,this.baker=new vu(e,{maxSize:Math.min(n,2048),anisotropy:Math.min(8,e.capabilities.getMaxAnisotropy())}),this.baker.pixelBudget=r?1<<18:1<<20,this.skySize=Math.min(n,r?2048:4096)}_initScene(){let e=new lr;this.scene=e,this.camera=new ro(50,1,.05,3e4),this.skyGroup=new tr,this.sky=ud(this.baker,9e3,this.skySize),this.stars=ld(8500),this.skyGroup.add(this.sky,this.stars),e.add(this.skyGroup);let t=new _a(1,96,64);this.sunView=new ed(this.system.sun,t),e.add(this.sunView.group),this.views=new Map;for(let n of[...this.system.planets,...this.system.moons]){let r=new td(n,{baker:this.baker,sphereGeo:t});this.views.set(n.id,r),e.add(r.group)}for(let e of this.system.planets){let t=this.views.get(e.id),n=[...e.children].sort((e,t)=>t.radius-e.radius);t.setOccluders(n);for(let t of e.children)this.views.get(t.id).setOccluders([e],e.id===`earth`?[.9,.25,.08]:[0,0,0])}this.orbitLines=new Map,this.trailLines=new Map,this.orbitBuf=new Float32Array(af*3),this.trailBuf=new Float32Array(420),this.lineGroup=new tr,e.add(this.lineGroup);for(let e of this.system.planets){let t=new pd(af,{color:e.color,width:1.1,opacity:.2});t.renderOrder=4;let n=new pd(rf,{color:e.color,width:2.6,opacity:.95,fade:1,taper:.12});n.renderOrder=5,this.orbitLines.set(e.id,t),this.trailLines.set(e.id,n),this.lineGroup.add(t,n)}this.moonOrbits=new Map;let n=new Float32Array(384);for(let e of this.system.moons){let t=new pd(of,{color:e.color,width:1,opacity:0});this.system.moonOrbitPoints(e,of,n),t.setPoints(n,of,!0),t.renderOrder=4,t.visible=!1,this.moonOrbits.set(e.id,t),this.lineGroup.add(t)}this.belts=vd(this.system.get(`jupiter`).def.orbit.base[3]),this.belts.renderOrder=3,e.add(this.belts);let r=[...this.system.planets,...this.system.moons];this.beaconBodies=r;let i=new ri,a=new Float32Array(r.length*3),o=new Float32Array(r.length*3),s=new Float32Array(r.length),c=new Float32Array(r.length);r.forEach((e,t)=>{let n=new Z(e.color);o.set([n.r,n.g,n.b],t*3),s[t]=e.radius,c[t]=e.kind===`moon`?0:1}),i.setAttribute(`position`,new Hr(a,3).setUsage(vt)),i.setAttribute(`aColor`,new Hr(o,3)),i.setAttribute(`aRadius`,new Hr(s,1)),i.setAttribute(`aVisible`,new Hr(c,1).setUsage(vt)),this.beacons=new ca(i,Lu()),this.beacons.frustumCulled=!1,this.beacons.renderOrder=6,e.add(this.beacons),this._applyVisibility()}_bindGlobal(){var e;window.addEventListener(`resize`,()=>this._resize()),(e=window.visualViewport)==null||e.addEventListener(`resize`,()=>this._resize()),window.addEventListener(`orientationchange`,()=>setTimeout(()=>this._resize(),250)),window.addEventListener(`keydown`,e=>this._onKey(e)),document.addEventListener(`visibilitychange`,()=>{this._last=performance.now(),document.hidden||this._resize()}),this.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.contextLost=!0}),this.canvas.addEventListener(`webglcontextrestored`,()=>{this.contextLost=!1,this.ready=!1,this.baker.rebakeAll(),this.ui.showLoader(`Restoring the view…`)})}_resize(){let e=window.innerWidth,t=window.innerHeight;this.width=e,this.height=t,this.renderer.setPixelRatio(this.dpr),this.renderer.setSize(e,t,!1);let n=e/t,r=n>=1?38:rn.radToDeg(2*Math.atan(Math.tan(rn.degToRad(19))/n));r=Math.min(r,70),this.camera.fov=r,this.camera.aspect=n,this._applyViewOffset(),this.camera.updateProjectionMatrix(),this._layoutDirty=!0}_applyViewOffset(){let{x:e,y:t}=this.viewOffset;Math.abs(e)<.5&&Math.abs(t)<.5?this.camera.clearViewOffset():this.camera.setViewOffset(this.width,this.height,-e,-t,this.width,this.height)}_actions(){return{togglePause:()=>this.setPaused(!this.state.paused),toggleReverse:()=>{this.state.reverse=!this.state.reverse,this.ui.toast(this.state.reverse?`Time runs backwards`:`Time runs forwards`),this._changed()},setSpeed:e=>{this.state.speedT=e,this.state.speedDays=Qd(e),this._changed(!1)},setZoom:e=>{this.rig.zoomFraction=e},setTrailLength:e=>{this.state.trailT=e,this._changed(!1)},toggle:e=>{this.state[e]=!this.state[e],this.ui.toast(`${{trails:`Trails`,orbits:`Orbits`,labels:`Labels`,belts:`Asteroid & Kuiper belts`}[e]} ${this.state[e]?`on`:`off`}`,1300),this._applyVisibility(),this._changed()},toggleScale:()=>this.setTrueScale(!this.state.trueScale),now:()=>this.goToNow(),home:()=>this.goHome(),focus:e=>this.focus(e),install:()=>this.onInstall&&this.onInstall(),setInfoOpen:e=>{this.state.infoOpen=e,this.state.focus&&this.ui.showInfo(this.system.get(this.state.focus),e),this._layoutDirty=!0,this._savePrefs()},layoutChanged:()=>{this._layoutDirty=!0}}}_changed(e=!0){this.ui.reflect(this.state),e?this._savePrefs():(clearTimeout(this._saveTimer),this._saveTimer=setTimeout(()=>this._savePrefs(),400))}_savePrefs(){let e=this.state;try{localStorage.setItem(sf,JSON.stringify({speedT:e.speedT,trails:e.trails,orbits:e.orbits,labels:e.labels,belts:e.belts,trueScale:e.trueScale,trailT:e.trailT,infoOpen:e.infoOpen}))}catch{}}_applyVisibility(){let e=this.state;for(let t of this.trailLines.values())t.visible=e.trails;for(let t of this.orbitLines.values())t.visible=e.orbits;this.belts.visible=e.belts,this.labels&&(this.labels.enabled=e.labels)}setPaused(e){this.state.paused=e,this.timeAnim=null,this._changed(!1)}setTrueScale(e){if(this.state.trueScale=e,this.blendAnim={from:this.blend,to:+!!e,t:0,dur:1.8},this.ui.toast(e?`True distances (sizes still enlarged)`:`Compact distances`,2200),this.rig.maxRadius=this._maxRadius(),!this.state.focus){let t=this._homeRadius(+!!e);this.rig.flyTo({point:[0,0,0],radius:t,phi:this.rig.phi,duration:1.8,follow:!1})}this._changed()}goToNow(){let e=Gl(),t=Math.abs(e-this.jd);if(t<1/1440){this.ui.toast(`Already showing now`);return}let n=Math.min(2.6,.9+.35*Math.log10(1+t));this.timeAnim={from:this.jd,to:e,t:0,dur:n},this.ui.toast(`Back to the present`,1500)}goHome(){this.state.focus=null,this.ui.showInfo(null,!1),this.ui.setChipFocus(null),this.rig.minRadius=3,this.rig.flyTo({point:[0,0,0],radius:this._homeRadius(),phi:.98,theta:this.rig.theta,duration:2,follow:!1}),this._layoutDirty=!0}focus(e){let t=this.system.get(e);if(!t)return;let n=this.state.focus===e;this.state.focus=e,this.ui.showInfo(t,this.state.infoOpen),this.ui.info.updateLive(this.system),this._liveTimer=.25,this.ui.setChipFocus(e),this._layoutDirty=!0,n&&!this.rig.flying&&(this.state.infoOpen||this._actions().setInfoOpen(!0));let r=t.radius,i=t.def.rings&&t.def.rings.opacity>.3?t.def.rings.outer*r:r,a=this.ui.freeArea(this.width,this.height),o=Math.max(.25,(a.bottom-a.top)/this.height),s=Math.max(.25,(a.right-a.left-90)/this.width),c=Math.atan(Math.tan(rn.degToRad(this.camera.fov)/2)*o),l=Math.atan(Math.tan(rn.degToRad(this._hFov())/2)*s),u=Math.min(c,l),d=t.kind===`star`?.6:.72,f=Math.max(r*1.6,i/Math.sin(u*d));this.rig.minRadius=r*1.25;let p=this.rig.theta;if(t.kind!==`star`){let e=Math.atan2(-t.pos[0],-t.pos[2]);p=e+.75,Math.abs(Kl(p-this.rig.theta))>2.4&&(p=e-.75)}let m=rn.clamp(this.rig.phi,1.12,1.42);t.def.rings&&t.def.rings.opacity>.3&&(m=this._ringFriendlyPhi(t,p,m));let h=Math.hypot(this.rig.target.x-t.pos[0],this.rig.target.y-t.pos[1],this.rig.target.z-t.pos[2]),g=Math.min(2.8,1.3+.45*Math.log10(1+h/Math.max(1,f)));this.rig.flyTo({to:()=>t.pos,radius:n?Math.min(this.rig.radius,f*1.4):f,theta:p,phi:m,duration:n?1:g})}_ringFriendlyPhi(e,t,n){let r=e.pole,i=Math.sin(rn.degToRad(24)),a=Math.hypot(...e.pos)||1,o=-(e.pos[0]*r[0]+e.pos[1]*r[1]+e.pos[2]*r[2])/a,s=n,c=1/0;for(let e=.3;e<=Math.PI-.3;e+=.02){let a=Math.sin(e),l=a*Math.sin(t)*r[0]+Math.cos(e)*r[1]+a*Math.cos(t)*r[2];if(Math.abs(l)<i)continue;let u=Math.abs(o)<.02||Math.sign(l)===Math.sign(o),d=Math.abs(e-n)+(u?0:.6);d<c&&(c=d,s=e)}return s}settle(){this.rig.flight&&(this.rig.flight.t=this.rig.flight.duration,this.rig.update(0)),this.timeAnim&&(this.timeAnim.t=this.timeAnim.dur),this.blendAnim&&(this.blendAnim.t=this.blendAnim.dur),this.viewOffset.x=this.viewOffset.y=0,this._layoutDirty=!0}_hFov(){let e=rn.degToRad(this.camera.fov);return rn.radToDeg(2*Math.atan(Math.tan(e/2)*this.camera.aspect))}_homeRadius(e=this.blend){let t=9.6,n=30*Math.sqrt(t)*(1-e)+30*t*e,r=rn.degToRad(Math.min(this.camera.fov||50,this._hFov()||50));return n*1.06/Math.tan(r/2)}_maxRadius(){return this.state.trueScale?7e3:2600}_onTap(e,t,n){let r=n&&n.closest&&n.closest(`.label`);if(r){this.focus(r.dataset.id);return}let i=this._pick(e,t);i&&this.focus(i.id)}_onDoubleTap(e,t,n){if(n&&n.closest&&n.closest(`.label`)||this._pick(e,t))return;let r=!this.ui.hudVisible;this.ui.setHudVisible(r),r||setTimeout(()=>this.ui.toast(`Double-tap to show the controls`,1800),50),this._layoutDirty=!0}_moonEligible(e,t){let n=this.state.focus;if(!n)return!1;let r=this.system.get(n);if(r.id===e.parent.id||r.parent===e.parent||r.id===e.id)return!0;let i=this.labels.screen.get(e.parent.id);return i&&Math.hypot(i.x-t.x,i.y-t.y)>60&&t.depth<e.parent.radius*60}_pick(e,t){let n=null,r=1/0;for(let i of this.labels.screen.values()){if(!i.visible)continue;let a=i.body;if(a.kind===`moon`&&!this._moonEligible(a,i))continue;let o=Math.hypot(i.x-e,i.y-t),s=Math.max(i.r+10,24);if(o>s)continue;let c=o/s+(o<i.r?-1:0)+i.depth*1e-6;c<r&&(r=c,n=a)}return n}_onKey(e){if(e.target&&(e.target.closest(`.slider`)||e.target.tagName===`INPUT`))return;let t=this._actions(),n=e.key;if(n===` `)t.togglePause();else if(n===`r`||n===`R`)t.toggleReverse();else if(n===`t`||n===`T`)t.toggle(`trails`);else if(n===`o`||n===`O`)t.toggle(`orbits`);else if(n===`l`||n===`L`)t.toggle(`labels`);else if(n===`b`||n===`B`)t.toggle(`belts`);else if(n===`s`||n===`S`)t.toggleScale();else if(n===`n`||n===`N`)t.now();else if(n===`h`||n===`H`||n===`Escape`)t.home();else if(n===`+`||n===`=`)this.rig.zoomBy(.8);else if(n===`-`||n===`_`)this.rig.zoomBy(1.25);else if(n===`ArrowRight`||n===`ArrowLeft`){let e=Math.min(1,Math.max(0,this.state.speedT+(n===`ArrowRight`?.03:-.03)));t.setSpeed(e),this.ui.reflect(this.state)}else if(/^[0-9]$/.test(n))t.focus([`sun`,`mercury`,`venus`,`earth`,`mars`,`jupiter`,`saturn`,`uranus`,`neptune`,`pluto`][Number(n)]);else return;e.preventDefault()}start(){let e=()=>{requestAnimationFrame(e),this._frame()};requestAnimationFrame(e)}_frame(){let e=performance.now(),t=(e-this._last)/1e3;if(this._last=e,this.contextLost)return;t=Math.min(Math.max(t,0),.1),this._clock+=t,this.ready||(this.baker.step(),this.ui.setLoading(this.baker.progress,this.baker.progress<.5?`Forming planets…`:`Lighting the Sun…`),this.baker.pending||this._onReady()),this._advanceTime(t),this._advanceBlend(t);let n=this.system.jd;if(this.system.update(this.jd,this.blend),this.system.advanceSpin(this.jd-n,t),this._layoutDirty?this._updateFraming(t,!0):this._updateFraming(t,!1),this.rig.update(t),this._updateCameraPlanes(),this._updateScene(t),this.camera.updateMatrixWorld(),this._updateLabels(),this._liveTimer-=t,this._liveTimer<=0){this._liveTimer=.25,this.ui.info.updateLive(this.system);let e=this.state.speedDays<1/24||this.state.paused;this.ui.setDate(Wl(this.jd),e)}this.ui.setZoom(this.rig.zoomFraction),this.renderer.render(this.scene,this.camera),this._adaptQuality(t)}_onReady(){this.ready=!0,this.ui.hideLoader(),this._introDone||(this._introDone=!0,this.rig.flyTo({point:[0,0,0],radius:this._homeRadius(),phi:.98,theta:-.15,duration:3.4,follow:!1}),this.rig.flight.interruptible=!0,this.onReady&&this.onReady())}_advanceTime(e){let t=this.state;if(this.timeAnim){let t=this.timeAnim;t.t+=e;let n=cf(Math.min(1,t.t/t.dur));t.to+=e/86400,this.jd=t.from+(t.to-t.from)*n,t.t>=t.dur&&(this.timeAnim=null)}else!t.paused&&this.ready&&(this.jd+=(t.reverse?-1:1)*t.speedDays*e,(this.jd<tf||this.jd>nf)&&(this.jd=Math.min(nf,Math.max(tf,this.jd)),this.setPaused(!0),this.ui.toast(`Reached the edge of the modelled time range (±3,000 years)`,3e3)))}_advanceBlend(e){let t=this.blendAnim;if(!t)return;t.t+=e;let n=cf(Math.min(1,t.t/t.dur));this.blend=t.from+(t.to-t.from)*n,t.t>=t.dur&&(this.blendAnim=null)}_updateFraming(e,t){(t||!this._free||(this._freeAge=(this._freeAge||0)+e)>.5)&&(this._free=this.ui.freeArea(this.width,this.height),this._freeAge=0,this._layoutDirty=!1);let n=this._free,r=(n.top+n.bottom)/2,i=(n.left+n.right)/2,a=Math.max(-this.height*.3,Math.min(this.height*.3,r-this.height/2)),o=Math.max(-this.width*.3,Math.min(this.width*.3,i-this.width/2)),s=lf(this.viewOffset.x,o,5,e),c=lf(this.viewOffset.y,a,5,e);(Math.abs(s-this.viewOffset.x)>.05||Math.abs(c-this.viewOffset.y)>.05||t)&&(this.viewOffset.x=s,this.viewOffset.y=c,this._applyViewOffset(),this.camera.updateProjectionMatrix())}_updateCameraPlanes(){let e=this.camera.position,t=1/0;for(let n of this.system.bodies){let r=Math.hypot(e.x-n.pos[0],e.y-n.pos[1],e.z-n.pos[2])-n.radius*1.05;r<t&&(t=r)}let n=rn.clamp(t*.35,.002,2);Math.abs(n-this.camera.near)/this.camera.near>.05&&(this.camera.near=n,this.camera.updateProjectionMatrix())}_updateScene(e){let t=this._clock,n=this.system,r=this.camera.position;this.skyGroup.position.copy(r),this.stars.material.uniforms.uTime.value=t,this.stars.material.uniforms.uPixelRatio.value=this.dpr,this.sunView.update(t),this.sunView.setCameraDistance(r.length());for(let e of this.views.values())e.update(t);let i=this.state.focus?n.get(this.state.focus):null,a=i?i.parent||i:null,o=this.width,s=this.height,c=this.dpr,l=this.camera.near;if(this.state.orbits&&(Math.abs(this.jd-this._lastOrbitJd)>20||this.blend!==this._lastOrbitBlend)){for(let e of n.planets)n.orbitPoints(e,af,this.orbitBuf),this.orbitLines.get(e.id).setPoints(this.orbitBuf,af,!0);this._lastOrbitJd=this.jd,this._lastOrbitBlend=this.blend}let u=i?this.rig.radius*2.5:0;for(let t of n.planets){let n=this.orbitLines.get(t.id);n.setViewport(o,s,c,l),n.fadeDepth=u;let r=a===t?.55:a?.12:.22;n.opacity=lf(n.opacity,r,4,e)}let d=.025+.9*this.state.trailT**1.3;if(this.state.trails)for(let t of n.planets){let r=this.trailLines.get(t.id);n.trailPoints(t,Math.min(.995,d),rf,this.trailBuf),r.setPoints(this.trailBuf,rf,!1),r.setViewport(o,s,c,l),r.fadeDepth=u,r.opacity=lf(r.opacity,a&&a!==t?.55:.95,4,e)}for(let t of n.moons){let l=this.moonOrbits.get(t.id),u=t.parent,d=Math.hypot(r.x-u.pos[0],r.y-u.pos[1],r.z-u.pos[2])<u.radius*45,f=this.state.orbits&&(a===u||d)?i===t?.6:.28:0;if(l.opacity=lf(l.opacity,f,4,e),l.visible=l.opacity>.01,l.visible&&(l.position.set(u.pos[0],u.pos[1],u.pos[2]),l.setViewport(o,s,c,this.camera.near),t.def.nodeRate&&(!l._jd||Math.abs(l._jd-this.jd)>30))){let e=new Float32Array(384);n.moonOrbitPoints(t,of,e),l.setPoints(e,of,!0),l._jd=this.jd}}this.belts.visible&&yd(this.belts,this.jd-Il,this.blend,c);let f=this.beacons.geometry.attributes.position,p=this.beacons.geometry.attributes.aVisible;this.beaconBodies.forEach((e,t)=>{if(f.setXYZ(t,e.pos[0],e.pos[1],e.pos[2]),e.kind===`moon`){let n=+(a===e.parent);p.getX(t)!==n&&(p.setX(t,n),p.needsUpdate=!0)}}),f.needsUpdate=!0;let m=this.beacons.material.uniforms;m.uPixelRatio.value=c,m.uProjScale.value=s*c/(2*Math.tan(rn.degToRad(this.camera.fov)/2))/c}_updateLabels(){this.labels.project(this.camera,this.width,this.height);let e=this._free||{top:0,bottom:this.height};this.labels.update({width:this.width,height:this.height,top:e.top,bottom:e.bottom,focusId:this.state.focus,eligible:(e,t)=>e.kind!==`moon`||this._moonEligible(e,t)})}_adaptQuality(e){if(!this.ready||this.rig.flying)return;let t=this._frameTimes;if(t.push(e),t.length<90)return;let n=t.reduce((e,t)=>e+t,0)/t.length;t.length=0,n>.026&&this.dpr>1?(this.dpr=Math.max(1,this.dpr-.25),this._goodWindows=0,this._resize()):n<.0135&&this.dpr<this.maxDpr?++this._goodWindows>=3&&(this.dpr=Math.min(this.maxDpr,this.dpr+.25),this._goodWindows=0,this._resize()):this._goodWindows=0}};function ff(e){var t;let n=document.createElement(`div`);n.className=`fatal`,n.textContent=e,document.body.appendChild(n),(t=document.getElementById(`loader`))==null||t.classList.add(`done`)}function pf(){try{return!!document.createElement(`canvas`).getContext(`webgl2`)}catch{return!1}}function mf(){if(!pf()){ff(`Planet 3D needs WebGL 2, which this browser or device does not provide.`);return}let e;try{e=new df({canvas:document.getElementById(`scene`),stage:document.getElementById(`stage`),labels:document.getElementById(`labels`)})}catch(e){console.error(e),ff(`Sorry — the 3D view could not start on this device.`);return}window.planet3d=e,e.start();let t=i.isNativePlatform();t&&(w.addListener(`backButton`,()=>{e.state.focus?e.goHome():e.ui.hudVisible?w.minimizeApp().catch(()=>w.exitApp()):e.ui.setHudVisible(!0)}),w.addListener(`pause`,()=>{e._last=performance.now()})),!t&&`serviceWorker`in navigator&&window.isSecureContext&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`./sw.js`).then(t=>{t.addEventListener(`updatefound`,()=>{let n=t.installing;n==null||n.addEventListener(`statechange`,()=>{n.state===`installed`&&navigator.serviceWorker.controller&&e.ui.toast(`Updated — reopen the app to use the new version`,3500)})})}).catch(e=>console.warn(`Service worker registration failed`,e))});let n=null;window.addEventListener(`beforeinstallprompt`,t=>{t.preventDefault(),n=t,e.ui.setInstallable(!0)}),window.addEventListener(`appinstalled`,()=>{n=null,e.ui.setInstallable(!1),e.ui.toast(`Installed — Planet 3D now works offline from your home screen`,3e3)}),e.onInstall=async()=>{n&&(n.prompt(),await n.userChoice.catch(()=>null),n=null,e.ui.setInstallable(!1))},e.onReady=()=>{let n=/iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1,r=window.matchMedia(`(display-mode: standalone)`).matches||navigator.standalone,i=!1;try{i=localStorage.getItem(`planet3d:ios-hint`)===`1`}catch{}if(!t&&n&&!r&&!i){setTimeout(()=>e.ui.toast(`To install: tap Share, then “Add to Home Screen”`,5e3),4e3);try{localStorage.setItem(`planet3d:ios-hint`,`1`)}catch{}}}}mf();export{o as t};