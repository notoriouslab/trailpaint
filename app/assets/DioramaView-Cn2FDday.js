import{D as e,E as t,M as n,S as r,a as i,c as a,d as o,f as s,i as c,k as l,m as u,n as d,o as f,p,s as m,u as h,v as g,w as _,x as v}from"./computeTile-BUqoJoob.js";import{a as y,c as b,f as x,i as S,l as C,n as ee,o as te,p as w,r as T,t as ne,u as E}from"./extent-C2DcxX6e.js";var D=n(l(),1),O=Math.PI/180;function k(e,t){return(e+180)/360*t}function A(e,t){let n=e*O;return(1-Math.log(Math.tan(n)+1/Math.cos(n))/Math.PI)/2*t}function j(e,t){let n=2**t,[r,i]=y(0,0,e),[a,o]=y(1,1,e),s=Math.floor(k(i,n)),c=Math.floor(k(o,n)),l=Math.max(0,Math.floor(A(r,n))),u=Math.min(n-1,Math.floor(A(a,n))),d=[];for(let e=l;e<=u;e++)for(let t=s;t<=c;t++)d.push({x:(t%n+n)%n,y:e});return d}function re(e,t,n,r,i,a){let o=(t+r/a)/2**e*360-180;return[c(e,n+i/a),o]}function M(e,t,n){let r=e.filter(t=>t.y===e[0].y).length,i=e.length/r,a=r*256,o=new Float32Array(a*i*256);return e.forEach((e,n)=>{let i=n%r,s=Math.floor(n/r),c=t[n];for(let e=0;e<256;e++)o.set(c.subarray(e*256,e*256+256),(s*256+e)*a+i*256)}),{data:o,width:a,height:i*256,z:n,x0:e[0].x,y0:e[0].y}}function N(e,t,n,r,i){let a=Math.min(t-1,Math.max(0,r)),o=Math.min(n-1,Math.max(0,i)),s=Math.min(t-2,Math.floor(a)),c=Math.min(n-2,Math.floor(o)),l=a-s,u=o-c,d=c*t+s,f=e[d]*(1-l)+e[d+1]*l,p=e[d+t]*(1-l)+e[d+t+1]*l;return f*(1-u)+p*u}function P(e,t,n){let r=2**e.z,i=k(n,r)-e.x0;i<0&&(i+=r);let a=A(t,r)-e.y0;return N(e.data,e.width,e.height,i*256-.5,a*256-.5)}function F(e,t,n){let r=new Float32Array(n*n);for(let i=0;i<n;i++)for(let a=0;a<n;a++){let[o,s]=y(a/(n-1),i/(n-1),t);r[i*n+a]=Math.max(0,P(e,o,s))}return r}function I(e,t,n,r){return N(e,t,t,n*(t-1),r*(t-1))}function ie(e,t,n,r,i,a,o=0){return[(i-.5)*n,(.5-a)*n,(I(e,t,i,a)+o)*r]}function ae(e,t,n){if(e.length===0)return[];let r=.5/(t-1),i=[{u:e[0][0],v:e[0][1],dist:0}],a=0;for(let t=1;t<e.length;t++){let[o,s]=e[t-1],[c,l]=e[t],u=Math.hypot(c-o,l-s),d=Math.max(1,Math.ceil(u/r));for(let e=1;e<=d;e++)a+=u/d*n,i.push({u:o+(c-o)*e/d,v:s+(l-s)*e/d,dist:a})}return i}var L=Math.atan(1/Math.SQRT2)*180/Math.PI,R=Math.PI/180,oe=15,z=85;function se(e){return Math.min(z,Math.max(oe,e))}function ce(e){return Math.min(4,Math.max(1,e))}function le(e,t,n,r,i,a){let o=e*R,s=t*R,c=[Math.sin(o)*Math.cos(s),Math.cos(o)*Math.cos(s),-Math.sin(s)],l=[Math.cos(o),-Math.sin(o),0],u=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],d=[r[0],r[1],(i.zMin+i.zMax)/2],f=i.sideMeters*Math.SQRT2/2,p=(i.zMax-i.zMin)/2,m=Math.hypot(f,p),h=m+i.sideMeters*Math.SQRT2,g=m/n,_=1/(a>=1?g*a:g),v=1/(a>=1?g:g/a),y=1/h,b=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],x=new Float32Array(16);return[[l,_],[u,v],[c,y]].forEach(([e,t],n)=>{x[0+n]=e[0]*t,x[4+n]=e[1]*t,x[8+n]=e[2]*t,x[12+n]=-b(e,d)*t}),x[15]=1,x}function ue(e,t,n,r){let[i,a,o]=e,s=t[0]*i+t[4]*a+t[8]*o+t[12],c=t[1]*i+t[5]*a+t[9]*o+t[13];return[(s+1)/2*n,(1-c)/2*r]}var B={yaw:45,pitch:L,zoom:1,pan:[0,0]},V=.6,H=.3,U=Math.PI/180;function de(e,t,n){let r=((e.yaw-t*V)%360+360)%360;return{...e,yaw:r,pitch:se(e.pitch+n*H)}}function W(e,t,n){let r=t/2*(1-1/n);return[Math.min(r,Math.max(-r,e[0])),Math.min(r,Math.max(-r,e[1]))]}function fe(e,t,n){let r=ce(e.zoom*t);return{...e,zoom:r,pan:W(e.pan,n,r)}}function pe(e,t,n,r,i){if(e.zoom<=1||r<=0)return e;let a=e.yaw*U,o=[Math.cos(a),-Math.sin(a)],s=[Math.sin(a),Math.cos(a)],c=t/r,l=n/(r*Math.sin(e.pitch*U)),u=[e.pan[0]-o[0]*c+s[0]*l,e.pan[1]-o[1]*c+s[1]*l];return{...e,pan:W(u,i,e.zoom)}}var me=4e3,he=2;function ge(e){return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function _e(e){return 1-(1-e)**3}var G=(e,t,n)=>e+(t-e)*n;function ve(e,t,n,r){let i=Math.min(1,Math.max(0,n));return{yaw:((r===void 0?t.yaw:e.yaw+r*i)%360+360)%360,pitch:G(e.pitch,t.pitch,i),zoom:G(e.zoom,t.zoom,i),pan:[G(e.pan[0],t.pan[0],i),G(e.pan[1],t.pan[1],i)]}}var ye=Math.PI/180;function be(e,t,n,r){let i=ce(Math.max(e.zoom,he)),a=e.yaw*ye,o=(t[2]-r)/Math.tan(e.pitch*ye),s=[t[0]+Math.sin(a)*o,t[1]+Math.cos(a)*o];return{...e,zoom:i,pan:W(s,n,i)}}function xe(){return{...B,yaw:((B.yaw-60)%360+360)%360}}function Se(e,t,n,r,i){let a=t,o=n/(a-1),s=n/2,c=a*a+8*a+4,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Uint32Array(((a-1)*(a-1)*2+4*(a-1)*2+2)*3),f=(t,n)=>e[n*a+t]*r,p=e=>-s+e*o,m=e=>s-e*o,h=0,g=(e,t,n,r,i,a)=>(l[h*3]=e,l[h*3+1]=t,l[h*3+2]=n,u[h*3]=r,u[h*3+1]=i,u[h*3+2]=a,h++);for(let e=0;e<a;e++)for(let t=0;t<a;t++){let n=Math.max(0,t-1),r=Math.min(a-1,t+1),i=Math.max(0,e-1),s=Math.min(a-1,e+1),c=(f(r,e)-f(n,e))/((r-n)*o),l=(f(t,i)-f(t,s))/((s-i)*o),u=Math.hypot(c,l,1);g(p(t),m(e),f(t,e),-c/u,-l/u,1/u)}let _=0,v=(e,t,n)=>{d[_++]=e,d[_++]=t,d[_++]=n};for(let e=0;e<a-1;e++)for(let t=0;t<a-1;t++){let n=e*a+t,r=n+1,i=n+a,o=i+1;v(n,i,r),v(r,i,o)}let y=[{edge:K(a).map(e=>[a-1-e,0]),n:[0,1]},{edge:K(a).map(e=>[a-1,a-1-e]),n:[1,0]},{edge:K(a).map(e=>[e,a-1]),n:[0,-1]},{edge:K(a).map(e=>[0,e]),n:[-1,0]}];for(let{edge:e,n:t}of y){let n=h;for(let[n,r]of e)g(p(n),m(r),f(n,r),t[0],t[1],0);let r=h;for(let[n,r]of e)g(p(n),m(r),i,t[0],t[1],0);for(let e=0;e<a-1;e++)v(n+e,r+e,n+e+1),v(n+e+1,r+e,r+e+1)}let b=g(-s,s,i,0,0,-1),x=g(s,s,i,0,0,-1),S=g(s,-s,i,0,0,-1),C=g(-s,-s,i,0,0,-1);return v(b,x,S),v(b,S,C),{positions:l,normals:u,indices:d}}function K(e){return Array.from({length:e},(e,t)=>t)}function Ce(e){let t=e,n=new Float32Array((t*t+8*t+4)*3),r=0;for(let e=0;e<t;e++)for(let i=0;i<t;i++)n[r++]=0,n[r++]=i/(t-1),n[r++]=e/(t-1);for(let e=0;e<4;e++)for(let e of[1,0])for(let i=0;i<t;i++)n[r++]=1,n[r++]=e,n[r++]=0;for(let e=0;e<4;e++)n[r++]=2,n[r++]=0,n[r++]=0;return n}var we=new Set([`wood`,`forest`,`nature_reserve`,`park`]);function Te(e,t){return e===`water`?`water`:e===`landuse`&&we.has(String(t.kind))?`wood`:null}var Ee=new Set([`highway`,`major_road`,`minor_road`,`path`]);function De(e,t){if(e===`roads`){if(t.is_tunnel===!0)return null;let e=String(t.kind);return Ee.has(e)?e:null}return e===`water`?t.kind===`river`?`river`:`stream`:null}var Oe=13,ke=9,Ae=25;function je(e){for(let t=Oe;t>=ke;t--)if(j(e,t).length<=Ae)return t;return null}function Me(e,t,n,r,i,a,o){return E(re(e,t,n,r,i,a),o)}function Ne(e,t=512){let n=new Uint8ClampedArray(t*t*4);for(let e=3;e<n.length;e+=4)n[e]=255;let r=[];for(let i of e){let e=i.kind===`water`?0:1,a=t,o=-1,s=[],c=[];for(let e of i.rings){let n=e.length/2;for(let r=0;r<n;r++){let i=e[r*2],l=e[r*2+1],u=e[(r+1)%n*2],d=e[(r+1)%n*2+1];if(l===d)continue;let f=Math.max(0,Math.floor(Math.min(l,d)*t-.5)),p=Math.min(t-1,Math.ceil(Math.max(l,d)*t-.5));f>p||(s.push(i,l,u,d),c.push(f,p),f<a&&(a=f),p>o&&(o=p))}}if(o<a)continue;let l=Array.from({length:o-a+1},()=>[]);for(let e=0;e<c.length/2;e++)for(let t=c[e*2];t<=c[e*2+1];t++)l[t-a].push(e);for(let i=a;i<=o;i++){let o=(i+.5)/t;r.length=0;for(let e of l[i-a]){let t=s[e*4],n=s[e*4+1],i=s[e*4+2],a=s[e*4+3];n<=o!=a<=o&&r.push(t+(o-n)/(a-n)*(i-t))}r.sort((e,t)=>e-t);for(let a=0;a+1<r.length;a+=2){let o=Math.max(0,Math.ceil(r[a]*t-.5)),s=Math.min(t-1,Math.ceil(r[a+1]*t-.5)-1);for(let r=o;r<=s;r++)n[(i*t+r)*4+e]=255}}}return n}var Pe=2,Fe=3;async function Ie(e,t,n){let r=je(e);if(r===null)return{polygons:[],lines:[]};let i=j(e,r),a;try{a=await Promise.all(i.map(e=>n(`https://api.protomaps.com/tiles/v4/${r}/${e.x}/${e.y}.mvt?key=${encodeURIComponent(t)}`)))}catch{return null}let o=[],s=[];return i.forEach((t,n)=>{let i=new u(new p(a[n]));for(let n of[`water`,`landuse`,`roads`]){let a=i.layers[n];if(a)for(let i=0;i<a.length;i++){let c=a.feature(i),l=n=>{let i=[];for(let a of n)i.push(...Me(r,t.x,t.y,a.x,a.y,c.extent,e));return i};if(c.type===Fe){let e=Te(n,c.properties);e&&o.push({kind:e,rings:c.loadGeometry().map(l)})}else if(c.type===Pe){let e=De(n,c.properties);if(e)for(let t of c.loadGeometry())s.push({kind:e,points:l(t)})}}}}),{polygons:o,lines:s}}var Le={highway:5,major_road:4,minor_road:2.5,path:2,river:4,stream:2},Re=2e4,ze=6,Be=10;function Ve(e,t,n){let r=new Uint8Array(t*t*2),i=n>Re;for(let n of e){if(i&&(n.kind===`minor_road`||n.kind===`path`))continue;let e=+(n.kind===`river`||n.kind===`stream`),a=Le[n.kind]*t/2048/2,o=n.kind===`path`,s=n.points,c=0;for(let n=0;n+3<s.length;n+=2){let i=s[n]*t,l=s[n+1]*t,u=s[n+2]*t,d=s[n+3]*t,f=u-i,p=d-l,m=f*f+p*p,h=Math.sqrt(m),g=a+1,_=Math.max(0,Math.floor(Math.min(i,u)-g)),v=Math.min(t-1,Math.ceil(Math.max(i,u)+g)),y=Math.max(0,Math.floor(Math.min(l,d)-g)),b=Math.min(t-1,Math.ceil(Math.max(l,d)+g));for(let n=y;n<=b;n++){let s=n+.5;for(let u=_;u<=v;u++){let d=u+.5,g=m>0?Math.min(1,Math.max(0,((d-i)*f+(s-l)*p)/m)):0;if(o&&(c+g*h)%Be>=ze)continue;let _=Math.hypot(d-(i+g*f),s-(l+g*p)),v=Math.min(1,Math.max(0,a+.5-_));if(v<=0)continue;let y=(n*t+u)*2+e,b=Math.round(v*255);b>r[y]&&(r[y]=b)}}c+=h}}return r}var He=1e4;function Ue(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function We(e,t,n,r,i){if(n>He)return[];let a=Math.floor(Math.sqrt(r)),o=Ue(i),s=[];for(let n=0;n<a;n++)for(let r=0;r<a;r++){let i=(r+o())/a,c=(n+o())/a,l=Math.min(t-1,Math.floor(i*t)),u=(Math.min(t-1,Math.floor(c*t))*t+l)*4;e[u+1]>0&&e[u]===0&&s.push([i,c])}return s}var Ge=5e3,Ke=2400,qe=2,Je=2048,Ye=1024;function Xe(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}async function Ze(e,t){let n=T(e);if(!n)return null;let r=te(t.viewportWidth),i=n.sideMeters,a=C(i,r,n.center[0]),c=j(n,a),l=new o(s,t.fetchDemPixels,Math.max(64,c.length)),u=0;t.onProgress?.(0,c.length);let d=Promise.all(c.map(e=>l.get(a,e.x,e.y).then(e=>(t.onProgress?.(++u,c.length),e)))),f=t.protomapsKey?Ie(n,t.protomapsKey,t.fetchBuffer).catch(e=>(console.warn(`diorama: land features unavailable`,e),null)):Promise.resolve(null),[p,m]=await Promise.all([d,f]);if(p.some(e=>e===null))return null;let g=F(M(c,p,a),n,r);for(let e=0;e<qe;e++)g=h(g,r);let _=S(g,i),v=1/0,y=-1/0;for(let e of g)e<v&&(v=e),e>y&&(y=e);let x=m&&m.polygons.length>0?Ne(m.polygons,512):null,w=b(t.viewportWidth),E=w?Ye:Je,D=m&&m.lines.length>0?Ve(m.lines,E,i):null,O=x?We(x,512,i,w?Ke:Ge,Xe(e.name)):[],k=new Float32Array(O.length*3);return O.forEach(([e,t],n)=>k.set(ie(g,r,i,_,e,t),n*3)),{extent:n,grid:r,heights:g,exag:_,baseZ:ne(v,i,_),zTop:y*_,contour:ee(i),mask:x,lines:D,lineSize:E,treeOffsets:k,treeHeight:Math.max(27,i*.015)}}function Qe(e=a){let t=e.azimuth*Math.PI/180,n=e.altitude*Math.PI/180;return[Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),Math.sin(n)]}var q=[1,.9,.8,.68];function $e(e,t,n){let r=(t,n)=>{let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`diorama shader compile failed: ${t}`)}return r},i=r(e.VERTEX_SHADER,t),a=r(e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS)&&!e.isContextLost()){let t=e.getProgramInfoLog(o);throw e.deleteProgram(o),Error(`diorama program link failed: ${t}`)}return o}function J(e,t,n,r,i,a=0){let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW);let s=e.getAttribLocation(t,n);return s>=0&&(e.enableVertexAttribArray(s),e.vertexAttribPointer(s,i,e.FLOAT,!1,0,0),a&&e.vertexAttribDivisor(s,a)),o}function Y(e){let t=parseInt(e.slice(1,7),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function X(e){let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:`${t}.0`}function Z(e){return`vec3(${(typeof e==`string`?Y(e):e).map(X).join(`, `)})`}function et(e,t,n){return Object.fromEntries(n.map(n=>[n,e.getUniformLocation(t,n)]))}var tt=`#f4ecd8`,nt=`#c9d6a3`,rt=`#a9c8d4`,it=`#b89a74`,at=`#8a7d6b`,ot=`#7fa6b8`,st=`#version 300 es
in vec3 aPos;
in vec3 aNormal;
in vec3 aAux;
uniform mat4 uMatrix;
uniform float uExag;
out vec3 vNormal;
out vec3 vAux;
out float vH;
void main() {
  vNormal = aNormal;
  vAux = aAux;
  vH = aPos.z / uExag;
  gl_Position = uMatrix * vec4(aPos, 1.0);
}`,ct=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vAux;
in float vH;
uniform sampler2D uMask;
uniform sampler2D uLines;
uniform float uContourMinor;
uniform float uContourMajor;
out vec4 outColor;

// the sun never moves: a constant, not a uniform
const vec3 SUN = ${Z(Qe())};
const vec3 PAPER = ${Z(tt)};
const vec3 WOOD = ${Z(nt)};
const vec3 WATER = ${Z(rt)};
const vec3 WALL = ${Z(it)};
const vec3 INK = ${Z(f)};
const vec3 ROAD = ${Z(at)};
const vec3 RIVER = ${Z(ot)};

// 1 on a 1 px wide line where x crosses an integer, 0 elsewhere. The
// derivative w = fwidth(x) is taken by the caller outside any branch:
// derivatives inside non-uniform control flow are undefined on some GPUs.
float lineAt(float x, float w) {
  if (w <= 0.0) return 0.0;
  return 1.0 - clamp(abs(fract(x + 0.5) - 0.5) / w, 0.0, 1.0);
}

float band(float shade) {
  float d = shade - ${X(m)};
  if (d >= ${X(i[0])}) return ${X(q[0])};
  if (d >= ${X(i[1])}) return ${X(q[1])};
  if (d >= ${X(i[2])}) return ${X(q[2])};
  return ${X(q[3])};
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
  vec2 lines = texture(uLines, uv).rg;
  float fw = fwidth(m.r);
  float wRipple = fwidth(uv.y * 80.0);
  vec3 col;
  if (kind < 0.5) {
    vec3 base = m.r > 0.5 ? WATER : (m.g > 0.5 ? WOOD : PAPER);
    col = base * band(clamp(dot(n, SUN), 0.0, 1.0));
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
    // shoreline: where the filtered water mask crosses one half
    float shore = fw > 0.0 ? 1.0 - clamp(abs(m.r - 0.5) / fw, 0.0, 1.0) : 0.0;
    ink = shore * 0.6;
    if (fe > 0.0) ink = max(ink, (1.0 - clamp(edge / fe, 0.0, 1.0)) * 0.85);
    col = mix(col, INK, ink);
  } else if (kind < 1.5) {
    float light = 0.82 + 0.18 * clamp(dot(n, SUN) + 0.3, 0.0, 1.0);
    col = mix(WALL, WALL * 0.78, lineAt(strata, wStrata) * 0.7) * light;
    if (ft > 0.0) col = mix(col, INK, (1.0 - clamp((1.0 - t) / ft, 0.0, 1.0)) * 0.85);
  } else {
    col = WALL * 0.6;
  }
  outColor = vec4(col, 1.0);
}`,lt=[`uMatrix`,`uExag`,`uMask`,`uLines`,`uContourMinor`,`uContourMajor`],ut=class{gl;program;vao;buffers=[];texture;lineTexture;count;loc;constructor(e,t,n,r,i,a,o){this.gl=e,this.program=$e(e,st,ct),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers.push(J(e,this.program,`aPos`,t.positions,3),J(e,this.program,`aNormal`,t.normals,3),J(e,this.program,`aAux`,n,3));let s=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,s),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW),this.buffers.push(s),e.bindVertexArray(null),this.count=t.indices.length,this.texture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.texture),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let c=r?i:1,l=r?new Uint8Array(r.buffer,r.byteOffset,r.byteLength):new Uint8Array([0,0,0,255]);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,c,c,0,e.RGBA,e.UNSIGNED_BYTE,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.lineTexture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.lineTexture),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let u=a?o:1;e.texImage2D(e.TEXTURE_2D,0,e.RG8,u,u,0,e.RG,e.UNSIGNED_BYTE,a??new Uint8Array([0,0])),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=et(e,this.program,lt)}draw(e){let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform1f(this.loc.uExag,e.exag),t.uniform1f(this.loc.uContourMinor,e.contourMinor),t.uniform1f(this.loc.uContourMajor,e.contourMajor),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.texture),t.uniform1i(this.loc.uMask,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.lineTexture),t.uniform1i(this.loc.uLines,1),t.bindVertexArray(this.vao),t.drawElements(t.TRIANGLES,this.count,t.UNSIGNED_INT,0),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteTexture(this.texture),e.deleteTexture(this.lineTexture),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},dt=[`uMatrix`,`uViewport`,`uHalfWidth`,`uColor`,`uAlpha`,`uDashed`,`uPxPerMeter`,`uDpr`],ft=Y(`#4a4440`),pt=Y(`#fbf6ea`),mt=`#version 300 es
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
}`,ht=`#version 300 es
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
}`;function gt(e){let t=Math.max(0,e.length-1),n=new Float32Array(t*6*3),r=new Float32Array(t*6*3),i=new Float32Array(t*6),a=new Float32Array(t*6),o=new Float32Array(t*6),s=0,c=(t,c,l,u)=>{n.set(e[t].p,s*3),r.set(e[c].p,s*3),i[s]=l,a[s]=u,o[s]=e[t].dist,s++};for(let e=0;e<t;e++){let t=e,n=e+1;c(t,n,-1,1),c(t,n,1,1),c(n,t,-1,-1),c(t,n,1,1),c(n,t,1,-1),c(n,t,-1,-1)}return{pos:n,other:r,side:i,dirSign:a,dist:o,count:s}}var _t=class{gl;program;items=[];loc;constructor(e,t){this.gl=e,this.program=$e(e,mt,ht);for(let n of t){let t=gt(n.points);if(t.count===0)continue;let r=e.createVertexArray();e.bindVertexArray(r);let i=[J(e,this.program,`aPos`,t.pos,3),J(e,this.program,`aOther`,t.other,3),J(e,this.program,`aSide`,t.side,1),J(e,this.program,`aDirSign`,t.dirSign,1),J(e,this.program,`aDist`,t.dist,1)];e.bindVertexArray(null),this.items.push({vao:r,buffers:i,count:t.count})}this.loc=et(e,this.program,dt)}draw(e){if(this.items.length===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform2f(this.loc.uViewport,e.viewport[0],e.viewport[1]),t.uniform1f(this.loc.uPxPerMeter,e.pxPerMeter),t.uniform1f(this.loc.uDpr,e.dpr),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);let n=(n,r,i,a)=>{t.uniform1f(this.loc.uHalfWidth,n*e.dpr),t.uniform3fv(this.loc.uColor,r),t.uniform1f(this.loc.uAlpha,i),t.uniform1f(this.loc.uDashed,+!!a);for(let e of this.items)t.bindVertexArray(e.vao),t.drawArrays(t.TRIANGLES,0,e.count)};t.depthMask(!1),n(3.5,pt,.85,!1),t.depthMask(!0),n(2,ft,.95,!0),t.bindVertexArray(null),t.disable(t.BLEND)}dispose(){let e=this.gl;for(let t of this.items){for(let n of t.buffers)e.deleteBuffer(n);e.deleteVertexArray(t.vao)}e.deleteProgram(this.program)}},vt=8,yt=4,bt=.6,Q=.36,xt=.4,St=bt-xt,Ct=`#version 300 es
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
void main() {
  vNormal = aNormal;
  vPart = aPart;
  vTint = aTint;
  vZ = aLocal.z;
  gl_Position = uMatrix * vec4(aOffset + aLocal * aScale, 1.0);
}`,wt=`#version 300 es
precision highp float;
in vec3 vNormal;
in float vPart;
in float vTint;
in float vZ;
const vec3 SUN = ${Z(Qe())};
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), SUN);
  if (vPart > 0.5) {
    outColor = vec4(${Z(`#6b4f35`)} * (0.75 + 0.25 * max(d, 0.0)), 1.0);
    return;
  }
  vec3 crown = vTint < 0.5 ? ${Z(`#8fae62`)} : (vTint < 1.5 ? ${Z(`#6f8f4a`)} : ${Z(`#5a7b40`)});
  float band = d > 0.55 ? 1.0 : (d > 0.15 ? 0.86 : 0.72);
  // underside in its own shade: 0.78 at the crown base, 1 from two thirds up
  float under = mix(0.78, 1.0, smoothstep(${X(St)}, 0.75, vZ));
  outColor = vec4(crown * band * under, 1.0);
}`;function Tt(){let e=[],t=[],n=[],r=(r,i,a)=>{e.push(...r),t.push(...i),n.push(a)},i=(e,t)=>{let n=e/yt*Math.PI,r=t/vt*2*Math.PI,i=Math.sin(n)*Math.cos(r),a=Math.sin(n)*Math.sin(r),o=Math.cos(n),s=[Q*i,Q*a,bt+xt*o],c=[i/Q,a/Q,o/xt],l=Math.hypot(c[0],c[1],c[2]);return{p:s,n:c.map(e=>e/l)}},a=(e,t,n)=>{r(e.p,e.n,0),r(t.p,t.n,0),r(n.p,n.n,0)};for(let e=0;e<yt;e++)for(let t=0;t<vt;t++){let n=i(e,t),r=i(e+1,t),o=i(e+1,t+1),s=i(e,t+1);e>0&&a(n,r,s),e<yt-1&&a(s,r,o)}let o=.06,s=.3;for(let e=0;e<4;e++){let t=e/4*2*Math.PI,n=(e+1)/4*2*Math.PI,i=(t+n)/2,a=[Math.cos(i),Math.sin(i),0],c=[o*Math.cos(t),o*Math.sin(t)],l=[o*Math.cos(n),o*Math.sin(n)];r([c[0],c[1],0],a,1),r([l[0],l[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],s],a,1)}return{local:new Float32Array(e),normal:new Float32Array(t),part:new Float32Array(n),count:n.length}}var Et=class{gl;program;vao;buffers;count;instances;uMatrix;constructor(e,t,n){this.gl=e,this.program=$e(e,Ct,wt);let r=Tt();this.instances=t.length/3;let i=new Float32Array(this.instances),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++)i[e]=n*(.8+.4*(e*.6180339887%1)),a[e]=Math.floor(e*.7548776662%1*3);this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[J(e,this.program,`aLocal`,r.local,3),J(e,this.program,`aNormal`,r.normal,3),J(e,this.program,`aPart`,r.part,1),J(e,this.program,`aOffset`,t,3,1),J(e,this.program,`aScale`,i,1,1),J(e,this.program,`aTint`,a,1,1)],e.bindVertexArray(null),this.count=r.count,this.uMatrix=e.getUniformLocation(this.program,`uMatrix`)}draw(e){if(this.instances===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.uMatrix,!1,e),t.bindVertexArray(this.vao),t.drawArraysInstanced(t.TRIANGLES,0,this.count,this.instances),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},$=v(),Dt=2,Ot=.6,kt=e=>({sideMeters:e.extent.sideMeters,zMin:e.baseZ,zMax:e.zTop+e.treeHeight}),At=()=>window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches===!0;function jt(e){let[t,n]=(0,D.useState)(0),r=(0,D.useRef)(!1);return(0,$.jsx)(Mt,{...e,introDoneRef:r,onRetry:()=>n(e=>e+1)},t)}function Mt({project:n,currentYear:i,eraMode:a,activeIndex:o,onSelect:s,onRetry:c,introDoneRef:l}){let u=(0,D.useRef)(null),f=(0,D.useRef)(new Map),p=(0,D.useRef)(B),m=(0,D.useRef)(()=>{}),h=(0,D.useRef)(0),[v,y]=(0,D.useState)({status:`loading`,done:0,total:0}),[b,S]=(0,D.useState)(!1),[C,ee]=(0,D.useState)(0),[te,T]=(0,D.useState)(null),[ne,O]=(0,D.useState)(o);ne!==o&&(O(o),T(null));let k=(0,D.useRef)(1),A=(0,D.useRef)(null),j=(0,D.useRef)(o),re=(0,D.useRef)(o),M=(0,D.useCallback)(()=>{h.current||=requestAnimationFrame(()=>{h.current=0,m.current()})},[]),N=(0,D.useCallback)((e,t,n,r)=>{At()?(p.current=e,A.current=null):A.current={from:p.current,to:e,start:performance.now(),ms:t,ease:n,yawDelta:r},M()},[M]);(0,D.useEffect)(()=>{let e=!1,t=document.createElement(`canvas`);t.width=256,t.height=256;let r=t.getContext(`2d`,{willReadFrequently:!0});return Ze(n,{viewportWidth:window.innerWidth,protomapsKey:g,fetchDemPixels:d(()=>r),fetchBuffer:async e=>{let t=await fetch(e);if(!t.ok)throw Error(`land ${t.status}`);return t.arrayBuffer()},onProgress:(t,n)=>{e||y({status:`loading`,done:t,total:n})}}).then(t=>{e||y(t?{status:`ready`,scene:t}:{status:`error`})}).catch(t=>{console.warn(`diorama: scene load failed`,t),e||y({status:`error`})}),()=>{e=!0}},[n]);let P=v.status===`ready`?v.scene:null,F=(0,D.useMemo)(()=>{if(!P)return[];let o=r(n.routes),s=[];return n.spots.forEach((n,r)=>{if(o.has(n.id)||!e(n.era,i,a))return;let[c,l]=E(n.latlng,P.extent),u=ie(P.heights,P.grid,P.extent.sideMeters,P.exag,c,l);s.push({index:r,spot:n,p:u,opacity:Math.max(Ot,t(n.era,i))})}),s},[P,n,i,a]),I=(0,D.useRef)(F);(0,D.useEffect)(()=>{let e=u.current;if(!P||!e)return;let t=e.getContext(`webgl2`,{antialias:!0});if(!t)throw Error(`diorama: WebGL2 context unavailable`);let r=P.extent.sideMeters,i=new ut(t,Se(P.heights,P.grid,r,P.exag,P.baseZ),Ce(P.grid),P.mask,512,P.lines,P.lineSize),a=new Et(t,P.treeOffsets,P.treeHeight),o=new _t(t,n.routes.filter(e=>!e.hidden&&e.pts.length>1).map(e=>({points:ae(e.pts.map(e=>E(e,P.extent)),P.grid,r).map(e=>({p:ie(P.heights,P.grid,r,P.exag,e.u,e.v,2),dist:e.dist}))}))),s=kt(P),c=()=>{let t=Math.min(Dt,window.devicePixelRatio||1),n=Math.max(1,Math.round(e.clientWidth*t)),r=Math.max(1,Math.round(e.clientHeight*t));return(e.width!==n||e.height!==r)&&(e.width=n,e.height=r),t};m.current=()=>{if(t.isContextLost())return;let n=A.current,r=!1;if(n){let e=(performance.now()-n.start)/n.ms;p.current=ve(n.from,n.to,n.ease(Math.min(1,e)),n.yawDelta),e<1?r=!0:A.current=null}let l=c(),u=e.clientWidth||1,d=e.clientHeight||1,m=p.current,h=le(m.yaw,m.pitch,m.zoom,m.pan,s,u/d);t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),i.draw({matrix:h,exag:P.exag,contourMinor:P.contour.minor,contourMajor:P.contour.major}),a.draw(h);let g=(s.zMin+s.zMax)/2,_=m.yaw*Math.PI/180,v=ue([m.pan[0],m.pan[1],g],h,u,d),y=ue([m.pan[0]+Math.cos(_),m.pan[1]-Math.sin(_),g],h,u,d);k.current=Math.hypot(y[0]-v[0],y[1]-v[1]),o.draw({matrix:h,viewport:[e.width,e.height],dpr:l,pxPerMeter:k.current*l});for(let e of I.current){let t=f.current.get(e.index);if(!t)continue;let[n,r]=ue(e.p,h,u,d);t.style.transform=`translate(${n-28/2}px, ${r-28/2}px)`}r&&M()};let l=e=>{e.preventDefault(),S(!0)},d=()=>{S(!1),ee(e=>e+1)};e.addEventListener(`webglcontextlost`,l),e.addEventListener(`webglcontextrestored`,d);let h=new ResizeObserver(()=>M());return h.observe(e),M(),()=>{e.removeEventListener(`webglcontextlost`,l),e.removeEventListener(`webglcontextrestored`,d),h.disconnect(),m.current=()=>{},i.dispose(),a.dispose(),o.dispose()}},[P,n,C,M]),(0,D.useEffect)(()=>{I.current=F,M()},[F,o,M]);let L=n.layout===`site`;(0,D.useEffect)(()=>{if(!P)return;o!==re.current&&(re.current=o,j.current=o);let e=P.extent.sideMeters,t=kt(P),n=(t.zMin+t.zMax)/2;L&&(j.current=null);let r=j.current===null?void 0:F.find(e=>e.index===j.current);if(r&&(j.current=null),l.current)r&&N(be(p.current,r.p,e,n),800,ge);else{l.current=!0;let t=r?be(B,r.p,e,n):B;p.current=xe(),N(t,me,_e,60)}},[P,F,o,L,l,N]),(0,D.useEffect)(()=>()=>{cancelAnimationFrame(h.current),h.current=0},[]);let R=(0,D.useRef)(new Map),oe=(0,D.useRef)(!1),z=P?.extent.sideMeters??1,se=e=>{A.current=null;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}R.current.set(e.pointerId,{x:e.clientX,y:e.clientY}),oe.current=e.button===2},ce=e=>{let t=R.current.get(e.pointerId);if(!t)return;let n=R.current;if(n.size===1){let n=e.clientX-t.x,r=e.clientY-t.y;p.current=oe.current?pe(p.current,n,r,k.current,z):de(p.current,n,r)}else if(n.size===2){let[r,i]=[...n.entries()],a=r[0]===e.pointerId?i[1]:r[1],o=Math.hypot(t.x-a.x,t.y-a.y),s=Math.hypot(e.clientX-a.x,e.clientY-a.y),c=o>0?fe(p.current,s/o,z):p.current;c=pe(c,(e.clientX-t.x)/2,(e.clientY-t.y)/2,k.current,z),p.current=c}n.set(e.pointerId,{x:e.clientX,y:e.clientY}),M()},V=e=>{R.current.delete(e.pointerId)};(0,D.useEffect)(()=>{let e=u.current;if(!e)return;let t=e=>{e.preventDefault(),A.current=null,p.current=fe(p.current,Math.exp(-e.deltaY*.0015),z),M()};return e.addEventListener(`wheel`,t,{passive:!1}),()=>e.removeEventListener(`wheel`,t)},[z,M]);let H=o===null?void 0:F.find(e=>e.index===o),U=!L&&H&&te!==o;return(0,$.jsxs)(`div`,{className:`diorama`,onContextMenu:e=>e.preventDefault(),children:[(0,$.jsx)(`canvas`,{ref:u,className:`diorama__canvas`,onPointerDown:se,onPointerMove:ce,onPointerUp:V,onPointerCancel:V,onDoubleClick:()=>{A.current=null,p.current=B,M()}}),(0,$.jsx)(`div`,{className:`diorama__pins`,children:F.map(e=>(0,$.jsx)(`div`,{ref:t=>{t?f.current.set(e.index,t):f.current.delete(e.index)},className:`diorama__pin`,style:{opacity:e.opacity},onClick:()=>{T(null),s(e.index)},children:(0,$.jsx)(`div`,{style:x(o===e.index),children:e.spot.num})},e.spot.id))}),U&&(0,$.jsxs)(`div`,{className:`diorama__card`,children:[(0,$.jsx)(`button`,{className:`diorama__card-close`,"aria-label":`close`,onClick:()=>T(o),children:`×`}),(0,$.jsx)(w,{spot:H.spot},H.spot.photo??``)]}),v.status===`loading`&&(0,$.jsxs)(`div`,{className:`diorama__status`,children:[_(`player.diorama.loading`),v.total>0&&` ${v.done}/${v.total}`]}),(v.status===`error`||b)&&(0,$.jsx)(`button`,{className:`diorama__status diorama__status--retry`,onClick:c,children:_(`player.diorama.lost`)}),P&&(0,$.jsxs)(`div`,{className:`diorama__attrib`,children:[`Terrain: `,(0,$.jsx)(`a`,{href:`https://registry.opendata.aws/terrain-tiles/`,target:`_blank`,rel:`noopener noreferrer`,children:`Terrain Tiles`}),` (SRTM, USGS 3DEP, GMTED)`,(P.mask||P.lines)&&` · © OpenStreetMap contributors, Protomaps`]})]})}export{jt as default};