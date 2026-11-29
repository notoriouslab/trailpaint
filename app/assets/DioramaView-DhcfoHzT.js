import{C as e,E as t,O as n,T as r,_ as i,a,b as o,d as s,f as c,i as l,j as u,l as d,n as f,o as p,p as m,s as h,u as g,x as _}from"./computeTile-CwGnJkl_.js";import{a as v,c as y,f as b,i as x,l as S,n as ee,o as te,p as C,r as ne,t as w,u as T}from"./extent-BNSdndNJ.js";var E=u(n(),1),D=Math.PI/180;function O(e,t){return(e+180)/360*t}function k(e,t){let n=e*D;return(1-Math.log(Math.tan(n)+1/Math.cos(n))/Math.PI)/2*t}function A(e,t){let n=2**t,[r,i]=v(0,0,e),[a,o]=v(1,1,e),s=Math.floor(O(i,n)),c=Math.floor(O(o,n)),l=Math.max(0,Math.floor(k(r,n))),u=Math.min(n-1,Math.floor(k(a,n))),d=[];for(let e=l;e<=u;e++)for(let t=s;t<=c;t++)d.push({x:(t%n+n)%n,y:e});return d}function j(e,t,n,r,i,a){let o=(t+r/a)/2**e*360-180;return[l(e,n+i/a),o]}function re(e,t,n){let r=e.filter(t=>t.y===e[0].y).length,i=e.length/r,a=r*256,o=new Float32Array(a*i*256);return e.forEach((e,n)=>{let i=n%r,s=Math.floor(n/r),c=t[n];for(let e=0;e<256;e++)o.set(c.subarray(e*256,e*256+256),(s*256+e)*a+i*256)}),{data:o,width:a,height:i*256,z:n,x0:e[0].x,y0:e[0].y}}function M(e,t,n,r,i){let a=Math.min(t-1,Math.max(0,r)),o=Math.min(n-1,Math.max(0,i)),s=Math.min(t-2,Math.floor(a)),c=Math.min(n-2,Math.floor(o)),l=a-s,u=o-c,d=c*t+s,f=e[d]*(1-l)+e[d+1]*l,p=e[d+t]*(1-l)+e[d+t+1]*l;return f*(1-u)+p*u}function N(e,t,n){let r=2**e.z,i=O(n,r)-e.x0;i<0&&(i+=r);let a=k(t,r)-e.y0;return M(e.data,e.width,e.height,i*256-.5,a*256-.5)}function ie(e,t,n){let r=new Float32Array(n*n);for(let i=0;i<n;i++)for(let a=0;a<n;a++){let[o,s]=v(a/(n-1),i/(n-1),t);r[i*n+a]=Math.max(0,N(e,o,s))}return r}function P(e,t,n,r){return M(e,t,t,n*(t-1),r*(t-1))}function ae(e,t,n,r,i,a,o=0){return[(i-.5)*n,(.5-a)*n,(P(e,t,i,a)+o)*r]}function oe(e,t,n){if(e.length===0)return[];let r=.5/(t-1),i=[{u:e[0][0],v:e[0][1],dist:0}],a=0;for(let t=1;t<e.length;t++){let[o,s]=e[t-1],[c,l]=e[t],u=Math.hypot(c-o,l-s),d=Math.max(1,Math.ceil(u/r));for(let e=1;e<=d;e++)a+=u/d*n,i.push({u:o+(c-o)*e/d,v:s+(l-s)*e/d,dist:a})}return i}var F=Math.atan(1/Math.SQRT2)*180/Math.PI,I=Math.PI/180,L=15,se=85;function ce(e){return Math.min(se,Math.max(L,e))}function R(e){return Math.min(4,Math.max(1,e))}function le(e,t,n,r,i,a){let o=e*I,s=t*I,c=[Math.sin(o)*Math.cos(s),Math.cos(o)*Math.cos(s),-Math.sin(s)],l=[Math.cos(o),-Math.sin(o),0],u=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],d=[r[0],r[1],(i.zMin+i.zMax)/2],f=i.sideMeters*Math.SQRT2/2,p=(i.zMax-i.zMin)/2,m=Math.hypot(f,p),h=m+i.sideMeters*Math.SQRT2,g=m/n,_=1/(a>=1?g*a:g),v=1/(a>=1?g:g/a),y=1/h,b=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],x=new Float32Array(16);return[[l,_],[u,v],[c,y]].forEach(([e,t],n)=>{x[0+n]=e[0]*t,x[4+n]=e[1]*t,x[8+n]=e[2]*t,x[12+n]=-b(e,d)*t}),x[15]=1,x}function ue(e,t,n,r){let[i,a,o]=e,s=t[0]*i+t[4]*a+t[8]*o+t[12],c=t[1]*i+t[5]*a+t[9]*o+t[13];return[(s+1)/2*n,(1-c)/2*r]}var z={yaw:45,pitch:F,zoom:1,pan:[0,0]},de=.6,B=.3,fe=Math.PI/180;function pe(e,t,n){let r=((e.yaw-t*de)%360+360)%360;return{...e,yaw:r,pitch:ce(e.pitch+n*B)}}function V(e,t,n){let r=t/2*(1-1/n);return[Math.min(r,Math.max(-r,e[0])),Math.min(r,Math.max(-r,e[1]))]}function me(e,t,n){let r=R(e.zoom*t);return{...e,zoom:r,pan:V(e.pan,n,r)}}function he(e,t,n,r,i){if(e.zoom<=1||r<=0)return e;let a=e.yaw*fe,o=[Math.cos(a),-Math.sin(a)],s=[Math.sin(a),Math.cos(a)],c=t/r,l=n/(r*Math.sin(e.pitch*fe)),u=[e.pan[0]-o[0]*c+s[0]*l,e.pan[1]-o[1]*c+s[1]*l];return{...e,pan:V(u,i,e.zoom)}}var ge=4e3,_e=2;function ve(e){return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function ye(e){return 1-(1-e)**3}var H=(e,t,n)=>e+(t-e)*n;function be(e,t,n,r){let i=Math.min(1,Math.max(0,n));return{yaw:((r===void 0?t.yaw:e.yaw+r*i)%360+360)%360,pitch:H(e.pitch,t.pitch,i),zoom:H(e.zoom,t.zoom,i),pan:[H(e.pan[0],t.pan[0],i),H(e.pan[1],t.pan[1],i)]}}var xe=Math.PI/180;function Se(e,t,n,r){let i=R(Math.max(e.zoom,_e)),a=e.yaw*xe,o=(t[2]-r)/Math.tan(e.pitch*xe),s=[t[0]+Math.sin(a)*o,t[1]+Math.cos(a)*o];return{...e,zoom:i,pan:V(s,n,i)}}function Ce(){return{...z,yaw:((z.yaw-60)%360+360)%360}}function we(e,t,n,r,i){let a=t,o=n/(a-1),s=n/2,c=a*a+8*a+4,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Uint32Array(((a-1)*(a-1)*2+4*(a-1)*2+2)*3),f=(t,n)=>e[n*a+t]*r,p=e=>-s+e*o,m=e=>s-e*o,h=0,g=(e,t,n,r,i,a)=>(l[h*3]=e,l[h*3+1]=t,l[h*3+2]=n,u[h*3]=r,u[h*3+1]=i,u[h*3+2]=a,h++);for(let e=0;e<a;e++)for(let t=0;t<a;t++){let n=Math.max(0,t-1),r=Math.min(a-1,t+1),i=Math.max(0,e-1),s=Math.min(a-1,e+1),c=(f(r,e)-f(n,e))/((r-n)*o),l=(f(t,i)-f(t,s))/((s-i)*o),u=Math.hypot(c,l,1);g(p(t),m(e),f(t,e),-c/u,-l/u,1/u)}let _=0,v=(e,t,n)=>{d[_++]=e,d[_++]=t,d[_++]=n};for(let e=0;e<a-1;e++)for(let t=0;t<a-1;t++){let n=e*a+t,r=n+1,i=n+a,o=i+1;v(n,i,r),v(r,i,o)}let y=[{edge:U(a).map(e=>[a-1-e,0]),n:[0,1]},{edge:U(a).map(e=>[a-1,a-1-e]),n:[1,0]},{edge:U(a).map(e=>[e,a-1]),n:[0,-1]},{edge:U(a).map(e=>[0,e]),n:[-1,0]}];for(let{edge:e,n:t}of y){let n=h;for(let[n,r]of e)g(p(n),m(r),f(n,r),t[0],t[1],0);let r=h;for(let[n,r]of e)g(p(n),m(r),i,t[0],t[1],0);for(let e=0;e<a-1;e++)v(n+e,r+e,n+e+1),v(n+e+1,r+e,r+e+1)}let b=g(-s,s,i,0,0,-1),x=g(s,s,i,0,0,-1),S=g(s,-s,i,0,0,-1),ee=g(-s,-s,i,0,0,-1);return v(b,x,S),v(b,S,ee),{positions:l,normals:u,indices:d}}function U(e){return Array.from({length:e},(e,t)=>t)}function Te(e){let t=e,n=new Float32Array((t*t+8*t+4)*3),r=0;for(let e=0;e<t;e++)for(let i=0;i<t;i++)n[r++]=0,n[r++]=i/(t-1),n[r++]=e/(t-1);for(let e=0;e<4;e++)for(let e of[1,0])for(let i=0;i<t;i++)n[r++]=1,n[r++]=e,n[r++]=0;for(let e=0;e<4;e++)n[r++]=2,n[r++]=0,n[r++]=0;return n}var Ee=new Set([`wood`,`forest`,`nature_reserve`,`park`]);function De(e,t){return e===`water`?`water`:e===`landuse`&&Ee.has(String(t.kind))?`wood`:null}var Oe=new Set([`highway`,`major_road`,`minor_road`,`path`]);function ke(e,t){if(e===`roads`){if(t.is_tunnel===!0)return null;let e=String(t.kind);return Oe.has(e)?e:null}return e===`water`?t.kind===`river`?`river`:`stream`:null}var Ae=13,je=9,Me=25;function Ne(e){for(let t=Ae;t>=je;t--)if(A(e,t).length<=Me)return t;return null}function Pe(e,t,n,r,i,a,o){return T(j(e,t,n,r,i,a),o)}function Fe(e,t=512){let n=new Uint8ClampedArray(t*t*4);for(let e=3;e<n.length;e+=4)n[e]=255;let r=[];for(let i of e){let e=i.kind===`water`?0:1,a=t,o=-1,s=[],c=[];for(let e of i.rings){let n=e.length/2;for(let r=0;r<n;r++){let i=e[r*2],l=e[r*2+1],u=e[(r+1)%n*2],d=e[(r+1)%n*2+1];if(l===d)continue;let f=Math.max(0,Math.floor(Math.min(l,d)*t-.5)),p=Math.min(t-1,Math.ceil(Math.max(l,d)*t-.5));f>p||(s.push(i,l,u,d),c.push(f,p),f<a&&(a=f),p>o&&(o=p))}}if(o<a)continue;let l=Array.from({length:o-a+1},()=>[]);for(let e=0;e<c.length/2;e++)for(let t=c[e*2];t<=c[e*2+1];t++)l[t-a].push(e);for(let i=a;i<=o;i++){let o=(i+.5)/t;r.length=0;for(let e of l[i-a]){let t=s[e*4],n=s[e*4+1],i=s[e*4+2],a=s[e*4+3];n<=o!=a<=o&&r.push(t+(o-n)/(a-n)*(i-t))}r.sort((e,t)=>e-t);for(let a=0;a+1<r.length;a+=2){let o=Math.max(0,Math.ceil(r[a]*t-.5)),s=Math.min(t-1,Math.ceil(r[a+1]*t-.5)-1);for(let r=o;r<=s;r++)n[(i*t+r)*4+e]=255}}}return n}var Ie=2,Le=3;async function Re(e,t,n){let r=Ne(e);if(r===null)return{polygons:[],lines:[]};let i=A(e,r),a;try{a=await Promise.all(i.map(e=>n(`https://api.protomaps.com/tiles/v4/${r}/${e.x}/${e.y}.mvt?key=${encodeURIComponent(t)}`)))}catch{return null}let o=[],s=[];return i.forEach((t,n)=>{let i=new m(new c(a[n]));for(let n of[`water`,`landuse`,`roads`]){let a=i.layers[n];if(a)for(let i=0;i<a.length;i++){let c=a.feature(i),l=n=>{let i=[];for(let a of n)i.push(...Pe(r,t.x,t.y,a.x,a.y,c.extent,e));return i};if(c.type===Le){let e=De(n,c.properties);e&&o.push({kind:e,rings:c.loadGeometry().map(l)})}else if(c.type===Ie){let e=ke(n,c.properties);if(e)for(let t of c.loadGeometry())s.push({kind:e,points:l(t)})}}}}),{polygons:o,lines:s}}var ze=25,Be=3;function Ve(e){if(e.sideMeters>1e4)return null;for(let t of[15,14])if(A(e,t).length<=ze)return t;return null}function He(e){let t=[...e].sort((e,t)=>e[0]-t[0]||e[1]-t[1]);if(t.length<3)return t;let n=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),r=[];for(let e of t){for(;r.length>=2&&n(r[r.length-2],r[r.length-1],e)<=0;)r.pop();r.push(e)}let i=[];for(let e=t.length-1;e>=0;e--){let r=t[e];for(;i.length>=2&&n(i[i.length-2],i[i.length-1],r)<=0;)i.pop();i.push(r)}return r.slice(0,-1).concat(i.slice(0,-1))}function Ue(e){let t=[];for(let n=0;n+1<e.length;n+=2)t.push([e[n],e[n+1]]);if(t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop(),t.length<3)return null;let n=He(t);if(n.length<3)return null;let r=null,i=1/0;for(let e=0;e<n.length;e++){let[t,a]=n[e],[o,s]=n[(e+1)%n.length],c=Math.atan2(s-a,o-t),l=Math.cos(c),u=Math.sin(c),d=1/0,f=-1/0,p=1/0,m=-1/0;for(let[e,t]of n){let n=e*l+t*u,r=-e*u+t*l;n<d&&(d=n),n>f&&(f=n),r<p&&(p=r),r>m&&(m=r)}let h=(f-d)*(m-p);if(h<i){i=h;let e=(d+f)/2,t=(p+m)/2;r={cx:e*l-t*u,cy:e*u+t*l,w:f-d,d:m-p,angle:c}}}return r}async function We(e,t,n,r){let i=Ve(e);if(i===null)return new Float32Array;let a=A(e,i),o;try{o=await Promise.all(a.map(e=>n(`https://api.protomaps.com/tiles/v4/${i}/${e.x}/${e.y}.mvt?key=${encodeURIComponent(t)}`)))}catch{return null}let s=e.sideMeters,l=[];a.forEach((t,n)=>{let r=new m(new c(o[n])).layers.buildings;if(r)for(let n=0;n<r.length;n++){let a=r.feature(n);if(a.type!==Be||a.properties.kind!==`building`)continue;let o=a.loadGeometry()[0];if(!o)continue;let c=[];for(let n of o){let[r,o]=Pe(i,t.x,t.y,n.x,n.y,a.extent,e);c.push((r-.5)*s,(.5-o)*s)}let u=Ue(c);if(!u)continue;let d=u.cx/s+.5,f=.5-u.cy/s;if(d<0||d>1||f<0||f>1)continue;let p=a.properties.height;l.push({...u,height:typeof p==`number`&&p>0?p:6})}}),l.sort((e,t)=>t.w*t.d-e.w*e.d);let u=l.slice(0,r),d=new Float32Array(u.length*8);return u.forEach((e,t)=>{d.set([e.cx,e.cy,e.w,e.d,e.angle,e.height,e.cx/s+.5,.5-e.cy/s],t*8)}),d}function W(e,t,n){let r=(t,n)=>{let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`diorama shader compile failed: ${t}`)}return r},i=r(e.VERTEX_SHADER,t),a=r(e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS)&&!e.isContextLost()){let t=e.getProgramInfoLog(o);throw e.deleteProgram(o),Error(`diorama program link failed: ${t}`)}return o}function G(e,t,n,r,i,a=0){let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW);let s=e.getAttribLocation(t,n);return s>=0&&(e.enableVertexAttribArray(s),e.vertexAttribPointer(s,i,e.FLOAT,!1,0,0),a&&e.vertexAttribDivisor(s,a)),o}function K(e){let t=parseInt(e.slice(1,7),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function q(e){let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:`${t}.0`}function J(e){return`vec3(${(typeof e==`string`?K(e):e).map(q).join(`, `)})`}function Y(e,t,n){return Object.fromEntries(n.map(n=>[n,e.getUniformLocation(t,n)]))}var Ge=[`uSun`,`uShadeFlat`,`uTint`,`uFogColor`,`uFogAmount`,`uZRange`],Ke=`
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
}`;function qe(e,t,n){e.uniform3fv(t.uSun,n.sun),e.uniform1f(t.uShadeFlat,n.shadeFlat),e.uniform3fv(t.uTint,n.tint),e.uniform3fv(t.uFogColor,n.fogColor),e.uniform1f(t.uFogAmount,n.fogAmount),e.uniform2f(t.uZRange,n.zRange[0],n.zRange[1])}var Je=`#version 300 es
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
}`,Ye=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vFace;
in float vZ;
${Ke}
const vec3 WALL = ${J(`#efe6d2`)};
const vec3 INK = ${J(p)};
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
}`;function Xe(){let e=[],t=[],n=[],r=(r,i)=>{let a=[[0,0],[1,0],[1,1],[0,1]];for(let o of[0,1,2,0,2,3])e.push(...r[o]),t.push(...i),n.push(...a[o])},i=.5;return r([[-i,-i,0],[i,-i,0],[i,-i,1],[-i,-i,1]],[0,-1,0]),r([[i,-i,0],[i,i,0],[i,i,1],[i,-i,1]],[1,0,0]),r([[i,i,0],[-i,i,0],[-i,i,1],[i,i,1]],[0,1,0]),r([[-i,i,0],[-i,-i,0],[-i,-i,1],[-i,i,1]],[-1,0,0]),r([[-i,-i,1],[i,-i,1],[i,i,1],[-i,i,1]],[0,0,1]),{local:new Float32Array(e),normal:new Float32Array(t),face:new Float32Array(n),count:e.length/3}}var Ze=[`uMatrix`,...Ge],Qe=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t){this.gl=e,this.program=W(e,Je,Ye);let n=Xe();this.instances=t.length/7;let r=new Float32Array(this.instances*3),i=new Float32Array(this.instances*3),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++){let n=e*7;r.set([t[n],t[n+1],t[n+2]],e*3),i.set([t[n+3],t[n+4],t[n+6]],e*3),a[e]=t[n+5]}this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[G(e,this.program,`aLocal`,n.local,3),G(e,this.program,`aNormal`,n.normal,3),G(e,this.program,`aFace`,n.face,2),G(e,this.program,`aCenter`,r,3,1),G(e,this.program,`aSize`,i,3,1),G(e,this.program,`aAngle`,a,1,1)],e.bindVertexArray(null),this.count=n.count,this.loc=Y(e,this.program,Ze)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),qe(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},$e={highway:5,major_road:4,minor_road:2.5,path:2,river:4,stream:2},et=2e4,tt=6,nt=10;function rt(e,t,n){let r=new Uint8Array(t*t*2),i=n>et;for(let n of e){if(i&&(n.kind===`minor_road`||n.kind===`path`))continue;let e=+(n.kind===`river`||n.kind===`stream`),a=$e[n.kind]*t/2048/2,o=n.kind===`path`,s=n.points,c=0;for(let n=0;n+3<s.length;n+=2){let i=s[n]*t,l=s[n+1]*t,u=s[n+2]*t,d=s[n+3]*t,f=u-i,p=d-l,m=f*f+p*p,h=Math.sqrt(m),g=a+1,_=Math.max(0,Math.floor(Math.min(i,u)-g)),v=Math.min(t-1,Math.ceil(Math.max(i,u)+g)),y=Math.max(0,Math.floor(Math.min(l,d)-g)),b=Math.min(t-1,Math.ceil(Math.max(l,d)+g));for(let n=y;n<=b;n++){let s=n+.5;for(let u=_;u<=v;u++){let d=u+.5,g=m>0?Math.min(1,Math.max(0,((d-i)*f+(s-l)*p)/m)):0;if(o&&(c+g*h)%nt>=tt)continue;let _=Math.hypot(d-(i+g*f),s-(l+g*p)),v=Math.min(1,Math.max(0,a+.5-_));if(v<=0)continue;let y=(n*t+u)*2+e,b=Math.round(v*255);b>r[y]&&(r[y]=b)}}c+=h}}return r}var it=1e4;function at(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function ot(e,t,n,r,i){if(n>it)return[];let a=Math.floor(Math.sqrt(r)),o=at(i),s=[];for(let n=0;n<a;n++)for(let r=0;r<a;r++){let i=(r+o())/a,c=(n+o())/a,l=Math.min(t-1,Math.floor(i*t)),u=(Math.min(t-1,Math.floor(c*t))*t+l)*4;e[u+1]>0&&e[u]===0&&s.push([i,c])}return s}var st=5e3,ct=2400,lt=2,ut=2048,dt=1024,ft=2e4,pt=8e3;function mt(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}async function ht(e,t){let n=ne(e);if(!n)return null;let r=te(t.viewportWidth),i=n.sideMeters,a=S(i,r,n.center[0]),o=A(n,a),c=new g(s,t.fetchDemPixels,Math.max(64,o.length)),l=0;t.onProgress?.(0,o.length);let u=Promise.all(o.map(e=>c.get(a,e.x,e.y).then(e=>(t.onProgress?.(++l,o.length),e)))),f=t.protomapsKey?Re(n,t.protomapsKey,t.fetchBuffer).catch(e=>(console.warn(`diorama: land features unavailable`,e),null)):Promise.resolve(null),p=y(t.viewportWidth),m=t.protomapsKey?We(n,t.protomapsKey,t.fetchBuffer,p?pt:ft).catch(()=>null):Promise.resolve(null),[h,_,v]=await Promise.all([u,f,m]);if(t.protomapsKey&&v===null&&console.warn(`diorama: buildings unavailable`),h.some(e=>e===null))return null;let b=ie(re(o,h,a),n,r);for(let e=0;e<lt;e++)b=d(b,r);let C=x(b,i),T=1/0,E=-1/0;for(let e of b)e<T&&(T=e),e>E&&(E=e);let D=_&&_.polygons.length>0?Fe(_.polygons,512):null,O=p?dt:ut,k=_&&_.lines.length>0?rt(_.lines,O,i):null,j=D?ot(D,512,i,p?ct:st,mt(e.name)):[],M=new Float32Array(j.length*3);j.forEach(([e,t],n)=>M.set(ae(b,r,i,C,e,t),n*3));let N=v??new Float32Array,oe=N.length/8,F=new Float32Array(oe*7),I=-1/0;for(let e=0;e<oe;e++){let t=e*8,n=N[t+6],i=N[t+7],a=Math.min(r-2,Math.floor(n*(r-1))),o=Math.min(r-2,Math.floor(i*(r-1))),s=[b[o*r+a],b[o*r+a+1],b[(o+1)*r+a],b[(o+1)*r+a+1]],c=Math.max(...s)-Math.min(...s),l=(P(b,r,n,i)-c)*C,u=(N[t+5]+c)*C;F.set([N[t],N[t+1],l,N[t+2],N[t+3],N[t+4],u],e*7),I=Math.max(I,l+u)}return{extent:n,grid:r,heights:b,exag:C,baseZ:w(T,i,C),zTop:E*C,zBottom:T*C,contour:ee(i),mask:D,lines:k,lineSize:O,buildings:F,buildingTop:I,treeOffsets:M,treeHeight:Math.max(27,i*.015)}}function gt(e=h){let t=e.azimuth*Math.PI/180,n=e.altitude*Math.PI/180;return[Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),Math.sin(n)]}var X=[1,.9,.8,.68],_t=`#f4ecd8`,vt=`#c9d6a3`,yt=`#a9c8d4`,bt=`#b89a74`,xt=`#8a7d6b`,St=`#7fa6b8`,Ct=`#version 300 es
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
}`,wt=`#version 300 es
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
${Ke}
const vec3 PAPER = ${J(_t)};
const vec3 WOOD = ${J(vt)};
const vec3 WATER = ${J(yt)};
const vec3 WALL = ${J(bt)};
const vec3 INK = ${J(p)};
const vec3 ROAD = ${J(xt)};
const vec3 RIVER = ${J(St)};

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
  if (d >= ${q(a[0])}) return ${q(X[0])};
  if (d >= ${q(a[1])}) return ${q(X[1])};
  if (d >= ${q(a[2])}) return ${q(X[2])};
  return ${q(X[3])};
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
}`,Tt=[`uMatrix`,`uExag`,`uMask`,`uLines`,`uContourMinor`,`uContourMajor`,...Ge],Et=class{gl;program;vao;buffers=[];texture;lineTexture;count;loc;constructor(e,t,n,r,i,a,o){this.gl=e,this.program=W(e,Ct,wt),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers.push(G(e,this.program,`aPos`,t.positions,3),G(e,this.program,`aNormal`,t.normals,3),G(e,this.program,`aAux`,n,3));let s=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,s),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW),this.buffers.push(s),e.bindVertexArray(null),this.count=t.indices.length,this.texture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.texture),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let c=r?i:1,l=r?new Uint8Array(r.buffer,r.byteOffset,r.byteLength):new Uint8Array([0,0,0,255]);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,c,c,0,e.RGBA,e.UNSIGNED_BYTE,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.lineTexture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.lineTexture),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let u=a?o:1;e.texImage2D(e.TEXTURE_2D,0,e.RG8,u,u,0,e.RG,e.UNSIGNED_BYTE,a??new Uint8Array([0,0])),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=Y(e,this.program,Tt)}draw(e){let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform1f(this.loc.uExag,e.exag),t.uniform1f(this.loc.uContourMinor,e.contourMinor),t.uniform1f(this.loc.uContourMajor,e.contourMajor),qe(t,this.loc,e.light),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.texture),t.uniform1i(this.loc.uMask,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.lineTexture),t.uniform1i(this.loc.uLines,1),t.bindVertexArray(this.vao),t.drawElements(t.TRIANGLES,this.count,t.UNSIGNED_INT,0),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteTexture(this.texture),e.deleteTexture(this.lineTexture),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},Dt=[`uMatrix`,`uViewport`,`uHalfWidth`,`uColor`,`uAlpha`,`uDashed`,`uPxPerMeter`,`uDpr`],Ot=K(`#4a4440`),kt=K(`#fbf6ea`),At=`#version 300 es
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
}`,jt=`#version 300 es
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
}`;function Mt(e){let t=Math.max(0,e.length-1),n=new Float32Array(t*6*3),r=new Float32Array(t*6*3),i=new Float32Array(t*6),a=new Float32Array(t*6),o=new Float32Array(t*6),s=0,c=(t,c,l,u)=>{n.set(e[t].p,s*3),r.set(e[c].p,s*3),i[s]=l,a[s]=u,o[s]=e[t].dist,s++};for(let e=0;e<t;e++){let t=e,n=e+1;c(t,n,-1,1),c(t,n,1,1),c(n,t,-1,-1),c(t,n,1,1),c(n,t,1,-1),c(n,t,-1,-1)}return{pos:n,other:r,side:i,dirSign:a,dist:o,count:s}}var Nt=class{gl;program;items=[];loc;constructor(e,t){this.gl=e,this.program=W(e,At,jt);for(let n of t){let t=Mt(n.points);if(t.count===0)continue;let r=e.createVertexArray();e.bindVertexArray(r);let i=[G(e,this.program,`aPos`,t.pos,3),G(e,this.program,`aOther`,t.other,3),G(e,this.program,`aSide`,t.side,1),G(e,this.program,`aDirSign`,t.dirSign,1),G(e,this.program,`aDist`,t.dist,1)];e.bindVertexArray(null),this.items.push({vao:r,buffers:i,count:t.count})}this.loc=Y(e,this.program,Dt)}draw(e){if(this.items.length===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform2f(this.loc.uViewport,e.viewport[0],e.viewport[1]),t.uniform1f(this.loc.uPxPerMeter,e.pxPerMeter),t.uniform1f(this.loc.uDpr,e.dpr),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);let n=(n,r,i,a)=>{t.uniform1f(this.loc.uHalfWidth,n*e.dpr),t.uniform3fv(this.loc.uColor,r),t.uniform1f(this.loc.uAlpha,i),t.uniform1f(this.loc.uDashed,+!!a);for(let e of this.items)t.bindVertexArray(e.vao),t.drawArrays(t.TRIANGLES,0,e.count)};t.depthMask(!1),t.disable(t.DEPTH_TEST),n(2,Ot,.3,!0),t.enable(t.DEPTH_TEST),n(3.5,kt,.85,!1),t.depthMask(!0),n(2,Ot,.95,!0),t.bindVertexArray(null),t.disable(t.BLEND)}dispose(){let e=this.gl;for(let t of this.items){for(let n of t.buffers)e.deleteBuffer(n);e.deleteVertexArray(t.vao)}e.deleteProgram(this.program)}},Pt=8,Ft=4,It=.6,Z=.36,Lt=.4,Rt=It-Lt,zt=`#version 300 es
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
}`,Bt=`#version 300 es
precision highp float;
in vec3 vNormal;
in float vPart;
in float vTint;
in float vZ;
in float vWorldZ;
${Ke}
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  if (vPart > 0.5) {
    outColor = vec4(applyLight(${J(`#6b4f35`)} * (0.75 + 0.25 * max(d, 0.0)), vWorldZ), 1.0);
    return;
  }
  vec3 crown = vTint < 0.5 ? ${J(`#8fae62`)} : (vTint < 1.5 ? ${J(`#6f8f4a`)} : ${J(`#5a7b40`)});
  // thresholds relative to flat ground (daylight: 0.55 and 0.15, as in 029)
  float rel = d - uShadeFlat;
  float band = rel > ${q(.55-Math.SQRT1_2)} ? 1.0 : (rel > ${q(.15-Math.SQRT1_2)} ? 0.86 : 0.72);
  // underside in its own shade: 0.78 at the crown base, 1 from two thirds up
  float under = mix(0.78, 1.0, smoothstep(${q(Rt)}, 0.75, vZ));
  outColor = vec4(applyLight(crown * band * under, vWorldZ), 1.0);
}`;function Vt(){let e=[],t=[],n=[],r=(r,i,a)=>{e.push(...r),t.push(...i),n.push(a)},i=(e,t)=>{let n=e/Ft*Math.PI,r=t/Pt*2*Math.PI,i=Math.sin(n)*Math.cos(r),a=Math.sin(n)*Math.sin(r),o=Math.cos(n),s=[Z*i,Z*a,It+Lt*o],c=[i/Z,a/Z,o/Lt],l=Math.hypot(c[0],c[1],c[2]);return{p:s,n:c.map(e=>e/l)}},a=(e,t,n)=>{r(e.p,e.n,0),r(t.p,t.n,0),r(n.p,n.n,0)};for(let e=0;e<Ft;e++)for(let t=0;t<Pt;t++){let n=i(e,t),r=i(e+1,t),o=i(e+1,t+1),s=i(e,t+1);e>0&&a(n,r,s),e<Ft-1&&a(s,r,o)}let o=.06,s=.3;for(let e=0;e<4;e++){let t=e/4*2*Math.PI,n=(e+1)/4*2*Math.PI,i=(t+n)/2,a=[Math.cos(i),Math.sin(i),0],c=[o*Math.cos(t),o*Math.sin(t)],l=[o*Math.cos(n),o*Math.sin(n)];r([c[0],c[1],0],a,1),r([l[0],l[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],s],a,1)}return{local:new Float32Array(e),normal:new Float32Array(t),part:new Float32Array(n),count:n.length}}var Ht=[`uMatrix`,...Ge],Ut=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t,n){this.gl=e,this.program=W(e,zt,Bt);let r=Vt();this.instances=t.length/3;let i=new Float32Array(this.instances),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++)i[e]=n*(.8+.4*(e*.6180339887%1)),a[e]=Math.floor(e*.7548776662%1*3);this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[G(e,this.program,`aLocal`,r.local,3),G(e,this.program,`aNormal`,r.normal,3),G(e,this.program,`aPart`,r.part,1),G(e,this.program,`aOffset`,t,3,1),G(e,this.program,`aScale`,i,1,1),G(e,this.program,`aTint`,a,1,1)],e.bindVertexArray(null),this.count=r.count,this.loc=Y(e,this.program,Ht)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),qe(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},Q=[`day`,`morning`,`dusk`],Wt=K(`#eef0ee`),Gt={day:{azimuth:315,altitude:45,tint:[1,1,1],fogAmount:0,fogColor:Wt},morning:{azimuth:100,altitude:20,tint:[.96,.98,1.02],fogAmount:.55,fogColor:Wt},dusk:{azimuth:255,altitude:15,tint:[1.06,.9,.76],fogAmount:0,fogColor:Wt}};function Kt(e){let t=Gt[e];return{sun:gt({azimuth:t.azimuth,altitude:t.altitude}),shadeFlat:Math.sin(t.altitude*Math.PI/180),tint:t.tint,fogColor:t.fogColor,fogAmount:t.fogAmount}}function qt(e){return Q[(Q.indexOf(e)+1)%Q.length]}var Jt=`tp.dioramaLight`;function Yt(){try{return globalThis.localStorage??null}catch{return null}}function Xt(e=Yt()){try{let t=e?.getItem(Jt);return Q.includes(t)?t:`day`}catch{return`day`}}function Zt(e,t=Yt()){try{t?.setItem(Jt,e)}catch{}}var $=o(),Qt=2,$t=.6,en=e=>({sideMeters:e.extent.sideMeters,zMin:e.baseZ,zMax:Math.max(e.zTop+e.treeHeight,e.buildingTop)}),tn={day:`☀`,morning:`🌫`,dusk:`🌇`},nn=()=>window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches===!0;function rn(e){let[t,n]=(0,E.useState)(0),r=(0,E.useRef)(!1);return(0,$.jsx)(an,{...e,introDoneRef:r,onRetry:()=>n(e=>e+1)},t)}function an({project:n,currentYear:a,eraMode:o,activeIndex:s,onSelect:c,onRetry:l,introDoneRef:u}){let d=(0,E.useRef)(null),p=(0,E.useRef)(new Map),m=(0,E.useRef)(z),h=(0,E.useRef)(()=>{}),g=(0,E.useRef)(0),[v,y]=(0,E.useState)({status:`loading`,done:0,total:0}),[x,S]=(0,E.useState)(!1),[ee,te]=(0,E.useState)(0),[ne,w]=(0,E.useState)(null),[D,O]=(0,E.useState)(s);D!==s&&(O(s),w(null));let k=(0,E.useRef)(1),A=(0,E.useRef)(null),j=(0,E.useRef)(s),re=(0,E.useRef)(s),[M,N]=(0,E.useState)(Xt),ie=(0,E.useRef)(`day`),P=(0,E.useCallback)(()=>{g.current||=requestAnimationFrame(()=>{g.current=0,h.current()})},[]),F=(0,E.useCallback)((e,t,n,r)=>{nn()?(m.current=e,A.current=null):A.current={from:m.current,to:e,start:performance.now(),ms:t,ease:n,yawDelta:r},P()},[P]);(0,E.useEffect)(()=>{let e=!1,t=document.createElement(`canvas`);t.width=256,t.height=256;let r=t.getContext(`2d`,{willReadFrequently:!0});return ht(n,{viewportWidth:window.innerWidth,protomapsKey:i,fetchDemPixels:f(()=>r),fetchBuffer:async e=>{let t=await fetch(e);if(!t.ok)throw Error(`land ${t.status}`);return t.arrayBuffer()},onProgress:(t,n)=>{e||y({status:`loading`,done:t,total:n})}}).then(t=>{e||y(t?{status:`ready`,scene:t}:{status:`error`})}).catch(t=>{console.warn(`diorama: scene load failed`,t),e||y({status:`error`})}),()=>{e=!0}},[n]);let I=v.status===`ready`?v.scene:null,L=(0,E.useMemo)(()=>{if(!I)return[];let e=_(n.routes),i=[];return n.spots.forEach((n,s)=>{if(e.has(n.id)||!t(n.era,a,o))return;let[c,l]=T(n.latlng,I.extent),u=ae(I.heights,I.grid,I.extent.sideMeters,I.exag,c,l);i.push({index:s,spot:n,p:u,opacity:Math.max($t,r(n.era,a))})}),i},[I,n,a,o]),se=(0,E.useRef)(L);(0,E.useEffect)(()=>{let e=d.current;if(!I||!e)return;let t=e.getContext(`webgl2`,{antialias:!0});if(!t)throw Error(`diorama: WebGL2 context unavailable`);let r=I.extent.sideMeters,i=new Et(t,we(I.heights,I.grid,r,I.exag,I.baseZ),Te(I.grid),I.mask,512,I.lines,I.lineSize),a=new Ut(t,I.treeOffsets,I.treeHeight),o=new Qe(t,I.buildings),s=new Nt(t,n.routes.filter(e=>!e.hidden&&e.pts.length>1).map(e=>({points:oe(e.pts.map(e=>T(e,I.extent)),I.grid,r).map(e=>({p:ae(I.heights,I.grid,r,I.exag,e.u,e.v,2),dist:e.dist}))}))),c=en(I),l=()=>{let t=Math.min(Qt,window.devicePixelRatio||1),n=Math.max(1,Math.round(e.clientWidth*t)),r=Math.max(1,Math.round(e.clientHeight*t));return(e.width!==n||e.height!==r)&&(e.width=n,e.height=r),t};h.current=()=>{if(t.isContextLost())return;let n=A.current,r=!1;if(n){let e=(performance.now()-n.start)/n.ms;m.current=be(n.from,n.to,n.ease(Math.min(1,e)),n.yawDelta),e<1?r=!0:A.current=null}let u=l(),d=e.clientWidth||1,f=e.clientHeight||1,h=m.current,g=le(h.yaw,h.pitch,h.zoom,h.pan,c,d/f);t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST);let _={...Kt(ie.current),zRange:[I.zBottom,I.zTop]};i.draw({matrix:g,exag:I.exag,contourMinor:I.contour.minor,contourMajor:I.contour.major,light:_}),a.draw(g,_),o.draw(g,_);let v=(c.zMin+c.zMax)/2,y=h.yaw*Math.PI/180,b=ue([h.pan[0],h.pan[1],v],g,d,f),x=ue([h.pan[0]+Math.cos(y),h.pan[1]-Math.sin(y),v],g,d,f);k.current=Math.hypot(x[0]-b[0],x[1]-b[1]),s.draw({matrix:g,viewport:[e.width,e.height],dpr:u,pxPerMeter:k.current*u});for(let e of se.current){let t=p.current.get(e.index);if(!t)continue;let[n,r]=ue(e.p,g,d,f);t.style.transform=`translate(${n-28/2}px, ${r-28/2}px)`}r&&P()};let u=e=>{e.preventDefault(),S(!0)},f=()=>{S(!1),te(e=>e+1)};e.addEventListener(`webglcontextlost`,u),e.addEventListener(`webglcontextrestored`,f);let g=new ResizeObserver(()=>P());return g.observe(e),P(),()=>{e.removeEventListener(`webglcontextlost`,u),e.removeEventListener(`webglcontextrestored`,f),g.disconnect(),h.current=()=>{},i.dispose(),a.dispose(),o.dispose(),s.dispose()}},[I,n,ee,P]),(0,E.useEffect)(()=>{se.current=L,P()},[L,s,P]),(0,E.useEffect)(()=>{ie.current=M,P()},[M,P]);let ce=n.layout===`site`;(0,E.useEffect)(()=>{if(!I)return;s!==re.current&&(re.current=s,j.current=s);let e=I.extent.sideMeters,t=en(I),n=(t.zMin+t.zMax)/2;ce&&(j.current=null);let r=j.current===null?void 0:L.find(e=>e.index===j.current);if(r&&(j.current=null),u.current)r&&F(Se(m.current,r.p,e,n),800,ve);else{u.current=!0;let t=r?Se(z,r.p,e,n):z;m.current=Ce(),F(t,ge,ye,60)}},[I,L,s,ce,u,F]),(0,E.useEffect)(()=>()=>{cancelAnimationFrame(g.current),g.current=0},[]);let R=(0,E.useRef)(new Map),de=(0,E.useRef)(!1),B=I?.extent.sideMeters??1,fe=e=>{A.current=null;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}R.current.set(e.pointerId,{x:e.clientX,y:e.clientY}),de.current=e.button===2},V=e=>{let t=R.current.get(e.pointerId);if(!t)return;let n=R.current;if(n.size===1){let n=e.clientX-t.x,r=e.clientY-t.y;m.current=de.current?he(m.current,n,r,k.current,B):pe(m.current,n,r)}else if(n.size===2){let[r,i]=[...n.entries()],a=r[0]===e.pointerId?i[1]:r[1],o=Math.hypot(t.x-a.x,t.y-a.y),s=Math.hypot(e.clientX-a.x,e.clientY-a.y),c=o>0?me(m.current,s/o,B):m.current;c=he(c,(e.clientX-t.x)/2,(e.clientY-t.y)/2,k.current,B),m.current=c}n.set(e.pointerId,{x:e.clientX,y:e.clientY}),P()},_e=e=>{R.current.delete(e.pointerId)};(0,E.useEffect)(()=>{let e=d.current;if(!e)return;let t=e=>{e.preventDefault(),A.current=null,m.current=me(m.current,Math.exp(-e.deltaY*.0015),B),P()};return e.addEventListener(`wheel`,t,{passive:!1}),()=>e.removeEventListener(`wheel`,t)},[B,P]);let H=s===null?void 0:L.find(e=>e.index===s),xe=!ce&&H&&ne!==s;return(0,$.jsxs)(`div`,{className:`diorama diorama--${M}`,onContextMenu:e=>e.preventDefault(),children:[(0,$.jsx)(`canvas`,{ref:d,className:`diorama__canvas`,onPointerDown:fe,onPointerMove:V,onPointerUp:_e,onPointerCancel:_e,onDoubleClick:()=>{A.current=null,m.current=z,P()}}),(0,$.jsx)(`div`,{className:`diorama__pins`,children:L.map(e=>(0,$.jsx)(`div`,{ref:t=>{t?p.current.set(e.index,t):p.current.delete(e.index)},className:`diorama__pin`,style:{opacity:e.opacity},onClick:()=>{w(null),c(e.index)},children:(0,$.jsx)(`div`,{style:b(s===e.index),children:e.spot.num})},e.spot.id))}),xe&&(0,$.jsxs)(`div`,{className:`diorama__card`,children:[(0,$.jsx)(`button`,{className:`diorama__card-close`,"aria-label":`close`,onClick:()=>w(s),children:`×`}),(0,$.jsx)(C,{spot:H.spot},H.spot.photo??``)]}),v.status===`loading`&&(0,$.jsxs)(`div`,{className:`diorama__status`,children:[e(`player.diorama.loading`),v.total>0&&` ${v.done}/${v.total}`]}),(v.status===`error`||x)&&(0,$.jsx)(`button`,{className:`diorama__status diorama__status--retry`,onClick:l,children:e(`player.diorama.lost`)}),I&&(0,$.jsx)(`button`,{className:`diorama__light`,"aria-label":`${e(`player.diorama.light.${M}`)} (${e(`player.diorama.light.switch`)})`,title:`${e(`player.diorama.light.${M}`)} (${e(`player.diorama.light.switch`)})`,onClick:()=>{let e=qt(M);Zt(e),N(e)},children:tn[M]}),I&&(0,$.jsxs)(`div`,{className:`diorama__attrib`,children:[`Terrain: `,(0,$.jsx)(`a`,{href:`https://registry.opendata.aws/terrain-tiles/`,target:`_blank`,rel:`noopener noreferrer`,children:`Terrain Tiles`}),` (SRTM, USGS 3DEP, GMTED)`,(I.mask||I.lines||I.buildings.length>0)&&` · © OpenStreetMap contributors, Protomaps`]})]})}export{rn as default};