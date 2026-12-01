import{c as e,h as t,i as n,m as r,n as i,s as a,u as o}from"./exportRenderer-DHRkqMiZ.js";import{A as s,C as c,D as l,M as u,O as d,P as f,S as p,a as m,c as h,i as g,j as _,k as v,l as y,n as b,o as x,r as S,t as C,u as w,w as T}from"./extent-Cua58fzi.js";import{a as E,i as D,o as O,r as k,t as A}from"./labelPoints-DyCeP8BJ.js";var ee=Math.atan(1/Math.SQRT2)*180/Math.PI,j=Math.PI/180,M=15,N=85;function P(e){return Math.min(N,Math.max(M,e))}function F(e){return Math.min(4,Math.max(1,e))}function te(e,t,n,r,i,a){let o=e*j,s=t*j,c=[Math.sin(o)*Math.cos(s),Math.cos(o)*Math.cos(s),-Math.sin(s)],l=[Math.cos(o),-Math.sin(o),0],u=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],d=[r[0],r[1],(i.zMin+i.zMax)/2],f=i.sideMeters*Math.SQRT2/2,p=(i.zMax-i.zMin)/2,m=Math.hypot(f,p),h=m+i.sideMeters*Math.SQRT2,g=m/n,_=1/(a>=1?g*a:g),v=1/(a>=1?g:g/a),y=1/h,b=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],x=new Float32Array(16);return[[l,_],[u,v],[c,y]].forEach(([e,t],n)=>{x[0+n]=e[0]*t,x[4+n]=e[1]*t,x[8+n]=e[2]*t,x[12+n]=-b(e,d)*t}),x[15]=1,x}function I(e,t,n,r){let[i,a,o]=e,s=t[0]*i+t[4]*a+t[8]*o+t[12],c=t[1]*i+t[5]*a+t[9]*o+t[13];return[(s+1)/2*n,(1-c)/2*r]}var ne={yaw:45,pitch:ee,zoom:1,pan:[0,0]},L=.6,R=.3,re=Math.PI/180;function z(e,t,n){let r=((e.yaw-t*L)%360+360)%360;return{...e,yaw:r,pitch:P(e.pitch+n*R)}}function B(e,t,n){let r=t/2*(1-1/n);return[Math.min(r,Math.max(-r,e[0])),Math.min(r,Math.max(-r,e[1]))]}function ie(e,t,n){let r=F(e.zoom*t);return{...e,zoom:r,pan:B(e.pan,n,r)}}function ae(e,t,n,r,i){if(e.zoom<=1||r<=0)return e;let a=e.yaw*re,o=[Math.cos(a),-Math.sin(a)],s=[Math.sin(a),Math.cos(a)],c=t/r,l=n/(r*Math.sin(e.pitch*re)),u=[e.pan[0]-o[0]*c+s[0]*l,e.pan[1]-o[1]*c+s[1]*l];return{...e,pan:B(u,i,e.zoom)}}var oe=30,V=10,H=1.25;function se(e,t,n){switch(t){case`left`:case`right`:{let n=e.yaw+(t===`left`?oe:-oe);return{...e,yaw:(n%360+360)%360}}case`up`:case`down`:return{...e,pitch:P(e.pitch+(t===`up`?-V:V))};case`in`:return ie(e,H,n);case`out`:return ie(e,1/H,n)}}function U(e,t,n){let r=(t,n)=>{let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`diorama shader compile failed: ${t}`)}return r},i=r(e.VERTEX_SHADER,t),a=r(e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS)&&!e.isContextLost()){let t=e.getProgramInfoLog(o);throw e.deleteProgram(o),Error(`diorama program link failed: ${t}`)}return o}function W(e,t,n,r,i,a=0){let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW);let s=e.getAttribLocation(t,n);return s>=0&&(e.enableVertexAttribArray(s),e.vertexAttribPointer(s,i,e.FLOAT,!1,0,0),a&&e.vertexAttribDivisor(s,a)),o}function G(e){let t=parseInt(e.slice(1,7),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function K(e){let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:`${t}.0`}function q(e){return`vec3(${(typeof e==`string`?G(e):e).map(K).join(`, `)})`}function J(e,t,n){return Object.fromEntries(n.map(n=>[n,e.getUniformLocation(t,n)]))}function ce(e=T){let t=e.azimuth*Math.PI/180,n=e.altitude*Math.PI/180;return[Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),Math.sin(n)]}var le=[1,.9,.8,.68],Y=[`day`,`morning`,`dusk`],ue=G(`#eef0ee`),de={day:{azimuth:315,altitude:45,tint:[1,1,1],fogAmount:0,fogColor:ue},morning:{azimuth:100,altitude:20,tint:[.96,.98,1.02],fogAmount:.55,fogColor:ue},dusk:{azimuth:255,altitude:15,tint:[1.06,.9,.76],fogAmount:0,fogColor:ue}};function fe(e){let t=de[e];return{sun:ce({azimuth:t.azimuth,altitude:t.altitude}),shadeFlat:Math.sin(t.altitude*Math.PI/180),tint:t.tint,fogColor:t.fogColor,fogAmount:t.fogAmount}}var pe={day:[`#f7f0e0`,`#e9dfc8`],morning:[`#f3f5f1`,`#dfe4dc`],dusk:[`#f8e6cc`,`#e6c49e`]};function me(e){let[t,n]=pe[e];return`radial-gradient(ellipse at 50% 40%, ${t} 0%, ${n} 100%)`}function he(e){return Y[(Y.indexOf(e)+1)%Y.length]}var ge=`tp.dioramaLight`;function _e(){try{return globalThis.localStorage??null}catch{return null}}function ve(e=_e()){try{let t=e?.getItem(ge);return Y.includes(t)?t:`day`}catch{return`day`}}function ye(e,t=_e()){try{t?.setItem(ge,e)}catch{}}var be=`tp.dioramaLabels`;function xe(e=_e()){try{return e?.getItem(be)!==`off`}catch{return!0}}function Se(e,t=_e()){try{t?.setItem(be,e?`on`:`off`)}catch{}}function Ce(e,t,n){let r=e.filter(t=>t.y===e[0].y).length,i=e.length/r,a=r*256,o=new Float32Array(a*i*256);return e.forEach((e,n)=>{let i=n%r,s=Math.floor(n/r),c=t[n];for(let e=0;e<256;e++)o.set(c.subarray(e*256,e*256+256),(s*256+e)*a+i*256)}),{data:o,width:a,height:i*256,z:n,x0:e[0].x,y0:e[0].y}}function we(e,t,n,r,i){let a=Math.min(t-1,Math.max(0,r)),o=Math.min(n-1,Math.max(0,i)),s=Math.min(t-2,Math.floor(a)),c=Math.min(n-2,Math.floor(o)),l=a-s,u=o-c,d=c*t+s,f=e[d]*(1-l)+e[d+1]*l,p=e[d+t]*(1-l)+e[d+t+1]*l;return f*(1-u)+p*u}function Te(e,t,n){let r=2**e.z,i=E(n,r)-e.x0;return i<0&&(i+=r),[i*256,(O(t,r)-e.y0)*256]}function Ee(e,t,n){let[r,i]=Te(e,t,n);return we(e.data,e.width,e.height,r-.5,i-.5)}function De(e,t,n){let r=new Float32Array(n*n);for(let i=0;i<n;i++)for(let a=0;a<n;a++){let[o,s]=m(a/(n-1),i/(n-1),t);r[i*n+a]=Math.max(0,Ee(e,o,s))}return r}function Oe(e,t,n,r){return we(e,t,t,n*(t-1),r*(t-1))}function X(e,t,n,r,i,a,o=0){return[(i-.5)*n,(.5-a)*n,(Oe(e,t,i,a)+o)*r]}function ke(e,t,n){if(e.length===0)return[];let r=.5/(t-1),i=[{u:e[0][0],v:e[0][1],dist:0}],a=0;for(let t=1;t<e.length;t++){let[o,s]=e[t-1],[c,l]=e[t],u=Math.hypot(c-o,l-s),d=Math.max(1,Math.ceil(u/r));for(let e=1;e<=d;e++)a+=u/d*n,i.push({u:o+(c-o)*e/d,v:s+(l-s)*e/d,dist:a})}return i}function Ae(e,t,n,r,i){let a=t,o=n/(a-1),s=n/2,c=a*a+8*a+4,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Uint32Array(((a-1)*(a-1)*2+4*(a-1)*2+2)*3),f=(t,n)=>e[n*a+t]*r,p=e=>-s+e*o,m=e=>s-e*o,h=0,g=(e,t,n,r,i,a)=>(l[h*3]=e,l[h*3+1]=t,l[h*3+2]=n,u[h*3]=r,u[h*3+1]=i,u[h*3+2]=a,h++);for(let e=0;e<a;e++)for(let t=0;t<a;t++){let n=Math.max(0,t-1),r=Math.min(a-1,t+1),i=Math.max(0,e-1),s=Math.min(a-1,e+1),c=(f(r,e)-f(n,e))/((r-n)*o),l=(f(t,i)-f(t,s))/((s-i)*o),u=Math.hypot(c,l,1);g(p(t),m(e),f(t,e),-c/u,-l/u,1/u)}let _=0,v=(e,t,n)=>{d[_++]=e,d[_++]=t,d[_++]=n};for(let e=0;e<a-1;e++)for(let t=0;t<a-1;t++){let n=e*a+t,r=n+1,i=n+a,o=i+1;v(n,i,r),v(r,i,o)}let y=[{edge:je(a).map(e=>[a-1-e,0]),n:[0,1]},{edge:je(a).map(e=>[a-1,a-1-e]),n:[1,0]},{edge:je(a).map(e=>[e,a-1]),n:[0,-1]},{edge:je(a).map(e=>[0,e]),n:[-1,0]}];for(let{edge:e,n:t}of y){let n=h;for(let[n,r]of e)g(p(n),m(r),f(n,r),t[0],t[1],0);let r=h;for(let[n,r]of e)g(p(n),m(r),i,t[0],t[1],0);for(let e=0;e<a-1;e++)v(n+e,r+e,n+e+1),v(n+e+1,r+e,r+e+1)}let b=g(-s,s,i,0,0,-1),x=g(s,s,i,0,0,-1),S=g(s,-s,i,0,0,-1),C=g(-s,-s,i,0,0,-1);return v(b,x,S),v(b,S,C),{positions:l,normals:u,indices:d}}function je(e){return Array.from({length:e},(e,t)=>t)}function Me(e){let t=e,n=new Float32Array((t*t+8*t+4)*3),r=0;for(let e=0;e<t;e++)for(let i=0;i<t;i++)n[r++]=0,n[r++]=i/(t-1),n[r++]=e/(t-1);for(let e=0;e<4;e++)for(let e of[1,0])for(let i=0;i<t;i++)n[r++]=1,n[r++]=e,n[r++]=0;for(let e=0;e<4;e++)n[r++]=2,n[r++]=0,n[r++]=0;return n}var Ne=new Set([`wood`,`forest`,`nature_reserve`,`park`]);function Pe(e,t){return e===`water`?`water`:e===`landuse`&&Ne.has(String(t.kind))?`wood`:null}var Fe=new Set([`highway`,`major_road`,`minor_road`,`path`]),Ie={rail:`rail`,narrow_gauge:`rail`,preserved:`rail`,subway:`metro`,light_rail:`metro`,monorail:`metro`,tram:`metro`,funicular:`funicular`,cable_car:`aerial`,gondola:`aerial`,chair_lift:`aerial`};function Le(e,t){if(e===`roads`){if(t.is_tunnel===!0)return null;if(t.kind===`rail`)return t.kind_detail===void 0?`rail`:Ie[String(t.kind_detail)]??null;let e=String(t.kind);return Fe.has(e)?e:null}return e===`water`?t.kind===`river`?`river`:`stream`:null}var Re=13,ze=9,Be=25;function Ve(e){for(let t=Re;t>=ze;t--)if(k(e,t).length<=Be)return t;return null}function He(e,t,n,r,i,a,o){return w(D(e,t,n,r,i,a),o)}function Ue(e,t=512){let n=new Uint8ClampedArray(t*t*4);for(let e=3;e<n.length;e+=4)n[e]=255;let r=[];for(let i of e){let e=i.kind===`water`?0:1,a=t,o=-1,s=[],c=[];for(let e of i.rings){let n=e.length/2;for(let r=0;r<n;r++){let i=e[r*2],l=e[r*2+1],u=e[(r+1)%n*2],d=e[(r+1)%n*2+1];if(l===d)continue;let f=Math.max(0,Math.floor(Math.min(l,d)*t-.5)),p=Math.min(t-1,Math.ceil(Math.max(l,d)*t-.5));f>p||(s.push(i,l,u,d),c.push(f,p),f<a&&(a=f),p>o&&(o=p))}}if(o<a)continue;let l=Array.from({length:o-a+1},()=>[]);for(let e=0;e<c.length/2;e++)for(let t=c[e*2];t<=c[e*2+1];t++)l[t-a].push(e);for(let i=a;i<=o;i++){let o=(i+.5)/t;r.length=0;for(let e of l[i-a]){let t=s[e*4],n=s[e*4+1],i=s[e*4+2],a=s[e*4+3];n<=o!=a<=o&&r.push(t+(o-n)/(a-n)*(i-t))}r.sort((e,t)=>e-t);for(let a=0;a+1<r.length;a+=2){let o=Math.max(0,Math.ceil(r[a]*t-.5)),s=Math.min(t-1,Math.ceil(r[a+1]*t-.5)-1);for(let r=o;r<=s;r++)n[(i*t+r)*4+e]=255}}}return n}var We=2,Ge=3;async function Ke(e,t,n,r=`en`,i=!1){let a=Ve(e);if(a===null)return{polygons:[],lines:[],places:[],peaks:[]};let o=k(e,a),c;try{c=await Promise.all(o.map(e=>n(s(a,e.x,e.y,t))))}catch{return null}let l=[],d=[],f=[],p=[];return o.forEach((t,n)=>{let o=new u(new _(c[n]));if(i){let n=A(o,a,t,e,r);f.push(...n.places),p.push(...n.peaks)}for(let n of[`water`,`landuse`,`roads`]){let r=o.layers[n];if(r)for(let i=0;i<r.length;i++){let o=r.feature(i),s=n=>{let r=[];for(let i of n)r.push(...He(a,t.x,t.y,i.x,i.y,o.extent,e));return r};if(o.type===Ge){let e=Pe(n,o.properties);e&&l.push({kind:e,rings:o.loadGeometry().map(s)})}else if(o.type===We){let e=Le(n,o.properties);if(e)for(let t of o.loadGeometry())d.push({kind:e,points:s(t)})}}}}),{polygons:l,lines:d,places:f,peaks:p}}var qe=25,Je=3;function Ye(e){if(e.sideMeters>2e4)return null;for(let t of[15,14,13,12])if(k(e,t).length<=qe)return t;return null}function Xe(e){let t=[...e].sort((e,t)=>e[0]-t[0]||e[1]-t[1]);if(t.length<3)return t;let n=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),r=[];for(let e of t){for(;r.length>=2&&n(r[r.length-2],r[r.length-1],e)<=0;)r.pop();r.push(e)}let i=[];for(let e=t.length-1;e>=0;e--){let r=t[e];for(;i.length>=2&&n(i[i.length-2],i[i.length-1],r)<=0;)i.pop();i.push(r)}return r.slice(0,-1).concat(i.slice(0,-1))}function Ze(e){let t=[];for(let n=0;n+1<e.length;n+=2)t.push([e[n],e[n+1]]);if(t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop(),t.length<3)return null;let n=Xe(t);if(n.length<3)return null;let r=null,i=1/0;for(let e=0;e<n.length;e++){let[t,a]=n[e],[o,s]=n[(e+1)%n.length],c=Math.atan2(s-a,o-t),l=Math.cos(c),u=Math.sin(c),d=1/0,f=-1/0,p=1/0,m=-1/0;for(let[e,t]of n){let n=e*l+t*u,r=-e*u+t*l;n<d&&(d=n),n>f&&(f=n),r<p&&(p=r),r>m&&(m=r)}let h=(f-d)*(m-p);if(h<i){i=h;let e=(d+f)/2,t=(p+m)/2;r={cx:e*l-t*u,cy:e*u+t*l,w:f-d,d:m-p,angle:c}}}return r}async function Qe(e,t,n,r,i=`en`){let a=Ye(e);if(a===null)return{buildings:new Float32Array,places:[],peaks:[]};let o=k(e,a),c;try{c=await Promise.all(o.map(e=>n(s(a,e.x,e.y,t))))}catch{return null}let l=e.sideMeters,d=[],f=[],p=[];o.forEach((t,n)=>{let r=new u(new _(c[n])),o=A(r,a,t,e,i);f.push(...o.places),p.push(...o.peaks);let s=r.layers.buildings;if(s)for(let n=0;n<s.length;n++){let r=s.feature(n);if(r.type!==Je||r.properties.kind!==`building`)continue;let i=r.loadGeometry()[0];if(!i)continue;let o=[];for(let n of i){let[i,s]=He(a,t.x,t.y,n.x,n.y,r.extent,e);o.push((i-.5)*l,(.5-s)*l)}let c=Ze(o);if(!c)continue;let u=c.cx/l+.5,f=.5-c.cy/l;if(u<0||u>1||f<0||f>1)continue;let p=r.properties.height;d.push({...c,height:typeof p==`number`&&p>0?p:6})}}),d.sort((e,t)=>t.w*t.d-e.w*e.d);let m=d.slice(0,r),h=new Float32Array(m.length*8);return m.forEach((e,t)=>{h.set([e.cx,e.cy,e.w,e.d,e.angle,e.height,e.cx/l+.5,.5-e.cy/l],t*8)}),{buildings:h,places:f,peaks:p}}var $e=[`uSun`,`uShadeFlat`,`uTint`,`uFogColor`,`uFogAmount`,`uZRange`],et=`
uniform vec3 uSun;
uniform float uShadeFlat;
uniform vec3 uTint;
uniform vec3 uFogColor;
uniform float uFogAmount;
uniform vec2 uZRange;
vec3 applyLight(vec3 col, float z) {
  float t = clamp((z - uZRange.x) / max(uZRange.y - uZRange.x, 1.0), 0.0, 1.0);
  float fog = uFogAmount * (1.0 - t) * (1.0 - t);
  return mix(col * uTint, uFogColor, fog);
}`;function tt(e,t,n){e.uniform3fv(t.uSun,n.sun),e.uniform1f(t.uShadeFlat,n.shadeFlat),e.uniform3fv(t.uTint,n.tint),e.uniform3fv(t.uFogColor,n.fogColor),e.uniform1f(t.uFogAmount,n.fogAmount),e.uniform2f(t.uZRange,n.zRange[0],n.zRange[1])}var nt=`#version 300 es
in vec3 aLocal;
in vec3 aNormal;
in vec2 aFace;
in vec3 aCenter;
in vec3 aSize;
in float aAngle;
uniform mat4 uMatrix;
out vec3 vNormal;
out vec2 vFace;
out float vZ;
void main() {
  float c = cos(aAngle), s = sin(aAngle);
  vec2 p = aLocal.xy * aSize.xy;
  vec3 world = vec3(aCenter.xy + vec2(p.x * c - p.y * s, p.x * s + p.y * c), aCenter.z + aLocal.z * aSize.z);
  vNormal = vec3(aNormal.x * c - aNormal.y * s, aNormal.x * s + aNormal.y * c, aNormal.z);
  vFace = aFace;
  vZ = world.z;
  gl_Position = uMatrix * vec4(world, 1.0);
}`,rt=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vFace;
in float vZ;
${et}
const vec3 WALL = ${q(`#efe6d2`)};
const vec3 INK = ${q(c)};
out vec4 outColor;
void main() {
  // derivatives first: none may sit inside a branch
  float edge = min(min(vFace.x, 1.0 - vFace.x), min(vFace.y, 1.0 - vFace.y));
  float fe = fwidth(edge);
  float d = dot(normalize(vNormal), uSun);
  float band = d >= uShadeFlat - 0.05 ? 1.0 : (d > 0.0 ? 0.86 : 0.72);
  vec3 col = WALL * band;
  float ink = fe > 0.0 ? (1.0 - clamp(edge / fe, 0.0, 1.0)) * 0.7 : 0.0;
  col = mix(col, INK, ink);
  outColor = vec4(applyLight(col, vZ), 1.0);
}`;function it(){let e=[],t=[],n=[],r=(r,i)=>{let a=[[0,0],[1,0],[1,1],[0,1]];for(let o of[0,1,2,0,2,3])e.push(...r[o]),t.push(...i),n.push(...a[o])},i=.5;return r([[-i,-i,0],[i,-i,0],[i,-i,1],[-i,-i,1]],[0,-1,0]),r([[i,-i,0],[i,i,0],[i,i,1],[i,-i,1]],[1,0,0]),r([[i,i,0],[-i,i,0],[-i,i,1],[i,i,1]],[0,1,0]),r([[-i,i,0],[-i,-i,0],[-i,-i,1],[-i,i,1]],[-1,0,0]),r([[-i,-i,1],[i,-i,1],[i,i,1],[-i,i,1]],[0,0,1]),{local:new Float32Array(e),normal:new Float32Array(t),face:new Float32Array(n),count:e.length/3}}var at=[`uMatrix`,...$e],ot=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t){this.gl=e,this.program=U(e,nt,rt);let n=it();this.instances=t.length/7;let r=new Float32Array(this.instances*3),i=new Float32Array(this.instances*3),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++){let n=e*7;r.set([t[n],t[n+1],t[n+2]],e*3),i.set([t[n+3],t[n+4],t[n+6]],e*3),a[e]=t[n+5]}this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[W(e,this.program,`aLocal`,n.local,3),W(e,this.program,`aNormal`,n.normal,3),W(e,this.program,`aFace`,n.face,2),W(e,this.program,`aCenter`,r,3,1),W(e,this.program,`aSize`,i,3,1),W(e,this.program,`aAngle`,a,1,1)],e.bindVertexArray(null),this.count=n.count,this.loc=J(e,this.program,at)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),tt(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},st=2e4,ct={length:7,thick:1.5},lt={highway:{width:5,channel:0},major_road:{width:4,channel:0},minor_road:{width:2.5,channel:0,thin:!0},path:{width:2,channel:0,thin:!0,dash:{on:6,period:10,scaled:!1}},river:{width:4,channel:1},stream:{width:2,channel:1},rail:{width:2.5,channel:2,ties:{period:12,...ct}},metro:{width:2,channel:2,thin:!0},funicular:{width:2,channel:2,ties:{period:6,...ct}},aerial:{width:1.5,channel:2,thin:!0,dash:{on:2,period:6,scaled:!0}}};function ut(e,t,n){let r=new Uint8Array(t*t*3),i=n>st,a=t/2048;for(let n of e){let e=lt[n.kind];if(i&&e.thin)continue;let o=e.width*a/2,s=e.dash?.scaled?a:1,c=e.dash?e.dash.on*s:0,l=e.dash?e.dash.period*s:0,u=e.ties,d=u?u.period*a:0,f=u?u.length*a/2:0,p=u?u.thick*a/2:0,m=Math.max(o,f)+.5,h=n.points,g=0;for(let n=0;n+3<h.length;n+=2){let i=h[n]*t,a=h[n+1]*t,s=h[n+2]*t,_=h[n+3]*t,v=s-i,y=_-a,b=v*v+y*y,x=Math.sqrt(b),S=m+.5,C=Math.max(0,Math.floor(Math.min(i,s)-S)),w=Math.min(t-1,Math.ceil(Math.max(i,s)+S)),T=Math.max(0,Math.floor(Math.min(a,_)-S)),E=Math.min(t-1,Math.ceil(Math.max(a,_)+S));for(let n=T;n<=E;n++){let s=n+.5;for(let h=C;h<=w;h++){let _=h+.5,S=b>0?Math.min(1,Math.max(0,((_-i)*v+(s-a)*y)/b)):0,C=g+S*x;if(l>0&&C%l>=c)continue;let w=Math.hypot(_-(i+S*v),s-(a+S*y));if(w>=m)continue;let T=Math.min(1,Math.max(0,o+.5-w));if(u){let e=Math.abs(C%d-d/2),t=Math.min(1,Math.max(0,f+.5-w));T=Math.max(T,Math.min(t,Math.min(1,Math.max(0,p+.5-e))))}if(T<=0)continue;let E=(n*t+h)*3+e.channel,D=Math.round(T*255);D>r[E]&&(r[E]=D)}}g+=x}}return r}function dt(e){return Math.max(75,.06*e)}function ft(e,t,n){if(t.length===0)return e;let r=[];for(let i=0;i<e.length;i+=3)t.some(([t,r])=>Math.hypot(e[i]-t,e[i+1]-r)<n)||r.push(e[i],e[i+1],e[i+2]);return r.length===e.length?e:new Float32Array(r)}function pt(e,t,n){if(t.length===0)return e;let r=[],i=e.length/7;for(let a=0;a<i;a++){let i=a*7,o=e[i],s=e[i+1],c=e[i+3]/2,l=e[i+4]/2,u=Math.cos(e[i+5]),d=Math.sin(e[i+5]);t.some(([e,t])=>{let r=e-o,i=t-s,a=r*u+i*d,f=-r*d+i*u;return Math.hypot(Math.max(Math.abs(a)-c,0),Math.max(Math.abs(f)-l,0))<n})||r.push(a)}if(r.length===i)return e;let a=new Float32Array(r.length*7);return r.forEach((t,n)=>a.set(e.subarray(t*7,(t+1)*7),n*7)),a}function mt(e){let t=new Set;return e.filter(e=>t.has(e.name)?!1:(t.add(e.name),!0))}var ht={locality:0,macrohood:1,neighbourhood:2};function gt(e,t){return t<=3e3?e.kind in ht:t<=2e4?e.kind===`locality`||e.kind===`macrohood`:e.kind===`locality`&&(e.detail===`city`||e.detail===`town`)}function _t(e,t,n){let r=e=>Math.hypot(e.uv[0]-.5,e.uv[1]-.5);return mt(e.filter(e=>gt(e,t)).sort((e,t)=>ht[e.kind]-ht[t.kind]||t.rank-e.rank||r(e)-r(t)||e.name.localeCompare(t.name))).slice(0,n)}function vt(e){return e.detail===`city`?`place-l`:e.detail===`town`||e.kind===`macrohood`?`place-m`:`place-s`}function yt(e,t){let[n,r]=Te(e,t[0],t[1]),i=Math.floor(n),a=Math.floor(r),o=-1/0;for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++){let r=i+n,s=a+t;r<0||s<0||r>=e.width||s>=e.height||(o=Math.max(o,e.data[s*e.width+r]))}return o===-1/0?0:Math.round(o)}function bt(e,t,n=5){return mt(e).map(e=>({point:e,elevation:t(e)})).sort((e,t)=>t.elevation-e.elevation||e.point.name.localeCompare(t.point.name)).slice(0,n).map(e=>({...e,text:e.elevation>0?`▲ ${e.point.name} ${e.elevation} m`:`▲ ${e.point.name}`}))}function xt(e,t){return e.x<t.x+t.w&&t.x<e.x+e.w&&e.y<t.y+t.h&&t.y<e.y+e.h}var St=2e4;function Ct(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function wt(e,t,n,r,i){if(n>St)return[];let a=Math.floor(Math.sqrt(r)),o=Ct(i),s=[];for(let n=0;n<a;n++)for(let r=0;r<a;r++){let i=(r+o())/a,c=(n+o())/a,l=Math.min(t-1,Math.floor(i*t)),u=(Math.min(t-1,Math.floor(c*t))*t+l)*4;e[u+1]>0&&e[u]===0&&s.push([i,c])}return s}var Tt=3500,Et=1700,Dt=2,Ot=8,kt=5,At=2048,jt=1024,Mt=2e4,Nt=8e3;function Pt(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}async function Ft(e,t){let n=S(e);if(!n)return null;let r=x(t.viewportWidth),i=n.sideMeters,a=y(i,r,n.center[0]),o=k(n,a),s=new d(v,t.fetchDemPixels,Math.max(64,o.length)),c=0;t.onProgress?.(0,o.length);let u=Promise.all(o.map(e=>s.get(a,e.x,e.y).then(e=>(t.onProgress?.(++c,o.length),e)))),p=t.lang??`en`,m=Ye(n)===null,_=t.protomapsKey?Ke(n,t.protomapsKey,t.fetchBuffer,p,m).catch(e=>(console.warn(`diorama: land features unavailable`,e),null)):Promise.resolve(null),T=h(t.viewportWidth),E=t.protomapsKey?Qe(n,t.protomapsKey,t.fetchBuffer,T?Nt:Mt,p).catch(()=>null):Promise.resolve(null),[D,O,A]=await Promise.all([u,_,E]);if(t.protomapsKey&&A===null&&console.warn(`diorama: buildings unavailable`),D.some(e=>e===null))return null;let ee=Ce(o,D,a),j=De(ee,n,r);for(let e=0;e<Dt;e++)j=l(j,r);let M=g(j,i),N=1/0,P=-1/0;for(let e of j)e<N&&(N=e),e>P&&(P=e);let F=O&&O.polygons.length>0?Ue(O.polygons,512):null,te=T?jt:At,I=O&&O.lines.length>0?ut(O.lines,te,i):null,ne=F?wt(F,512,i,T?Et:Tt,Pt(e.name)):[],L=new Float32Array(ne.length*3);ne.forEach(([e,t],n)=>L.set(X(j,r,i,M,e,t),n*3));let R=A?.buildings??new Float32Array,re=R.length/8,z=new Float32Array(re*7);for(let e=0;e<re;e++){let t=e*8,n=R[t+6],i=R[t+7],a=Math.min(r-2,Math.floor(n*(r-1))),o=Math.min(r-2,Math.floor(i*(r-1))),s=[j[o*r+a],j[o*r+a+1],j[(o+1)*r+a],j[(o+1)*r+a+1]],c=Math.max(...s)-Math.min(...s),l=(Oe(j,r,n,i)-c)*M,u=(R[t+5]+c)*M;z.set([R[t],R[t+1],l,R[t+2],R[t+3],R[t+4],u],e*7)}let B=dt(i),ie=f(e.routes),ae=e.spots.filter(e=>!ie.has(e.id)).map(e=>{let[t,a]=w(e.latlng,n);return X(j,r,i,M,t,a)}),oe=ae.map(([e,t])=>[e,t]);z=pt(z,oe,.6*B),L=ft(L,oe,.6*B);let V=-1/0;for(let e=0;e<z.length;e+=7)V=Math.max(V,z[e+2]+z[e+6]);let H=-1/0;for(let[,,e]of ae)H=Math.max(H,e+B);let se=m?O:A,U=(e,t)=>{let[n,a,o]=X(j,r,i,M,e[0],e[1]);return[n,a,o+t]},W=[...bt(se?.peaks??[],e=>yt(ee,e.latlng)).map(e=>({text:e.text,style:`peak`,p:U(e.point.uv,B*.05)})),..._t(se?.places??[],i,T?kt:Ot).map(e=>({text:e.name,style:vt(e),p:U(e.uv,B*.3)}))];return{extent:n,grid:r,heights:j,exag:M,baseZ:C(N,i,M),zTop:P*M,zBottom:N*M,contour:b(i),mask:F,lines:I,lineSize:te,buildings:z,buildingTop:V,treeOffsets:L,treeHeight:Math.max(27,i*.015),markerHeight:B,markerTop:H,labels:W}}var It=`#f4ecd8`,Lt=`#c9d6a3`,Rt=`#a9c8d4`,zt=`#b89a74`,Bt=`#8a7d6b`,Vt=`#7fa6b8`,Ht=`#3b3632`,Ut=`#version 300 es
in vec3 aPos;
in vec3 aNormal;
in vec3 aAux;
uniform mat4 uMatrix;
uniform float uExag;
out vec3 vNormal;
out vec3 vAux;
out float vH;
out float vZ;
void main() {
  vNormal = aNormal;
  vAux = aAux;
  vH = aPos.z / uExag;
  vZ = aPos.z;
  gl_Position = uMatrix * vec4(aPos, 1.0);
}`,Wt=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vAux;
in float vH;
in float vZ;
uniform sampler2D uMask;
uniform sampler2D uLines;
uniform float uContourMinor;
uniform float uContourMajor;
out vec4 outColor;
${et}
const vec3 PAPER = ${q(It)};
const vec3 WOOD = ${q(Lt)};
const vec3 WATER = ${q(Rt)};
const vec3 WALL = ${q(zt)};
const vec3 INK = ${q(c)};
const vec3 ROAD = ${q(Bt)};
const vec3 RIVER = ${q(Vt)};
const vec3 RAIL = ${q(Ht)};

// 1 on a 1 px wide line where x crosses an integer, 0 elsewhere. The
// derivative w = fwidth(x) is taken by the caller outside any branch:
// derivatives inside non-uniform control flow are undefined on some GPUs.
float lineAt(float x, float w) {
  if (w <= 0.0) return 0.0;
  return 1.0 - clamp(abs(fract(x + 0.5) - 0.5) / w, 0.0, 1.0);
}

// shade is the unclamped dot(n, sun): backlit slopes stay negative, so a
// low sun still reaches the darkest band (031 D4)
float band(float shade) {
  float d = shade - uShadeFlat;
  if (d >= ${K(p[0])}) return ${K(le[0])};
  if (d >= ${K(p[1])}) return ${K(le[1])};
  if (d >= ${K(p[2])}) return ${K(le[2])};
  return ${K(le[3])};
}

float hash(vec2 c, vec2 k, float s) {
  return fract(sin(dot(c, k)) * s);
}

// short wavy stroke in some 80 × 80 cells of open water (030 D3)
float ripple(vec2 uv, float w) {
  vec2 cell = floor(uv * 80.0);
  vec2 f = fract(uv * 80.0);
  if (hash(cell, vec2(12.9898, 78.233), 43758.5453) >= 0.35) return 0.0;
  float cx = 0.25 + 0.5 * hash(cell, vec2(39.3468, 11.1357), 24634.6345);
  float cy = 0.25 + 0.5 * hash(cell, vec2(73.156, 52.235), 13758.5453);
  if (abs(f.x - cx) >= 0.25 || w <= 0.0) return 0.0;
  float y = cy + 0.08 * sin((f.x - cx) * 6.2832);
  return 1.0 - clamp(abs(f.y - y) / w, 0.0, 1.0);
}

void main() {
  vec3 n = normalize(vNormal);
  float kind = vAux.x;
  vec2 uv = vAux.yz;
  float t = vAux.y;
  // all derivatives up front, before any branch
  float fMinor = vH / uContourMinor;
  float fMajor = vH / uContourMajor;
  float wMinor = fwidth(fMinor);
  float wMajor = fwidth(fMajor);
  float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  float fe = fwidth(edge);
  float strata = t * 10.0;
  float wStrata = fwidth(strata);
  float ft = fwidth(t);
  // mipmapped and filtered lookups, like derivatives, stay outside branches
  vec4 m = texture(uMask, uv);
  vec3 lines = texture(uLines, uv).rgb;
  float fw = fwidth(m.r);
  float wRipple = fwidth(uv.y * 80.0);
  vec3 col;
  if (kind < 0.5) {
    vec3 base = m.r > 0.5 ? WATER : (m.g > 0.5 ? WOOD : PAPER);
    col = base * band(dot(n, uSun));
    float ink = 0.0;
    if (vH > 0.5) {
      // same thinning as the 2D layer: minor lines only where at least 6 px apart, major 3 px
      float minorA = wMinor < 1.0 / 6.0 ? lineAt(fMinor, wMinor) * 0.12 : 0.0;
      float majorA = wMajor < 1.0 / 3.0 ? lineAt(fMajor, wMajor) * 0.30 : 0.0;
      ink = max(minorA, majorA);
    }
    col = mix(col, INK, ink);
    if (m.r > 0.9) col = mix(col, RIVER, ripple(uv, wRipple) * 0.5);
    col = mix(col, RIVER, lines.g * 0.8);
    col = mix(col, ROAD, lines.r * 0.55);
    col = mix(col, RAIL, lines.b * 0.75);
    // shoreline: where the filtered water mask crosses one half
    float shore = fw > 0.0 ? 1.0 - clamp(abs(m.r - 0.5) / fw, 0.0, 1.0) : 0.0;
    ink = shore * 0.6;
    if (fe > 0.0) ink = max(ink, (1.0 - clamp(edge / fe, 0.0, 1.0)) * 0.85);
    col = applyLight(mix(col, INK, ink), vZ);
  } else if (kind < 1.5) {
    float light = 0.82 + 0.18 * clamp(dot(n, uSun) + 0.3, 0.0, 1.0);
    col = mix(WALL, WALL * 0.78, lineAt(strata, wStrata) * 0.7) * light;
    if (ft > 0.0) col = mix(col, INK, (1.0 - clamp((1.0 - t) / ft, 0.0, 1.0)) * 0.85);
    col *= uTint; // walls: tint only, the mist lies on the ground
  } else {
    col = WALL * 0.6 * uTint;
  }
  outColor = vec4(col, 1.0);
}`,Gt=[`uMatrix`,`uExag`,`uMask`,`uLines`,`uContourMinor`,`uContourMajor`,...$e],Kt=class{gl;program;vao;buffers=[];texture;lineTexture;count;loc;constructor(e,t,n,r,i,a,o){this.gl=e,this.program=U(e,Ut,Wt),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers.push(W(e,this.program,`aPos`,t.positions,3),W(e,this.program,`aNormal`,t.normals,3),W(e,this.program,`aAux`,n,3));let s=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,s),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW),this.buffers.push(s),e.bindVertexArray(null),this.count=t.indices.length,this.texture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.texture),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let c=r?i:1,l=r?new Uint8Array(r.buffer,r.byteOffset,r.byteLength):new Uint8Array([0,0,0,255]);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,c,c,0,e.RGBA,e.UNSIGNED_BYTE,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.lineTexture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.lineTexture),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let u=a?o:1;e.texImage2D(e.TEXTURE_2D,0,e.RGB8,u,u,0,e.RGB,e.UNSIGNED_BYTE,a??new Uint8Array([0,0,0])),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=J(e,this.program,Gt)}draw(e){let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform1f(this.loc.uExag,e.exag),t.uniform1f(this.loc.uContourMinor,e.contourMinor),t.uniform1f(this.loc.uContourMajor,e.contourMajor),tt(t,this.loc,e.light),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.texture),t.uniform1i(this.loc.uMask,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.lineTexture),t.uniform1i(this.loc.uLines,1),t.bindVertexArray(this.vao),t.drawElements(t.TRIANGLES,this.count,t.UNSIGNED_INT,0),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteTexture(this.texture),e.deleteTexture(this.lineTexture),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},qt=[`uMatrix`,`uViewport`,`uHalfWidth`,`uColor`,`uAlpha`,`uDashed`,`uPxPerMeter`,`uDpr`],Jt=G(`#4a4440`),Yt=G(`#fbf6ea`),Xt=`#version 300 es
in vec3 aPos;
in vec3 aOther;
in float aSide;
in float aDirSign;
in float aDist;
uniform mat4 uMatrix;
uniform vec2 uViewport;
uniform float uHalfWidth;
out float vDist;
void main() {
  vec4 a = uMatrix * vec4(aPos, 1.0);
  vec4 b = uMatrix * vec4(aOther, 1.0);
  vec2 half_ = uViewport * 0.5;
  vec2 d = (b.xy - a.xy) * half_ * aDirSign;
  vec2 dir = length(d) > 0.0 ? normalize(d) : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  a.xy += nrm * aSide * uHalfWidth / half_;
  a.z -= 0.002; // sit just above the ground it lies on
  vDist = aDist;
  gl_Position = a;
}`,Zt=`#version 300 es
precision highp float;
in float vDist;
uniform vec3 uColor;
uniform float uAlpha;
uniform float uDashed;
uniform float uPxPerMeter;
uniform float uDpr;
out vec4 outColor;
void main() {
  if (uDashed > 0.5 && mod(vDist * uPxPerMeter, 14.0 * uDpr) > 8.0 * uDpr) discard;
  outColor = vec4(uColor, uAlpha);
}`;function Qt(e){let t=Math.max(0,e.length-1),n=new Float32Array(t*6*3),r=new Float32Array(t*6*3),i=new Float32Array(t*6),a=new Float32Array(t*6),o=new Float32Array(t*6),s=0,c=(t,c,l,u)=>{n.set(e[t].p,s*3),r.set(e[c].p,s*3),i[s]=l,a[s]=u,o[s]=e[t].dist,s++};for(let e=0;e<t;e++){let t=e,n=e+1;c(t,n,-1,1),c(t,n,1,1),c(n,t,-1,-1),c(t,n,1,1),c(n,t,1,-1),c(n,t,-1,-1)}return{pos:n,other:r,side:i,dirSign:a,dist:o,count:s}}var $t=class{gl;program;items=[];loc;constructor(e,t){this.gl=e,this.program=U(e,Xt,Zt);for(let n of t){let t=Qt(n.points);if(t.count===0)continue;let r=e.createVertexArray();e.bindVertexArray(r);let i=[W(e,this.program,`aPos`,t.pos,3),W(e,this.program,`aOther`,t.other,3),W(e,this.program,`aSide`,t.side,1),W(e,this.program,`aDirSign`,t.dirSign,1),W(e,this.program,`aDist`,t.dist,1)];e.bindVertexArray(null),this.items.push({vao:r,buffers:i,count:t.count})}this.loc=J(e,this.program,qt)}draw(e){if(this.items.length===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform2f(this.loc.uViewport,e.viewport[0],e.viewport[1]),t.uniform1f(this.loc.uPxPerMeter,e.pxPerMeter),t.uniform1f(this.loc.uDpr,e.dpr),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);let n=(n,r,i,a)=>{t.uniform1f(this.loc.uHalfWidth,n*e.dpr),t.uniform3fv(this.loc.uColor,r),t.uniform1f(this.loc.uAlpha,i),t.uniform1f(this.loc.uDashed,+!!a);for(let e of this.items)t.bindVertexArray(e.vao),t.drawArrays(t.TRIANGLES,0,e.count)};t.depthMask(!1),t.disable(t.DEPTH_TEST),n(2,Jt,.3,!0),t.enable(t.DEPTH_TEST),n(3.5,Yt,.85,!1),t.depthMask(!0),n(2,Jt,.95,!0),t.bindVertexArray(null),t.disable(t.BLEND)}dispose(){let e=this.gl;for(let t of this.items){for(let n of t.buffers)e.deleteBuffer(n);e.deleteVertexArray(t.vao)}e.deleteProgram(this.program)}},en=8,tn=4,nn=.6,rn=.36,an=.4,on=nn-an,sn=`#version 300 es
in vec3 aLocal;
in vec3 aNormal;
in float aPart;
in vec3 aOffset;
in float aScale;
in float aTint;
uniform mat4 uMatrix;
out vec3 vNormal;
out float vPart;
out float vTint;
out float vZ;
out float vWorldZ;
void main() {
  vNormal = aNormal;
  vPart = aPart;
  vTint = aTint;
  vZ = aLocal.z;
  vec3 world = aOffset + aLocal * aScale;
  vWorldZ = world.z;
  gl_Position = uMatrix * vec4(world, 1.0);
}`,cn=`#version 300 es
precision highp float;
in vec3 vNormal;
in float vPart;
in float vTint;
in float vZ;
in float vWorldZ;
${et}
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  if (vPart > 0.5) {
    outColor = vec4(applyLight(${q(`#6b4f35`)} * (0.75 + 0.25 * max(d, 0.0)), vWorldZ), 1.0);
    return;
  }
  vec3 crown = vTint < 0.5 ? ${q(`#8fae62`)} : (vTint < 1.5 ? ${q(`#6f8f4a`)} : ${q(`#5a7b40`)});
  // thresholds relative to flat ground (daylight: 0.55 and 0.15, as in 029)
  float rel = d - uShadeFlat;
  float band = rel > ${K(.55-Math.SQRT1_2)} ? 1.0 : (rel > ${K(.15-Math.SQRT1_2)} ? 0.86 : 0.72);
  // underside in its own shade: 0.78 at the crown base, 1 from two thirds up
  float under = mix(0.78, 1.0, smoothstep(${K(on)}, 0.75, vZ));
  outColor = vec4(applyLight(crown * band * under, vWorldZ), 1.0);
}`;function ln(){let e=[],t=[],n=[],r=(r,i,a)=>{e.push(...r),t.push(...i),n.push(a)},i=(e,t)=>{let n=e/tn*Math.PI,r=t/en*2*Math.PI,i=Math.sin(n)*Math.cos(r),a=Math.sin(n)*Math.sin(r),o=Math.cos(n),s=[rn*i,rn*a,nn+an*o],c=[i/rn,a/rn,o/an],l=Math.hypot(c[0],c[1],c[2]);return{p:s,n:c.map(e=>e/l)}},a=(e,t,n)=>{r(e.p,e.n,0),r(t.p,t.n,0),r(n.p,n.n,0)};for(let e=0;e<tn;e++)for(let t=0;t<en;t++){let n=i(e,t),r=i(e+1,t),o=i(e+1,t+1),s=i(e,t+1);e>0&&a(n,r,s),e<tn-1&&a(s,r,o)}let o=.06,s=.3;for(let e=0;e<4;e++){let t=e/4*2*Math.PI,n=(e+1)/4*2*Math.PI,i=(t+n)/2,a=[Math.cos(i),Math.sin(i),0],c=[o*Math.cos(t),o*Math.sin(t)],l=[o*Math.cos(n),o*Math.sin(n)];r([c[0],c[1],0],a,1),r([l[0],l[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],s],a,1)}return{local:new Float32Array(e),normal:new Float32Array(t),part:new Float32Array(n),count:n.length}}var un=[`uMatrix`,...$e],dn=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t,n){this.gl=e,this.program=U(e,sn,cn);let r=ln();this.instances=t.length/3;let i=new Float32Array(this.instances),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++)i[e]=n*(.8+.4*(e*.6180339887%1)),a[e]=Math.floor(e*.7548776662%1*3);this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[W(e,this.program,`aLocal`,r.local,3),W(e,this.program,`aNormal`,r.normal,3),W(e,this.program,`aPart`,r.part,1),W(e,this.program,`aOffset`,t,3,1),W(e,this.program,`aScale`,i,1,1),W(e,this.program,`aTint`,a,1,1)],e.bindVertexArray(null),this.count=r.count,this.loc=J(e,this.program,un)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),tt(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},fn=G(`#7c3a0e`),pn=G(`#fef9e7`),mn=.8,hn=.7,gn=.25,Z=.25,_n=.025,vn=16,yn=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],bn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],xn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function Sn(){let e=[],t=[],n=[],r=(r,i,a,o,s)=>{let c=bn(yn(i,r),yn(a,r)),l=[r,i,a];xn(c,s)<0&&(l=[r,a,i],c=[-c[0],-c[1],-c[2]]);let u=Math.hypot(...c);for(let r of l)e.push(...r),t.push(c[0]/u,c[1]/u,c[2]/u),n.push(...o)},i=(e,t,n)=>{let r=t/vn*2*Math.PI;return[e*Math.cos(r),e*Math.sin(r),n]},a=[0,0,1],o=[...pn,gn];for(let e=0;e<vn;e++)r([0,0,.004],i(Z-_n,e,.004),i(Z-_n,e+1,.004),o,a);let s=[...fn,hn];for(let e=0;e<vn;e++){let t=i(Z-_n,e,.006),n=i(Z,e,.006),o=i(Z,e+1,.006),c=i(Z-_n,e+1,.006);r(t,n,o,s,a),r(t,o,c,s,a)}let c=.0125,l=[...fn,mn],u=[[[-c,-c,0],[c,-c,0],[0,-1,0]],[[c,-c,0],[c,c,0],[1,0,0]],[[c,c,0],[-c,c,0],[0,1,0]],[[-c,c,0],[-c,-c,0],[-1,0,0]]];for(let[e,t,n]of u){let i=[e[0],e[1],1],a=[t[0],t[1],1];r(e,t,a,l,n),r(e,a,i,l,n)}return r([-c,-c,1],[c,-c,1],[c,c,1],l,a),r([-c,-c,1],[c,c,1],[-c,c,1],l,a),{pos:new Float32Array(e),normal:new Float32Array(t),color:new Float32Array(n)}}var Cn=5,wn=`#version 300 es
in vec3 aPos;
in vec3 aNormal;
in vec4 aColor;
in vec3 aAt;
in float aSize;
in float aFade;
uniform mat4 uMatrix;
out vec3 vNormal;
out vec4 vColor;
out float vFade;
out float vZ;
void main() {
  vec3 world = aAt + aPos * aSize;
  vNormal = aNormal;
  vColor = aColor;
  vFade = aFade;
  vZ = world.z;
  gl_Position = uMatrix * vec4(world, 1.0);
}`,Tn=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec4 vColor;
in float vFade;
in float vZ;
${et}
const vec3 PAPER = ${q(`#f3ead8`)};
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  float band = d >= uShadeFlat - 0.05 ? 1.0 : (d > 0.0 ? 0.86 : 0.72);
  vec3 col = mix(vColor.rgb * band, PAPER, vFade);
  outColor = vec4(applyLight(col, vZ), vColor.a * (1.0 - 0.5 * vFade));
}`;function En(e){let t=new Float32Array(e.length*Cn);return e.forEach((e,n)=>t.set([e.p[0],e.p[1],e.p[2],e.size,e.fade],n*Cn)),t}var Dn=[`uMatrix`,...$e],On=[[`aAt`,3,0],[`aSize`,1,3],[`aFade`,1,4]],kn=class{gl;program;vao;buffers;instBuf;count;loc;instances=0;written=null;constructor(e){this.gl=e,this.program=U(e,wn,Tn);let t=Sn();this.count=t.pos.length/3,this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[W(e,this.program,`aPos`,t.pos,3),W(e,this.program,`aNormal`,t.normal,3),W(e,this.program,`aColor`,t.color,4)],this.instBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.instBuf);for(let[t,n,r]of On){let i=e.getAttribLocation(this.program,t);i<0||(e.enableVertexAttribArray(i),e.vertexAttribPointer(i,n,e.FLOAT,!1,Cn*4,r*4),e.vertexAttribDivisor(i,1))}e.bindVertexArray(null),this.loc=J(e,this.program,Dn)}draw(e,t,n){let r=this.gl;n!==this.written&&(r.bindBuffer(r.ARRAY_BUFFER,this.instBuf),r.bufferData(r.ARRAY_BUFFER,En(n),r.DYNAMIC_DRAW),this.instances=n.length,this.written=n),this.instances!==0&&(r.useProgram(this.program),r.uniformMatrix4fv(this.loc.uMatrix,!1,e),tt(r,this.loc,t),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA),r.depthMask(!1),r.bindVertexArray(this.vao),r.drawArraysInstanced(r.TRIANGLES,0,this.count,this.instances),r.bindVertexArray(null),r.depthMask(!0),r.disable(r.BLEND))}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteBuffer(this.instBuf),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},An=.6,jn=e=>({sideMeters:e.extent.sideMeters,zMin:e.baseZ,zMax:Math.max(e.zTop+e.treeHeight,e.buildingTop,e.markerTop)});function Mn(e,n,i,a){let o=f(n.routes),s=[];return n.spots.forEach((n,c)=>{if(o.has(n.id)||!t(n.era,i,a))return;let[l,u]=w(n.latlng,e.extent),d=X(e.heights,e.grid,e.extent.sideMeters,e.exag,l,u),f=[d[0],d[1],d[2]+e.markerHeight];s.push({index:c,spot:n,p:d,anchor:f,opacity:Math.max(An,r(n.era,i))})}),s}function Nn(e,t){return e.map(e=>({p:e.p,size:t.markerHeight,fade:1-e.opacity}))}function Pn(e){let t=e.map((e,t)=>t),n=e=>t[e]===e?e:t[e]=n(t[e]);for(let r=0;r<e.length;r++)for(let i=r+1;i<e.length;i++)Math.hypot(e[r][0]-e[i][0],e[r][1]-e[i][1])<=14&&(t[n(r)]=n(i));let r=new Map;return e.forEach((e,t)=>{let i=n(t);r.set(i,[...r.get(i)??[],t])}),[...r.values()]}function Fn(e,t,n,r,i,a,o){let{cssW:s,cssH:c}=t,l=n.map(t=>I(t.anchor,e,s,c)),u=n.map(e=>r(e.index)),d=e=>({x:l[e][0]-20/2,y:l[e][1]-20,w:u[e].full,h:20}),f=[],p=Array(n.length),m=Array(n.length).fill(!1);for(let e of Pn(l)){if(e.length<3){for(let t of e)f.push({members:[t],...d(t),poleX:l[t][0],poleY:l[t][1],grid:!1});continue}let t=[...e].sort((e,t)=>n[e].spot.num-n[t].spot.num||n[e].index-n[t].index),r=Math.max(...t.map(e=>u[e].compact)),i=Math.min(3,t.length),a=Math.ceil(t.length/i),o=i*r+(i-1)*2,s=a*20+(a-1)*2;t.forEach((e,n)=>{let a=Math.floor(n/i);p[e]={x:(i-Math.min(i,t.length-a*i))*(r+2)/2+n%i*(r+2),y:a*22},m[e]=!0});let c=t.reduce((e,t)=>e+l[t][0],0)/t.length,h=t.reduce((e,t)=>e+l[t][1],0)/t.length;f.push({members:t,x:c-o/2,y:h-s,w:o,h:s,poleX:c,poleY:h,grid:!0})}let h=n.map((e,t)=>m[t]||e.index!==o&&n.some((e,n)=>n!==t&&xt(d(t),d(n))));for(let e of f)e.grid||(e.w=h[e.members[0]]?u[e.members[0]].compact:u[e.members[0]].full);let g=e=>e.members.some(e=>n[e].index===o),_=[...f].sort((e,t)=>Number(g(t))-Number(g(e))||t.y+t.h-(e.y+e.h)),v=(e,t,n)=>e.x<n.x+n.w&&n.x<e.x+e.w&&t<n.y+n.h+2&&n.y<t+e.h+2,y=new Map,b=[],x=e=>{let t=e.y,n=t;for(;;){let r=b.find(t=>v(e,n,t));if(r===void 0)break;if(n=r.y-e.h-2,t-n>140||n<0)return!1}return e.y=n,y.set(e,t-n),b.push(e),!0},S=[];for(let e of _){if(x(e)){S.push(e);continue}if(!e.grid){y.set(e,0),b.push(e),S.push(e);continue}for(let t of e.members){let e={members:[t],...d(t),w:u[t].compact,poleX:l[t][0],poleY:l[t][1],grid:!1};x(e)||(y.set(e,0),b.push(e)),S.push(e)}}let C=Array(n.length);for(let e of S){let t=y.get(e);e.members.forEach((r,i)=>{let a=e.grid?e.x+p[r].x:e.x,o=e.grid?e.y+p[r].y:e.y,s=i===0;C[r]={index:n[r].index,x:a,y:o,compact:h[r],lift:s?t:0,leadX:e.grid?e.poleX:a+20/2,leadY:e.grid?e.y+e.h:o+20}})}let w=C.map((e,t)=>({x:e.x,y:e.y,w:h[t]?u[t].compact:u[t].full,h:20}));return{tags:C,labels:i.map((t,n)=>{let[r,i]=I(t.p,e,s,c),{w:o,h:l}=a(n),u={x:r-o/2,y:i-l,w:o,h:l},d=u.x<0||u.y<0||u.x+o>s||u.y+l>c||w.some(e=>xt(e,u));return d||w.push(u),{k:n,x:u.x,y:u.y,hide:d}})}}function In(e,t,n){let r=e.canvas,i=t.extent.sideMeters,a=new Kt(e,Ae(t.heights,t.grid,i,t.exag,t.baseZ),Me(t.grid),t.mask,512,t.lines,t.lineSize),o=new dn(e,t.treeOffsets,t.treeHeight),s=new ot(e,t.buildings),c=new kn(e),l=new $t(e,n.routes.filter(e=>!e.hidden&&e.pts.length>1).map(e=>({points:ke(e.pts.map(e=>w(e,t.extent)),t.grid,i).map(e=>({p:X(t.heights,t.grid,i,t.exag,e.u,e.v,2),dist:e.dist}))}))),u=jn(t);return{draw(n,i,d,f){let p=Math.max(1,Math.round(f.cssW*f.dpr)),m=Math.max(1,Math.round(f.cssH*f.dpr));(r.width!==p||r.height!==m)&&(r.width=p,r.height=m);let h=te(n.yaw,n.pitch,n.zoom,n.pan,u,f.cssW/f.cssH);e.viewport(0,0,p,m),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST);let g={...fe(i),zRange:[t.zBottom,t.zTop]};a.draw({matrix:h,exag:t.exag,contourMinor:t.contour.minor,contourMajor:t.contour.major,light:g}),o.draw(h,g),s.draw(h,g),c.draw(h,g,d);let _=(u.zMin+u.zMax)/2,v=n.yaw*Math.PI/180,y=I([n.pan[0],n.pan[1],_],h,f.cssW,f.cssH),b=I([n.pan[0]+Math.cos(v),n.pan[1]-Math.sin(v),_],h,f.cssW,f.cssH),x=Math.hypot(b[0]-y[0],b[1]-y[1]);return l.draw({matrix:h,viewport:[p,m],dpr:f.dpr,pxPerMeter:x*f.dpr}),{matrix:h,pxPerMeter:x}},dispose(){a.dispose(),o.dispose(),s.dispose(),c.dispose(),l.dispose()}}}function Ln(t,r){let i=document.createElement(`canvas`);i.width=256,i.height=256;let o=i.getContext(`2d`,{willReadFrequently:!0});return Ft(t,{viewportWidth:window.innerWidth,protomapsKey:a,lang:e,fetchDemPixels:n(()=>o),fetchBuffer:async e=>{let t=await fetch(e);if(!t.ok)throw Error(`land ${t.status}`);return t.arrayBuffer()},onProgress:r})}var Q={font:`bold 12px Georgia, serif`,iconFont:`12px sans-serif`,bg:`#fef9e7`,ink:`#7c3a0e`,activeBg:`#b45309`,activeInk:`#fff`,border:1.5,numMin:17,iconPad:[1,5],shadow:`rgba(0, 0, 0, 0.18)`,lead:`rgba(124, 58, 14, 0.8)`,leadWidth:1.5},$={family:`Georgia, 'Noto Serif TC', serif`,ink:`#3f3024`,halo:`#fef9e7`,placeAlpha:.9,placeSpacingEm:.12,fonts:{"place-l":{size:15,bold:!0,maxEm:10},"place-m":{size:13,bold:!1,maxEm:10},"place-s":{size:11,bold:!1,maxEm:10},peak:{size:12,bold:!0,maxEm:18}}},Rn=1.2;function zn(e,t){let n=t>0?t+Q.iconPad[0]+Q.iconPad[1]:0;return Q.border*2+Math.max(Q.numMin,e)+n}function Bn(e,t,n){if(e(t)<=n)return t;let r=[...t];for(let t=r.length-1;t>0;t--){let i=r.slice(0,t).join(``)+`…`;if(e(i)<=n)return i}return``}function Vn(e){let t=$.fonts[e];return`${t.bold?`bold `:``}${t.size}px ${$.family}`}function Hn(e,t){e.font=Q.font;let n=new Map;for(let r of t){let t=String(r.spot.num),i=o(r.spot.iconId),a=i.id===`pin`?``:i.emoji,s=e.measureText(t).width,c=zn(s,a?e.measureText(a).width:0);n.set(r.index,{pin:r,num:t,icon:a,numW:s,w:c,compactW:zn(s,0)})}return n}function Un(e,t){return t.map(t=>{let n=$.fonts[t.style];e.save(),e.font=Vn(t.style),t.style!==`peak`&&(e.letterSpacing=`${$.placeSpacingEm}em`);let r=Bn(t=>e.measureText(t).width,t.text,n.maxEm*n.size),i={text:r,w:e.measureText(r).width,h:Math.round(n.size*Rn)};return e.restore(),i})}function Wn(e,t,n,r){for(let i of t){if(i.hide)continue;let t=n[i.k].style,a=r[i.k];e.save(),e.font=Vn(t),t!==`peak`&&(e.globalAlpha=$.placeAlpha,e.letterSpacing=`${$.placeSpacingEm}em`);let o=i.y+a.h/2;e.lineJoin=`round`,e.strokeStyle=$.halo,e.lineWidth=3,e.shadowColor=$.halo,e.shadowBlur=5,e.strokeText(a.text,i.x,o),e.shadowBlur=0,e.fillStyle=$.ink,e.fillText(a.text,i.x,o),e.restore()}}function Gn(e,t,n,r){let{border:a,numMin:o,iconPad:s}=Q;for(let r of t)r.lift<=0||(e.save(),e.globalAlpha=n.get(r.index).pin.opacity,e.strokeStyle=Q.lead,e.lineWidth=Q.leadWidth,e.beginPath(),e.moveTo(r.leadX,r.leadY),e.lineTo(r.leadX,r.leadY+r.lift),e.stroke(),e.restore());for(let c of t){let t=n.get(c.index),l=r===c.index,u=c.compact?t.compactW:t.w;e.save(),e.font=Q.font,e.globalAlpha=t.pin.opacity,e.shadowColor=Q.shadow,e.shadowBlur=4,e.shadowOffsetY=1,e.beginPath(),i(e,c.x,c.y,u,20,20/2),e.fillStyle=l?Q.activeBg:Q.bg,e.fill(),e.shadowColor=`transparent`,e.lineWidth=a,e.strokeStyle=Q.ink,e.beginPath(),i(e,c.x+a/2,c.y+a/2,u-a,20-a,(20-a)/2),e.stroke();let d=Math.max(o,t.numW),f=c.y+20/2+.5;e.textBaseline=`middle`,e.fillStyle=l?Q.activeInk:Q.ink,e.textAlign=`center`,e.fillText(t.num,c.x+a+d/2,f),t.icon&&!c.compact&&(e.textAlign=`left`,e.font=Q.iconFont,e.fillText(t.icon,c.x+a+d+s[0],f)),e.restore()}}function Kn(e,t,n,r){let[i,a]=pe[r],o=t/2,s=n*.4,c=Math.hypot(Math.max(o,t-o),Math.max(s,n-s));e.save(),e.translate(o,s),e.scale(1,n/t);let l=e.createRadialGradient(0,0,0,0,0,c);l.addColorStop(0,i),l.addColorStop(1,a),e.fillStyle=l,e.fillRect(-o,-s*(t/n),t,t/n*n),e.restore()}function qn(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,[n,n.getContext(`2d`)]}function Jn(e){e.getExtension(`WEBGL_lose_context`)?.loseContext()}function Yn(e,t){let n=document.createElement(`canvas`),r=n.getContext(`webgl2`,{antialias:!0,preserveDrawingBuffer:!0});if(!r)throw Error(`diorama capture: WebGL2 context unavailable`);let i;try{i=In(r,e,t)}catch(e){throw Jn(r),e}let a=Math.min(...r.getParameter(r.MAX_VIEWPORT_DIMS));return{async shot(r,o,s,c=2){let l=Math.min(c,a/Math.max(o,s)),u={cssW:o,cssH:s,dpr:l},d=Mn(e,t,r.year,r.eraMode),{matrix:f}=i.draw(r.cam,r.light,Nn(d,e),u),p=n.width,m=n.height,[h,g]=qn(p,m);r.backdrop!==!1&&Kn(g,p,m,r.light),g.drawImage(n,0,0);let[_,v]=qn(p,m);v.scale(l,l);let y=Hn(v,d),b=r.showLabels?e.labels:[],x=Un(v,b),S=Fn(f,u,d,e=>({full:y.get(e).w,compact:y.get(e).compactW}),b,e=>x[e],r.activeIndex);return Wn(v,S.labels,b,x),Gn(v,S.tags,y,r.activeIndex),{tilesImg:h,overlaysImg:_}},dispose(){i.dispose(),Jn(r)}}}export{ie as C,z as S,ye as _,Ln as a,B as b,Nn as c,xe as d,Se as f,ve as g,he as h,Bn as i,Fn as l,me as m,Yn as n,jn as o,Y as p,Kn as r,In as s,Q as t,Mn as u,ne as v,F as w,ae as x,se as y};