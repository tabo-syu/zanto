// GLSL for the low resolution deferred renderer. 1 tile = 16 px, screen = (x, y - z), depth key D = y + z.

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define DMIN -700.
#define DRANGE 3600.
float bayer(ivec2 p){ p&=3; int v=((p.x^p.y)&1)*8+((p.y&1))*4+(((p.x^p.y)>>1)&1)*2+((p.y>>1)&1); return (float(v)+.5)/16.; }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float gust(vec2 t,float s){ return smoothstep(.50,.78,vn(vec2(t.x*.10-s*.62,t.y*.05-s*.12))*.72+vn(t*.27-vec2(s*1.1,s*.3))*.28); } // one wind for grass, trees and cloth. t in tiles
`;
const CLIP = `
uniform sampler2D uClipA,uClipB; uniform vec4 uWave;
vec3 clipAt(ivec2 t){ vec4 n=texelFetch(uClipA,t,0),o=texelFetch(uClipB,t,0); float d=distance(vec2(t)+.5,uWave.xy);
  float k=smoothstep(uWave.z-5.,uWave.z,d); return vec3((mix(n.r,o.r,k)*255.-128.)/4., mix(n.g,o.g,k), k<.5?n.b:o.b); }
int bitsAt(ivec2 t){ float d=distance(vec2(t)+.5,uWave.xy); float g=smoothstep(uWave.z-5.,uWave.z,d)<.5?texelFetch(uClipA,t,0).g:texelFetch(uClipB,t,0).g; return int(g*255.+.5)&7; }
float floorAt(ivec2 t){ float d=distance(vec2(t)+.5,uWave.xy); float a=smoothstep(uWave.z-5.,uWave.z,d)<.5?texelFetch(uClipA,t,0).a:texelFetch(uClipB,t,0).a; return (a*255.-128.)/4.; }
`;
// uSt: last screen row (tiles) and floor of a room that lies above other rooms, xy inside the wave, zw outside it: what is lower than that floor may only show through its holes
const STOREY = `
uniform vec4 uSt;
float lastRow(vec3 p,vec4 w){ vec2 s=distance(p.xy,w.xy)<w.z-2.5?uSt.xy:uSt.zw; return s.y>.5&&p.z<s.y-.6?s.x:1e6; }
`;
const PROJ = `
uniform vec2 uCam,uView;
vec4 proj(float X,float S,float D){ return vec4((X-uCam.x)/uView.x*2.-1., 1.-(S-uCam.y)/uView.y*2., 1.-2.*(D-DMIN)/DRANGE, 1.); }
`;
// the see-through circle: only what stands nearer to the viewer (larger y) can hide someone
const HOLE = `
uniform vec4 uHole; uniform float uHoleZ;
bool holed(float D,float Z){ if(uHole.z<1.||D-Z<uHole.w+7.||Z<uHoleZ+12.) return false; vec2 d=gl_FragCoord.xy-uHole.xy; if(Z<uHoleZ+34.&&abs(d.x)>15.) return false; float q=length(d*vec2(1.,1.12)), b=bayer(ivec2(gl_FragCoord.xy)); if(q>=uHole.z-9.*b) return false; return q<uHole.z*.6-7.*b||b<.86; }
`;
/** シェーダーの名前。V: 頂点、F: 画素 */
export type ShaderName =
  | 'levelV'
  | 'levelF'
  | 'spriteV'
  | 'spriteF'
  | 'shadowV'
  | 'shadowF'
  | 'shadowSprV'
  | 'shadowSprF'
  | 'quadV'
  | 'lightF'
  | 'waterV'
  | 'waterF'
  | 'fxV'
  | 'fxF'
  | 'brightF'
  | 'blurF'
  | 'downF'
  | 'finalF';
export const SH = {} as Record<ShaderName, string>;
// ------------------------------------------------------------------ level geometry → G-buffer
SH.levelV =
  COMMON +
  CLIP +
  PROJ +
  `
layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUV; layout(location=2) in vec4 aA; layout(location=3) in vec4 aB; layout(location=4) in vec2 aC;
out vec2 vUV; out vec3 vW; flat out ivec4 vI; flat out vec2 vC; out vec2 vR; flat out float vZc; flat out int vEdge;
uniform float uLow; float rv(vec2 q){ return clipAt(ivec2(floor(q))).y; }
void main(){ vec3 p=aPos; vec3 c=clipAt(ivec2(aA.xy)); float kind=aA.z, z0=(aB.x-160.)*.25; int cut=0; vUV=aUV;
  vC=aC/64.; if(vC.x<uLow){ gl_Position=vec4(2,2,2,1); return; } if(p.z<uLow){ if(mod(kind,2.)>.5) vUV.y-=(uLow-p.z)*16.; p.z=uLow; } vZc=c.x; vEdge=int(c.z*255.+.5); int bt=bitsAt(ivec2(aA.xy)); if(mod(kind,2.)>.5&&((bt&1)==0||((bt&4)!=0&&vC.x<floorAt(ivec2(aA.xy))-.6))){ gl_Position=vec4(2,2,2,1); return; }
  if(z0>=c.x-.02 || (kind>1.5 && kind<3.5 && vC.x>c.x+.02 && mod(kind,2.)<.5)){ gl_Position=vec4(2,2,2,1); return; }
  if(p.z>c.x){ if(mod(kind,2.)<.5) cut=1; else vUV.y+=(p.z-c.x)*16.; p.z=c.x; }
  if(cut==0&&mod(kind,2.)<.5&&((bt&2)!=0||((bt&4)!=0&&p.z<floorAt(ivec2(aA.xy))-.6))) cut=2;
  if(mod(kind,2.)>.5 && vC.x>c.x) vC.x=c.x;
  vW=p; vI=ivec4(int(kind),int(aB.y),int(aB.z),cut); vec2 q=p.xy; float r4=(rv(q+vec2(-.1,-.1))+rv(q+vec2(.1,-.1))+rv(q+vec2(-.1,.1))+rv(q+vec2(.1,.1)))*.25; vR=vec2(aA.w/255.,min(c.y+.02,mod(kind,2.)>.5?c.y:r4));
  gl_Position=proj(p.x*16., (p.y-p.z)*16., (p.y+p.z)*16.+(kind>1.5?.6:0.)); }`;
SH.levelF =
  COMMON +
  HOLE +
  STOREY +
  `
in vec2 vUV; in vec3 vW; flat in ivec4 vI; flat in vec2 vC; in vec2 vR; flat in float vZc; flat in int vEdge;
uniform sampler2D uAtlas; uniform float uTime,uWind; uniform vec3 uCutA,uCutB; uniform vec4 uGrass,uWave;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform vec4 uNat[4];
void main(){ int kind=vI.x; bool face=(kind&1)==1; vec3 P=vW*16.; float D=P.y+P.z;
  if(vI.w==2||holed(D,P.z)||vW.y-vW.z>lastRow(vW,uWave)) discard;
  float bite=0.; if(kind<2&&vI.w==0&&(vI.y&(kind==0?11:10))!=0){ bool nat=false; for(int i=0;i<4;i++) if(vUV.x>=uNat[i].x&&vUV.y>=uNat[i].y&&vUV.x<uNat[i].z&&vUV.y<uNat[i].w) nat=true;
    if(nat){ // earth and grass have no ruler edges: the free sides are bitten off a little and the corners rounded
      vec2 q=floor(P.xy); float X=mod(q.x,16.), t=kind==0?q.y:q.y+floor(vC.x*16.-P.z), c=floor(q.x/16.); float ex=min((vI.y&8)!=0?X:99.,(vI.y&2)!=0?15.-X:99.), ey=kind==0&&(vI.y&1)!=0?mod(q.y,16.):99.; float n=vn(vec2((ex<=ey?t:q.x)*.19,c*3.7+2.))*4.4+vn(vec2((ex<=ey?t:q.x)*.6,c))*1.2-.8, e=min(ex,ey); if(ex<8.&&ey<8.) e=8.-length(vec2(8.-ex,8.-ey)); bite=e<n?1.:e<n+1.?2.:0.; } }
  ivec2 uv=ivec2(vUV); if(kind==3&&vI.y>0&&vI.w==0){ float dn=(vC.x-vW.z)*16.; uv.x+=int(floor((sin(uTime*1.9+vW.x*1.3+vW.y-dn*.09)*.8+gust(vW.xy,uTime)*1.7)*min(dn*.045,1.)*float(vI.y)*uWind+.5)); }
  vec4 t=texelFetch(uAtlas,uv,0); if(t.a<.4) discard;
  vec3 a=t.rgb; if(kind==0&&vUV.x>=uGrass.x&&vUV.y>=uGrass.y&&vUV.x<uGrass.z&&vUV.y<uGrass.w){ float q=vn(P.xy*.0065+3.)*.7+vn(P.xy*.021+8.)*.3; q=floor(smoothstep(.25,.75,q)*4.)/4.; a*=mix(vec3(.82,.90,.97),vec3(1.08,1.06,.90),q); float g=floor(gust(P.xy/16.,uTime)*3.+.35)/3., g2=floor(gust(P.xy/16.+vec2(1.6,.3),uTime)*3.+.35)/3.; a=a*(1.+.36*g-.18*g2*(1.-g))+vec3(.020,.048,.028)*g; } float em=t.a>.99?0.:(t.a>.97?1.:.5); int lx=int(floor(P.x))&15, ly=int(floor(P.y))&15; float ao=1.;
  if(vI.w==1){ // section cut
    int hx=int(floor(P.x))+int(floor(P.y)); a=(hx&7)<1?uCutB:uCutA; em=0.; bool out_=uCutA.x>.2; if(out_){ /* cut off in the open: courses of stone, not a hatched hole */ int Y=int(floor(P.y)), X=int(floor(P.x))+((Y>>3)&1)*8; a=uCutA*((Y&7)==7||(X&15)==15?.66:(Y&7)==0?1.14:.92+.12*vn(floor(P.xy/vec2(16.,8.))*3.1)); }
    int e=vEdge; bool ed=((e&1)!=0&&ly<1)||((e&2)!=0&&lx>14)||((e&4)!=0&&ly>14)||((e&8)!=0&&lx<1); bool ed2=((e&1)!=0&&ly<2)||((e&2)!=0&&lx>13)||((e&4)!=0&&ly>13)||((e&8)!=0&&lx<2)
      ||((e&16)!=0&&ly<1&&lx<1)||((e&32)!=0&&ly<1&&lx>14)||((e&64)!=0&&ly>14&&lx>14)||((e&128)!=0&&ly>14&&lx<1);
    if(ed) a=uCutB*(out_?1.22:3.4); else if(ed2) a=uCutB*(out_?1.:1.7);
    o0=vec4(a,0.); o1=vec4(0.,.55,vR.y,1.); return; }
  if(kind==0){ int dr=vI.y, wa=vI.z;
    if((dr&4)!=0){ if(ly==15) a=a*1.34+.085; else if(ly==14) a=a*1.1+.02; }
    // walls that face east, west or north have no width in this projection: a raised floor gets a coping on that side, the lower floor a broad shadow
    bool gr=a.g>a.r*1.25; if((dr&1)!=0){ if(ly==0) a=a*1.36+.09; else if(ly<3) a=gr?a*1.1+.02:a*1.17+.035; else if(ly==3&&!gr) a*=.62; } for(int k=0;k<2;k++) if((dr&(k==0?8:2))!=0){ int e=k==0?lx:15-lx; if(e<1) a=a*1.36+.09; else if(e<3) a=gr?a*1.1+.02:a*1.17+.035; else if(e==3&&!gr) a*=.62; }
    if((wa&1)!=0) ao*=ly<1?.42:ly<3?.56:ly<5?.72:ly<8?.86:1.;
    for(int k=0;k<2;k++) if((wa&(k==0?8:2))!=0){ int e=k==0?lx:15-lx; // the wall itself shows as a narrow strip of masonry
      if(e<4){ int yy=int(floor(P.y)); a=vec3(.215,.165,.27)*(e<1?.6:e<3?1.:1.22)*((yy&7)==7?.66:(yy&7)==6?1.14:1.); em=0.; } else ao*=e<6?.46:e<8?.58:e<10?.71:e<13?.85:1.; }
    if((wa&16)!=0&&(wa&9)==0) ao*=lx+ly<3?.7:lx+ly<6?.86:1.; if((wa&32)!=0&&(wa&3)==0) ao*=(15-lx)+ly<3?.7:(15-lx)+ly<6?.86:1.;
  } else if(kind==1){ float ht=(vC.x-vW.z)*16., hb=(vW.z-vC.y)*16.; int e=vI.y;
    if(ht<1.) a=a*1.3+.05; else if(ht<3.) a*=.62; else if(ht<5.) a*=.8;
    if(hb<2.) ao*=.55; else if(hb<5.) ao*=.72; else if(hb<9.) ao*=.86;
    if((e&8)!=0&&lx==0) a=a*1.25+.03; if((e&2)!=0){ if(lx==15) a*=.6; else if(lx>12) a*=.84; }
    a*=1.-.22*smoothstep(2.,12.,ht/16.);
  }
  if(bite==1.){ a=vec3(.042,.036,.10); ao=1.; } else if(bite>1.) a=a*1.22+.03;
  o0=vec4(a*ao,em); o1=vec4(face?1.:0., vR.x, vR.y, 0.); }`;
// ------------------------------------------------------------------ sprites → G-buffer
SH.spriteV =
  COMMON +
  CLIP +
  STOREY +
  PROJ +
  `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 iPos; layout(location=2) in vec4 iRect; layout(location=3) in vec2 iOff; layout(location=4) in vec4 iCol; layout(location=5) in vec4 iP; layout(location=6) in vec2 iS;
uniform float uTime,uWind,uLow;
out vec2 vUV; flat out vec4 vCol; flat out vec4 vP; flat out vec2 vR; out vec2 vDZ; flat out float vSky; flat out float vLast;
void main(){ ivec2 tl=ivec2(floor(iPos.xy)); vec3 c=clipAt(tl); int bt=bitsAt(tl); if(iPos.z<uLow||iPos.z>c.x+.1||c.y<.5||(bt&2)!=0||((bt&4)!=0&&iPos.z<floorAt(tl)-.8)){ gl_Position=vec4(2,2,2,1); return; }
  vLast=lastRow(iPos,uWave)*16.; float flip=mod(floor(iP.y),2.), flr=mod(floor(iP.y/2.),2.); vec2 sz=iRect.zw; vec2 l=iOff+aQ*sz*iS;
  float sway=iP.z/255.; if(sway>0.){ float gu=gust(iPos.xy,uTime); l.x+=floor((sin(uTime*1.7+iPos.x*1.3+iPos.y*.7)*(.75+.5*gu)+gu*1.5)*sway*3.2*(1.-aQ.y)*uWind+.5); }
  float X=floor(iPos.x*16.+.5)+l.x, S=floor((iPos.y-iPos.z)*16.+.5)+l.y;
  float D=(iPos.y+iPos.z)*16.+(flr>.5?l.y+.9:-l.y+5.); if(mod(floor(iP.y/4.),2.)>.5) D+=26.;
  vUV=iRect.xy+vec2(flip>.5?1.-aQ.x:aQ.x,aQ.y)*sz; vCol=iCol/255.; vP=iP; vR=vec2(c.y,iP.w/255.); vDZ=vec2(D,iPos.z*16.-l.y); vSky=iP.w/255.;
  gl_Position=proj(X,S,D); }`;
SH.spriteF =
  COMMON +
  HOLE +
  `
in vec2 vUV; flat in vec4 vCol; flat in vec4 vP; flat in vec2 vR; in vec2 vDZ; flat in float vSky; flat in float vLast; uniform vec2 uCam,uView;
uniform sampler2D uAtlas; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ vec4 t=texelFetch(uAtlas,ivec2(vUV),0); if(t.a<.4||uView.y-gl_FragCoord.y+uCam.y>vLast) discard; if(vCol.a<.995){ ivec2 q=ivec2(gl_FragCoord.xy); if((mod(floor(vP.y/64.),2.)>.5?(float((q.y*3)&7)+.5)/8.:bayer(q))>vCol.a) discard; }
  if(mod(floor(vP.y/8.),2.)<.5 && holed(vDZ.x,vDZ.y)) discard;
  float em=t.a>.99?0.:(t.a>.97?1.:.5); float fl=vP.x/255.; if(mod(floor(vP.y/64.),2.)<.5) fl*=smoothstep(.10,.20,max(t.r,max(t.g,t.b))); vec3 a=t.rgb*(em>.2?vec3(1.):vCol.rgb*2.); if(em>.2) a*=clamp(vCol.rgb*2.,0.,1.); a=mix(a,mod(floor(vP.y/64.),2.)>.5?vCol.rgb*2.:vec3(1.,.92,.94),fl); em=max(em,fl*(mod(floor(vP.y/64.),2.)>.5?1.:.75));
  float flr=mod(floor(vP.y/2.),2.); o0=vec4(a,em); o1=vec4(flr>.5?0.:.5,vSky,vR.x,mod(floor(vP.y/32.),2.)>.5?.5:0.); }`;
// ------------------------------------------------------------------ sun shadow map (u=x+z*KX, v=y-z*KY, depth=z)
const SUN = `uniform vec4 uSm; uniform vec2 uSunK; vec4 sproj(vec3 p){ vec2 q=vec2(p.x-uSunK.x*p.z,p.y-uSunK.y*p.z)*16.; return vec4((q-uSm.xy)/uSm.zw*2.-1.,1.-2.*(p.z+44.)/88.,1.); }`;
SH.shadowV = COMMON + SUN + `layout(location=0) in vec3 aPos; void main(){ gl_Position=sproj(aPos); }`;
SH.shadowF = COMMON + `void main(){}`;
SH.shadowSprV =
  COMMON +
  SUN +
  `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 iPos; layout(location=2) in vec4 iRect; layout(location=3) in vec2 iOff; layout(location=4) in vec4 iCol; layout(location=5) in vec4 iP; layout(location=6) in vec2 iS;
out vec2 vUV; flat out float vA; void main(){ float fb=floor(iP.y); if(mod(floor(fb/2.),2.)>.5||mod(floor(fb/16.),2.)>.5){ gl_Position=vec4(2,2,2,1); return; }
  vec2 l=iOff+aQ*iRect.zw*iS; vec2 ax=normalize(vec2(uSunK.y,-uSunK.x)); vUV=iRect.xy+vec2(mod(fb,2.)>.5?1.-aQ.x:aQ.x,aQ.y)*iRect.zw; vA=iCol.a/255.;
  gl_Position=sproj(vec3(iPos.xy+ax*l.x/16.,iPos.z-l.y/16.)); }`;
SH.shadowSprF =
  COMMON +
  `in vec2 vUV; flat in float vA; uniform sampler2D uAtlas; void main(){ if(texelFetch(uAtlas,ivec2(vUV),0).a<.4||vA<.5) discard; }`;
// ------------------------------------------------------------------ lighting
SH.quadV = `#version 300 es
precision highp float; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
SH.lightF =
  COMMON +
  `
uniform sampler2D uG0,uG1,uDepth,uShadow,uClipA; uniform vec2 uCam,uView; uniform vec4 uSm; uniform vec2 uSunK; uniform float uTime,uPZ,uPY,uSunI,uDark,uBgMix,uBelow,uDeep; uniform vec3 uSunC,uAmb,uAmbLo,uFog,uBg0,uBg1,uVoid; uniform vec2 uFogR;
uniform int uN; uniform vec4 uL[28]; uniform vec4 uLC[28]; uniform float uLampSh,uCloud,uMist; uniform vec4 uWave; uniform vec2 uBgW; uniform ivec2 uMapWH; uniform vec2 uGround; uniform vec4 uSplit; uniform vec2 uSplitK; // the split under the bridge: where it is, how far the mist in it has parted, how full of mist it stands
// a sea of clouds: rows of puffs, every row covers the feet of the one behind it. returns colour, a = how far the nearest crest stands out
vec2 crest(float r,float x,float dy){ float W=104.,xx=x+h21(vec2(r,1.7))*W*5.+uTime*(1.4+2.6*h21(vec2(r,2.9))),b=5.+3.4*sin(xx*.043+r*5.)+1.7*sin(xx*.117+r*3.),n=0.; for(int k=-1;k<=1;k++){ float i=floor(xx/W)+float(k),s=h21(vec2(i,r*7.31+.5)),R=W*(.30+.44*s),d=(xx-(i+.5+(h21(vec2(i,r+.37))-.5)*.7)*W)/R; if(abs(d)<1.){ float h=sqrt(1.-d*d)*R*(.16+.50*s*s); if(h>b){ b=h; n=d; } } }
  float w=27.,c=b,g=b-dy; if(g>-14.&&g<17.) for(int k=-1;k<=1;k++){ float i=floor(xx/w)+float(k),s=h21(vec2(i,r*3.77+.2)),R=w*(.40+.36*s),d=(xx-(i+.5+(s-.5)*.5)*w)/R; if(abs(d)<1.){ float h=b*.80+sqrt(1.-d*d)*R*min(.62,b*.05); if(h>c){ c=h; n=mix(n,d,.5*(1.-smoothstep(5.,17.,g))); } } } return vec2(c,n); }
vec4 sea(vec2 q){ float H=33.,r0=floor(q.y/H),L=vn(q*vec2(.0055,.0085)+uTime*.012); for(int j=2;j>=-1;j--){ float r=r0+float(j),dy=r*H-q.y; if(dy>54.) continue; vec2 c=crest(r,q.x,dy); float t=c.x-dy; if(t<0.) continue; float v=.98-t/(H*1.55)-c.y*.22+(vn(q*vec2(.035,.075)+r*3.)-.5)*.30+(L-.5)*.75; v=floor(clamp(v,0.,1.)*6.)/6.; vec3 k=v>.8?vec3(1.12,.80,.62):v>.62?vec3(1.02,.66,.53):v>.45?vec3(.88,.52,.50):v>.28?vec3(.70,.42,.51):v>.12?vec3(.56,.35,.52):vec3(.46,.30,.50); if(t<1.5&&c.x>10.&&v>.4) k=k*1.12+vec3(.10,.10,.06); return vec4(k,c.x/40.); } return vec4(.46,.30,.50,0.); }
vec3 mistC(vec3 k){ return mix(vec3(.135,.140,.345),vec3(.43,.36,.60),smoothstep(.40,.88,(k.r+k.g+k.b)*.333)); } // the same puffs in evening blue: mist that fills the gorge under the aqueduct
out vec4 o;
float sunSh(vec3 P){ vec2 q=vec2(P.x-uSunK.x*P.z,P.y-uSunK.y*P.z)-uSm.xy; ivec2 i=ivec2(floor(q)); if(i.x<0||i.y<0||i.x>=int(uSm.z)||i.y>=int(uSm.w)) return 1.; float z=(1.-texelFetch(uShadow,i,0).r)*88.-44.; return z>P.z/16.+.14?0.:1.; }
// lamp visibility: walk the tile grid from the lit point to the lamp
float lampVis(vec3 a,vec3 b){ vec2 d=b.xy-a.xy; float L=length(d); if(L<.3) return 1.; vec2 r=d/L; vec2 t=floor(a.xy),s=sign(r),inv=1./max(abs(r),vec2(1e-4)); vec2 m=(s*(t-a.xy)+s*.5+.5)*inv; float cur=0.;
  for(int i=0;i<16;i++){ if(m.x<m.y){ cur=m.x; m.x+=inv.x; t.x+=s.x; } else { cur=m.y; m.y+=inv.y; t.y+=s.y; } if(cur>=L-.02) break; float top=(texelFetch(uClipA,ivec2(t),0).a*255.-128.)/4.; float z=mix(a.z,b.z,cur/L); if(top>max(z,b.z-.4)+.35) return 0.; } return 1.; }
vec3 abyss(float X,float S,float by){ vec2 q=vec2(X*.6,S*.6-uCam.y*.25); float g=clamp((gl_FragCoord.y/uView.y),0.,1.); vec3 c=mix(uBg1,uBg0,g);
  float n=vn(vec2(q.x*.012+uTime*.018,q.y*.05))*.6+vn(vec2(q.x*.03-uTime*.03,q.y*.11))*.4; float b=floor((n+by*.07)*7.)/7.; c=mix(c,uFog,smoothstep(.4,.8,b)*.75); if(uCloud>.01) c=mix(c,sea(vec2(X-uCam.x*.35,S-uCam.y*.35)).rgb,uCloud); if(uMist>.01) c=mix(c,mistC(sea(vec2(X-uCam.x*.25,S-uCam.y*.25)).rgb),uMist); return c; }
// what lies around a cut-open room: beds of earth with stones in them (uGround.x) or the night air around the tower (uGround.y)
vec3 voidC(vec2 q){ if(uBgMix<.01) return uVoid; float near=1.-smoothstep(30.,330.,length((q-vec2(uL[0].x,uL[0].y-uL[0].z)*16.)*vec2(1.,.8))); vec3 c=uVoid;
  if(uGround.x>.01){ float w=vn(q*vec2(.008,.013))*44.+vn(q*vec2(.05,.05)+7.)*4.; float b=(q.y+w)/21., i=floor(b), f=fract(b), h=h21(vec2(i,3.7)); float t=h<.36?.5:h<.7?1.:1.6; if(f<.05) t*=h>.5?1.7:.4;
    vec2 g=vec2((q.x+h*97.)/38.,b); float s=h21(vec2(floor(g.x),i)+.5), r=.10+.19*fract(s*7.3); vec2 e=vec2(fract(g.x)-.5-(s-.5)*.45,(f-.52)*.56); float d=length(e); if(s>.58&&d<r) t=e.y<-r*.45?3.1:e.x>r*.4?1.5:2.2; else if(s>.58&&d<r+.025) t=.25;
    c+=vec3(.017,.012,.028)*t*(.35+1.1*near)*uGround.x; }
  if(uGround.y>.01){ vec2 p=vec2(q.x-uCam.x*.7+uTime*6.,q.y-uCam.y*.7); float n=vn(p*vec2(.011,.030))*.6+vn(p*vec2(.030,.085)+5.)*.4; float k=floor(smoothstep(.36,.74,n)*4.+bayer(ivec2(gl_FragCoord.xy))*.25)/4.; c+=(vec3(.022,.014,.040)+vec3(.060,.026,.050)*k)*uGround.y*(.55+.45*near); }
  return c; }
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); float dep=texelFetch(uDepth,px,0).r; float S=uView.y-gl_FragCoord.y+uCam.y, X=gl_FragCoord.x+uCam.x; float by=bayer(px);
  if(dep>=.99999){ float bw=distance(vec2(X,S)/16.+vec2(0.,uPZ),uWave.xy)<uWave.z+(uBgW.x>uBgW.y?11.:-2.5)?uBgW.x:uBgW.y; /* what stood high above here is already gone when the wave is still some tiles off: no blue sky in its place */ o=vec4(bw>.5?voidC(vec2(X,S)):abyss(X,S,by),1.); return; } // the abyss below the city
  float D=(1.-dep)*DRANGE+DMIN; vec3 P=vec3(X,(S+D)*.5,(D-S)*.5); vec4 g0=texelFetch(uG0,px,0),g1=texelFetch(uG1,px,0);
  float face=g1.r; float sky=g1.g, rev=g1.b; vec3 T=P/16.;
  float below=clamp((uPZ-T.z)/14.,0.,1.); float deep=smoothstep(-13.,-3.,T.z);
  float sh=uSunI>.01?sunSh(P):0.; if(sh>0.&&uBgMix<.5){ float cs=vn(P.xy*vec2(.0045,.006)+uTime*vec2(.016,.007))*.7+vn(P.xy*vec2(.012,.016)+uTime*vec2(.03,.012)+5.)*.3; sh*=mix(1.,.58,floor(smoothstep(.50,.66,cs+by*.02)*4.+.5)/4.); } float ndl=face>.75?.62:face>.25?.9:1.; float sunk=sh*ndl*uSunI*mix(.38,1.,deep);
  vec3 L=mix(uAmbLo,uAmb,sky)*(face>.75?.86:1.)+uSunC*sunk;
  for(int i=0;i<uN;i++){ vec3 d=uL[i].xyz-T; if(face>.25&&face<.75) d.y*=.55; float r=uL[i].w, l=length(d); if(l>=r) continue; float a=1.-l/r; a=a*a*(1.+.6*a); if(face>.25&&face<.75) a=min(a,.62); float nd=face>.75?clamp(d.y/l*.75+.45,0.,1.):face>.25?.95:clamp(d.z/l*.6+.62,0.,1.); a*=nd;
    if(i==0&&uLampSh>.5&&a>.004){ a*=mix(1.,lampVis(vec3(T.xy+(face>.75?vec2(0.,.06):face>.25?vec2(0.,.3):vec2(0.)),T.z+.05),uL[0].xyz),uLampSh-.5+.5); }
    a=floor(a*22.+by)/22.; L+=uLC[i].rgb*a; }
  if(g1.a>.3&&g1.a<.7){ float lm=dot(L,vec3(.32,.42,.26)); L=mix(L,vec3(lm*1.04),.5); float hot=max(L.r,max(L.g,L.b)); L*=1./(1.+.5*max(0.,hot-1.08)); } vec3 c=g0.rgb*L; c=mix(c,g0.rgb*(1.25+.35*L),g0.a);
  if(g1.a>.9&&face<.25){ c=g0.rgb*mix(.75,1.1,rev); if(g0.b<.2&&uGround.x+uGround.y>.01) c=mix(c,voidC(vec2(X,S))*1.35,.85*uBgMix); } // the cut itself is earth too: on the well lift the beds slide past
  float mist=vn(vec2(P.x*.018+uTime*.05,P.y*.03-uTime*.02))*.5+vn(vec2(P.x*.05-uTime*.08,P.y*.07))*.25; float f=smoothstep(uFogR.x,uFogR.y,uPZ-T.z+mist*3.-1.), mm=uMist, op=0., pl=0., mc=0.; if(uSplitK.x+uSplitK.y>.01){ vec2 e=smoothstep(uSplit.xy-vec2(.5,.9),uSplit.xy+vec2(.3,-.1),T.xy)*(1.-smoothstep(uSplit.zw-vec2(.2,.4),uSplit.zw+vec2(.6,2.),T.xy)); float b=e.x*e.y, r=length((T.xy-(uSplit.xy+uSplit.zw)*.5)/(uSplit.zw-uSplit.xy))*1.5+mist*.6-.22; op=b*smoothstep(-.14,.14,uSplitK.x*1.9-r); pl=b*smoothstep(-.05,.6,-T.z)*uSplitK.y; f=max(f*(1.-op),pl); mm=max(mm*(1.-op),pl); } f=floor(f*24.+by)/24.; vec3 fc=uFog*(.82+.3*mist); if(uCloud>.01&&f>.01){ vec4 q=sea(vec2(X-uCam.x*.35,S-uCam.y*.35)); fc=mix(fc,q.rgb,uCloud); f=mix(f,smoothstep(.30,.42,f+q.a*.35),uCloud); } if(mm>.01&&f>.55){ vec4 q=sea(vec2(X-uCam.x*.25,S-uCam.y*.25)); float m=smoothstep(.80,.92,f+q.a*.18)*mm; mc=m; fc=mix(fc,mistC(q.rgb),m); f=mix(f,1.,m); } c=mix(c,fc,clamp(f,0.,1.)*mix(.86,1.,max(uCloud,pl*.9))*(1.-g0.a*.5*(1.-max(pl,mc))));
  c*=1.-uBelow*(1.-op)*smoothstep(.8,6.5,uPZ-T.z)*(1.-g0.a*.6); 
  // below the canyon floor every cliff dissolves into the void
  if(uBgMix<.5&&T.z<-12.6+uDeep){ float ab=smoothstep(-12.7,-18.5,T.z-uDeep-mist*1.6); ab=floor(ab*10.+by*.95)/10.; c=mix(c,abyss(X,S,by),clamp(ab,0.,1.)); }
  // what is higher than you is dimmed, and what is higher AND nearer to the viewer is foreground: it goes dark and loses colour, so it cannot be mistaken for ground at your own level
  float up=smoothstep(2.4,8.,T.z-uPZ), fg=smoothstep(1.7,3.4,T.z-uPZ)*smoothstep(.9,3.2,T.y-uPY)*(1.-smoothstep(12.,18.,T.y-uPY)*.4); float out1=(1.-uBgMix)*(1.-g0.a*.85); c=mix(c,vec3(dot(c,vec3(.3,.45,.25)))*vec3(.86,.84,1.2),fg*.45*out1); c*=mix(vec3(1.),vec3(.62,.58,.76),up*(1.-fg)*out1)*mix(vec3(1.),vec3(.46,.44,.58),fg*out1); float rv=floor(rev*8.+by*.8)/8.; if(rv<.99) c=mix(voidC(vec2(X,S)),c,clamp(rv,0.,1.));
  o=vec4(c,1.); }`;
// ------------------------------------------------------------------ water
SH.waterV =
  COMMON +
  CLIP +
  STOREY +
  PROJ +
  `
layout(location=0) in vec2 aPos; layout(location=1) in vec4 aA; layout(location=2) in vec4 aF; uniform float uWZ[8]; uniform float uWOn[8]; uniform float uLow;
flat out vec4 vF; out vec2 vW; flat out vec4 vA; flat out vec2 vR; void main(){ int i=int(aA.x); float z=uWZ[i]; vec3 c=clipAt(ivec2(int(aA.y),int(aA.z))); if(z<uLow||z>c.x-.05||uWOn[i]<.5||c.y<.05||aA.z-z>lastRow(vec3(aA.yz,z),uWave)||(bitsAt(ivec2(int(aA.y),int(aA.z)))&6)!=0){ gl_Position=vec4(2,2,2,1); return; } vW=aPos; vF=aF; vA=vec4(aA.x,aA.w,z,0.); vR=vec2(c.y*c.y*c.y,0.); gl_Position=proj(aPos.x*16.,(aPos.y-z)*16.,(aPos.y+z)*16.+.2); }`;
SH.waterF =
  COMMON +
  `
in vec2 vW; flat in vec4 vF; flat in vec4 vA; flat in vec2 vR; uniform float uTime,uPZ,uSunI; uniform vec3 uWCol[8]; uniform vec3 uAmb,uSunC,uVoid; uniform int uN; uniform vec4 uL[28]; uniform vec4 uLC[28]; uniform sampler2D uShadow; uniform vec4 uSm; uniform vec2 uSunK; uniform vec2 uFogR,uSplitK; uniform float uMist; uniform vec4 uSplit; out vec4 o;
void main(){ int id=int(vA.x); vec2 p=floor(vW*16.); int e=int(vA.y); ivec2 l=ivec2(p)&15; float z=vA.z; float t=floor(uTime*8.)/8.;
  vec3 b=uWCol[id]; float n=vn(vec2(p.x*.045+t*.12,p.y*.09)), m=vn(vec2(p.x*.06-t*.16+7.,p.y*.14+t*.05)); float w=abs(n-m); vec3 c=b; float a=.74; if(w<.035){ c=b*1.9+.08; a=.85; } else if(w<.075) c=b*1.35+.02; if(n*m>.42) c=b*.8;
  float tw=h21(vec2(floor(p.x/2.),floor(p.y))+floor(t*.5)*17.); if(tw>.9965){ c=vec3(.9,1.,1.); a=1.; }
  bool wetSand=false; if(id<2){ vec2 k=fract((p+.5)/16.); float f=mix(mix(vF.x,vF.y,k.x),mix(vF.w,vF.z,k.x),k.y); f+=(vn(p*.075)-.5)*.2+(vn(p*.21+9.)-.5)*.09; float fl=.5+.012*sin(t*1.8+p.x*.05); if(f<fl-.085+.02*bayer(ivec2(p))) discard; if(f<fl){ wetSand=true; c=vec3(.035,.06,.10); a=.42; } else if(f<fl+.022){ c=vec3(.80,1.,.96); a=.92; } else if(f<fl+.05) c=b*1.6+.05; else if(f<fl+.12) c*=1.12; }
  float fo=min(min((e&8)!=0?float(l.x):99.,(e&2)!=0?float(15-l.x):99.),min((e&1)!=0?float(l.y):99.,(e&4)!=0?float(15-l.y):99.)); float fw=1.6+1.4*sin(t*1.8+p.x*.21+p.y*.17); if(fo<fw){ c=mix(c,vec3(.75,.95,.95),.75); a=.95; } else if(fo<fw+2.) c=b*1.5+.04;
  vec3 P=vec3(p,z*16.); vec2 q=vec2(P.x-uSunK.x*P.z,P.y-uSunK.y*P.z)-uSm.xy; ivec2 i2=ivec2(floor(q)); float sh=1.; if(i2.x>=0&&i2.y>=0&&i2.x<int(uSm.z)&&i2.y<int(uSm.w)) sh=(1.-texelFetch(uShadow,i2,0).r)*88.-44.>z+.14?0.:1.;
  vec3 L=uAmb*1.05+uSunC*sh*uSunI*mix(.4,1.,smoothstep(-13.,-3.,z))*.8; vec3 R=vec3(0.); float br=vn(vec2(p.x*.09+t*.3,p.y*.55-t*.5)), sw=(n-m)*1.1;
  for(int i=0;i<uN;i++){ vec3 d=uL[i].xyz-vec3(vW,z); float r=uL[i].w,k=length(d); if(k<r){ float q=1.-k/r; L+=uLC[i].rgb*floor(q*q*8.+bayer(ivec2(gl_FragCoord.xy)))/8.; }
    float h=d.z; if(h>.15&&h<8.){ float dy=(vW.y-uL[i].y-h)/(.9+h*.62), dx=abs(d.x+sw)/(.20+.10*h+.10*max(dy,0.)); if(dx<1.&&abs(dy)<1.){ float s=(1.-dy*dy)*(1.-dx*dx); s=floor(clamp(s*1.25-(br-.42)*1.7,0.,1.)*4.+.4)/4.; R+=uLC[i].rgb*s; } } } // every light stands on its head in the water, broken by the waves
  if(wetSand){ L=vec3(1.); R=vec3(0.); } o=vec4(mix(uVoid,c*L,vR.x)*a+R*vR.x*vec3(.78,.66,.62),a); if(uMist>.01){ /* the mist lies over the river too */ float ms=vn(vec2(P.x*.018+uTime*.05,P.y*.03-uTime*.02))*.5+vn(vec2(P.x*.05-uTime*.08,P.y*.07))*.25, f=smoothstep(uFogR.x,uFogR.y,uPZ-z+ms*3.-1.); if(uSplitK.x>.01){ vec2 e2=smoothstep(uSplit.xy-1.,uSplit.xy,vW)*(1.-smoothstep(uSplit.zw+vec2(1.5,2.),uSplit.zw+vec2(4.,6.),vW)); f*=1.-uSplitK.x*e2.x*e2.y; } o*=1.-uMist*smoothstep(.5,.86,f); } }`;
// ------------------------------------------------------------------ procedural effects
SH.fxV =
  COMMON +
  CLIP +
  STOREY +
  PROJ +
  `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 iPos; layout(location=2) in vec2 iSz; layout(location=3) in vec4 iCol; layout(location=4) in vec4 iA; layout(location=5) in vec4 iT;
out vec2 vL; flat out vec4 vCol; flat out vec4 vA; flat out vec4 vT; flat out vec2 vHalf; uniform float uPZ,uCloud;
uniform float uLow; void main(){ vec3 c=clipAt(ivec2(floor(iPos.xy))); if(iPos.z<uLow||(uCloud>.5&&iPos.z<uPZ-5.5)||iPos.z>c.x+.3||c.y<.05||iPos.y-iPos.z>lastRow(iPos,uWave)){ gl_Position=vec4(2,2,2,1); return; } vec2 l=(aQ*2.-1.)*iSz; vec2 ctr=vec2(floor(iPos.x*16.+.5),floor((iPos.y-iPos.z)*16.+.5)); if(iT.x<.5){ l=aQ*iSz*2.-floor(iSz); }
  vT=iT; vL=l; if(iT.x>13.5){ vL=l+(iPos.xy-iT.zw)*16.; vT=vec4(iT.x-10.,1.,1.4,.12); } /* one tile of a marked area: zw is the middle of the whole */ vHalf=iSz; vCol=iCol/255.; vCol.a*=smoothstep(.05,.7,c.y); vA=iA; float D=(iPos.y+iPos.z)*16.+(iT.y>.5?l.y:(iT.y<-.5?0.:-l.y))+vT.z; gl_Position=proj(ctr.x+l.x,ctr.y+l.y,D); }`;
SH.fxF =
  COMMON +
  `
in vec2 vL; flat in vec4 vCol; flat in vec4 vA; flat in vec4 vT; flat in vec2 vHalf; uniform float uTime; out vec4 o;
float ad(float a,float b){ float d=mod(a-b+3.14159265,6.2831853)-3.14159265; return d; }
void main(){ int ty=int(vT.x); vec2 p=floor(vL)+.5; float add=vT.w; vec4 c=vCol; float by=bayer(ivec2(gl_FragCoord.xy));
  if(ty==0){ }
  else if(ty==1){ float d=length(p/vHalf); if(d>=1.) discard; float a=(1.-d); a=a*a; a=floor(a*7.+by)/7.; c.a*=a; }
  else if(ty==2){ // slash: A=(head angle, sweep(signed), life 0..1, inner ratio)
    float r=length(p), R=vHalf.x; float th=atan(p.y,p.x); float sw=vA.y; float d=ad(vA.x,th)*sign(sw); float k=d/abs(sw); if(k<0.||k>1.||r>R) discard; float wid=(1.-vA.w)*(1.-k*k)*(1.-vA.z*.55); float r1=R*(1.-.05*k), r0=R*(1.-wid); if(r<r0||r>r1) discard; float e=(r-r0)/max(r1-r0,.01); float fade=1.-k*.9-vA.z*1.1, st=h21(vec2(floor(r*.6),floor(R)+3.)); if(fade<st*.8-.06+(by-.5)*.1) discard; float core=step(.40+k*.35,e); c.rgb=mix(c.rgb*(1.05-.55*k),vec3(1.95,2.05,2.05),core*step(k,.86)); if(e<.17) c.rgb=vec3(.07,.06,.20); } // the tail frays into strokes along the cut, not into a screen of dots
  else if(ty==3){ float r=length(p); float R=vA.x, w=vA.y; if(r>R||r<R-w) discard; if(vA.z>0.){ float th=atan(p.y,p.x); if(fract((th/6.2831853+vA.w)*vA.z)>.5) discard; } else if(vA.z<0.&&abs(ad(atan(p.y,p.x),vA.w))<-vA.z) discard; }
  else if(ty==4){ // telegraph disc: A=(radius, fill 0..1, -, -)
    float r=length(p), R=vA.x; if(r>R) discard; float edge=step(R-1.3,r); float fill=step(r,R*vA.y); int hx=int(p.x+p.y+400.+uTime*14.)&7; float a=edge>.5?1.:fill>.5?.62:(hx<2?.55:.42); if(edge<.5&&fill<.5&&hx>1) c.rgb=vec3(.16,.02,.14); c.a*=a; }
  else if(ty==5){ // cone/arc telegraph: A=(angle, half width, radius, fill)
    float r=length(p), R=vA.z; float d=abs(ad(atan(p.y,p.x),vA.x)); if(r>R||d>vA.y) discard; float edge=max(step(R-1.4,r),step(vA.y-1.3/max(r,1.),d)); float fill=step(r,R*vA.w); int hx=int(p.x+p.y+400.+uTime*14.)&7; if(edge<.5&&fill<.5&&hx>1) c.rgb=vec3(.16,.02,.14); c.a*=edge>.5?1.:fill>.5?.62:(hx<2?.55:.42); }
  else if(ty==6){ // box telegraph along a direction: A=(angle, length, half width, fill)
    float cs=cos(vA.x),sn=sin(vA.x); vec2 q=vec2(p.x*cs+p.y*sn,-p.x*sn+p.y*cs); if(q.x<0.||q.x>vA.y||abs(q.y)>vA.z) discard; float edge=step(vA.z-1.2,abs(q.y)); float fill=step(q.x,vA.y*vA.w); int hx=int(q.x-uTime*30.+4000.)&7; if(edge<.5&&fill<.5&&hx>1) c.rgb=vec3(.16,.02,.14); c.a*=edge>.5?1.:fill>.5?.62:(hx<2?.55:.42); }
  else if(ty==7){ // light shaft
    vec2 q=p/vHalf; q.x=(q.x-vA.x*q.y)/(1.-abs(vA.x)); if(abs(q.x)>1.) discard; float a=min(1.,(1.-abs(q.x))*2.4)*(.55-.45*q.y); a*=.8+.2*sin((p.x-vA.x*p.y*vHalf.x/vHalf.y)*.55+uTime*.5); a=floor(a*6.+by)/6.; c.a*=max(a,0.); }
  else if(ty==8){ // puff
    vec2 q=p/vHalf; float d=length(q); float n=vn(p*.16+vA.xy); if(d+n*.55>vA.z) discard; c.a*=vA.w; if(d+n*.55>vA.z-.16) c.rgb*=.86; }
  else if(ty==9){ // falling water: A=(scroll seed)
    float n=vn(vec2(floor(p.x)*.31+vA.x,p.y*.035-uTime*2.2)); float m=vn(vec2(floor(p.x)*.7+vA.x+9.,p.y*.08-uTime*3.6)); float a=.42+.3*step(.55,n); if(m>.68){ c.rgb=vec3(.86,1.,1.); a=.9; } if(abs(p.x)>vHalf.x-1.5-2.*n) a*=.4; c.a*=a; }
  else if(ty==10){ // star spark
    float d=min(abs(p.x)*vA.x+abs(p.y),abs(p.x)+abs(p.y)*vA.x); if(d>vHalf.x) discard; c.rgb=mix(vec3(1.),c.rgb,smoothstep(.0,vHalf.x,d*1.2)); }
  else if(ty==11){ // fog wall
    vec2 q=p/vHalf; float sw=sin(uTime*.7+p.y*.09)*1.6; float n=vn(vec2((p.x+sw)*.13,p.y*.045+uTime*.55))*.55+vn(vec2((p.x-sw)*.3+7.,p.y*.09+uTime*1.1))*.45;
    float side=1.-smoothstep(.45,1.,abs(q.x)+(n-.5)*.35), top=smoothstep(-1.,-.15,q.y+(n-.5)*.7), core=1.-smoothstep(.0,.9,abs(q.x)); float a=side*top*(.45+.75*smoothstep(.3,.8,n)+.25*core); a=floor(clamp(a,0.,1.)*7.+by)/7.;
    c.rgb=mix(vec3(.86,.50,.62),c.rgb,clamp(core*.7+n*.6,0.,1.)); c.a*=a; }
  if(c.a<.01) discard; o=vec4(c.rgb*c.a,c.a*(1.-add)); }`;
// ------------------------------------------------------------------ bloom + final
SH.brightF =
  COMMON +
  `uniform sampler2D uT,uG0; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy)*2; vec3 s=vec3(0.); for(int j=0;j<2;j++)for(int i=0;i<2;i++){ ivec2 q=p+ivec2(i,j); vec3 c=texelFetch(uT,q,0).rgb; float e=texelFetch(uG0,q,0).a; float l=max(c.r,max(c.g,c.b)); s+=c*max(smoothstep(1.3,2.2,l),e*.55); } o=vec4(s*.25,1.); }`;
SH.blurF =
  COMMON +
  `uniform sampler2D uT; uniform vec2 uDir,uTx; uniform vec2 uMax; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*uTx; vec3 c=vec3(0.); float w[5]=float[5](.227,.194,.121,.054,.016); for(int i=-4;i<=4;i++){ c+=texture(uT,min(u+uDir*float(i),uMax)).rgb*w[abs(i)]; } o=vec4(c,1.); }`;
SH.downF =
  COMMON +
  `uniform sampler2D uT; uniform vec2 uTx,uMax; out vec4 o; void main(){ o=texture(uT,min(gl_FragCoord.xy*uTx,uMax)); }`;
SH.finalF =
  COMMON +
  `
uniform sampler2D uT,uB1,uB2,uB3; uniform vec2 uOut,uView,uFull; uniform float uTime,uBloom,uDesat,uVig,uFade,uAb,uGradK,uWhite,uLum; uniform vec3 uGrad0,uGrad1,uShT,uHiT,uFlash,uFadeC; uniform float uFlashK,uDead; out vec4 o;
vec3 tx(ivec2 i){ return texelFetch(uT,clamp(i,ivec2(0),ivec2(uView)-1),0).rgb; }
vec3 smp(vec2 g){ float s=uOut.x/uView.x; vec2 b=floor(g),f=clamp((g-b-.5)*s+.5,0.,1.); vec2 e=g-b; vec2 q=b-.5+.5; ivec2 i=ivec2(b); vec2 k=clamp((e-1.)*s+1.,0.,1.)*.5+clamp(e*s,0.,1.)*.5-.5; vec3 c=tx(i); if(k.x>.001) c=mix(c,tx(i+ivec2(1,0)),k.x); else if(k.x<-.001) c=mix(c,tx(i-ivec2(1,0)),-k.x); vec3 d=c; if(abs(k.y)>.001){ int o=k.y>0.?1:-1; d=tx(i+ivec2(0,o)); if(k.x>.001) d=mix(d,tx(i+ivec2(1,o)),k.x); else if(k.x<-.001) d=mix(d,tx(i+ivec2(-1,o)),-k.x); c=mix(c,d,abs(k.y)); } vec2 u=(vec2(i)+.5)/uFull; c+=(texture(uB1,u).rgb*.55+texture(uB2,u).rgb*.5+texture(uB3,u).rgb*.45)*uBloom; return c; }
void main(){ vec2 n=gl_FragCoord.xy/uOut; vec2 g=n*uView; vec3 c=smp(g); if(uAb>.01){ vec2 d=(n-.5)*uAb*6.; c.r=smp(g+d).r; c.b=smp(g-d).b; }
  float m=max(c.r,max(c.g,c.b)); c=mix(c,c/m*(1.-exp(-m*1.18)),smoothstep(.55,1.05,m)*step(.001,m)); float l=dot(c,vec3(.3,.55,.15));
  c+=uShT*(1.-smoothstep(0.,.5,l))*.5; c*=mix(vec3(1.),uHiT,smoothstep(.3,.9,l));
  vec3 gr=mix(uGrad1,uGrad0,n.y); vec3 ov=mix(2.*c*gr,1.-2.*(1.-c)*(1.-gr),step(.5,c)); c=mix(c,ov,uGradK);
  float v=length((n-.5)*vec2(1.05,1.))*1.35; c*=max(0.,1.-uVig*smoothstep(.45-.35*uDead,1.05-.25*uDead,v));
  l=dot(c,vec3(.3,.55,.15)); float q=1.-c.b/max(c.r,.01), amber=uDead*max(smoothstep(.5,.6,c.g/max(c.r,.01))*smoothstep(.36,.5,q)*smoothstep(.2,.35,c.r),smoothstep(.74,.86,c.r)*smoothstep(.06,.16,q)); c=mix(c,vec3(l)*vec3(.9,.88,1.05)*(1.-.30*uDead),uDesat*(1.-amber)); /* when the lamplighter falls only fire keeps its colour */ c=pow(max(c,0.),vec3(1./uLum)); c=mix(c,uFlash,uFlashK); c=mix(c,vec3(1.),uWhite); c=mix(c,uFadeC,uFade); o=vec4(c,1.); }`;
