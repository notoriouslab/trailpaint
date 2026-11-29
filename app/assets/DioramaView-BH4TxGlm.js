import{D as e,E as t,M as n,S as r,a as i,c as a,d as o,f as s,i as c,k as l,m as u,n as d,o as f,p,s as m,u as h,v as g,w as _,x as v}from"./computeTile-BUqoJoob.js";import{a as y,c as b,f as x,i as S,l as C,n as ee,o as w,p as T,r as te,t as ne,u as E}from"./extent-C2DcxX6e.js";var D=n(l(),1),O=Math.PI/180;function k(e,t){return(e+180)/360*t}function A(e,t){let n=e*O;return(1-Math.log(Math.tan(n)+1/Math.cos(n))/Math.PI)/2*t}function j(e,t){let n=2**t,[r,i]=y(0,0,e),[a,o]=y(1,1,e),s=Math.floor(k(i,n)),c=Math.floor(k(o,n)),l=Math.max(0,Math.floor(A(r,n))),u=Math.min(n-1,Math.floor(A(a,n))),d=[];for(let e=l;e<=u;e++)for(let t=s;t<=c;t++)d.push({x:(t%n+n)%n,y:e});return d}function M(e,t,n,r,i,a){let o=(t+r/a)/2**e*360-180;return[c(e,n+i/a),o]}function N(e,t,n){let r=e.filter(t=>t.y===e[0].y).length,i=e.length/r,a=r*256,o=new Float32Array(a*i*256);return e.forEach((e,n)=>{let i=n%r,s=Math.floor(n/r),c=t[n];for(let e=0;e<256;e++)o.set(c.subarray(e*256,e*256+256),(s*256+e)*a+i*256)}),{data:o,width:a,height:i*256,z:n,x0:e[0].x,y0:e[0].y}}function P(e,t,n,r,i){let a=Math.min(t-1,Math.max(0,r)),o=Math.min(n-1,Math.max(0,i)),s=Math.min(t-2,Math.floor(a)),c=Math.min(n-2,Math.floor(o)),l=a-s,u=o-c,d=c*t+s,f=e[d]*(1-l)+e[d+1]*l,p=e[d+t]*(1-l)+e[d+t+1]*l;return f*(1-u)+p*u}function F(e,t,n){let r=2**e.z,i=k(n,r)-e.x0;i<0&&(i+=r);let a=A(t,r)-e.y0;return P(e.data,e.width,e.height,i*256-.5,a*256-.5)}function re(e,t,n){let r=new Float32Array(n*n);for(let i=0;i<n;i++)for(let a=0;a<n;a++){let[o,s]=y(a/(n-1),i/(n-1),t);r[i*n+a]=Math.max(0,F(e,o,s))}return r}function ie(e,t,n,r){return P(e,t,t,n*(t-1),r*(t-1))}function I(e,t,n,r,i,a,o=0){return[(i-.5)*n,(.5-a)*n,(ie(e,t,i,a)+o)*r]}function ae(e,t,n){if(e.length===0)return[];let r=.5/(t-1),i=[{u:e[0][0],v:e[0][1],dist:0}],a=0;for(let t=1;t<e.length;t++){let[o,s]=e[t-1],[c,l]=e[t],u=Math.hypot(c-o,l-s),d=Math.max(1,Math.ceil(u/r));for(let e=1;e<=d;e++)a+=u/d*n,i.push({u:o+(c-o)*e/d,v:s+(l-s)*e/d,dist:a})}return i}var L=Math.atan(1/Math.SQRT2)*180/Math.PI,R=Math.PI/180,z=15,oe=85;function se(e){return Math.min(oe,Math.max(z,e))}function ce(e){return Math.min(4,Math.max(1,e))}function le(e,t,n,r,i,a){let o=e*R,s=t*R,c=[Math.sin(o)*Math.cos(s),Math.cos(o)*Math.cos(s),-Math.sin(s)],l=[Math.cos(o),-Math.sin(o),0],u=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],d=[r[0],r[1],(i.zMin+i.zMax)/2],f=i.sideMeters*Math.SQRT2/2,p=(i.zMax-i.zMin)/2,m=Math.hypot(f,p),h=m+i.sideMeters*Math.SQRT2,g=m/n,_=1/(a>=1?g*a:g),v=1/(a>=1?g:g/a),y=1/h,b=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],x=new Float32Array(16);return[[l,_],[u,v],[c,y]].forEach(([e,t],n)=>{x[0+n]=e[0]*t,x[4+n]=e[1]*t,x[8+n]=e[2]*t,x[12+n]=-b(e,d)*t}),x[15]=1,x}function B(e,t,n,r){let[i,a,o]=e,s=t[0]*i+t[4]*a+t[8]*o+t[12],c=t[1]*i+t[5]*a+t[9]*o+t[13];return[(s+1)/2*n,(1-c)/2*r]}var ue={yaw:45,pitch:L,zoom:1,pan:[0,0]},de=.6,fe=.3,V=Math.PI/180;function pe(e,t,n){let r=((e.yaw-t*de)%360+360)%360;return{...e,yaw:r,pitch:se(e.pitch+n*fe)}}function H(e,t,n){let r=t/2*(1-1/n);return[Math.min(r,Math.max(-r,e[0])),Math.min(r,Math.max(-r,e[1]))]}function me(e,t,n){let r=ce(e.zoom*t);return{...e,zoom:r,pan:H(e.pan,n,r)}}function he(e,t,n,r,i){if(e.zoom<=1||r<=0)return e;let a=e.yaw*V,o=[Math.cos(a),-Math.sin(a)],s=[Math.sin(a),Math.cos(a)],c=t/r,l=n/(r*Math.sin(e.pitch*V)),u=[e.pan[0]-o[0]*c+s[0]*l,e.pan[1]-o[1]*c+s[1]*l];return{...e,pan:H(u,i,e.zoom)}}function ge(e,t,n,r,i){let a=t,o=n/(a-1),s=n/2,c=a*a+8*a+4,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Uint32Array(((a-1)*(a-1)*2+4*(a-1)*2+2)*3),f=(t,n)=>e[n*a+t]*r,p=e=>-s+e*o,m=e=>s-e*o,h=0,g=(e,t,n,r,i,a)=>(l[h*3]=e,l[h*3+1]=t,l[h*3+2]=n,u[h*3]=r,u[h*3+1]=i,u[h*3+2]=a,h++);for(let e=0;e<a;e++)for(let t=0;t<a;t++){let n=Math.max(0,t-1),r=Math.min(a-1,t+1),i=Math.max(0,e-1),s=Math.min(a-1,e+1),c=(f(r,e)-f(n,e))/((r-n)*o),l=(f(t,i)-f(t,s))/((s-i)*o),u=Math.hypot(c,l,1);g(p(t),m(e),f(t,e),-c/u,-l/u,1/u)}let _=0,v=(e,t,n)=>{d[_++]=e,d[_++]=t,d[_++]=n};for(let e=0;e<a-1;e++)for(let t=0;t<a-1;t++){let n=e*a+t,r=n+1,i=n+a,o=i+1;v(n,i,r),v(r,i,o)}let y=[{edge:U(a).map(e=>[a-1-e,0]),n:[0,1]},{edge:U(a).map(e=>[a-1,a-1-e]),n:[1,0]},{edge:U(a).map(e=>[e,a-1]),n:[0,-1]},{edge:U(a).map(e=>[0,e]),n:[-1,0]}];for(let{edge:e,n:t}of y){let n=h;for(let[n,r]of e)g(p(n),m(r),f(n,r),t[0],t[1],0);let r=h;for(let[n,r]of e)g(p(n),m(r),i,t[0],t[1],0);for(let e=0;e<a-1;e++)v(n+e,r+e,n+e+1),v(n+e+1,r+e,r+e+1)}let b=g(-s,s,i,0,0,-1),x=g(s,s,i,0,0,-1),S=g(s,-s,i,0,0,-1),C=g(-s,-s,i,0,0,-1);return v(b,x,S),v(b,S,C),{positions:l,normals:u,indices:d}}function U(e){return Array.from({length:e},(e,t)=>t)}function _e(e){let t=e,n=new Float32Array((t*t+8*t+4)*3),r=0;for(let e=0;e<t;e++)for(let i=0;i<t;i++)n[r++]=0,n[r++]=i/(t-1),n[r++]=e/(t-1);for(let e=0;e<4;e++)for(let e of[1,0])for(let i=0;i<t;i++)n[r++]=1,n[r++]=e,n[r++]=0;for(let e=0;e<4;e++)n[r++]=2,n[r++]=0,n[r++]=0;return n}var ve=new Set([`wood`,`forest`,`nature_reserve`,`park`]);function ye(e,t){return e===`water`?`water`:e===`landuse`&&ve.has(String(t.kind))?`wood`:null}var be=13,xe=9,Se=25;function Ce(e){for(let t=be;t>=xe;t--)if(j(e,t).length<=Se)return t;return null}function we(e,t,n,r,i,a,o){return E(M(e,t,n,r,i,a),o)}function Te(e,t=512){let n=new Uint8ClampedArray(t*t*4);for(let e=3;e<n.length;e+=4)n[e]=255;let r=[];for(let i of e){let e=i.kind===`water`?0:1,a=t,o=-1,s=[],c=[];for(let e of i.rings){let n=e.length/2;for(let r=0;r<n;r++){let i=e[r*2],l=e[r*2+1],u=e[(r+1)%n*2],d=e[(r+1)%n*2+1];if(l===d)continue;let f=Math.max(0,Math.floor(Math.min(l,d)*t-.5)),p=Math.min(t-1,Math.ceil(Math.max(l,d)*t-.5));f>p||(s.push(i,l,u,d),c.push(f,p),f<a&&(a=f),p>o&&(o=p))}}if(o<a)continue;let l=Array.from({length:o-a+1},()=>[]);for(let e=0;e<c.length/2;e++)for(let t=c[e*2];t<=c[e*2+1];t++)l[t-a].push(e);for(let i=a;i<=o;i++){let o=(i+.5)/t;r.length=0;for(let e of l[i-a]){let t=s[e*4],n=s[e*4+1],i=s[e*4+2],a=s[e*4+3];n<=o!=a<=o&&r.push(t+(o-n)/(a-n)*(i-t))}r.sort((e,t)=>e-t);for(let a=0;a+1<r.length;a+=2){let o=Math.max(0,Math.ceil(r[a]*t-.5)),s=Math.min(t-1,Math.ceil(r[a+1]*t-.5)-1);for(let r=o;r<=s;r++)n[(i*t+r)*4+e]=255}}}return n}var Ee=3;async function De(e,t,n){let r=Ce(e);if(r===null)return[];let i=j(e,r),a;try{a=await Promise.all(i.map(e=>n(`https://api.protomaps.com/tiles/v4/${r}/${e.x}/${e.y}.mvt?key=${encodeURIComponent(t)}`)))}catch{return null}let o=[];return i.forEach((t,n)=>{let i=new u(new p(a[n]));for(let n of[`water`,`landuse`]){let a=i.layers[n];if(a)for(let i=0;i<a.length;i++){let s=a.feature(i);if(s.type!==Ee)continue;let c=ye(n,s.properties);if(!c)continue;let l=s.loadGeometry().map(n=>{let i=[];for(let a of n)i.push(...we(r,t.x,t.y,a.x,a.y,s.extent,e));return i});o.push({kind:c,rings:l})}}}),o}var Oe=1e4;function ke(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Ae(e,t,n,r,i){if(n>Oe)return[];let a=Math.floor(Math.sqrt(r)),o=ke(i),s=[];for(let n=0;n<a;n++)for(let r=0;r<a;r++){let i=(r+o())/a,c=(n+o())/a,l=Math.min(t-1,Math.floor(i*t)),u=(Math.min(t-1,Math.floor(c*t))*t+l)*4;e[u+1]>0&&e[u]===0&&s.push([i,c])}return s}var je=5e3,Me=2400,Ne=2;function Pe(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}async function Fe(e,t){let n=te(e);if(!n)return null;let r=w(t.viewportWidth),i=n.sideMeters,a=C(i,r,n.center[0]),c=j(n,a),l=new o(s,t.fetchDemPixels,Math.max(64,c.length)),u=0;t.onProgress?.(0,c.length);let d=Promise.all(c.map(e=>l.get(a,e.x,e.y).then(e=>(t.onProgress?.(++u,c.length),e)))),f=t.protomapsKey?De(n,t.protomapsKey,t.fetchBuffer).catch(e=>(console.warn(`diorama: land features unavailable`,e),null)):Promise.resolve(null),[p,m]=await Promise.all([d,f]);if(p.some(e=>e===null))return null;let g=re(N(c,p,a),n,r);for(let e=0;e<Ne;e++)g=h(g,r);let _=S(g,i),v=1/0,y=-1/0;for(let e of g)e<v&&(v=e),e>y&&(y=e);let x=m&&m.length>0?Te(m,512):null,T=x?Ae(x,512,i,b(t.viewportWidth)?Me:je,Pe(e.name)):[],E=new Float32Array(T.length*3);return T.forEach(([e,t],n)=>E.set(I(g,r,i,_,e,t),n*3)),{extent:n,grid:r,heights:g,exag:_,baseZ:ne(v,i,_),zTop:y*_,contour:ee(i),mask:x,treeOffsets:E,treeHeight:Math.max(27,i*.015)}}function Ie(e=a){let t=e.azimuth*Math.PI/180,n=e.altitude*Math.PI/180;return[Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),Math.sin(n)]}var W=[1,.9,.8,.68];function G(e,t,n){let r=(t,n)=>{let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`diorama shader compile failed: ${t}`)}return r},i=r(e.VERTEX_SHADER,t),a=r(e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS)&&!e.isContextLost()){let t=e.getProgramInfoLog(o);throw e.deleteProgram(o),Error(`diorama program link failed: ${t}`)}return o}function K(e,t,n,r,i,a=0){let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW);let s=e.getAttribLocation(t,n);return s>=0&&(e.enableVertexAttribArray(s),e.vertexAttribPointer(s,i,e.FLOAT,!1,0,0),a&&e.vertexAttribDivisor(s,a)),o}function q(e){let t=parseInt(e.slice(1,7),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function J(e){let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:`${t}.0`}function Y(e){return`vec3(${(typeof e==`string`?q(e):e).map(J).join(`, `)})`}function Le(e,t,n){return Object.fromEntries(n.map(n=>[n,e.getUniformLocation(t,n)]))}var Re=`#f4ecd8`,ze=`#c9d6a3`,Be=`#a9c8d4`,Ve=`#b89a74`,He=`#version 300 es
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
}`,Ue=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vAux;
in float vH;
uniform sampler2D uMask;
uniform float uContourMinor;
uniform float uContourMajor;
out vec4 outColor;

// the sun never moves: a constant, not a uniform
const vec3 SUN = ${Y(Ie())};
const vec3 PAPER = ${Y(Re)};
const vec3 WOOD = ${Y(ze)};
const vec3 WATER = ${Y(Be)};
const vec3 WALL = ${Y(Ve)};
const vec3 INK = ${Y(f)};

// 1 on a 1 px wide line where x crosses an integer, 0 elsewhere. The
// derivative w = fwidth(x) is taken by the caller outside any branch:
// derivatives inside non-uniform control flow are undefined on some GPUs.
float lineAt(float x, float w) {
  if (w <= 0.0) return 0.0;
  return 1.0 - clamp(abs(fract(x + 0.5) - 0.5) / w, 0.0, 1.0);
}

float band(float shade) {
  float d = shade - ${J(m)};
  if (d >= ${J(i[0])}) return ${J(W[0])};
  if (d >= ${J(i[1])}) return ${J(W[1])};
  if (d >= ${J(i[2])}) return ${J(W[2])};
  return ${J(W[3])};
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
  vec3 col;
  if (kind < 0.5) {
    vec4 m = texture(uMask, uv);
    vec3 base = m.r > 0.5 ? WATER : (m.g > 0.5 ? WOOD : PAPER);
    col = base * band(clamp(dot(n, SUN), 0.0, 1.0));
    float ink = 0.0;
    if (vH > 0.5) {
      // same thinning as the 2D layer: minor lines only where at least 6 px apart, major 3 px
      float minorA = wMinor < 1.0 / 6.0 ? lineAt(fMinor, wMinor) * 0.12 : 0.0;
      float majorA = wMajor < 1.0 / 3.0 ? lineAt(fMajor, wMajor) * 0.30 : 0.0;
      ink = max(minorA, majorA);
    }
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
}`,We=[`uMatrix`,`uExag`,`uMask`,`uContourMinor`,`uContourMajor`],Ge=class{gl;program;vao;buffers=[];texture;count;loc;constructor(e,t,n,r,i){this.gl=e,this.program=G(e,He,Ue),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers.push(K(e,this.program,`aPos`,t.positions,3),K(e,this.program,`aNormal`,t.normals,3),K(e,this.program,`aAux`,n,3));let a=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,a),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW),this.buffers.push(a),e.bindVertexArray(null),this.count=t.indices.length,this.texture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.texture),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let o=r?i:1,s=r?new Uint8Array(r.buffer,r.byteOffset,r.byteLength):new Uint8Array([0,0,0,255]);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,o,o,0,e.RGBA,e.UNSIGNED_BYTE,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=Le(e,this.program,We)}draw(e){let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform1f(this.loc.uExag,e.exag),t.uniform1f(this.loc.uContourMinor,e.contourMinor),t.uniform1f(this.loc.uContourMajor,e.contourMajor),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.texture),t.uniform1i(this.loc.uMask,0),t.bindVertexArray(this.vao),t.drawElements(t.TRIANGLES,this.count,t.UNSIGNED_INT,0),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteTexture(this.texture),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},Ke=[`uMatrix`,`uViewport`,`uHalfWidth`,`uColor`,`uAlpha`,`uDashed`,`uPxPerMeter`,`uDpr`],qe=q(`#4a4440`),Je=q(`#fbf6ea`),Ye=`#version 300 es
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
}`,Xe=`#version 300 es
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
}`;function Ze(e){let t=Math.max(0,e.length-1),n=new Float32Array(t*6*3),r=new Float32Array(t*6*3),i=new Float32Array(t*6),a=new Float32Array(t*6),o=new Float32Array(t*6),s=0,c=(t,c,l,u)=>{n.set(e[t].p,s*3),r.set(e[c].p,s*3),i[s]=l,a[s]=u,o[s]=e[t].dist,s++};for(let e=0;e<t;e++){let t=e,n=e+1;c(t,n,-1,1),c(t,n,1,1),c(n,t,-1,-1),c(t,n,1,1),c(n,t,1,-1),c(n,t,-1,-1)}return{pos:n,other:r,side:i,dirSign:a,dist:o,count:s}}var Qe=class{gl;program;items=[];loc;constructor(e,t){this.gl=e,this.program=G(e,Ye,Xe);for(let n of t){let t=Ze(n.points);if(t.count===0)continue;let r=e.createVertexArray();e.bindVertexArray(r);let i=[K(e,this.program,`aPos`,t.pos,3),K(e,this.program,`aOther`,t.other,3),K(e,this.program,`aSide`,t.side,1),K(e,this.program,`aDirSign`,t.dirSign,1),K(e,this.program,`aDist`,t.dist,1)];e.bindVertexArray(null),this.items.push({vao:r,buffers:i,count:t.count})}this.loc=Le(e,this.program,Ke)}draw(e){if(this.items.length===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform2f(this.loc.uViewport,e.viewport[0],e.viewport[1]),t.uniform1f(this.loc.uPxPerMeter,e.pxPerMeter),t.uniform1f(this.loc.uDpr,e.dpr),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);let n=(n,r,i,a)=>{t.uniform1f(this.loc.uHalfWidth,n*e.dpr),t.uniform3fv(this.loc.uColor,r),t.uniform1f(this.loc.uAlpha,i),t.uniform1f(this.loc.uDashed,+!!a);for(let e of this.items)t.bindVertexArray(e.vao),t.drawArrays(t.TRIANGLES,0,e.count)};t.depthMask(!1),n(3.5,Je,.85,!1),t.depthMask(!0),n(2,qe,.95,!0),t.bindVertexArray(null),t.disable(t.BLEND)}dispose(){let e=this.gl;for(let t of this.items){for(let n of t.buffers)e.deleteBuffer(n);e.deleteVertexArray(t.vao)}e.deleteProgram(this.program)}},$e=8,X=4,et=.6,Z=.36,Q=.4,tt=et-Q,nt=`#version 300 es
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
}`,rt=`#version 300 es
precision highp float;
in vec3 vNormal;
in float vPart;
in float vTint;
in float vZ;
const vec3 SUN = ${Y(Ie())};
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), SUN);
  if (vPart > 0.5) {
    outColor = vec4(${Y(`#6b4f35`)} * (0.75 + 0.25 * max(d, 0.0)), 1.0);
    return;
  }
  vec3 crown = vTint < 0.5 ? ${Y(`#8fae62`)} : (vTint < 1.5 ? ${Y(`#6f8f4a`)} : ${Y(`#5a7b40`)});
  float band = d > 0.55 ? 1.0 : (d > 0.15 ? 0.86 : 0.72);
  // underside in its own shade: 0.78 at the crown base, 1 from two thirds up
  float under = mix(0.78, 1.0, smoothstep(${J(tt)}, 0.75, vZ));
  outColor = vec4(crown * band * under, 1.0);
}`;function it(){let e=[],t=[],n=[],r=(r,i,a)=>{e.push(...r),t.push(...i),n.push(a)},i=(e,t)=>{let n=e/X*Math.PI,r=t/$e*2*Math.PI,i=Math.sin(n)*Math.cos(r),a=Math.sin(n)*Math.sin(r),o=Math.cos(n),s=[Z*i,Z*a,et+Q*o],c=[i/Z,a/Z,o/Q],l=Math.hypot(c[0],c[1],c[2]);return{p:s,n:c.map(e=>e/l)}},a=(e,t,n)=>{r(e.p,e.n,0),r(t.p,t.n,0),r(n.p,n.n,0)};for(let e=0;e<X;e++)for(let t=0;t<$e;t++){let n=i(e,t),r=i(e+1,t),o=i(e+1,t+1),s=i(e,t+1);e>0&&a(n,r,s),e<X-1&&a(s,r,o)}let o=.06,s=.3;for(let e=0;e<4;e++){let t=e/4*2*Math.PI,n=(e+1)/4*2*Math.PI,i=(t+n)/2,a=[Math.cos(i),Math.sin(i),0],c=[o*Math.cos(t),o*Math.sin(t)],l=[o*Math.cos(n),o*Math.sin(n)];r([c[0],c[1],0],a,1),r([l[0],l[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],s],a,1)}return{local:new Float32Array(e),normal:new Float32Array(t),part:new Float32Array(n),count:n.length}}var at=class{gl;program;vao;buffers;count;instances;uMatrix;constructor(e,t,n){this.gl=e,this.program=G(e,nt,rt);let r=it();this.instances=t.length/3;let i=new Float32Array(this.instances),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++)i[e]=n*(.8+.4*(e*.6180339887%1)),a[e]=Math.floor(e*.7548776662%1*3);this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[K(e,this.program,`aLocal`,r.local,3),K(e,this.program,`aNormal`,r.normal,3),K(e,this.program,`aPart`,r.part,1),K(e,this.program,`aOffset`,t,3,1),K(e,this.program,`aScale`,i,1,1),K(e,this.program,`aTint`,a,1,1)],e.bindVertexArray(null),this.count=r.count,this.uMatrix=e.getUniformLocation(this.program,`uMatrix`)}draw(e){if(this.instances===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.uMatrix,!1,e),t.bindVertexArray(this.vao),t.drawArraysInstanced(t.TRIANGLES,0,this.count,this.instances),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},$=v(),ot=2,st=.6;function ct(e){let[t,n]=(0,D.useState)(0);return(0,$.jsx)(lt,{...e,onRetry:()=>n(e=>e+1)},t)}function lt({project:n,currentYear:i,eraMode:a,activeIndex:o,onSelect:s,onRetry:c}){let l=(0,D.useRef)(null),u=(0,D.useRef)(new Map),f=(0,D.useRef)(ue),p=(0,D.useRef)(()=>{}),m=(0,D.useRef)(0),[h,v]=(0,D.useState)({status:`loading`,done:0,total:0}),[y,b]=(0,D.useState)(!1),[S,C]=(0,D.useState)(0),[ee,w]=(0,D.useState)(null),[te,ne]=(0,D.useState)(o);te!==o&&(ne(o),w(null));let O=(0,D.useRef)(1),k=(0,D.useCallback)(()=>{m.current||=requestAnimationFrame(()=>{m.current=0,p.current()})},[]);(0,D.useEffect)(()=>{let e=!1,t=document.createElement(`canvas`);t.width=256,t.height=256;let r=t.getContext(`2d`,{willReadFrequently:!0});return Fe(n,{viewportWidth:window.innerWidth,protomapsKey:g,fetchDemPixels:d(()=>r),fetchBuffer:async e=>{let t=await fetch(e);if(!t.ok)throw Error(`land ${t.status}`);return t.arrayBuffer()},onProgress:(t,n)=>{e||v({status:`loading`,done:t,total:n})}}).then(t=>{e||v(t?{status:`ready`,scene:t}:{status:`error`})}).catch(t=>{console.warn(`diorama: scene load failed`,t),e||v({status:`error`})}),()=>{e=!0}},[n]);let A=h.status===`ready`?h.scene:null,j=(0,D.useMemo)(()=>{if(!A)return[];let o=r(n.routes),s=[];return n.spots.forEach((n,r)=>{if(o.has(n.id)||!e(n.era,i,a))return;let[c,l]=E(n.latlng,A.extent),u=I(A.heights,A.grid,A.extent.sideMeters,A.exag,c,l);s.push({index:r,spot:n,p:u,opacity:Math.max(st,t(n.era,i))})}),s},[A,n,i,a]),M=(0,D.useRef)(j);(0,D.useEffect)(()=>{let e=l.current;if(!A||!e)return;let t=e.getContext(`webgl2`,{antialias:!0});if(!t)throw Error(`diorama: WebGL2 context unavailable`);let r=A.extent.sideMeters,i=new Ge(t,ge(A.heights,A.grid,r,A.exag,A.baseZ),_e(A.grid),A.mask,512),a=new at(t,A.treeOffsets,A.treeHeight),o=new Qe(t,n.routes.filter(e=>!e.hidden&&e.pts.length>1).map(e=>({points:ae(e.pts.map(e=>E(e,A.extent)),A.grid,r).map(e=>({p:I(A.heights,A.grid,r,A.exag,e.u,e.v,2),dist:e.dist}))}))),s={sideMeters:r,zMin:A.baseZ,zMax:A.zTop+A.treeHeight},c=()=>{let t=Math.min(ot,window.devicePixelRatio||1),n=Math.max(1,Math.round(e.clientWidth*t)),r=Math.max(1,Math.round(e.clientHeight*t));return(e.width!==n||e.height!==r)&&(e.width=n,e.height=r),t};p.current=()=>{if(t.isContextLost())return;let n=c(),r=e.clientWidth||1,l=e.clientHeight||1,d=f.current,p=le(d.yaw,d.pitch,d.zoom,d.pan,s,r/l);t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),i.draw({matrix:p,exag:A.exag,contourMinor:A.contour.minor,contourMajor:A.contour.major}),a.draw(p);let m=(s.zMin+s.zMax)/2,h=d.yaw*Math.PI/180,g=B([d.pan[0],d.pan[1],m],p,r,l),_=B([d.pan[0]+Math.cos(h),d.pan[1]-Math.sin(h),m],p,r,l);O.current=Math.hypot(_[0]-g[0],_[1]-g[1]),o.draw({matrix:p,viewport:[e.width,e.height],dpr:n,pxPerMeter:O.current*n});for(let e of M.current){let t=u.current.get(e.index);if(!t)continue;let[n,i]=B(e.p,p,r,l);t.style.transform=`translate(${n-28/2}px, ${i-28/2}px)`}};let d=e=>{e.preventDefault(),b(!0)},m=()=>{b(!1),C(e=>e+1)};e.addEventListener(`webglcontextlost`,d),e.addEventListener(`webglcontextrestored`,m);let h=new ResizeObserver(()=>k());return h.observe(e),k(),()=>{e.removeEventListener(`webglcontextlost`,d),e.removeEventListener(`webglcontextrestored`,m),h.disconnect(),p.current=()=>{},i.dispose(),a.dispose(),o.dispose()}},[A,n,S,k]),(0,D.useEffect)(()=>{M.current=j,k()},[j,o,k]),(0,D.useEffect)(()=>()=>{cancelAnimationFrame(m.current),m.current=0},[]);let N=(0,D.useRef)(new Map),P=(0,D.useRef)(!1),F=A?.extent.sideMeters??1,re=e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}N.current.set(e.pointerId,{x:e.clientX,y:e.clientY}),P.current=e.button===2},ie=e=>{let t=N.current.get(e.pointerId);if(!t)return;let n=N.current;if(n.size===1){let n=e.clientX-t.x,r=e.clientY-t.y;f.current=P.current?he(f.current,n,r,O.current,F):pe(f.current,n,r)}else if(n.size===2){let[r,i]=[...n.entries()],a=r[0]===e.pointerId?i[1]:r[1],o=Math.hypot(t.x-a.x,t.y-a.y),s=Math.hypot(e.clientX-a.x,e.clientY-a.y),c=o>0?me(f.current,s/o,F):f.current;c=he(c,(e.clientX-t.x)/2,(e.clientY-t.y)/2,O.current,F),f.current=c}n.set(e.pointerId,{x:e.clientX,y:e.clientY}),k()},L=e=>{N.current.delete(e.pointerId)};(0,D.useEffect)(()=>{let e=l.current;if(!e)return;let t=e=>{e.preventDefault(),f.current=me(f.current,Math.exp(-e.deltaY*.0015),F),k()};return e.addEventListener(`wheel`,t,{passive:!1}),()=>e.removeEventListener(`wheel`,t)},[F,k]);let R=n.layout===`site`,z=o===null?void 0:j.find(e=>e.index===o),oe=!R&&z&&ee!==o;return(0,$.jsxs)(`div`,{className:`diorama`,onContextMenu:e=>e.preventDefault(),children:[(0,$.jsx)(`canvas`,{ref:l,className:`diorama__canvas`,onPointerDown:re,onPointerMove:ie,onPointerUp:L,onPointerCancel:L,onDoubleClick:()=>{f.current=ue,k()}}),(0,$.jsx)(`div`,{className:`diorama__pins`,children:j.map(e=>(0,$.jsx)(`div`,{ref:t=>{t?u.current.set(e.index,t):u.current.delete(e.index)},className:`diorama__pin`,style:{opacity:e.opacity},onClick:()=>{w(null),s(e.index)},children:(0,$.jsx)(`div`,{style:x(o===e.index),children:e.spot.num})},e.spot.id))}),oe&&(0,$.jsxs)(`div`,{className:`diorama__card`,children:[(0,$.jsx)(`button`,{className:`diorama__card-close`,"aria-label":`close`,onClick:()=>w(o),children:`×`}),(0,$.jsx)(T,{spot:z.spot},z.spot.photo??``)]}),h.status===`loading`&&(0,$.jsxs)(`div`,{className:`diorama__status`,children:[_(`player.diorama.loading`),h.total>0&&` ${h.done}/${h.total}`]}),(h.status===`error`||y)&&(0,$.jsx)(`button`,{className:`diorama__status diorama__status--retry`,onClick:c,children:_(`player.diorama.lost`)}),A&&(0,$.jsxs)(`div`,{className:`diorama__attrib`,children:[`Terrain: `,(0,$.jsx)(`a`,{href:`https://registry.opendata.aws/terrain-tiles/`,target:`_blank`,rel:`noopener noreferrer`,children:`Terrain Tiles`}),` (SRTM, USGS 3DEP, GMTED)`,A.mask&&` · © OpenStreetMap contributors, Protomaps`]})]})}export{ct as default};