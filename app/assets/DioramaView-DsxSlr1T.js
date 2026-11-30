import{A as e,C as t,D as n,N as r,O as i,S as a,T as o,_ as s,a as c,b as l,d as u,f as d,i as f,l as p,n as m,o as h,p as g,s as _,u as v}from"./computeTile-CmIs7B6C.js";import{a as y,c as b,d as x,i as S,l as C,n as ee,o as te,r as ne,t as re,u as ie}from"./extent-aoOopXw7.js";var w=r(e(),1),T=Math.PI/180;function E(e,t){return(e+180)/360*t}function D(e,t){let n=e*T;return(1-Math.log(Math.tan(n)+1/Math.cos(n))/Math.PI)/2*t}function O(e,t){let n=2**t,[r,i]=y(0,0,e),[a,o]=y(1,1,e),s=Math.floor(E(i,n)),c=Math.floor(E(o,n)),l=Math.max(0,Math.floor(D(r,n))),u=Math.min(n-1,Math.floor(D(a,n))),d=[];for(let e=l;e<=u;e++)for(let t=s;t<=c;t++)d.push({x:(t%n+n)%n,y:e});return d}function k(e,t,n,r,i,a){let o=(t+r/a)/2**e*360-180;return[f(e,n+i/a),o]}function ae(e,t,n){let r=e.filter(t=>t.y===e[0].y).length,i=e.length/r,a=r*256,o=new Float32Array(a*i*256);return e.forEach((e,n)=>{let i=n%r,s=Math.floor(n/r),c=t[n];for(let e=0;e<256;e++)o.set(c.subarray(e*256,e*256+256),(s*256+e)*a+i*256)}),{data:o,width:a,height:i*256,z:n,x0:e[0].x,y0:e[0].y}}function A(e,t,n,r,i){let a=Math.min(t-1,Math.max(0,r)),o=Math.min(n-1,Math.max(0,i)),s=Math.min(t-2,Math.floor(a)),c=Math.min(n-2,Math.floor(o)),l=a-s,u=o-c,d=c*t+s,f=e[d]*(1-l)+e[d+1]*l,p=e[d+t]*(1-l)+e[d+t+1]*l;return f*(1-u)+p*u}function oe(e,t,n){let r=2**e.z,i=E(n,r)-e.x0;i<0&&(i+=r);let a=D(t,r)-e.y0;return A(e.data,e.width,e.height,i*256-.5,a*256-.5)}function se(e,t,n){let r=new Float32Array(n*n);for(let i=0;i<n;i++)for(let a=0;a<n;a++){let[o,s]=y(a/(n-1),i/(n-1),t);r[i*n+a]=Math.max(0,oe(e,o,s))}return r}function j(e,t,n,r){return A(e,t,t,n*(t-1),r*(t-1))}function ce(e,t,n,r,i,a,o=0){return[(i-.5)*n,(.5-a)*n,(j(e,t,i,a)+o)*r]}function M(e,t,n){if(e.length===0)return[];let r=.5/(t-1),i=[{u:e[0][0],v:e[0][1],dist:0}],a=0;for(let t=1;t<e.length;t++){let[o,s]=e[t-1],[c,l]=e[t],u=Math.hypot(c-o,l-s),d=Math.max(1,Math.ceil(u/r));for(let e=1;e<=d;e++)a+=u/d*n,i.push({u:o+(c-o)*e/d,v:s+(l-s)*e/d,dist:a})}return i}var N=Math.atan(1/Math.SQRT2)*180/Math.PI,P=Math.PI/180,F=15,I=85;function L(e){return Math.min(I,Math.max(F,e))}function R(e){return Math.min(4,Math.max(1,e))}function le(e,t,n,r,i,a){let o=e*P,s=t*P,c=[Math.sin(o)*Math.cos(s),Math.cos(o)*Math.cos(s),-Math.sin(s)],l=[Math.cos(o),-Math.sin(o),0],u=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],d=[r[0],r[1],(i.zMin+i.zMax)/2],f=i.sideMeters*Math.SQRT2/2,p=(i.zMax-i.zMin)/2,m=Math.hypot(f,p),h=m+i.sideMeters*Math.SQRT2,g=m/n,_=1/(a>=1?g*a:g),v=1/(a>=1?g:g/a),y=1/h,b=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],x=new Float32Array(16);return[[l,_],[u,v],[c,y]].forEach(([e,t],n)=>{x[0+n]=e[0]*t,x[4+n]=e[1]*t,x[8+n]=e[2]*t,x[12+n]=-b(e,d)*t}),x[15]=1,x}function z(e,t,n,r){let[i,a,o]=e,s=t[0]*i+t[4]*a+t[8]*o+t[12],c=t[1]*i+t[5]*a+t[9]*o+t[13];return[(s+1)/2*n,(1-c)/2*r]}var B={yaw:45,pitch:N,zoom:1,pan:[0,0]},ue=.6,V=.3,de=Math.PI/180;function fe(e,t,n){let r=((e.yaw-t*ue)%360+360)%360;return{...e,yaw:r,pitch:L(e.pitch+n*V)}}function H(e,t,n){let r=t/2*(1-1/n);return[Math.min(r,Math.max(-r,e[0])),Math.min(r,Math.max(-r,e[1]))]}function pe(e,t,n){let r=R(e.zoom*t);return{...e,zoom:r,pan:H(e.pan,n,r)}}function me(e,t,n,r,i){if(e.zoom<=1||r<=0)return e;let a=e.yaw*de,o=[Math.cos(a),-Math.sin(a)],s=[Math.sin(a),Math.cos(a)],c=t/r,l=n/(r*Math.sin(e.pitch*de)),u=[e.pan[0]-o[0]*c+s[0]*l,e.pan[1]-o[1]*c+s[1]*l];return{...e,pan:H(u,i,e.zoom)}}var he=4e3,ge=2;function _e(e){return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function ve(e){return 1-(1-e)**3}var U=(e,t,n)=>e+(t-e)*n;function ye(e,t,n,r){let i=Math.min(1,Math.max(0,n));return{yaw:((r===void 0?t.yaw:e.yaw+r*i)%360+360)%360,pitch:U(e.pitch,t.pitch,i),zoom:U(e.zoom,t.zoom,i),pan:[U(e.pan[0],t.pan[0],i),U(e.pan[1],t.pan[1],i)]}}var W=Math.PI/180;function be(e,t,n,r){let i=R(Math.max(e.zoom,ge)),a=e.yaw*W,o=(t[2]-r)/Math.tan(e.pitch*W),s=[t[0]+Math.sin(a)*o,t[1]+Math.cos(a)*o];return{...e,zoom:i,pan:H(s,n,i)}}function xe(){return{...B,yaw:((B.yaw-60)%360+360)%360}}function Se(e,t,n,r,i){let a=t,o=n/(a-1),s=n/2,c=a*a+8*a+4,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Uint32Array(((a-1)*(a-1)*2+4*(a-1)*2+2)*3),f=(t,n)=>e[n*a+t]*r,p=e=>-s+e*o,m=e=>s-e*o,h=0,g=(e,t,n,r,i,a)=>(l[h*3]=e,l[h*3+1]=t,l[h*3+2]=n,u[h*3]=r,u[h*3+1]=i,u[h*3+2]=a,h++);for(let e=0;e<a;e++)for(let t=0;t<a;t++){let n=Math.max(0,t-1),r=Math.min(a-1,t+1),i=Math.max(0,e-1),s=Math.min(a-1,e+1),c=(f(r,e)-f(n,e))/((r-n)*o),l=(f(t,i)-f(t,s))/((s-i)*o),u=Math.hypot(c,l,1);g(p(t),m(e),f(t,e),-c/u,-l/u,1/u)}let _=0,v=(e,t,n)=>{d[_++]=e,d[_++]=t,d[_++]=n};for(let e=0;e<a-1;e++)for(let t=0;t<a-1;t++){let n=e*a+t,r=n+1,i=n+a,o=i+1;v(n,i,r),v(r,i,o)}let y=[{edge:G(a).map(e=>[a-1-e,0]),n:[0,1]},{edge:G(a).map(e=>[a-1,a-1-e]),n:[1,0]},{edge:G(a).map(e=>[e,a-1]),n:[0,-1]},{edge:G(a).map(e=>[0,e]),n:[-1,0]}];for(let{edge:e,n:t}of y){let n=h;for(let[n,r]of e)g(p(n),m(r),f(n,r),t[0],t[1],0);let r=h;for(let[n,r]of e)g(p(n),m(r),i,t[0],t[1],0);for(let e=0;e<a-1;e++)v(n+e,r+e,n+e+1),v(n+e+1,r+e,r+e+1)}let b=g(-s,s,i,0,0,-1),x=g(s,s,i,0,0,-1),S=g(s,-s,i,0,0,-1),C=g(-s,-s,i,0,0,-1);return v(b,x,S),v(b,S,C),{positions:l,normals:u,indices:d}}function G(e){return Array.from({length:e},(e,t)=>t)}function Ce(e){let t=e,n=new Float32Array((t*t+8*t+4)*3),r=0;for(let e=0;e<t;e++)for(let i=0;i<t;i++)n[r++]=0,n[r++]=i/(t-1),n[r++]=e/(t-1);for(let e=0;e<4;e++)for(let e of[1,0])for(let i=0;i<t;i++)n[r++]=1,n[r++]=e,n[r++]=0;for(let e=0;e<4;e++)n[r++]=2,n[r++]=0,n[r++]=0;return n}var we=new Set([`wood`,`forest`,`nature_reserve`,`park`]);function Te(e,t){return e===`water`?`water`:e===`landuse`&&we.has(String(t.kind))?`wood`:null}var Ee=new Set([`highway`,`major_road`,`minor_road`,`path`]);function De(e,t){if(e===`roads`){if(t.is_tunnel===!0)return null;let e=String(t.kind);return Ee.has(e)?e:null}return e===`water`?t.kind===`river`?`river`:`stream`:null}var Oe=13,ke=9,Ae=25;function je(e){for(let t=Oe;t>=ke;t--)if(O(e,t).length<=Ae)return t;return null}function Me(e,t,n,r,i,a,o){return ie(k(e,t,n,r,i,a),o)}function Ne(e,t=512){let n=new Uint8ClampedArray(t*t*4);for(let e=3;e<n.length;e+=4)n[e]=255;let r=[];for(let i of e){let e=i.kind===`water`?0:1,a=t,o=-1,s=[],c=[];for(let e of i.rings){let n=e.length/2;for(let r=0;r<n;r++){let i=e[r*2],l=e[r*2+1],u=e[(r+1)%n*2],d=e[(r+1)%n*2+1];if(l===d)continue;let f=Math.max(0,Math.floor(Math.min(l,d)*t-.5)),p=Math.min(t-1,Math.ceil(Math.max(l,d)*t-.5));f>p||(s.push(i,l,u,d),c.push(f,p),f<a&&(a=f),p>o&&(o=p))}}if(o<a)continue;let l=Array.from({length:o-a+1},()=>[]);for(let e=0;e<c.length/2;e++)for(let t=c[e*2];t<=c[e*2+1];t++)l[t-a].push(e);for(let i=a;i<=o;i++){let o=(i+.5)/t;r.length=0;for(let e of l[i-a]){let t=s[e*4],n=s[e*4+1],i=s[e*4+2],a=s[e*4+3];n<=o!=a<=o&&r.push(t+(o-n)/(a-n)*(i-t))}r.sort((e,t)=>e-t);for(let a=0;a+1<r.length;a+=2){let o=Math.max(0,Math.ceil(r[a]*t-.5)),s=Math.min(t-1,Math.ceil(r[a+1]*t-.5)-1);for(let r=o;r<=s;r++)n[(i*t+r)*4+e]=255}}}return n}var Pe=2,Fe=3;async function Ie(e,t,n){let r=je(e);if(r===null)return{polygons:[],lines:[]};let i=O(e,r),a;try{a=await Promise.all(i.map(e=>n(`https://api.protomaps.com/tiles/v4/${r}/${e.x}/${e.y}.mvt?key=${encodeURIComponent(t)}`)))}catch{return null}let o=[],s=[];return i.forEach((t,n)=>{let i=new g(new d(a[n]));for(let n of[`water`,`landuse`,`roads`]){let a=i.layers[n];if(a)for(let i=0;i<a.length;i++){let c=a.feature(i),l=n=>{let i=[];for(let a of n)i.push(...Me(r,t.x,t.y,a.x,a.y,c.extent,e));return i};if(c.type===Fe){let e=Te(n,c.properties);e&&o.push({kind:e,rings:c.loadGeometry().map(l)})}else if(c.type===Pe){let e=De(n,c.properties);if(e)for(let t of c.loadGeometry())s.push({kind:e,points:l(t)})}}}}),{polygons:o,lines:s}}var Le=25,Re=3;function ze(e){if(e.sideMeters>2e4)return null;for(let t of[15,14,13,12])if(O(e,t).length<=Le)return t;return null}function Be(e){let t=[...e].sort((e,t)=>e[0]-t[0]||e[1]-t[1]);if(t.length<3)return t;let n=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),r=[];for(let e of t){for(;r.length>=2&&n(r[r.length-2],r[r.length-1],e)<=0;)r.pop();r.push(e)}let i=[];for(let e=t.length-1;e>=0;e--){let r=t[e];for(;i.length>=2&&n(i[i.length-2],i[i.length-1],r)<=0;)i.pop();i.push(r)}return r.slice(0,-1).concat(i.slice(0,-1))}function Ve(e){let t=[];for(let n=0;n+1<e.length;n+=2)t.push([e[n],e[n+1]]);if(t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop(),t.length<3)return null;let n=Be(t);if(n.length<3)return null;let r=null,i=1/0;for(let e=0;e<n.length;e++){let[t,a]=n[e],[o,s]=n[(e+1)%n.length],c=Math.atan2(s-a,o-t),l=Math.cos(c),u=Math.sin(c),d=1/0,f=-1/0,p=1/0,m=-1/0;for(let[e,t]of n){let n=e*l+t*u,r=-e*u+t*l;n<d&&(d=n),n>f&&(f=n),r<p&&(p=r),r>m&&(m=r)}let h=(f-d)*(m-p);if(h<i){i=h;let e=(d+f)/2,t=(p+m)/2;r={cx:e*l-t*u,cy:e*u+t*l,w:f-d,d:m-p,angle:c}}}return r}async function He(e,t,n,r){let i=ze(e);if(i===null)return new Float32Array;let a=O(e,i),o;try{o=await Promise.all(a.map(e=>n(`https://api.protomaps.com/tiles/v4/${i}/${e.x}/${e.y}.mvt?key=${encodeURIComponent(t)}`)))}catch{return null}let s=e.sideMeters,c=[];a.forEach((t,n)=>{let r=new g(new d(o[n])).layers.buildings;if(r)for(let n=0;n<r.length;n++){let a=r.feature(n);if(a.type!==Re||a.properties.kind!==`building`)continue;let o=a.loadGeometry()[0];if(!o)continue;let l=[];for(let n of o){let[r,o]=Me(i,t.x,t.y,n.x,n.y,a.extent,e);l.push((r-.5)*s,(.5-o)*s)}let u=Ve(l);if(!u)continue;let d=u.cx/s+.5,f=.5-u.cy/s;if(d<0||d>1||f<0||f>1)continue;let p=a.properties.height;c.push({...u,height:typeof p==`number`&&p>0?p:6})}}),c.sort((e,t)=>t.w*t.d-e.w*e.d);let l=c.slice(0,r),u=new Float32Array(l.length*8);return l.forEach((e,t)=>{u.set([e.cx,e.cy,e.w,e.d,e.angle,e.height,e.cx/s+.5,.5-e.cy/s],t*8)}),u}function K(e,t,n){let r=(t,n)=>{let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`diorama shader compile failed: ${t}`)}return r},i=r(e.VERTEX_SHADER,t),a=r(e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS)&&!e.isContextLost()){let t=e.getProgramInfoLog(o);throw e.deleteProgram(o),Error(`diorama program link failed: ${t}`)}return o}function q(e,t,n,r,i,a=0){let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW);let s=e.getAttribLocation(t,n);return s>=0&&(e.enableVertexAttribArray(s),e.vertexAttribPointer(s,i,e.FLOAT,!1,0,0),a&&e.vertexAttribDivisor(s,a)),o}function J(e){let t=parseInt(e.slice(1,7),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function Y(e){let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:`${t}.0`}function X(e){return`vec3(${(typeof e==`string`?J(e):e).map(Y).join(`, `)})`}function Z(e,t,n){return Object.fromEntries(n.map(n=>[n,e.getUniformLocation(t,n)]))}var Ue=[`uSun`,`uShadeFlat`,`uTint`,`uFogColor`,`uFogAmount`,`uZRange`],We=`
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
}`;function Ge(e,t,n){e.uniform3fv(t.uSun,n.sun),e.uniform1f(t.uShadeFlat,n.shadeFlat),e.uniform3fv(t.uTint,n.tint),e.uniform3fv(t.uFogColor,n.fogColor),e.uniform1f(t.uFogAmount,n.fogAmount),e.uniform2f(t.uZRange,n.zRange[0],n.zRange[1])}var Ke=`#version 300 es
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
}`,qe=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vFace;
in float vZ;
${We}
const vec3 WALL = ${X(`#efe6d2`)};
const vec3 INK = ${X(h)};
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
}`;function Je(){let e=[],t=[],n=[],r=(r,i)=>{let a=[[0,0],[1,0],[1,1],[0,1]];for(let o of[0,1,2,0,2,3])e.push(...r[o]),t.push(...i),n.push(...a[o])},i=.5;return r([[-i,-i,0],[i,-i,0],[i,-i,1],[-i,-i,1]],[0,-1,0]),r([[i,-i,0],[i,i,0],[i,i,1],[i,-i,1]],[1,0,0]),r([[i,i,0],[-i,i,0],[-i,i,1],[i,i,1]],[0,1,0]),r([[-i,i,0],[-i,-i,0],[-i,-i,1],[-i,i,1]],[-1,0,0]),r([[-i,-i,1],[i,-i,1],[i,i,1],[-i,i,1]],[0,0,1]),{local:new Float32Array(e),normal:new Float32Array(t),face:new Float32Array(n),count:e.length/3}}var Ye=[`uMatrix`,...Ue],Xe=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t){this.gl=e,this.program=K(e,Ke,qe);let n=Je();this.instances=t.length/7;let r=new Float32Array(this.instances*3),i=new Float32Array(this.instances*3),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++){let n=e*7;r.set([t[n],t[n+1],t[n+2]],e*3),i.set([t[n+3],t[n+4],t[n+6]],e*3),a[e]=t[n+5]}this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[q(e,this.program,`aLocal`,n.local,3),q(e,this.program,`aNormal`,n.normal,3),q(e,this.program,`aFace`,n.face,2),q(e,this.program,`aCenter`,r,3,1),q(e,this.program,`aSize`,i,3,1),q(e,this.program,`aAngle`,a,1,1)],e.bindVertexArray(null),this.count=n.count,this.loc=Z(e,this.program,Ye)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),Ge(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},Ze={highway:5,major_road:4,minor_road:2.5,path:2,river:4,stream:2},Qe=2e4,$e=6,et=10;function tt(e,t,n){let r=new Uint8Array(t*t*2),i=n>Qe;for(let n of e){if(i&&(n.kind===`minor_road`||n.kind===`path`))continue;let e=+(n.kind===`river`||n.kind===`stream`),a=Ze[n.kind]*t/2048/2,o=n.kind===`path`,s=n.points,c=0;for(let n=0;n+3<s.length;n+=2){let i=s[n]*t,l=s[n+1]*t,u=s[n+2]*t,d=s[n+3]*t,f=u-i,p=d-l,m=f*f+p*p,h=Math.sqrt(m),g=a+1,_=Math.max(0,Math.floor(Math.min(i,u)-g)),v=Math.min(t-1,Math.ceil(Math.max(i,u)+g)),y=Math.max(0,Math.floor(Math.min(l,d)-g)),b=Math.min(t-1,Math.ceil(Math.max(l,d)+g));for(let n=y;n<=b;n++){let s=n+.5;for(let u=_;u<=v;u++){let d=u+.5,g=m>0?Math.min(1,Math.max(0,((d-i)*f+(s-l)*p)/m)):0;if(o&&(c+g*h)%et>=$e)continue;let _=Math.hypot(d-(i+g*f),s-(l+g*p)),v=Math.min(1,Math.max(0,a+.5-_));if(v<=0)continue;let y=(n*t+u)*2+e,b=Math.round(v*255);b>r[y]&&(r[y]=b)}}c+=h}}return r}function nt(e){return Math.max(75,.06*e)}function rt(e,t,n){if(t.length===0)return e;let r=[];for(let i=0;i<e.length;i+=3)t.some(([t,r])=>Math.hypot(e[i]-t,e[i+1]-r)<n)||r.push(e[i],e[i+1],e[i+2]);return r.length===e.length?e:new Float32Array(r)}function it(e,t,n){if(t.length===0)return e;let r=[],i=e.length/7;for(let a=0;a<i;a++){let i=a*7,o=e[i],s=e[i+1],c=e[i+3]/2,l=e[i+4]/2,u=Math.cos(e[i+5]),d=Math.sin(e[i+5]);t.some(([e,t])=>{let r=e-o,i=t-s,a=r*u+i*d,f=-r*d+i*u;return Math.hypot(Math.max(Math.abs(a)-c,0),Math.max(Math.abs(f)-l,0))<n})||r.push(a)}if(r.length===i)return e;let a=new Float32Array(r.length*7);return r.forEach((t,n)=>a.set(e.subarray(t*7,(t+1)*7),n*7)),a}var at=2e4;function ot(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function st(e,t,n,r,i){if(n>at)return[];let a=Math.floor(Math.sqrt(r)),o=ot(i),s=[];for(let n=0;n<a;n++)for(let r=0;r<a;r++){let i=(r+o())/a,c=(n+o())/a,l=Math.min(t-1,Math.floor(i*t)),u=(Math.min(t-1,Math.floor(c*t))*t+l)*4;e[u+1]>0&&e[u]===0&&s.push([i,c])}return s}var ct=3500,lt=1700,ut=2,dt=2048,ft=1024,pt=2e4,mt=8e3;function ht(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}async function gt(e,n){let r=ne(e);if(!r)return null;let i=te(n.viewportWidth),a=r.sideMeters,o=C(a,i,r.center[0]),s=O(r,o),c=new v(u,n.fetchDemPixels,Math.max(64,s.length)),l=0;n.onProgress?.(0,s.length);let d=Promise.all(s.map(e=>c.get(o,e.x,e.y).then(e=>(n.onProgress?.(++l,s.length),e)))),f=n.protomapsKey?Ie(r,n.protomapsKey,n.fetchBuffer).catch(e=>(console.warn(`diorama: land features unavailable`,e),null)):Promise.resolve(null),m=b(n.viewportWidth),h=n.protomapsKey?He(r,n.protomapsKey,n.fetchBuffer,m?mt:pt).catch(()=>null):Promise.resolve(null),[g,_,y]=await Promise.all([d,f,h]);if(n.protomapsKey&&y===null&&console.warn(`diorama: buildings unavailable`),g.some(e=>e===null))return null;let x=se(ae(s,g,o),r,i);for(let e=0;e<ut;e++)x=p(x,i);let w=S(x,a),T=1/0,E=-1/0;for(let e of x)e<T&&(T=e),e>E&&(E=e);let D=_&&_.polygons.length>0?Ne(_.polygons,512):null,k=m?ft:dt,A=_&&_.lines.length>0?tt(_.lines,k,a):null,oe=D?st(D,512,a,m?lt:ct,ht(e.name)):[],M=new Float32Array(oe.length*3);oe.forEach(([e,t],n)=>M.set(ce(x,i,a,w,e,t),n*3));let N=y??new Float32Array,P=N.length/8,F=new Float32Array(P*7);for(let e=0;e<P;e++){let t=e*8,n=N[t+6],r=N[t+7],a=Math.min(i-2,Math.floor(n*(i-1))),o=Math.min(i-2,Math.floor(r*(i-1))),s=[x[o*i+a],x[o*i+a+1],x[(o+1)*i+a],x[(o+1)*i+a+1]],c=Math.max(...s)-Math.min(...s),l=(j(x,i,n,r)-c)*w,u=(N[t+5]+c)*w;F.set([N[t],N[t+1],l,N[t+2],N[t+3],N[t+4],u],e*7)}let I=nt(a),L=t(e.routes),R=e.spots.filter(e=>!L.has(e.id)).map(e=>{let[t,n]=ie(e.latlng,r);return ce(x,i,a,w,t,n)}),le=R.map(([e,t])=>[e,t]);F=it(F,le,.6*I),M=rt(M,le,.6*I);let z=-1/0;for(let e=0;e<F.length;e+=7)z=Math.max(z,F[e+2]+F[e+6]);let B=-1/0;for(let[,,e]of R)B=Math.max(B,e+I);return{extent:r,grid:i,heights:x,exag:w,baseZ:re(T,a,w),zTop:E*w,zBottom:T*w,contour:ee(a),mask:D,lines:A,lineSize:k,buildings:F,buildingTop:z,treeOffsets:M,treeHeight:Math.max(27,a*.015),markerHeight:I,markerTop:B}}function _t(e=_){let t=e.azimuth*Math.PI/180,n=e.altitude*Math.PI/180;return[Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),Math.sin(n)]}var vt=[1,.9,.8,.68],yt=`#f4ecd8`,bt=`#c9d6a3`,xt=`#a9c8d4`,St=`#b89a74`,Ct=`#8a7d6b`,wt=`#7fa6b8`,Tt=`#version 300 es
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
}`,Et=`#version 300 es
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
${We}
const vec3 PAPER = ${X(yt)};
const vec3 WOOD = ${X(bt)};
const vec3 WATER = ${X(xt)};
const vec3 WALL = ${X(St)};
const vec3 INK = ${X(h)};
const vec3 ROAD = ${X(Ct)};
const vec3 RIVER = ${X(wt)};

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
  if (d >= ${Y(c[0])}) return ${Y(vt[0])};
  if (d >= ${Y(c[1])}) return ${Y(vt[1])};
  if (d >= ${Y(c[2])}) return ${Y(vt[2])};
  return ${Y(vt[3])};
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
}`,Dt=[`uMatrix`,`uExag`,`uMask`,`uLines`,`uContourMinor`,`uContourMajor`,...Ue],Ot=class{gl;program;vao;buffers=[];texture;lineTexture;count;loc;constructor(e,t,n,r,i,a,o){this.gl=e,this.program=K(e,Tt,Et),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers.push(q(e,this.program,`aPos`,t.positions,3),q(e,this.program,`aNormal`,t.normals,3),q(e,this.program,`aAux`,n,3));let s=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,s),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW),this.buffers.push(s),e.bindVertexArray(null),this.count=t.indices.length,this.texture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.texture),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let c=r?i:1,l=r?new Uint8Array(r.buffer,r.byteOffset,r.byteLength):new Uint8Array([0,0,0,255]);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,c,c,0,e.RGBA,e.UNSIGNED_BYTE,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.lineTexture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.lineTexture),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let u=a?o:1;e.texImage2D(e.TEXTURE_2D,0,e.RG8,u,u,0,e.RG,e.UNSIGNED_BYTE,a??new Uint8Array([0,0])),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=Z(e,this.program,Dt)}draw(e){let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform1f(this.loc.uExag,e.exag),t.uniform1f(this.loc.uContourMinor,e.contourMinor),t.uniform1f(this.loc.uContourMajor,e.contourMajor),Ge(t,this.loc,e.light),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.texture),t.uniform1i(this.loc.uMask,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.lineTexture),t.uniform1i(this.loc.uLines,1),t.bindVertexArray(this.vao),t.drawElements(t.TRIANGLES,this.count,t.UNSIGNED_INT,0),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteTexture(this.texture),e.deleteTexture(this.lineTexture),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},kt=[`uMatrix`,`uViewport`,`uHalfWidth`,`uColor`,`uAlpha`,`uDashed`,`uPxPerMeter`,`uDpr`],At=J(`#4a4440`),jt=J(`#fbf6ea`),Mt=`#version 300 es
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
}`,Nt=`#version 300 es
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
}`;function Pt(e){let t=Math.max(0,e.length-1),n=new Float32Array(t*6*3),r=new Float32Array(t*6*3),i=new Float32Array(t*6),a=new Float32Array(t*6),o=new Float32Array(t*6),s=0,c=(t,c,l,u)=>{n.set(e[t].p,s*3),r.set(e[c].p,s*3),i[s]=l,a[s]=u,o[s]=e[t].dist,s++};for(let e=0;e<t;e++){let t=e,n=e+1;c(t,n,-1,1),c(t,n,1,1),c(n,t,-1,-1),c(t,n,1,1),c(n,t,1,-1),c(n,t,-1,-1)}return{pos:n,other:r,side:i,dirSign:a,dist:o,count:s}}var Ft=class{gl;program;items=[];loc;constructor(e,t){this.gl=e,this.program=K(e,Mt,Nt);for(let n of t){let t=Pt(n.points);if(t.count===0)continue;let r=e.createVertexArray();e.bindVertexArray(r);let i=[q(e,this.program,`aPos`,t.pos,3),q(e,this.program,`aOther`,t.other,3),q(e,this.program,`aSide`,t.side,1),q(e,this.program,`aDirSign`,t.dirSign,1),q(e,this.program,`aDist`,t.dist,1)];e.bindVertexArray(null),this.items.push({vao:r,buffers:i,count:t.count})}this.loc=Z(e,this.program,kt)}draw(e){if(this.items.length===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform2f(this.loc.uViewport,e.viewport[0],e.viewport[1]),t.uniform1f(this.loc.uPxPerMeter,e.pxPerMeter),t.uniform1f(this.loc.uDpr,e.dpr),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);let n=(n,r,i,a)=>{t.uniform1f(this.loc.uHalfWidth,n*e.dpr),t.uniform3fv(this.loc.uColor,r),t.uniform1f(this.loc.uAlpha,i),t.uniform1f(this.loc.uDashed,+!!a);for(let e of this.items)t.bindVertexArray(e.vao),t.drawArrays(t.TRIANGLES,0,e.count)};t.depthMask(!1),t.disable(t.DEPTH_TEST),n(2,At,.3,!0),t.enable(t.DEPTH_TEST),n(3.5,jt,.85,!1),t.depthMask(!0),n(2,At,.95,!0),t.bindVertexArray(null),t.disable(t.BLEND)}dispose(){let e=this.gl;for(let t of this.items){for(let n of t.buffers)e.deleteBuffer(n);e.deleteVertexArray(t.vao)}e.deleteProgram(this.program)}},It=8,Lt=4,Rt=.6,zt=.36,Bt=.4,Vt=Rt-Bt,Ht=`#version 300 es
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
}`,Ut=`#version 300 es
precision highp float;
in vec3 vNormal;
in float vPart;
in float vTint;
in float vZ;
in float vWorldZ;
${We}
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  if (vPart > 0.5) {
    outColor = vec4(applyLight(${X(`#6b4f35`)} * (0.75 + 0.25 * max(d, 0.0)), vWorldZ), 1.0);
    return;
  }
  vec3 crown = vTint < 0.5 ? ${X(`#8fae62`)} : (vTint < 1.5 ? ${X(`#6f8f4a`)} : ${X(`#5a7b40`)});
  // thresholds relative to flat ground (daylight: 0.55 and 0.15, as in 029)
  float rel = d - uShadeFlat;
  float band = rel > ${Y(.55-Math.SQRT1_2)} ? 1.0 : (rel > ${Y(.15-Math.SQRT1_2)} ? 0.86 : 0.72);
  // underside in its own shade: 0.78 at the crown base, 1 from two thirds up
  float under = mix(0.78, 1.0, smoothstep(${Y(Vt)}, 0.75, vZ));
  outColor = vec4(applyLight(crown * band * under, vWorldZ), 1.0);
}`;function Wt(){let e=[],t=[],n=[],r=(r,i,a)=>{e.push(...r),t.push(...i),n.push(a)},i=(e,t)=>{let n=e/Lt*Math.PI,r=t/It*2*Math.PI,i=Math.sin(n)*Math.cos(r),a=Math.sin(n)*Math.sin(r),o=Math.cos(n),s=[zt*i,zt*a,Rt+Bt*o],c=[i/zt,a/zt,o/Bt],l=Math.hypot(c[0],c[1],c[2]);return{p:s,n:c.map(e=>e/l)}},a=(e,t,n)=>{r(e.p,e.n,0),r(t.p,t.n,0),r(n.p,n.n,0)};for(let e=0;e<Lt;e++)for(let t=0;t<It;t++){let n=i(e,t),r=i(e+1,t),o=i(e+1,t+1),s=i(e,t+1);e>0&&a(n,r,s),e<Lt-1&&a(s,r,o)}let o=.06,s=.3;for(let e=0;e<4;e++){let t=e/4*2*Math.PI,n=(e+1)/4*2*Math.PI,i=(t+n)/2,a=[Math.cos(i),Math.sin(i),0],c=[o*Math.cos(t),o*Math.sin(t)],l=[o*Math.cos(n),o*Math.sin(n)];r([c[0],c[1],0],a,1),r([l[0],l[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],s],a,1)}return{local:new Float32Array(e),normal:new Float32Array(t),part:new Float32Array(n),count:n.length}}var Gt=[`uMatrix`,...Ue],Kt=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t,n){this.gl=e,this.program=K(e,Ht,Ut);let r=Wt();this.instances=t.length/3;let i=new Float32Array(this.instances),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++)i[e]=n*(.8+.4*(e*.6180339887%1)),a[e]=Math.floor(e*.7548776662%1*3);this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[q(e,this.program,`aLocal`,r.local,3),q(e,this.program,`aNormal`,r.normal,3),q(e,this.program,`aPart`,r.part,1),q(e,this.program,`aOffset`,t,3,1),q(e,this.program,`aScale`,i,1,1),q(e,this.program,`aTint`,a,1,1)],e.bindVertexArray(null),this.count=r.count,this.loc=Z(e,this.program,Gt)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),Ge(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},qt=J(`#7c3a0e`),Jt=J(`#fef9e7`),Yt=.8,Xt=.7,Zt=.25,Q=.25,Qt=.025,$t=16,en=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],tn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],nn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function rn(){let e=[],t=[],n=[],r=(r,i,a,o,s)=>{let c=tn(en(i,r),en(a,r)),l=[r,i,a];nn(c,s)<0&&(l=[r,a,i],c=[-c[0],-c[1],-c[2]]);let u=Math.hypot(...c);for(let r of l)e.push(...r),t.push(c[0]/u,c[1]/u,c[2]/u),n.push(...o)},i=(e,t,n)=>{let r=t/$t*2*Math.PI;return[e*Math.cos(r),e*Math.sin(r),n]},a=[0,0,1],o=[...Jt,Zt];for(let e=0;e<$t;e++)r([0,0,.004],i(Q-Qt,e,.004),i(Q-Qt,e+1,.004),o,a);let s=[...qt,Xt];for(let e=0;e<$t;e++){let t=i(Q-Qt,e,.006),n=i(Q,e,.006),o=i(Q,e+1,.006),c=i(Q-Qt,e+1,.006);r(t,n,o,s,a),r(t,o,c,s,a)}let c=.0125,l=[...qt,Yt],u=[[[-c,-c,0],[c,-c,0],[0,-1,0]],[[c,-c,0],[c,c,0],[1,0,0]],[[c,c,0],[-c,c,0],[0,1,0]],[[-c,c,0],[-c,-c,0],[-1,0,0]]];for(let[e,t,n]of u){let i=[e[0],e[1],1],a=[t[0],t[1],1];r(e,t,a,l,n),r(e,a,i,l,n)}return r([-c,-c,1],[c,-c,1],[c,c,1],l,a),r([-c,-c,1],[c,c,1],[-c,c,1],l,a),{pos:new Float32Array(e),normal:new Float32Array(t),color:new Float32Array(n)}}var an=5,on=`#version 300 es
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
}`,sn=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec4 vColor;
in float vFade;
in float vZ;
${We}
const vec3 PAPER = ${X(`#f3ead8`)};
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  float band = d >= uShadeFlat - 0.05 ? 1.0 : (d > 0.0 ? 0.86 : 0.72);
  vec3 col = mix(vColor.rgb * band, PAPER, vFade);
  outColor = vec4(applyLight(col, vZ), vColor.a * (1.0 - 0.5 * vFade));
}`;function cn(e){let t=new Float32Array(e.length*an);return e.forEach((e,n)=>t.set([e.p[0],e.p[1],e.p[2],e.size,e.fade],n*an)),t}var ln=[`uMatrix`,...Ue],un=[[`aAt`,3,0],[`aSize`,1,3],[`aFade`,1,4]],dn=class{gl;program;vao;buffers;instBuf;count;loc;instances=0;written=null;constructor(e){this.gl=e,this.program=K(e,on,sn);let t=rn();this.count=t.pos.length/3,this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[q(e,this.program,`aPos`,t.pos,3),q(e,this.program,`aNormal`,t.normal,3),q(e,this.program,`aColor`,t.color,4)],this.instBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.instBuf);for(let[t,n,r]of un){let i=e.getAttribLocation(this.program,t);i<0||(e.enableVertexAttribArray(i),e.vertexAttribPointer(i,n,e.FLOAT,!1,an*4,r*4),e.vertexAttribDivisor(i,1))}e.bindVertexArray(null),this.loc=Z(e,this.program,ln)}draw(e,t,n){let r=this.gl;n!==this.written&&(r.bindBuffer(r.ARRAY_BUFFER,this.instBuf),r.bufferData(r.ARRAY_BUFFER,cn(n),r.DYNAMIC_DRAW),this.instances=n.length,this.written=n),this.instances!==0&&(r.useProgram(this.program),r.uniformMatrix4fv(this.loc.uMatrix,!1,e),Ge(r,this.loc,t),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA),r.depthMask(!1),r.bindVertexArray(this.vao),r.drawArraysInstanced(r.TRIANGLES,0,this.count,this.instances),r.bindVertexArray(null),r.depthMask(!0),r.disable(r.BLEND))}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteBuffer(this.instBuf),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},fn=[`day`,`morning`,`dusk`],pn=J(`#eef0ee`),mn={day:{azimuth:315,altitude:45,tint:[1,1,1],fogAmount:0,fogColor:pn},morning:{azimuth:100,altitude:20,tint:[.96,.98,1.02],fogAmount:.55,fogColor:pn},dusk:{azimuth:255,altitude:15,tint:[1.06,.9,.76],fogAmount:0,fogColor:pn}};function hn(e){let t=mn[e];return{sun:_t({azimuth:t.azimuth,altitude:t.altitude}),shadeFlat:Math.sin(t.altitude*Math.PI/180),tint:t.tint,fogColor:t.fogColor,fogAmount:t.fogAmount}}function gn(e){return fn[(fn.indexOf(e)+1)%fn.length]}var _n=`tp.dioramaLight`;function vn(){try{return globalThis.localStorage??null}catch{return null}}function yn(e=vn()){try{let t=e?.getItem(_n);return fn.includes(t)?t:`day`}catch{return`day`}}function bn(e,t=vn()){try{t?.setItem(_n,e)}catch{}}var $=a(),xn=2,Sn=.6,Cn=20,wn=e=>({sideMeters:e.extent.sideMeters,zMin:e.baseZ,zMax:Math.max(e.zTop+e.treeHeight,e.buildingTop,e.markerTop)}),Tn={day:`☀`,morning:`🌫`,dusk:`🌇`},En=()=>window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches===!0;function Dn(e){let[t,n]=(0,w.useState)(0),r=(0,w.useRef)(!1);return(0,$.jsx)(On,{...e,introDoneRef:r,onRetry:()=>n(e=>e+1)},t)}function On({project:e,currentYear:r,eraMode:a,activeIndex:c,onSelect:u,onRetry:d,introDoneRef:f}){let p=(0,w.useRef)(null),h=(0,w.useRef)(new Map),g=(0,w.useRef)(B),_=(0,w.useRef)(()=>{}),v=(0,w.useRef)(0),[y,b]=(0,w.useState)({status:`loading`,done:0,total:0}),[S,C]=(0,w.useState)(!1),[ee,te]=(0,w.useState)(0),[ne,re]=(0,w.useState)(null),[T,E]=(0,w.useState)(c);T!==c&&(E(c),re(null));let D=(0,w.useRef)(1),O=(0,w.useRef)(null),k=(0,w.useRef)(c),ae=(0,w.useRef)(c),[A,oe]=(0,w.useState)(yn),se=(0,w.useRef)(`day`),j=(0,w.useCallback)(()=>{v.current||=requestAnimationFrame(()=>{v.current=0,_.current()})},[]),N=(0,w.useCallback)((e,t,n,r)=>{En()?(g.current=e,O.current=null):O.current={from:g.current,to:e,start:performance.now(),ms:t,ease:n,yawDelta:r},j()},[j]);(0,w.useEffect)(()=>{let t=!1,n=document.createElement(`canvas`);n.width=256,n.height=256;let r=n.getContext(`2d`,{willReadFrequently:!0});return gt(e,{viewportWidth:window.innerWidth,protomapsKey:s,fetchDemPixels:m(()=>r),fetchBuffer:async e=>{let t=await fetch(e);if(!t.ok)throw Error(`land ${t.status}`);return t.arrayBuffer()},onProgress:(e,n)=>{t||b({status:`loading`,done:e,total:n})}}).then(e=>{t||b(e?{status:`ready`,scene:e}:{status:`error`})}).catch(e=>{console.warn(`diorama: scene load failed`,e),t||b({status:`error`})}),()=>{t=!0}},[e]);let P=y.status===`ready`?y.scene:null,F=(0,w.useMemo)(()=>{if(!P)return[];let o=t(e.routes),s=[];return e.spots.forEach((e,t)=>{if(o.has(e.id)||!i(e.era,r,a))return;let[c,l]=ie(e.latlng,P.extent),u=ce(P.heights,P.grid,P.extent.sideMeters,P.exag,c,l),d=[u[0],u[1],u[2]+P.markerHeight];s.push({index:t,spot:e,p:u,anchor:d,opacity:Math.max(Sn,n(e.era,r))})}),s},[P,e,r,a]),I=(0,w.useRef)(F),L=(0,w.useMemo)(()=>{if(!P)return[];let e=[];for(let t of F)e.push({p:t.p,size:P.markerHeight,fade:1-t.opacity});return e},[P,F]),R=(0,w.useRef)(L);(0,w.useEffect)(()=>{let t=p.current;if(!P||!t)return;let n=t.getContext(`webgl2`,{antialias:!0});if(!n)throw Error(`diorama: WebGL2 context unavailable`);let r=P.extent.sideMeters,i=new Ot(n,Se(P.heights,P.grid,r,P.exag,P.baseZ),Ce(P.grid),P.mask,512,P.lines,P.lineSize),a=new Kt(n,P.treeOffsets,P.treeHeight),o=new Xe(n,P.buildings),s=new dn(n),c=new Ft(n,e.routes.filter(e=>!e.hidden&&e.pts.length>1).map(e=>({points:M(e.pts.map(e=>ie(e,P.extent)),P.grid,r).map(e=>({p:ce(P.heights,P.grid,r,P.exag,e.u,e.v,2),dist:e.dist}))}))),l=wn(P),u=()=>{let e=Math.min(xn,window.devicePixelRatio||1),n=Math.max(1,Math.round(t.clientWidth*e)),r=Math.max(1,Math.round(t.clientHeight*e));return(t.width!==n||t.height!==r)&&(t.width=n,t.height=r),e};_.current=()=>{if(n.isContextLost())return;let e=O.current,r=!1;if(e){let t=(performance.now()-e.start)/e.ms;g.current=ye(e.from,e.to,e.ease(Math.min(1,t)),e.yawDelta),t<1?r=!0:O.current=null}let d=u(),f=t.clientWidth||1,p=t.clientHeight||1,m=g.current,_=le(m.yaw,m.pitch,m.zoom,m.pan,l,f/p);n.viewport(0,0,t.width,t.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST);let v={...hn(se.current),zRange:[P.zBottom,P.zTop]};i.draw({matrix:_,exag:P.exag,contourMinor:P.contour.minor,contourMajor:P.contour.major,light:v}),a.draw(_,v),o.draw(_,v),s.draw(_,v,R.current);let y=(l.zMin+l.zMax)/2,b=m.yaw*Math.PI/180,x=z([m.pan[0],m.pan[1],y],_,f,p),S=z([m.pan[0]+Math.cos(b),m.pan[1]-Math.sin(b),y],_,f,p);D.current=Math.hypot(S[0]-x[0],S[1]-x[1]),c.draw({matrix:_,viewport:[t.width,t.height],dpr:d,pxPerMeter:D.current*d});for(let e of I.current){let t=h.current.get(e.index);if(!t)continue;let[n,r]=z(e.anchor,_,f,p);t.style.transform=`translate(${n-Cn/2}px, ${r-Cn}px)`}r&&j()};let d=e=>{e.preventDefault(),C(!0)},f=()=>{C(!1),te(e=>e+1)};t.addEventListener(`webglcontextlost`,d),t.addEventListener(`webglcontextrestored`,f);let m=new ResizeObserver(()=>j());return m.observe(t),j(),()=>{t.removeEventListener(`webglcontextlost`,d),t.removeEventListener(`webglcontextrestored`,f),m.disconnect(),_.current=()=>{},i.dispose(),a.dispose(),o.dispose(),s.dispose(),c.dispose()}},[P,e,ee,j]),(0,w.useEffect)(()=>{I.current=F,R.current=L,j()},[F,L,c,j]),(0,w.useEffect)(()=>{se.current=A,j()},[A,j]);let ue=e.layout===`site`;(0,w.useEffect)(()=>{if(!P)return;c!==ae.current&&(ae.current=c,k.current=c);let e=P.extent.sideMeters,t=wn(P),n=(t.zMin+t.zMax)/2;ue&&(k.current=null);let r=k.current===null?void 0:F.find(e=>e.index===k.current);if(r&&(k.current=null),f.current)r&&N(be(g.current,r.p,e,n),800,_e);else{f.current=!0;let t=r?be(B,r.p,e,n):B;g.current=xe(),N(t,he,ve,60)}},[P,F,c,ue,f,N]),(0,w.useEffect)(()=>()=>{cancelAnimationFrame(v.current),v.current=0},[]);let V=(0,w.useRef)(new Map),de=(0,w.useRef)(!1),H=P?.extent.sideMeters??1,ge=e=>{O.current=null;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}V.current.set(e.pointerId,{x:e.clientX,y:e.clientY}),de.current=e.button===2},U=e=>{let t=V.current.get(e.pointerId);if(!t)return;let n=V.current;if(n.size===1){let n=e.clientX-t.x,r=e.clientY-t.y;g.current=de.current?me(g.current,n,r,D.current,H):fe(g.current,n,r)}else if(n.size===2){let[r,i]=[...n.entries()],a=r[0]===e.pointerId?i[1]:r[1],o=Math.hypot(t.x-a.x,t.y-a.y),s=Math.hypot(e.clientX-a.x,e.clientY-a.y),c=o>0?pe(g.current,s/o,H):g.current;c=me(c,(e.clientX-t.x)/2,(e.clientY-t.y)/2,D.current,H),g.current=c}n.set(e.pointerId,{x:e.clientX,y:e.clientY}),j()},W=e=>{V.current.delete(e.pointerId)};(0,w.useEffect)(()=>{let e=p.current;if(!e)return;let t=e=>{e.preventDefault(),O.current=null,g.current=pe(g.current,Math.exp(-e.deltaY*.0015),H),j()};return e.addEventListener(`wheel`,t,{passive:!1}),()=>e.removeEventListener(`wheel`,t)},[H,j]);let G=c===null?void 0:F.find(e=>e.index===c),we=!ue&&G&&ne!==c;return(0,$.jsxs)(`div`,{className:`diorama diorama--${A}`,onContextMenu:e=>e.preventDefault(),children:[(0,$.jsx)(`canvas`,{ref:p,className:`diorama__canvas`,onPointerDown:ge,onPointerMove:U,onPointerUp:W,onPointerCancel:W,onDoubleClick:()=>{O.current=null,g.current=B,j()}}),(0,$.jsx)(`div`,{className:`diorama__pins`,children:F.map(e=>(0,$.jsx)(`div`,{ref:t=>{t?h.current.set(e.index,t):h.current.delete(e.index)},className:`diorama__pin`,style:{opacity:e.opacity},onClick:()=>{re(null),u(e.index)},children:(0,$.jsxs)(`div`,{className:`diorama__tag${c===e.index?` diorama__tag--active`:``}`,children:[(0,$.jsx)(`span`,{className:`diorama__tag-num`,children:e.spot.num}),(0,$.jsx)(`span`,{className:`diorama__tag-icon`,children:l(e.spot.iconId).emoji})]})},e.spot.id))}),we&&(0,$.jsxs)(`div`,{className:`diorama__card`,children:[(0,$.jsx)(`button`,{className:`diorama__card-close`,"aria-label":`close`,onClick:()=>re(c),children:`×`}),(0,$.jsx)(x,{spot:G.spot},G.spot.photo??``)]}),y.status===`loading`&&(0,$.jsxs)(`div`,{className:`diorama__status`,children:[o(`player.diorama.loading`),y.total>0&&` ${y.done}/${y.total}`]}),(y.status===`error`||S)&&(0,$.jsx)(`button`,{className:`diorama__status diorama__status--retry`,onClick:d,children:o(`player.diorama.lost`)}),P&&(0,$.jsx)(`button`,{className:`diorama__light`,"aria-label":`${o(`player.diorama.light.${A}`)} (${o(`player.diorama.light.switch`)})`,title:`${o(`player.diorama.light.${A}`)} (${o(`player.diorama.light.switch`)})`,onClick:()=>{let e=gn(A);bn(e),oe(e)},children:Tn[A]}),P&&(0,$.jsxs)(`div`,{className:`diorama__attrib`,children:[`Terrain: `,(0,$.jsx)(`a`,{href:`https://registry.opendata.aws/terrain-tiles/`,target:`_blank`,rel:`noopener noreferrer`,children:`Terrain Tiles`}),` (SRTM, USGS 3DEP, GMTED)`,(P.mask||P.lines||P.buildings.length>0)&&` · © OpenStreetMap contributors, Protomaps`]})]})}export{Dn as default};