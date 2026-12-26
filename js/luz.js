// Luz de todos los materiales: ruido procedural, luz que rebota en el césped y en las casas, rincones más oscuros y, en calidad Alta, sombras con penumbra.
const T = window.THREE, S = T.ShaderChunk, ANCHO_M = 26, FONDO_M = 43; // metros que abarca el mapa de sombras del sol, a lo ancho y en profundidad (ver escena.js)
/* ruido: rui, suave de 0 a 1; fbm, varias capas · mundo: del punto visto por la cámara al sitio de la pista */
export const RUIDO = `float azP(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azP(i),azP(i+vec2(1.,0.)),f.x),mix(azP(i+vec2(0.,1.)),azP(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return rui(p)*.53+rui(p*2.07+7.3)*.3+rui(p*4.31+3.1)*.17;}
`;
S.common += '\n' + RUIDO; S.lights_pars_begin += '\nvec3 mundo(vec3 v){return cameraPosition-(vec4(v,0.)*viewMatrix).xyz;}\n';
/* iluminación global: el césped y las paredes al sol devuelven luz de su color a lo que tienen cerca */
S.lights_fragment_begin += `
#if defined( RE_IndirectDiffuse ) && NUM_HEMI_LIGHTS > 0 && NUM_DIR_LIGHTS > 0
{vec3 p=mundo(vViewPosition),n=inverseTransformDirection(geometry.normal,viewMatrix);vec2 a=abs(p.xz);
float al=max(0.,dot((viewMatrix*vec4(0.,1.,0.,0.)).xyz,directionalLights[0].direction));vec3 E=directionalLights[0].color*al;
#if NUM_SPOT_LIGHTS > 0
E+=spotLights[0].color*.8;
#endif
float w=clamp(.62-.62*n.y,0.,1.)*exp(-max(p.y,0.)*.32)*exp(-length(max(a-vec2(5.,10.),0.))*.4);
irradiance+=hemisphereLights[0].groundColor*E*w*4.6;
irradiance+=vec3(1.,.9,.76)*E*.2*max(0.,n.z*sign(p.z))*exp(-abs(22.5-a.y)*.28)*step(a.y,22.4);}
#endif`;
/* oclusión ambiental fija: al pie del cristal, de la red, de las gradas y de las casas llega menos cielo */
S.aomap_fragment += `
#if defined( STANDARD ) && NUM_HEMI_LIGHTS > 0
{vec3 p=mundo(vViewPosition);vec2 a=abs(p.xz);float o=1.;if(p.y<.07){vec2 d=a-vec2(5.04,10.04);float f=abs(max(d.x,d.y));o=(1.-.36*exp(-f*4.))*(1.-.3*exp(-a.y*4.5)*step(a.x,5.));vec2 g=max(abs(a-vec2(9.75,5.7))-vec2(1.45,3.7),0.);o*=1.-.42*exp(-length(g)*2.2);o*=1.-.4*exp(-max(0.,22.5-a.y)*1.6);}
else o=1.-.34*exp(-p.y*3.2)*(1.-abs(inverseTransformDirection(geometry.normal,viewMatrix).y));
reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o*o;}
#endif`;
/* sombras: primero se busca qué tapa la luz y a qué distancia; de ahí sale el ancho de la penumbra. Nítidas en los pies y difusas lejos */
const DURA = S.shadowmap_pars_fragment, i = DURA.indexOf('float getShadow('), j = DURA.indexOf('vec2 cubeToUV('), SUAVE = i < 0 || j < 0 ? DURA : DURA.slice(0, i) + `
float getShadow(sampler2D m,vec2 tam,float sesgo,float shadowRadius,vec4 q){
vec3 p=q.xyz/q.w;p.z+=sesgo;vec2 e=abs(p.xy-.5);float bd=max(e.x,e.y);if(bd>=.5||p.z>1.)return 1.;
vec2 tx=1./tam;float K=shadowRadius*${(FONDO_M / ANCHO_M).toFixed(4)},R=${(.9 / ANCHO_M).toFixed(5)},a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,n=0.;
for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,r=R*k*k,h=a+float(i)*2.39996;float d=p.z-r*.12-unpackRGBAToDepth(texture2D(m,p.xy+r*vec2(cos(h),sin(h))));if(d>0.&&K*d+1.5*tx.x>=r){s+=d;n+=1.;}}
if(n<.5)return 1.;float pen=clamp(K*s/n,1.3*tx.x,R),B=0.;
for(int i=0;i<14;i++){float r=pen*sqrt((float(i)+.5)/14.),h=a+float(i)*2.39996;B+=step(p.z-r*.12,unpackRGBAToDepth(texture2D(m,p.xy+r*vec2(cos(h),sin(h)))));}
return mix(B/14.,1.,smoothstep(.44,.5,bd));}
` + DURA.slice(j);
/* hay que volver a compilar los materiales después de llamarla */
export const penumbra = si => { S.shadowmap_pars_fragment = si ? SUAVE : DURA };
/* materiales con foto: lo claro y gastado brilla más que las juntas, y el dibujo no se repite igual */
export const gasta = s => {
  s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nvec3 gP=mundo(vViewPosition);float gN=fbm(gP.xz*.55+gP.y*.7),gL=dot(diffuseColor.rgb/max(diffuse,vec3(.05)),vec3(.333));diffuseColor.rgb*=.86+.28*gN;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(1.14,.66,smoothstep(.06,.5,gL))*(.8+.4*rui(gP.xz*3.1+gP.y*2.3)),.05,1.);');
};
