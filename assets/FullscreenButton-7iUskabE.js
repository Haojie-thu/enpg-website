import{c as l,u as o}from"./index-CLre4VHA.js";import{a,j as n}from"./motion-DbbkYGxD.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=l("Compass",[["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z",key:"9ktpf1"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=l("Maximize2",[["polyline",{points:"15 3 21 3 21 9",key:"mznyad"}],["polyline",{points:"9 21 3 21 3 15",key:"1avn1i"}],["line",{x1:"21",x2:"14",y1:"3",y2:"10",key:"ota7mn"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14",key:"1atl0r"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=l("Minimize2",[["polyline",{points:"4 14 10 14 10 20",key:"11kfnr"}],["polyline",{points:"20 10 14 10 14 4",key:"rlmsce"}],["line",{x1:"14",x2:"21",y1:"10",y2:"3",key:"o5lafz"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14",key:"1atl0r"}]]),p=({targetRef:i})=>{const{t}=o(),[s,r]=a.useState(!1);a.useEffect(()=>{const e=()=>{r(!!document.fullscreenElement),setTimeout(()=>window.dispatchEvent(new Event("resize")),60)};return document.addEventListener("fullscreenchange",e),()=>document.removeEventListener("fullscreenchange",e)},[]);const c=async()=>{const e=i.current;if(e)try{document.fullscreenElement?await document.exitFullscreen():await e.requestFullscreen()}catch{}};return n.jsxs("button",{onClick:c,className:"inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 transition",title:s?t("退出全屏","Exit Fullscreen"):t("全屏演示（适合组会投影）","Fullscreen Presentation"),children:[s?n.jsx(u,{className:"h-3.5 w-3.5 text-cyan-500"}):n.jsx(m,{className:"h-3.5 w-3.5 text-cyan-500"}),n.jsx("span",{className:"hidden sm:inline",children:s?t("退出","Exit"):t("全屏","Fullscreen")})]})};export{d as C,p as F,u as M};
