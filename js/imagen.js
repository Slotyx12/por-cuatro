// Imagen de la calidad Alta: la escena se pinta en alto rango y encima van oclusión, aire con luz, enfoque, brillo, desenfoque por movimiento y tono de cine (ACES).
const T = window.THREE, HF = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }, V = () => new T.Vector3();
const VER = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', AZ = 'fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))';
export function imagen(ren, cam) {
  const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q); let rt, a, b, h1, h2, dof, tam = '', antes = 0, hay = false;
  const Z = `uniform sampler2D dep;float Z(vec2 p){return ${(cam.near * cam.far).toFixed(3)}/(${cam.far.toFixed(1)}-texture2D(dep,p).x*${(cam.far - cam.near).toFixed(3)});}`, dep = { value: null }, f = { value: new T.Vector2() }, cw = { value: new T.Matrix4() }, val = v => ({ value: v });
  const paso = (fs, un) => new T.ShaderMaterial({ vertexShader: VER, fragmentShader: 'varying vec2 u;uniform sampler2D t;' + fs, uniforms: { t: val(null), ...un }, depthTest: false, depthWrite: false, toneMapped: false });
  /* aire (rgb): la luz que devuelven el polvo y la humedad del sol, menos donde hay sombra, y de los focos por la noche · oclusión (a): rincones que tapan el cielo */
  const aire = paso(`uniform sampler2D sm;uniform mat4 smM,cw;uniform vec2 f;uniform vec3 sC,sD,aC,fP;uniform float den,noche,som,fI,tm;${Z}
#include <packing>
float n1(vec3 p){vec3 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);vec4 k=i.x+i.y*157.+i.z*113.+vec4(0.,1.,157.,158.);vec4 a=fract(sin(k)*43758.5453),c=fract(sin(k+113.)*43758.5453);vec4 m=mix(a,c,g.z);vec2 e=mix(m.xz,m.yw,g.x);return mix(e.x,e.y,g.y);}
vec3 P(vec2 p){return vec3((p*2.-1.)*f,-1.)*Z(p);}
void main(){float zo=Z(u),j=${AZ},ao=0.;vec3 o=P(u);
if(zo<48.){vec3 n=normalize(cross(dFdx(o),dFdy(o)));for(int e=0;e<2;e++){float R=e==0?.32:1.1,r=min(R*.5/(zo*f.y),.16),s=0.;for(int i=0;i<7;i++){float k=(float(i)+.6)/7.,h=6.2832*(j+float(i)*.381966*float(e*2+1));vec3 v=P(u+vec2(cos(h)*f.y/f.x,sin(h))*r*k)-o;float d=dot(v,v);s+=max(0.,dot(v,n)-.012*zo*.12-.01)/(d+.02*R)*max(0.,1.-d/(R*R))*R;}ao+=s/7.*(e==0?1.5:1.1);}ao*=1.-smoothstep(30.,48.,zo);}
float z=min(zo,46.),l=length(vec3((u*2.-1.)*f,-1.)),d0=0.;vec3 c0=cw[3].xyz,d=(cw*vec4((u*2.-1.)*f,-1.,0.)).xyz,s=vec3(0.);float m=max(0.,.5+.5*dot(d/l,sD)),ph=.05+.34*pow(m,7.);
for(int i=0;i<12;i++){float k=z*pow((float(i)+j+.02)/12.,1.4),h=(k-d0)*l;d0=k;vec3 p=c0+d*k;float D=den*exp(-max(p.y,0.)*.16)*(.45+1.1*n1(p*.42+vec3(tm*.12,-tm*.03,tm*.07)));vec3 c=aC;
if(som>.5){vec4 w=smM*vec4(p,1.);float g=1.;if(max(abs(w.x-.5),abs(w.y-.5))<.5)g=step(w.z-.003,unpackRGBAToDepth(texture2D(sm,w.xy)));c+=sC*ph*g;}
if(noche>.5)for(int e=0;e<4;e++){vec3 v=p-vec3(e<2?5.2:-5.2,6.8,e==0||e==2?6.:-6.);float r=dot(v,v);c+=vec3(.86,.92,1.)*6.5*smoothstep(.25,.95,dot(v,normalize(vec3(e<2?-.62:.62,-1.,0.)))/sqrt(r+.01))/(1.+r*.5);}
if(fI>0.){vec3 v=p-fP;c+=vec3(1.,.8,.5)*fI/(1.+dot(v,v)*2.5);}
s+=c*D*h;}
gl_FragColor=vec4(min(s,vec3(8.)),1.-clamp(ao,0.,.86));}`, { dep, f, cw, sm: val(null), smM: val(new T.Matrix4()), sC: val(new T.Color()), aC: val(new T.Color()), sD: val(V()), fP: val(V()), den: val(.004), noche: val(0), som: val(0), fI: val(0), tm: val(0) });
  aire.extensions.derivatives = true;
  const suaviza = paso(`uniform vec2 d;${Z}void main(){float z=Z(u),w=0.;vec4 s=vec4(0.);for(int i=-2;i<=2;i++){vec2 q=u+d*float(i);float e=1./(.04+z*.012+abs(Z(q)-z));s+=texture2D(t,q)*e;w+=e;}gl_FragColor=s/w;}`, { dep, d: val(new T.Vector2()) });
  /* enfoque: fo = fuerza, desde y hasta qué distancia se ablanda el fondo, y hasta cuál lo cercano */
  const CO = 'uniform vec4 fo;float C(float z){return max(fo.x*smoothstep(fo.y,fo.z,z),fo.w>0.?fo.x*smoothstep(fo.w,fo.w*.4,z):0.);}', foU = val(new T.Vector4());
  const enfoca = paso(`uniform vec2 px;${Z}${CO}void main(){float z=Z(u),c=C(z),w=1.;vec3 s=min(texture2D(t,u).rgb,vec3(9.));if(c>.01){float j=6.2832*${AZ};for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.),h=j+float(i)*2.39996;vec2 q=u+vec2(cos(h),sin(h))*r*c*px;float y=Z(q),e=y>z-1.?max(.04,C(y)):C(y);s+=min(texture2D(t,q).rgb,vec3(9.))*e;w+=e;}}gl_FragColor=vec4(s/w,c);}`, { dep, fo: foU, px: val(new T.Vector2()) });
  const saca = paso('void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.6,l),1.);}'), borra = paso('uniform vec2 d;void main(){vec3 s=texture2D(t,u).rgb*.227;s+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;s+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}', { d: val(new T.Vector2()) });
  /* final. mueve: cada punto se estira según lo que ha cambiado de sitio desde la imagen anterior; los jugadores (cP, cV), según su propia carrera */
  const junta = paso(`uniform sampler2D g,ai,dt;uniform float fb,mb,den;uniform vec2 f;uniform mat4 cw,pv;uniform vec4 cP[4];uniform vec3 cV[4];${Z}${CO}
vec3 aces(vec3 c){c*=1./.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081;c=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
vec3 I(vec2 p){vec3 c=texture2D(t,p).rgb;if(fo.x>0.){vec4 d=texture2D(dt,p);c=mix(c,d.rgb,smoothstep(.02,.4,d.a));}return c;}
void main(){vec3 c=I(u);float z=Z(u);
if(mb>0.){vec3 P=cw[3].xyz+(cw*vec4((u*2.-1.)*f,-1.,0.)).xyz*z;for(int i=0;i<4;i++){vec3 e=P-cP[i].xyz;if(dot(e.xz,e.xz)<cP[i].w&&e.y>-.98){P-=cV[i];break;}}vec4 w=pv*vec4(P,1.);vec2 v=w.w>.1?(u-(w.xy/w.w*.5+.5))*mb:vec2(0.);float m=length(v);v*=min(1.,.035/max(m,1e-5));if(m>.0014){float j=${AZ}-.5;for(int i=0;i<6;i++)c+=I(clamp(u+v*((float(i)+.5+j)/6.-.5),.001,.999));c/=7.;}}
vec4 A=texture2D(ai,u);float l=dot(c,vec3(.3,.6,.1));c*=mix(A.a,1.,smoothstep(.25,1.6,l)*.8);c=c*exp(-den*min(z,46.)*.35)+A.rgb;c+=texture2D(g,u).rgb*fb;vec2 v=u-.5;c*=1.-dot(v,v)*.42;c=aces(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(${AZ}-.5)/255.;gl_FragColor=vec4(c,1.);}`, { dep, f, cw, fo: foU, g: val(null), ai: val(null), dt: val(null), fb: val(.5), mb: val(0), den: aire.uniforms.den, pv: val(new T.Matrix4()), cP: val(Array.from({ length: 4 }, () => new T.Vector4())), cV: val(Array.from({ length: 4 }, V)) });
  const pinta = (m, de, a_) => { m.uniforms.t.value = de.texture; q.material = m; ren.setRenderTarget(a_); ren.render(sc, oc) }, ant = V(), jA = [];
  return {
    /* o: { fuerza, sol, noche, densidad, cielo (color), foco: { k, a, b, n } o null, jug, dt, t, golpe: { p, i }, quieta } */
    pinta(esc, o) {
      const s = ren.getDrawingBufferSize(new T.Vector2()), k = s.x + 'x' + s.y; if (k !== tam) { this.suelta(); tam = k; hay = false; rt = new T.WebGLMultisampleRenderTarget(s.x, s.y, HF); rt.depthTexture = new T.DepthTexture(s.x, s.y, T.UnsignedIntType); const m = (d, ot) => new T.WebGLRenderTarget(Math.max(2, s.x >> d), Math.max(2, s.y >> d), { ...HF, depthBuffer: false }); a = m(2); b = m(2); h1 = m(1); h2 = m(1); dof = m(1) }
      cam.updateMatrixWorld(); ren.setRenderTarget(rt); ren.render(esc, cam); const au = ren.shadowMap.autoUpdate, nu = ren.shadowMap.needsUpdate, U = aire.uniforms, F = junta.uniforms, ta = Math.tan(cam.fov * Math.PI / 360), W = h1.width, H = h1.height; ren.shadowMap.autoUpdate = false;
      dep.value = rt.depthTexture; f.value.set(ta * cam.aspect, ta); cw.value.copy(cam.matrixWorld);
      const so = o.sol, sm = so.castShadow && so.shadow.map; U.som.value = sm ? 1 : 0; if (sm) { U.sm.value = so.shadow.map.texture; U.smM.value.copy(so.shadow.matrix) } U.sD.value.copy(so.position).normalize(); U.sC.value.copy(so.color).multiplyScalar(so.intensity); U.aC.value.copy(o.cielo).multiplyScalar(o.noche ? .3 : .16); U.den.value = o.densidad; U.noche.value = o.noche ? 1 : 0; U.tm.value = o.t % 900; U.fI.value = o.golpe.i; U.fP.value.copy(o.golpe.p);
      pinta(aire, rt, h1); suaviza.uniforms.d.value.set(1 / W, 0); pinta(suaviza, h1, h2); suaviza.uniforms.d.value.set(0, 1 / H); pinta(suaviza, h2, h1);
      const fo = o.foco; foU.value.set(fo ? fo.k : 0, fo ? fo.a : 0, fo ? fo.b : 1, fo ? fo.n : 0); if (fo) { const R = 7 * H / 450; enfoca.uniforms.px.value.set(R / W, R / H); pinta(enfoca, rt, dof) }
      pinta(saca, rt, a); for (const r of [1, 2.2, 4]) { borra.uniforms.d.value.set(r / a.width, 0); pinta(borra, a, b); borra.uniforms.d.value.set(0, r / a.height); pinta(borra, b, a) }
      // un cambio de plano no es movimiento: si la cámara salta, esa imagen no se estira
      F.mb.value = !o.quieta && hay && o.dt > .001 && cam.position.distanceTo(ant) < 1.2 ? Math.min(1, .011 / o.dt) : 0; for (let i = 0; i < 4; i++) { const j = o.jug[i], l = jA[i]; if (j) { F.cP.value[i].set(j.x, 1 + (j.salto || 0), j.z, 1.1); if (l && Math.hypot(j.x - l[0], j.z - l[1]) < 1) F.cV.value[i].set(j.x - l[0], 0, j.z - l[1]); else F.cV.value[i].set(0, 0, 0); jA[i] = [j.x, j.z] } else { F.cP.value[i].set(0, -99, 0, 0); jA[i] = null } }
      F.g.value = a.texture; F.ai.value = h1.texture; F.dt.value = dof.texture; F.fb.value = o.fuerza; pinta(junta, rt, null); F.pv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse); ant.copy(cam.position); hay = true; ren.shadowMap.autoUpdate = au; ren.shadowMap.needsUpdate = nu;
    }, suelta() { for (const r of [rt, a, b, h1, h2, dof]) if (r) { if (r.depthTexture) r.depthTexture.dispose(); r.dispose() } rt = null; tam = '' }
  };
}
