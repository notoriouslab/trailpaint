import{_ as e,a as t,b as n,c as r,f as i,h as a,m as o,n as s,o as c,u as l}from"./computeTile-sMfqZ1rU.js";import{a as u,d,f,g as p,h as m,m as h,o as g,p as _,s as v,v as y}from"./tileMath-kZ9sNLo0.js";import{t as b}from"./SpotCardContent-YZ15r_HB.js";import{a as x,c as S,i as C,l as w,n as T,o as ee,r as te,t as ne,u as re}from"./extent-DGN78KHS.js";import{a as ie,i as E,o as D,r as ae,t as O}from"./labelPoints-FxKF85Gm.js";var k=n(e(),1);function A(e,t,n){let r=e.filter(t=>t.y===e[0].y).length,i=e.length/r,a=r*256,o=new Float32Array(a*i*256);return e.forEach((e,n)=>{let i=n%r,s=Math.floor(n/r),c=t[n];for(let e=0;e<256;e++)o.set(c.subarray(e*256,e*256+256),(s*256+e)*a+i*256)}),{data:o,width:a,height:i*256,z:n,x0:e[0].x,y0:e[0].y}}function j(e,t,n,r,i){let a=Math.min(t-1,Math.max(0,r)),o=Math.min(n-1,Math.max(0,i)),s=Math.min(t-2,Math.floor(a)),c=Math.min(n-2,Math.floor(o)),l=a-s,u=o-c,d=c*t+s,f=e[d]*(1-l)+e[d+1]*l,p=e[d+t]*(1-l)+e[d+t+1]*l;return f*(1-u)+p*u}function M(e,t,n){let r=2**e.z,i=ie(n,r)-e.x0;return i<0&&(i+=r),[i*256,(D(t,r)-e.y0)*256]}function N(e,t,n){let[r,i]=M(e,t,n);return j(e.data,e.width,e.height,r-.5,i-.5)}function oe(e,t,n){let r=new Float32Array(n*n);for(let i=0;i<n;i++)for(let a=0;a<n;a++){let[o,s]=x(a/(n-1),i/(n-1),t);r[i*n+a]=Math.max(0,N(e,o,s))}return r}function se(e,t,n,r){return j(e,t,t,n*(t-1),r*(t-1))}function ce(e,t,n,r,i,a,o=0){return[(i-.5)*n,(.5-a)*n,(se(e,t,i,a)+o)*r]}function le(e,t,n){if(e.length===0)return[];let r=.5/(t-1),i=[{u:e[0][0],v:e[0][1],dist:0}],a=0;for(let t=1;t<e.length;t++){let[o,s]=e[t-1],[c,l]=e[t],u=Math.hypot(c-o,l-s),d=Math.max(1,Math.ceil(u/r));for(let e=1;e<=d;e++)a+=u/d*n,i.push({u:o+(c-o)*e/d,v:s+(l-s)*e/d,dist:a})}return i}var P=Math.atan(1/Math.SQRT2)*180/Math.PI,F=Math.PI/180,I=15,L=85;function R(e){return Math.min(L,Math.max(I,e))}function z(e){return Math.min(4,Math.max(1,e))}function ue(e,t,n,r,i,a){let o=e*F,s=t*F,c=[Math.sin(o)*Math.cos(s),Math.cos(o)*Math.cos(s),-Math.sin(s)],l=[Math.cos(o),-Math.sin(o),0],u=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],d=[r[0],r[1],(i.zMin+i.zMax)/2],f=i.sideMeters*Math.SQRT2/2,p=(i.zMax-i.zMin)/2,m=Math.hypot(f,p),h=m+i.sideMeters*Math.SQRT2,g=m/n,_=1/(a>=1?g*a:g),v=1/(a>=1?g:g/a),y=1/h,b=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],x=new Float32Array(16);return[[l,_],[u,v],[c,y]].forEach(([e,t],n)=>{x[0+n]=e[0]*t,x[4+n]=e[1]*t,x[8+n]=e[2]*t,x[12+n]=-b(e,d)*t}),x[15]=1,x}function B(e,t,n,r){let[i,a,o]=e,s=t[0]*i+t[4]*a+t[8]*o+t[12],c=t[1]*i+t[5]*a+t[9]*o+t[13];return[(s+1)/2*n,(1-c)/2*r]}var V={yaw:45,pitch:P,zoom:1,pan:[0,0]},H=.6,U=.3,W=Math.PI/180;function de(e,t,n){let r=((e.yaw-t*H)%360+360)%360;return{...e,yaw:r,pitch:R(e.pitch+n*U)}}function G(e,t,n){let r=t/2*(1-1/n);return[Math.min(r,Math.max(-r,e[0])),Math.min(r,Math.max(-r,e[1]))]}function fe(e,t,n){let r=z(e.zoom*t);return{...e,zoom:r,pan:G(e.pan,n,r)}}function pe(e,t,n,r,i){if(e.zoom<=1||r<=0)return e;let a=e.yaw*W,o=[Math.cos(a),-Math.sin(a)],s=[Math.sin(a),Math.cos(a)],c=t/r,l=n/(r*Math.sin(e.pitch*W)),u=[e.pan[0]-o[0]*c+s[0]*l,e.pan[1]-o[1]*c+s[1]*l];return{...e,pan:G(u,i,e.zoom)}}var me=4e3,he=2;function ge(e){return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function _e(e){return 1-(1-e)**3}var K=(e,t,n)=>e+(t-e)*n;function ve(e,t,n,r){let i=Math.min(1,Math.max(0,n));return{yaw:((r===void 0?t.yaw:e.yaw+r*i)%360+360)%360,pitch:K(e.pitch,t.pitch,i),zoom:K(e.zoom,t.zoom,i),pan:[K(e.pan[0],t.pan[0],i),K(e.pan[1],t.pan[1],i)]}}var ye=Math.PI/180;function be(e,t,n,r){let i=z(Math.max(e.zoom,he)),a=e.yaw*ye,o=(t[2]-r)/Math.tan(e.pitch*ye),s=[t[0]+Math.sin(a)*o,t[1]+Math.cos(a)*o];return{...e,zoom:i,pan:G(s,n,i)}}function xe(){return{...V,yaw:((V.yaw-60)%360+360)%360}}function Se(e,t,n,r,i){let a=t,o=n/(a-1),s=n/2,c=a*a+8*a+4,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Uint32Array(((a-1)*(a-1)*2+4*(a-1)*2+2)*3),f=(t,n)=>e[n*a+t]*r,p=e=>-s+e*o,m=e=>s-e*o,h=0,g=(e,t,n,r,i,a)=>(l[h*3]=e,l[h*3+1]=t,l[h*3+2]=n,u[h*3]=r,u[h*3+1]=i,u[h*3+2]=a,h++);for(let e=0;e<a;e++)for(let t=0;t<a;t++){let n=Math.max(0,t-1),r=Math.min(a-1,t+1),i=Math.max(0,e-1),s=Math.min(a-1,e+1),c=(f(r,e)-f(n,e))/((r-n)*o),l=(f(t,i)-f(t,s))/((s-i)*o),u=Math.hypot(c,l,1);g(p(t),m(e),f(t,e),-c/u,-l/u,1/u)}let _=0,v=(e,t,n)=>{d[_++]=e,d[_++]=t,d[_++]=n};for(let e=0;e<a-1;e++)for(let t=0;t<a-1;t++){let n=e*a+t,r=n+1,i=n+a,o=i+1;v(n,i,r),v(r,i,o)}let y=[{edge:q(a).map(e=>[a-1-e,0]),n:[0,1]},{edge:q(a).map(e=>[a-1,a-1-e]),n:[1,0]},{edge:q(a).map(e=>[e,a-1]),n:[0,-1]},{edge:q(a).map(e=>[0,e]),n:[-1,0]}];for(let{edge:e,n:t}of y){let n=h;for(let[n,r]of e)g(p(n),m(r),f(n,r),t[0],t[1],0);let r=h;for(let[n,r]of e)g(p(n),m(r),i,t[0],t[1],0);for(let e=0;e<a-1;e++)v(n+e,r+e,n+e+1),v(n+e+1,r+e,r+e+1)}let b=g(-s,s,i,0,0,-1),x=g(s,s,i,0,0,-1),S=g(s,-s,i,0,0,-1),C=g(-s,-s,i,0,0,-1);return v(b,x,S),v(b,S,C),{positions:l,normals:u,indices:d}}function q(e){return Array.from({length:e},(e,t)=>t)}function Ce(e){let t=e,n=new Float32Array((t*t+8*t+4)*3),r=0;for(let e=0;e<t;e++)for(let i=0;i<t;i++)n[r++]=0,n[r++]=i/(t-1),n[r++]=e/(t-1);for(let e=0;e<4;e++)for(let e of[1,0])for(let i=0;i<t;i++)n[r++]=1,n[r++]=e,n[r++]=0;for(let e=0;e<4;e++)n[r++]=2,n[r++]=0,n[r++]=0;return n}var we=new Set([`wood`,`forest`,`nature_reserve`,`park`]);function J(e,t){return e===`water`?`water`:e===`landuse`&&we.has(String(t.kind))?`wood`:null}var Te=new Set([`highway`,`major_road`,`minor_road`,`path`]),Ee={rail:`rail`,narrow_gauge:`rail`,preserved:`rail`,subway:`metro`,light_rail:`metro`,monorail:`metro`,tram:`metro`,funicular:`funicular`,cable_car:`aerial`,gondola:`aerial`,chair_lift:`aerial`};function De(e,t){if(e===`roads`){if(t.is_tunnel===!0)return null;if(t.kind===`rail`)return t.kind_detail===void 0?`rail`:Ee[String(t.kind_detail)]??null;let e=String(t.kind);return Te.has(e)?e:null}return e===`water`?t.kind===`river`?`river`:`stream`:null}var Oe=13,ke=9,Ae=25;function je(e){for(let t=Oe;t>=ke;t--)if(ae(e,t).length<=Ae)return t;return null}function Me(e,t,n,r,i,a,o){return re(E(e,t,n,r,i,a),o)}function Ne(e,t=512){let n=new Uint8ClampedArray(t*t*4);for(let e=3;e<n.length;e+=4)n[e]=255;let r=[];for(let i of e){let e=i.kind===`water`?0:1,a=t,o=-1,s=[],c=[];for(let e of i.rings){let n=e.length/2;for(let r=0;r<n;r++){let i=e[r*2],l=e[r*2+1],u=e[(r+1)%n*2],d=e[(r+1)%n*2+1];if(l===d)continue;let f=Math.max(0,Math.floor(Math.min(l,d)*t-.5)),p=Math.min(t-1,Math.ceil(Math.max(l,d)*t-.5));f>p||(s.push(i,l,u,d),c.push(f,p),f<a&&(a=f),p>o&&(o=p))}}if(o<a)continue;let l=Array.from({length:o-a+1},()=>[]);for(let e=0;e<c.length/2;e++)for(let t=c[e*2];t<=c[e*2+1];t++)l[t-a].push(e);for(let i=a;i<=o;i++){let o=(i+.5)/t;r.length=0;for(let e of l[i-a]){let t=s[e*4],n=s[e*4+1],i=s[e*4+2],a=s[e*4+3];n<=o!=a<=o&&r.push(t+(o-n)/(a-n)*(i-t))}r.sort((e,t)=>e-t);for(let a=0;a+1<r.length;a+=2){let o=Math.max(0,Math.ceil(r[a]*t-.5)),s=Math.min(t-1,Math.ceil(r[a+1]*t-.5)-1);for(let r=o;r<=s;r++)n[(i*t+r)*4+e]=255}}}return n}var Pe=2,Fe=3;async function Ie(e,t,n,r=`en`,i=!1){let a=je(e);if(a===null)return{polygons:[],lines:[],places:[],peaks:[]};let o=ae(e,a),s;try{s=await Promise.all(o.map(e=>n(h(a,e.x,e.y,t))))}catch{return null}let c=[],l=[],u=[],d=[];return o.forEach((t,n)=>{let o=new p(new m(s[n]));if(i){let n=O(o,a,t,e,r);u.push(...n.places),d.push(...n.peaks)}for(let n of[`water`,`landuse`,`roads`]){let r=o.layers[n];if(r)for(let i=0;i<r.length;i++){let o=r.feature(i),s=n=>{let r=[];for(let i of n)r.push(...Me(a,t.x,t.y,i.x,i.y,o.extent,e));return r};if(o.type===Fe){let e=J(n,o.properties);e&&c.push({kind:e,rings:o.loadGeometry().map(s)})}else if(o.type===Pe){let e=De(n,o.properties);if(e)for(let t of o.loadGeometry())l.push({kind:e,points:s(t)})}}}}),{polygons:c,lines:l,places:u,peaks:d}}var Le=25,Re=3;function ze(e){if(e.sideMeters>2e4)return null;for(let t of[15,14,13,12])if(ae(e,t).length<=Le)return t;return null}function Be(e){let t=[...e].sort((e,t)=>e[0]-t[0]||e[1]-t[1]);if(t.length<3)return t;let n=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),r=[];for(let e of t){for(;r.length>=2&&n(r[r.length-2],r[r.length-1],e)<=0;)r.pop();r.push(e)}let i=[];for(let e=t.length-1;e>=0;e--){let r=t[e];for(;i.length>=2&&n(i[i.length-2],i[i.length-1],r)<=0;)i.pop();i.push(r)}return r.slice(0,-1).concat(i.slice(0,-1))}function Ve(e){let t=[];for(let n=0;n+1<e.length;n+=2)t.push([e[n],e[n+1]]);if(t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop(),t.length<3)return null;let n=Be(t);if(n.length<3)return null;let r=null,i=1/0;for(let e=0;e<n.length;e++){let[t,a]=n[e],[o,s]=n[(e+1)%n.length],c=Math.atan2(s-a,o-t),l=Math.cos(c),u=Math.sin(c),d=1/0,f=-1/0,p=1/0,m=-1/0;for(let[e,t]of n){let n=e*l+t*u,r=-e*u+t*l;n<d&&(d=n),n>f&&(f=n),r<p&&(p=r),r>m&&(m=r)}let h=(f-d)*(m-p);if(h<i){i=h;let e=(d+f)/2,t=(p+m)/2;r={cx:e*l-t*u,cy:e*u+t*l,w:f-d,d:m-p,angle:c}}}return r}async function He(e,t,n,r,i=`en`){let a=ze(e);if(a===null)return{buildings:new Float32Array,places:[],peaks:[]};let o=ae(e,a),s;try{s=await Promise.all(o.map(e=>n(h(a,e.x,e.y,t))))}catch{return null}let c=e.sideMeters,l=[],u=[],d=[];o.forEach((t,n)=>{let r=new p(new m(s[n])),o=O(r,a,t,e,i);u.push(...o.places),d.push(...o.peaks);let f=r.layers.buildings;if(f)for(let n=0;n<f.length;n++){let r=f.feature(n);if(r.type!==Re||r.properties.kind!==`building`)continue;let i=r.loadGeometry()[0];if(!i)continue;let o=[];for(let n of i){let[i,s]=Me(a,t.x,t.y,n.x,n.y,r.extent,e);o.push((i-.5)*c,(.5-s)*c)}let s=Ve(o);if(!s)continue;let u=s.cx/c+.5,d=.5-s.cy/c;if(u<0||u>1||d<0||d>1)continue;let p=r.properties.height;l.push({...s,height:typeof p==`number`&&p>0?p:6})}}),l.sort((e,t)=>t.w*t.d-e.w*e.d);let f=l.slice(0,r),g=new Float32Array(f.length*8);return f.forEach((e,t)=>{g.set([e.cx,e.cy,e.w,e.d,e.angle,e.height,e.cx/c+.5,.5-e.cy/c],t*8)}),{buildings:g,places:u,peaks:d}}function Ue(e,t,n){let r=(t,n)=>{let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`diorama shader compile failed: ${t}`)}return r},i=r(e.VERTEX_SHADER,t),a=r(e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS)&&!e.isContextLost()){let t=e.getProgramInfoLog(o);throw e.deleteProgram(o),Error(`diorama program link failed: ${t}`)}return o}function Y(e,t,n,r,i,a=0){let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW);let s=e.getAttribLocation(t,n);return s>=0&&(e.enableVertexAttribArray(s),e.vertexAttribPointer(s,i,e.FLOAT,!1,0,0),a&&e.vertexAttribDivisor(s,a)),o}function X(e){let t=parseInt(e.slice(1,7),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function Z(e){let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:`${t}.0`}function Q(e){return`vec3(${(typeof e==`string`?X(e):e).map(Z).join(`, `)})`}function We(e,t,n){return Object.fromEntries(n.map(n=>[n,e.getUniformLocation(t,n)]))}var Ge=[`uSun`,`uShadeFlat`,`uTint`,`uFogColor`,`uFogAmount`,`uZRange`],Ke=`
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
const vec3 WALL = ${Q(`#efe6d2`)};
const vec3 INK = ${Q(g)};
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
}`;function Xe(){let e=[],t=[],n=[],r=(r,i)=>{let a=[[0,0],[1,0],[1,1],[0,1]];for(let o of[0,1,2,0,2,3])e.push(...r[o]),t.push(...i),n.push(...a[o])},i=.5;return r([[-i,-i,0],[i,-i,0],[i,-i,1],[-i,-i,1]],[0,-1,0]),r([[i,-i,0],[i,i,0],[i,i,1],[i,-i,1]],[1,0,0]),r([[i,i,0],[-i,i,0],[-i,i,1],[i,i,1]],[0,1,0]),r([[-i,i,0],[-i,-i,0],[-i,-i,1],[-i,i,1]],[-1,0,0]),r([[-i,-i,1],[i,-i,1],[i,i,1],[-i,i,1]],[0,0,1]),{local:new Float32Array(e),normal:new Float32Array(t),face:new Float32Array(n),count:e.length/3}}var Ze=[`uMatrix`,...Ge],Qe=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t){this.gl=e,this.program=Ue(e,Je,Ye);let n=Xe();this.instances=t.length/7;let r=new Float32Array(this.instances*3),i=new Float32Array(this.instances*3),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++){let n=e*7;r.set([t[n],t[n+1],t[n+2]],e*3),i.set([t[n+3],t[n+4],t[n+6]],e*3),a[e]=t[n+5]}this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[Y(e,this.program,`aLocal`,n.local,3),Y(e,this.program,`aNormal`,n.normal,3),Y(e,this.program,`aFace`,n.face,2),Y(e,this.program,`aCenter`,r,3,1),Y(e,this.program,`aSize`,i,3,1),Y(e,this.program,`aAngle`,a,1,1)],e.bindVertexArray(null),this.count=n.count,this.loc=We(e,this.program,Ze)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),qe(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},$e=2e4,et={length:7,thick:1.5},tt={highway:{width:5,channel:0},major_road:{width:4,channel:0},minor_road:{width:2.5,channel:0,thin:!0},path:{width:2,channel:0,thin:!0,dash:{on:6,period:10,scaled:!1}},river:{width:4,channel:1},stream:{width:2,channel:1},rail:{width:2.5,channel:2,ties:{period:12,...et}},metro:{width:2,channel:2,thin:!0},funicular:{width:2,channel:2,ties:{period:6,...et}},aerial:{width:1.5,channel:2,thin:!0,dash:{on:2,period:6,scaled:!0}}};function nt(e,t,n){let r=new Uint8Array(t*t*3),i=n>$e,a=t/2048;for(let n of e){let e=tt[n.kind];if(i&&e.thin)continue;let o=e.width*a/2,s=e.dash?.scaled?a:1,c=e.dash?e.dash.on*s:0,l=e.dash?e.dash.period*s:0,u=e.ties,d=u?u.period*a:0,f=u?u.length*a/2:0,p=u?u.thick*a/2:0,m=Math.max(o,f)+.5,h=n.points,g=0;for(let n=0;n+3<h.length;n+=2){let i=h[n]*t,a=h[n+1]*t,s=h[n+2]*t,_=h[n+3]*t,v=s-i,y=_-a,b=v*v+y*y,x=Math.sqrt(b),S=m+.5,C=Math.max(0,Math.floor(Math.min(i,s)-S)),w=Math.min(t-1,Math.ceil(Math.max(i,s)+S)),T=Math.max(0,Math.floor(Math.min(a,_)-S)),ee=Math.min(t-1,Math.ceil(Math.max(a,_)+S));for(let n=T;n<=ee;n++){let s=n+.5;for(let h=C;h<=w;h++){let _=h+.5,S=b>0?Math.min(1,Math.max(0,((_-i)*v+(s-a)*y)/b)):0,C=g+S*x;if(l>0&&C%l>=c)continue;let w=Math.hypot(_-(i+S*v),s-(a+S*y));if(w>=m)continue;let T=Math.min(1,Math.max(0,o+.5-w));if(u){let e=Math.abs(C%d-d/2),t=Math.min(1,Math.max(0,f+.5-w));T=Math.max(T,Math.min(t,Math.min(1,Math.max(0,p+.5-e))))}if(T<=0)continue;let ee=(n*t+h)*3+e.channel,te=Math.round(T*255);te>r[ee]&&(r[ee]=te)}}g+=x}}return r}function rt(e){return Math.max(75,.06*e)}function it(e,t,n){if(t.length===0)return e;let r=[];for(let i=0;i<e.length;i+=3)t.some(([t,r])=>Math.hypot(e[i]-t,e[i+1]-r)<n)||r.push(e[i],e[i+1],e[i+2]);return r.length===e.length?e:new Float32Array(r)}function at(e,t,n){if(t.length===0)return e;let r=[],i=e.length/7;for(let a=0;a<i;a++){let i=a*7,o=e[i],s=e[i+1],c=e[i+3]/2,l=e[i+4]/2,u=Math.cos(e[i+5]),d=Math.sin(e[i+5]);t.some(([e,t])=>{let r=e-o,i=t-s,a=r*u+i*d,f=-r*d+i*u;return Math.hypot(Math.max(Math.abs(a)-c,0),Math.max(Math.abs(f)-l,0))<n})||r.push(a)}if(r.length===i)return e;let a=new Float32Array(r.length*7);return r.forEach((t,n)=>a.set(e.subarray(t*7,(t+1)*7),n*7)),a}function ot(e){let t=new Set;return e.filter(e=>t.has(e.name)?!1:(t.add(e.name),!0))}var st={locality:0,macrohood:1,neighbourhood:2};function ct(e,t){return t<=3e3?e.kind in st:t<=2e4?e.kind===`locality`||e.kind===`macrohood`:e.kind===`locality`&&(e.detail===`city`||e.detail===`town`)}function lt(e,t,n){let r=e=>Math.hypot(e.uv[0]-.5,e.uv[1]-.5);return ot(e.filter(e=>ct(e,t)).sort((e,t)=>st[e.kind]-st[t.kind]||t.rank-e.rank||r(e)-r(t)||e.name.localeCompare(t.name))).slice(0,n)}function ut(e){return e.detail===`city`?`place-l`:e.detail===`town`||e.kind===`macrohood`?`place-m`:`place-s`}function dt(e,t){let[n,r]=M(e,t[0],t[1]),i=Math.floor(n),a=Math.floor(r),o=-1/0;for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++){let r=i+n,s=a+t;r<0||s<0||r>=e.width||s>=e.height||(o=Math.max(o,e.data[s*e.width+r]))}return o===-1/0?0:Math.round(o)}function ft(e,t,n=5){return ot(e).map(e=>({point:e,elevation:t(e)})).sort((e,t)=>t.elevation-e.elevation||e.point.name.localeCompare(t.point.name)).slice(0,n).map(e=>({...e,text:e.elevation>0?`▲ ${e.point.name} ${e.elevation} m`:`▲ ${e.point.name}`}))}function pt(e,t){return e.x<t.x+t.w&&t.x<e.x+e.w&&e.y<t.y+t.h&&t.y<e.y+e.h}var mt=2e4;function ht(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function gt(e,t,n,r,i){if(n>mt)return[];let a=Math.floor(Math.sqrt(r)),o=ht(i),s=[];for(let n=0;n<a;n++)for(let r=0;r<a;r++){let i=(r+o())/a,c=(n+o())/a,l=Math.min(t-1,Math.floor(i*t)),u=(Math.min(t-1,Math.floor(c*t))*t+l)*4;e[u+1]>0&&e[u]===0&&s.push([i,c])}return s}var _t=3500,vt=1700,yt=2,bt=8,xt=5,St=2048,Ct=1024,wt=2e4,Tt=8e3;function Et(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}async function Dt(e,t){let n=te(e);if(!n)return null;let r=ee(t.viewportWidth),i=n.sideMeters,a=w(i,r,n.center[0]),o=ae(n,a),s=new f(_,t.fetchDemPixels,Math.max(64,o.length)),c=0;t.onProgress?.(0,o.length);let l=Promise.all(o.map(e=>s.get(a,e.x,e.y).then(e=>(t.onProgress?.(++c,o.length),e)))),u=t.lang??`en`,p=ze(n)===null,m=t.protomapsKey?Ie(n,t.protomapsKey,t.fetchBuffer,u,p).catch(e=>(console.warn(`diorama: land features unavailable`,e),null)):Promise.resolve(null),h=S(t.viewportWidth),g=t.protomapsKey?He(n,t.protomapsKey,t.fetchBuffer,h?Tt:wt,u).catch(()=>null):Promise.resolve(null),[v,b,x]=await Promise.all([l,m,g]);if(t.protomapsKey&&x===null&&console.warn(`diorama: buildings unavailable`),v.some(e=>e===null))return null;let ie=A(o,v,a),E=oe(ie,n,r);for(let e=0;e<yt;e++)E=d(E,r);let D=C(E,i),O=1/0,k=-1/0;for(let e of E)e<O&&(O=e),e>k&&(k=e);let j=b&&b.polygons.length>0?Ne(b.polygons,512):null,M=h?Ct:St,N=b&&b.lines.length>0?nt(b.lines,M,i):null,le=j?gt(j,512,i,h?vt:_t,Et(e.name)):[],P=new Float32Array(le.length*3);le.forEach(([e,t],n)=>P.set(ce(E,r,i,D,e,t),n*3));let F=x?.buildings??new Float32Array,I=F.length/8,L=new Float32Array(I*7);for(let e=0;e<I;e++){let t=e*8,n=F[t+6],i=F[t+7],a=Math.min(r-2,Math.floor(n*(r-1))),o=Math.min(r-2,Math.floor(i*(r-1))),s=[E[o*r+a],E[o*r+a+1],E[(o+1)*r+a],E[(o+1)*r+a+1]],c=Math.max(...s)-Math.min(...s),l=(se(E,r,n,i)-c)*D,u=(F[t+5]+c)*D;L.set([F[t],F[t+1],l,F[t+2],F[t+3],F[t+4],u],e*7)}let R=rt(i),z=y(e.routes),ue=e.spots.filter(e=>!z.has(e.id)).map(e=>{let[t,a]=re(e.latlng,n);return ce(E,r,i,D,t,a)}),B=ue.map(([e,t])=>[e,t]);L=at(L,B,.6*R),P=it(P,B,.6*R);let V=-1/0;for(let e=0;e<L.length;e+=7)V=Math.max(V,L[e+2]+L[e+6]);let H=-1/0;for(let[,,e]of ue)H=Math.max(H,e+R);let U=p?b:x,W=(e,t)=>{let[n,a,o]=ce(E,r,i,D,e[0],e[1]);return[n,a,o+t]},de=[...ft(U?.peaks??[],e=>dt(ie,e.latlng)).map(e=>({text:e.text,style:`peak`,p:W(e.point.uv,R*.05)})),...lt(U?.places??[],i,h?xt:bt).map(e=>({text:e.name,style:ut(e),p:W(e.uv,R*.3)}))];return{extent:n,grid:r,heights:E,exag:D,baseZ:ne(O,i,D),zTop:k*D,zBottom:O*D,contour:T(i),mask:j,lines:N,lineSize:M,buildings:L,buildingTop:V,treeOffsets:P,treeHeight:Math.max(27,i*.015),markerHeight:R,markerTop:H,labels:de}}function Ot(e=v){let t=e.azimuth*Math.PI/180,n=e.altitude*Math.PI/180;return[Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),Math.sin(n)]}var kt=[1,.9,.8,.68],At=`#f4ecd8`,jt=`#c9d6a3`,Mt=`#a9c8d4`,Nt=`#b89a74`,Pt=`#8a7d6b`,Ft=`#7fa6b8`,It=`#3b3632`,Lt=`#version 300 es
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
}`,Rt=`#version 300 es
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
const vec3 PAPER = ${Q(At)};
const vec3 WOOD = ${Q(jt)};
const vec3 WATER = ${Q(Mt)};
const vec3 WALL = ${Q(Nt)};
const vec3 INK = ${Q(g)};
const vec3 ROAD = ${Q(Pt)};
const vec3 RIVER = ${Q(Ft)};
const vec3 RAIL = ${Q(It)};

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
  if (d >= ${Z(u[0])}) return ${Z(kt[0])};
  if (d >= ${Z(u[1])}) return ${Z(kt[1])};
  if (d >= ${Z(u[2])}) return ${Z(kt[2])};
  return ${Z(kt[3])};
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
}`,zt=[`uMatrix`,`uExag`,`uMask`,`uLines`,`uContourMinor`,`uContourMajor`,...Ge],Bt=class{gl;program;vao;buffers=[];texture;lineTexture;count;loc;constructor(e,t,n,r,i,a,o){this.gl=e,this.program=Ue(e,Lt,Rt),this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers.push(Y(e,this.program,`aPos`,t.positions,3),Y(e,this.program,`aNormal`,t.normals,3),Y(e,this.program,`aAux`,n,3));let s=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,s),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW),this.buffers.push(s),e.bindVertexArray(null),this.count=t.indices.length,this.texture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.texture),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let c=r?i:1,l=r?new Uint8Array(r.buffer,r.byteOffset,r.byteLength):new Uint8Array([0,0,0,255]);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,c,c,0,e.RGBA,e.UNSIGNED_BYTE,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.lineTexture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.lineTexture),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let u=a?o:1;e.texImage2D(e.TEXTURE_2D,0,e.RGB8,u,u,0,e.RGB,e.UNSIGNED_BYTE,a??new Uint8Array([0,0,0])),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=We(e,this.program,zt)}draw(e){let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform1f(this.loc.uExag,e.exag),t.uniform1f(this.loc.uContourMinor,e.contourMinor),t.uniform1f(this.loc.uContourMajor,e.contourMajor),qe(t,this.loc,e.light),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.texture),t.uniform1i(this.loc.uMask,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.lineTexture),t.uniform1i(this.loc.uLines,1),t.bindVertexArray(this.vao),t.drawElements(t.TRIANGLES,this.count,t.UNSIGNED_INT,0),t.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteTexture(this.texture),e.deleteTexture(this.lineTexture),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},Vt=[`uMatrix`,`uViewport`,`uHalfWidth`,`uColor`,`uAlpha`,`uDashed`,`uPxPerMeter`,`uDpr`],Ht=X(`#4a4440`),Ut=X(`#fbf6ea`),Wt=`#version 300 es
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
}`,Gt=`#version 300 es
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
}`;function Kt(e){let t=Math.max(0,e.length-1),n=new Float32Array(t*6*3),r=new Float32Array(t*6*3),i=new Float32Array(t*6),a=new Float32Array(t*6),o=new Float32Array(t*6),s=0,c=(t,c,l,u)=>{n.set(e[t].p,s*3),r.set(e[c].p,s*3),i[s]=l,a[s]=u,o[s]=e[t].dist,s++};for(let e=0;e<t;e++){let t=e,n=e+1;c(t,n,-1,1),c(t,n,1,1),c(n,t,-1,-1),c(t,n,1,1),c(n,t,1,-1),c(n,t,-1,-1)}return{pos:n,other:r,side:i,dirSign:a,dist:o,count:s}}var qt=class{gl;program;items=[];loc;constructor(e,t){this.gl=e,this.program=Ue(e,Wt,Gt);for(let n of t){let t=Kt(n.points);if(t.count===0)continue;let r=e.createVertexArray();e.bindVertexArray(r);let i=[Y(e,this.program,`aPos`,t.pos,3),Y(e,this.program,`aOther`,t.other,3),Y(e,this.program,`aSide`,t.side,1),Y(e,this.program,`aDirSign`,t.dirSign,1),Y(e,this.program,`aDist`,t.dist,1)];e.bindVertexArray(null),this.items.push({vao:r,buffers:i,count:t.count})}this.loc=We(e,this.program,Vt)}draw(e){if(this.items.length===0)return;let t=this.gl;t.useProgram(this.program),t.uniformMatrix4fv(this.loc.uMatrix,!1,e.matrix),t.uniform2f(this.loc.uViewport,e.viewport[0],e.viewport[1]),t.uniform1f(this.loc.uPxPerMeter,e.pxPerMeter),t.uniform1f(this.loc.uDpr,e.dpr),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);let n=(n,r,i,a)=>{t.uniform1f(this.loc.uHalfWidth,n*e.dpr),t.uniform3fv(this.loc.uColor,r),t.uniform1f(this.loc.uAlpha,i),t.uniform1f(this.loc.uDashed,+!!a);for(let e of this.items)t.bindVertexArray(e.vao),t.drawArrays(t.TRIANGLES,0,e.count)};t.depthMask(!1),t.disable(t.DEPTH_TEST),n(2,Ht,.3,!0),t.enable(t.DEPTH_TEST),n(3.5,Ut,.85,!1),t.depthMask(!0),n(2,Ht,.95,!0),t.bindVertexArray(null),t.disable(t.BLEND)}dispose(){let e=this.gl;for(let t of this.items){for(let n of t.buffers)e.deleteBuffer(n);e.deleteVertexArray(t.vao)}e.deleteProgram(this.program)}},Jt=8,Yt=4,Xt=.6,Zt=.36,Qt=.4,$t=Xt-Qt,en=`#version 300 es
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
}`,tn=`#version 300 es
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
    outColor = vec4(applyLight(${Q(`#6b4f35`)} * (0.75 + 0.25 * max(d, 0.0)), vWorldZ), 1.0);
    return;
  }
  vec3 crown = vTint < 0.5 ? ${Q(`#8fae62`)} : (vTint < 1.5 ? ${Q(`#6f8f4a`)} : ${Q(`#5a7b40`)});
  // thresholds relative to flat ground (daylight: 0.55 and 0.15, as in 029)
  float rel = d - uShadeFlat;
  float band = rel > ${Z(.55-Math.SQRT1_2)} ? 1.0 : (rel > ${Z(.15-Math.SQRT1_2)} ? 0.86 : 0.72);
  // underside in its own shade: 0.78 at the crown base, 1 from two thirds up
  float under = mix(0.78, 1.0, smoothstep(${Z($t)}, 0.75, vZ));
  outColor = vec4(applyLight(crown * band * under, vWorldZ), 1.0);
}`;function nn(){let e=[],t=[],n=[],r=(r,i,a)=>{e.push(...r),t.push(...i),n.push(a)},i=(e,t)=>{let n=e/Yt*Math.PI,r=t/Jt*2*Math.PI,i=Math.sin(n)*Math.cos(r),a=Math.sin(n)*Math.sin(r),o=Math.cos(n),s=[Zt*i,Zt*a,Xt+Qt*o],c=[i/Zt,a/Zt,o/Qt],l=Math.hypot(c[0],c[1],c[2]);return{p:s,n:c.map(e=>e/l)}},a=(e,t,n)=>{r(e.p,e.n,0),r(t.p,t.n,0),r(n.p,n.n,0)};for(let e=0;e<Yt;e++)for(let t=0;t<Jt;t++){let n=i(e,t),r=i(e+1,t),o=i(e+1,t+1),s=i(e,t+1);e>0&&a(n,r,s),e<Yt-1&&a(s,r,o)}let o=.06,s=.3;for(let e=0;e<4;e++){let t=e/4*2*Math.PI,n=(e+1)/4*2*Math.PI,i=(t+n)/2,a=[Math.cos(i),Math.sin(i),0],c=[o*Math.cos(t),o*Math.sin(t)],l=[o*Math.cos(n),o*Math.sin(n)];r([c[0],c[1],0],a,1),r([l[0],l[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],0],a,1),r([l[0],l[1],s],a,1),r([c[0],c[1],s],a,1)}return{local:new Float32Array(e),normal:new Float32Array(t),part:new Float32Array(n),count:n.length}}var rn=[`uMatrix`,...Ge],an=class{gl;program;vao;buffers;count;instances;loc;constructor(e,t,n){this.gl=e,this.program=Ue(e,en,tn);let r=nn();this.instances=t.length/3;let i=new Float32Array(this.instances),a=new Float32Array(this.instances);for(let e=0;e<this.instances;e++)i[e]=n*(.8+.4*(e*.6180339887%1)),a[e]=Math.floor(e*.7548776662%1*3);this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[Y(e,this.program,`aLocal`,r.local,3),Y(e,this.program,`aNormal`,r.normal,3),Y(e,this.program,`aPart`,r.part,1),Y(e,this.program,`aOffset`,t,3,1),Y(e,this.program,`aScale`,i,1,1),Y(e,this.program,`aTint`,a,1,1)],e.bindVertexArray(null),this.count=r.count,this.loc=We(e,this.program,rn)}draw(e,t){if(this.instances===0)return;let n=this.gl;n.useProgram(this.program),n.uniformMatrix4fv(this.loc.uMatrix,!1,e),qe(n,this.loc,t),n.bindVertexArray(this.vao),n.drawArraysInstanced(n.TRIANGLES,0,this.count,this.instances),n.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},on=X(`#7c3a0e`),sn=X(`#fef9e7`),cn=.8,ln=.7,un=.25,dn=.25,fn=.025,pn=16,mn=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],hn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],gn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function _n(){let e=[],t=[],n=[],r=(r,i,a,o,s)=>{let c=hn(mn(i,r),mn(a,r)),l=[r,i,a];gn(c,s)<0&&(l=[r,a,i],c=[-c[0],-c[1],-c[2]]);let u=Math.hypot(...c);for(let r of l)e.push(...r),t.push(c[0]/u,c[1]/u,c[2]/u),n.push(...o)},i=(e,t,n)=>{let r=t/pn*2*Math.PI;return[e*Math.cos(r),e*Math.sin(r),n]},a=[0,0,1],o=[...sn,un];for(let e=0;e<pn;e++)r([0,0,.004],i(dn-fn,e,.004),i(dn-fn,e+1,.004),o,a);let s=[...on,ln];for(let e=0;e<pn;e++){let t=i(dn-fn,e,.006),n=i(dn,e,.006),o=i(dn,e+1,.006),c=i(dn-fn,e+1,.006);r(t,n,o,s,a),r(t,o,c,s,a)}let c=.0125,l=[...on,cn],u=[[[-c,-c,0],[c,-c,0],[0,-1,0]],[[c,-c,0],[c,c,0],[1,0,0]],[[c,c,0],[-c,c,0],[0,1,0]],[[-c,c,0],[-c,-c,0],[-1,0,0]]];for(let[e,t,n]of u){let i=[e[0],e[1],1],a=[t[0],t[1],1];r(e,t,a,l,n),r(e,a,i,l,n)}return r([-c,-c,1],[c,-c,1],[c,c,1],l,a),r([-c,-c,1],[c,c,1],[-c,c,1],l,a),{pos:new Float32Array(e),normal:new Float32Array(t),color:new Float32Array(n)}}var vn=5,yn=`#version 300 es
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
}`,bn=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec4 vColor;
in float vFade;
in float vZ;
${Ke}
const vec3 PAPER = ${Q(`#f3ead8`)};
out vec4 outColor;
void main() {
  float d = dot(normalize(vNormal), uSun);
  float band = d >= uShadeFlat - 0.05 ? 1.0 : (d > 0.0 ? 0.86 : 0.72);
  vec3 col = mix(vColor.rgb * band, PAPER, vFade);
  outColor = vec4(applyLight(col, vZ), vColor.a * (1.0 - 0.5 * vFade));
}`;function xn(e){let t=new Float32Array(e.length*vn);return e.forEach((e,n)=>t.set([e.p[0],e.p[1],e.p[2],e.size,e.fade],n*vn)),t}var Sn=[`uMatrix`,...Ge],Cn=[[`aAt`,3,0],[`aSize`,1,3],[`aFade`,1,4]],wn=class{gl;program;vao;buffers;instBuf;count;loc;instances=0;written=null;constructor(e){this.gl=e,this.program=Ue(e,yn,bn);let t=_n();this.count=t.pos.length/3,this.vao=e.createVertexArray(),e.bindVertexArray(this.vao),this.buffers=[Y(e,this.program,`aPos`,t.pos,3),Y(e,this.program,`aNormal`,t.normal,3),Y(e,this.program,`aColor`,t.color,4)],this.instBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.instBuf);for(let[t,n,r]of Cn){let i=e.getAttribLocation(this.program,t);i<0||(e.enableVertexAttribArray(i),e.vertexAttribPointer(i,n,e.FLOAT,!1,vn*4,r*4),e.vertexAttribDivisor(i,1))}e.bindVertexArray(null),this.loc=We(e,this.program,Sn)}draw(e,t,n){let r=this.gl;n!==this.written&&(r.bindBuffer(r.ARRAY_BUFFER,this.instBuf),r.bufferData(r.ARRAY_BUFFER,xn(n),r.DYNAMIC_DRAW),this.instances=n.length,this.written=n),this.instances!==0&&(r.useProgram(this.program),r.uniformMatrix4fv(this.loc.uMatrix,!1,e),qe(r,this.loc,t),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA),r.depthMask(!1),r.bindVertexArray(this.vao),r.drawArraysInstanced(r.TRIANGLES,0,this.count,this.instances),r.bindVertexArray(null),r.depthMask(!0),r.disable(r.BLEND))}dispose(){let e=this.gl;for(let t of this.buffers)e.deleteBuffer(t);e.deleteBuffer(this.instBuf),e.deleteVertexArray(this.vao),e.deleteProgram(this.program)}},Tn=[`day`,`morning`,`dusk`],En=X(`#eef0ee`),Dn={day:{azimuth:315,altitude:45,tint:[1,1,1],fogAmount:0,fogColor:En},morning:{azimuth:100,altitude:20,tint:[.96,.98,1.02],fogAmount:.55,fogColor:En},dusk:{azimuth:255,altitude:15,tint:[1.06,.9,.76],fogAmount:0,fogColor:En}};function On(e){let t=Dn[e];return{sun:Ot({azimuth:t.azimuth,altitude:t.altitude}),shadeFlat:Math.sin(t.altitude*Math.PI/180),tint:t.tint,fogColor:t.fogColor,fogAmount:t.fogAmount}}function kn(e){return Tn[(Tn.indexOf(e)+1)%Tn.length]}var An=`tp.dioramaLight`;function jn(){try{return globalThis.localStorage??null}catch{return null}}function Mn(e=jn()){try{let t=e?.getItem(An);return Tn.includes(t)?t:`day`}catch{return`day`}}function Nn(e,t=jn()){try{t?.setItem(An,e)}catch{}}var Pn=`tp.dioramaLabels`;function Fn(e=jn()){try{return e?.getItem(Pn)!==`off`}catch{return!0}}function In(e,t=jn()){try{t?.setItem(Pn,e?`on`:`off`)}catch{}}var $=l(),Ln=2,Rn=.6,zn=20,Bn=e=>({sideMeters:e.extent.sideMeters,zMin:e.baseZ,zMax:Math.max(e.zTop+e.treeHeight,e.buildingTop,e.markerTop)}),Vn={day:`☀`,morning:`🌫`,dusk:`🌇`},Hn=()=>window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches===!0;function Un(e){let[t,n]=(0,k.useState)(0),r=(0,k.useRef)(!1);return(0,$.jsx)(Wn,{...e,introDoneRef:r,onRetry:()=>n(e=>e+1)},t)}function Wn({project:e,currentYear:n,eraMode:l,activeIndex:u,onSelect:d,onRetry:f,introDoneRef:p}){let m=(0,k.useRef)(null),h=(0,k.useRef)(new Map),g=(0,k.useRef)(new Map),_=(0,k.useRef)(new WeakMap),v=(0,k.useRef)(V),x=(0,k.useRef)(()=>{}),S=(0,k.useRef)(0),[C,w]=(0,k.useState)({status:`loading`,done:0,total:0}),[T,ee]=(0,k.useState)(!1),[te,ne]=(0,k.useState)(0),[ie,E]=(0,k.useState)(null),[D,ae]=(0,k.useState)(u);D!==u&&(ae(u),E(null));let O=(0,k.useRef)(1),A=(0,k.useRef)(null),j=(0,k.useRef)(u),M=(0,k.useRef)(u),[N,oe]=(0,k.useState)(Mn),se=(0,k.useRef)(`day`),[P,F]=(0,k.useState)(Fn),I=(0,k.useCallback)(()=>{S.current||=requestAnimationFrame(()=>{S.current=0,x.current()})},[]),L=(0,k.useCallback)((e,t,n,r)=>{Hn()?(v.current=e,A.current=null):A.current={from:v.current,to:e,start:performance.now(),ms:t,ease:n,yawDelta:r},I()},[I]);(0,k.useEffect)(()=>{let n=!1,r=document.createElement(`canvas`);r.width=256,r.height=256;let i=r.getContext(`2d`,{willReadFrequently:!0});return Dt(e,{viewportWidth:window.innerWidth,protomapsKey:t,lang:c,fetchDemPixels:s(()=>i),fetchBuffer:async e=>{let t=await fetch(e);if(!t.ok)throw Error(`land ${t.status}`);return t.arrayBuffer()},onProgress:(e,t)=>{n||w({status:`loading`,done:e,total:t})}}).then(e=>{n||w(e?{status:`ready`,scene:e}:{status:`error`})}).catch(e=>{console.warn(`diorama: scene load failed`,e),n||w({status:`error`})}),()=>{n=!0}},[e]);let R=C.status===`ready`?C.scene:null,z=(0,k.useMemo)(()=>{if(!R)return[];let t=y(e.routes),r=[];return e.spots.forEach((e,i)=>{if(t.has(e.id)||!a(e.era,n,l))return;let[s,c]=re(e.latlng,R.extent),u=ce(R.heights,R.grid,R.extent.sideMeters,R.exag,s,c),d=[u[0],u[1],u[2]+R.markerHeight];r.push({index:i,spot:e,p:u,anchor:d,opacity:Math.max(Rn,o(e.era,n))})}),r},[R,e,n,l]),H=(0,k.useRef)(z),U=(0,k.useMemo)(()=>{if(!R)return[];let e=[];for(let t of z)e.push({p:t.p,size:R.markerHeight,fade:1-t.opacity});return e},[R,z]),W=(0,k.useRef)(U),G=(0,k.useMemo)(()=>R&&P?R.labels:[],[R,P]),he=(0,k.useRef)(G),K=(0,k.useCallback)(e=>{_.current.has(e)||_.current.set(e,{w:e.offsetWidth,h:e.offsetHeight})},[]);(0,k.useEffect)(()=>{let t=m.current;if(!R||!t)return;let n=t.getContext(`webgl2`,{antialias:!0});if(!n)throw Error(`diorama: WebGL2 context unavailable`);let r=R.extent.sideMeters,i=new Bt(n,Se(R.heights,R.grid,r,R.exag,R.baseZ),Ce(R.grid),R.mask,512,R.lines,R.lineSize),a=new an(n,R.treeOffsets,R.treeHeight),o=new Qe(n,R.buildings),s=new wn(n),c=new qt(n,e.routes.filter(e=>!e.hidden&&e.pts.length>1).map(e=>({points:le(e.pts.map(e=>re(e,R.extent)),R.grid,r).map(e=>({p:ce(R.heights,R.grid,r,R.exag,e.u,e.v,2),dist:e.dist}))}))),l=Bn(R),u=()=>{let e=Math.min(Ln,window.devicePixelRatio||1),n=Math.max(1,Math.round(t.clientWidth*e)),r=Math.max(1,Math.round(t.clientHeight*e));return(t.width!==n||t.height!==r)&&(t.width=n,t.height=r),e};x.current=()=>{if(n.isContextLost())return;let e=A.current,r=!1;if(e){let t=(performance.now()-e.start)/e.ms;v.current=ve(e.from,e.to,e.ease(Math.min(1,t)),e.yawDelta),t<1?r=!0:A.current=null}let d=u(),f=t.clientWidth||1,p=t.clientHeight||1,m=v.current,y=ue(m.yaw,m.pitch,m.zoom,m.pan,l,f/p);n.viewport(0,0,t.width,t.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST);let b={...On(se.current),zRange:[R.zBottom,R.zTop]};i.draw({matrix:y,exag:R.exag,contourMinor:R.contour.minor,contourMajor:R.contour.major,light:b}),a.draw(y,b),o.draw(y,b),s.draw(y,b,W.current);let x=(l.zMin+l.zMax)/2,S=m.yaw*Math.PI/180,C=B([m.pan[0],m.pan[1],x],y,f,p),w=B([m.pan[0]+Math.cos(S),m.pan[1]-Math.sin(S),x],y,f,p);O.current=Math.hypot(w[0]-C[0],w[1]-C[1]),c.draw({matrix:y,viewport:[t.width,t.height],dpr:d,pxPerMeter:O.current*d});let T=[];for(let e of H.current){let t=h.current.get(e.index);if(!t)continue;let[n,r]=B(e.anchor,y,f,p);t.style.transform=`translate(${n-zn/2}px, ${r-zn}px)`,T.push({x:n-zn/2,y:r-zn,w:_.current.get(t)?.w??zn,h:zn})}he.current.forEach((e,t)=>{let n=g.current.get(t);if(!n)return;let[r,i]=B(e.p,y,f,p),{w:a,h:o}=_.current.get(n)??{w:0,h:0},s={x:r-a/2,y:i-o,w:a,h:o},c=s.x<0||s.y<0||s.x+a>f||s.y+o>p||T.some(e=>pt(e,s));n.style.transform=`translate(${s.x}px, ${s.y}px)`,n.style.visibility=c?`hidden`:`visible`,c||T.push(s)}),r&&I()};let d=e=>{e.preventDefault(),ee(!0)},f=()=>{ee(!1),ne(e=>e+1)};t.addEventListener(`webglcontextlost`,d),t.addEventListener(`webglcontextrestored`,f);let p=new ResizeObserver(()=>I());return p.observe(t),I(),()=>{t.removeEventListener(`webglcontextlost`,d),t.removeEventListener(`webglcontextrestored`,f),p.disconnect(),x.current=()=>{},i.dispose(),a.dispose(),o.dispose(),s.dispose(),c.dispose()}},[R,e,te,I]),(0,k.useEffect)(()=>{H.current=z,W.current=U,he.current=G,I()},[z,U,G,u,I]),(0,k.useEffect)(()=>{se.current=N,I()},[N,I]);let ye=e.layout===`site`;(0,k.useEffect)(()=>{if(!R)return;u!==M.current&&(M.current=u,j.current=u);let e=R.extent.sideMeters,t=Bn(R),n=(t.zMin+t.zMax)/2;ye&&(j.current=null);let r=j.current===null?void 0:z.find(e=>e.index===j.current);if(r&&(j.current=null),p.current)r&&L(be(v.current,r.p,e,n),800,ge);else{p.current=!0;let t=r?be(V,r.p,e,n):V;v.current=xe(),L(t,me,_e,60)}},[R,z,u,ye,p,L]),(0,k.useEffect)(()=>()=>{cancelAnimationFrame(S.current),S.current=0},[]);let q=(0,k.useRef)(new Map),we=(0,k.useRef)(!1),J=R?.extent.sideMeters??1,Te=e=>{A.current=null;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}q.current.set(e.pointerId,{x:e.clientX,y:e.clientY}),we.current=e.button===2},Ee=e=>{let t=q.current.get(e.pointerId);if(!t)return;let n=q.current;if(n.size===1){let n=e.clientX-t.x,r=e.clientY-t.y;v.current=we.current?pe(v.current,n,r,O.current,J):de(v.current,n,r)}else if(n.size===2){let[r,i]=[...n.entries()],a=r[0]===e.pointerId?i[1]:r[1],o=Math.hypot(t.x-a.x,t.y-a.y),s=Math.hypot(e.clientX-a.x,e.clientY-a.y),c=o>0?fe(v.current,s/o,J):v.current;c=pe(c,(e.clientX-t.x)/2,(e.clientY-t.y)/2,O.current,J),v.current=c}n.set(e.pointerId,{x:e.clientX,y:e.clientY}),I()},De=e=>{q.current.delete(e.pointerId)};(0,k.useEffect)(()=>{let e=m.current;if(!e)return;let t=e=>{e.preventDefault(),A.current=null,v.current=fe(v.current,Math.exp(-e.deltaY*.0015),J),I()};return e.addEventListener(`wheel`,t,{passive:!1}),()=>e.removeEventListener(`wheel`,t)},[J,I]);let Oe=u===null?void 0:z.find(e=>e.index===u),ke=!ye&&Oe&&ie!==u;return(0,$.jsxs)(`div`,{className:`diorama diorama--${N}`,onContextMenu:e=>e.preventDefault(),children:[(0,$.jsx)(`canvas`,{ref:m,className:`diorama__canvas`,onPointerDown:Te,onPointerMove:Ee,onPointerUp:De,onPointerCancel:De,onDoubleClick:()=>{A.current=null,v.current=V,I()}}),(0,$.jsx)(`div`,{className:`diorama__labels`,"aria-hidden":`true`,children:G.map((e,t)=>(0,$.jsx)(`div`,{ref:e=>{e?(g.current.set(t,e),K(e)):g.current.delete(t)},className:`diorama__label diorama__label--${e.style}`,children:e.text},`${t}:${e.text}`))}),(0,$.jsx)(`div`,{className:`diorama__pins`,children:z.map(e=>(0,$.jsx)(`div`,{ref:t=>{t?(h.current.set(e.index,t),K(t)):h.current.delete(e.index)},className:`diorama__pin`,style:{opacity:e.opacity},onClick:()=>{E(null),d(e.index)},children:(0,$.jsxs)(`div`,{className:`diorama__tag${u===e.index?` diorama__tag--active`:``}`,children:[(0,$.jsx)(`span`,{className:`diorama__tag-num`,children:e.spot.num}),(0,$.jsx)(`span`,{className:`diorama__tag-icon`,children:r(e.spot.iconId).emoji})]})},e.spot.id))}),ke&&(0,$.jsxs)(`div`,{className:`diorama__card`,children:[(0,$.jsx)(`button`,{className:`diorama__card-close`,"aria-label":`close`,onClick:()=>E(u),children:`×`}),(0,$.jsx)(b,{spot:Oe.spot},Oe.spot.photo??``)]}),C.status===`loading`&&(0,$.jsxs)(`div`,{className:`diorama__status`,children:[i(`player.diorama.loading`),C.total>0&&` ${C.done}/${C.total}`]}),(C.status===`error`||T)&&(0,$.jsx)(`button`,{className:`diorama__status diorama__status--retry`,onClick:f,children:i(`player.diorama.lost`)}),R&&(0,$.jsx)(`button`,{className:`diorama__light`,"aria-label":`${i(`player.diorama.light.${N}`)} (${i(`player.diorama.light.switch`)})`,title:`${i(`player.diorama.light.${N}`)} (${i(`player.diorama.light.switch`)})`,onClick:()=>{let e=kn(N);Nn(e),oe(e)},children:Vn[N]}),R&&R.labels.length>0&&(0,$.jsx)(`button`,{className:`diorama__labels-toggle${P?``:` diorama__labels-toggle--off`}`,"aria-pressed":P,"aria-label":i(P?`player.diorama.labels.on`:`player.diorama.labels.off`),title:i(P?`player.diorama.labels.on`:`player.diorama.labels.off`),onClick:()=>{In(!P),F(!P)},children:`Aa`}),R&&(0,$.jsxs)(`div`,{className:`diorama__attrib`,children:[`Terrain: `,(0,$.jsx)(`a`,{href:`https://registry.opendata.aws/terrain-tiles/`,target:`_blank`,rel:`noopener noreferrer`,children:`Terrain Tiles`}),` (SRTM, USGS 3DEP, GMTED)`,(R.mask||R.lines||R.buildings.length>0||R.labels.length>0)&&` · © OpenStreetMap contributors, Protomaps`]})]})}export{Un as default};