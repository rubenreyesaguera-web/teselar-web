// Los programas de la tarjeta grafica: la corteza (m), los puntos (p) y las fibras (f). v es el de vertices y f, el de color.
const COM = `precision highp float;uniform vec2 uR,uC;uniform float uS,uT,uE,uD;uniform vec4 uG;uniform vec3 uA,uB;
vec3 gira(vec3 p){p=vec3(p.x*uG.x+p.z*uG.y,p.y,-p.x*uG.y+p.z*uG.x);return vec3(p.x,p.y*uG.z-p.z*uG.w,p.y*uG.w+p.z*uG.z);}
vec4 pon(vec3 p){float k=3.6/(3.6-p.z);vec2 s=uC+vec2(p.x,-p.y)*k*uS;return vec4(s.x/uR.x*2.-1.,1.-s.y/uR.y*2.,-p.z*.4,1.);}
`;
export const SH = {
  mv:
    COM +
    `attribute vec3 p,n,r1,r2;attribute float g;varying vec3 vn,vp;varying vec4 va;void main(){vp=gira(p);vn=gira(n);gl_Position=pon(vp);
 va=vec4(g,clamp(dot(smoothstep(vec3(0.),vec3(.8),r1)*uA,vec3(1.))+dot(smoothstep(vec3(0.),vec3(.8),r2)*uB,vec3(1.)),0.,1.),p.x,0.);}`,
  mf: `precision highp float;uniform float uE;varying vec3 vn,vp;varying vec4 va;void main(){vec3 n=normalize(vn);vec3 o=normalize(vec3(0.,0.,3.6)-vp);float c=max(dot(n,o),0.);
 float l=max(dot(n,normalize(vec3(-.5,.8,.55))),0.),b=pow(1.-c,2.6),h=smoothstep(0.,.95,va.x),e=pow(max(dot(reflect(-normalize(vec3(-.5,.8,.55)),n),o),0.),18.);
 vec3 k=mix(vec3(.008,.05,.085),vec3(.03,.21,.31),h)*(.35+1.05*l)+vec3(.20,.62,.80)*b*(.25+.6*h)+vec3(.30,.60,.70)*e*.28*h;
 vec3 v=mix(vec3(0.,.10,.10),vec3(0.,.50,.43),h)*(.45+.85*l)+vec3(.25,.95,.82)*b*(.3+.6*h)+vec3(.5,1.,.9)*e*.35*h;
 k=mix(k,v,va.y);float d=va.z+1.1-uE*2.9;if(uE<1.2)k+=vec3(0.,.75,.64)*exp(-d*d*42.)*(.25+.75*h);float t=smoothstep(-.95,-.62,vp.y);gl_FragColor=vec4(k*t,t);}`,
  pv:
    COM +
    `attribute vec3 p,n,r2;attribute vec2 q;attribute vec3 r1;varying vec4 c;
void main(){vec3 w=gira(p);vec3 m=gira(n);gl_Position=pon(w+m*.012);
 if(q.x<-.5){float b=.18+.25*sin(uT*.7+q.y*40.);gl_PointSize=(1.2+1.8*q.y)*uD;c=vec4(vec3(.45,.75,.9)*b,0.);return;}
 float cara=smoothstep(-.12,.35,m.z),luz=.5+.5*dot(m,normalize(vec3(-.45,.75,.5))),borde=pow(1.-abs(m.z),2.4);
 float act=clamp(dot(smoothstep(vec3(0.),vec3(.75),r1)*uA+0.,vec3(1.))+dot(smoothstep(vec3(0.),vec3(.75),r2)*uB,vec3(1.)),0.,1.3);
 float hondo=smoothstep(.15,1.,q.x);
 vec3 azul=mix(vec3(.008,.06,.11),vec3(.26,.66,.88),hondo*(.25+.75*luz*luz));azul+=vec3(.35,.75,.9)*borde*.5*hondo;
 // Al preguntar, una ola cruza la corteza de delante atrás
 float d=p.x+1.1-uE*2.9,ola=uE<1.2?exp(-d*d*34.):0.;
 float viva=step(.965,q.y),chispa=viva*pow(.5+.5*sin(uT*(1.+q.y*2.)+q.y*900.),6.);
 vec3 verde=mix(vec3(0.,.30,.27),vec3(.10,.95,.80),hondo*(.35+.65*luz));verde+=vec3(.5,.9,.8)*borde*.35*hondo;
 vec3 k=mix(azul,verde,clamp(act*1.25,0.,1.));k+=vec3(0.,.75,.66)*ola*(.25+hondo)*.9;k+=vec3(.6,.95,1.)*chispa*.8;k+=vec3(.55,1.,.9)*viva*act*(.55+.45*sin(uT*5.+q.y*700.));
 k*=mix(.55,1.,viva);float at=mix(0.,1.,cara)*mix(.55,1.,(w.z+1.)*.5);
 gl_PointSize=uD*(uS/318.)*(1.15+.75*hondo+viva*(1.9+4.5*act+2.*chispa)+1.2*ola)*(3.6/(3.6-w.z));
 c=vec4(k*at,0.);}`,
  pf: `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*(1.-smoothstep(.6,1.,d)),0.);}`,
  fv:
    COM +
    `attribute vec3 p;attribute vec4 q;varying vec3 c;
float zona(float i){return i<.5?uA.x:i<1.5?uA.y:i<2.5?uA.z:i<3.5?uB.x:i<4.5?uB.y:i<5.5?uB.z:i<6.5?1.:0.;}
void main(){vec3 w=gira(p);gl_Position=pon(w);float h=zona(q.z)*zona(q.w)*.8,f=fract(uT*(.12+.1*q.y)+q.y*7.-q.x*.0);
 float d=abs(q.x-f);d=min(d,1.-d);float pul=exp(-d*d*260.);float llega=smoothstep(q.x-.05,q.x+.05,uE*1.35);
 c=vec3(.10,.30,.42)*.16+vec3(.35,.75,.9)*pul*.3;c+=h*llega*(vec3(0.,.62,.54)*.30+vec3(.6,1.,.92)*pul*.95);c*=mix(.4,1.,(w.z+1.)*.5);}`,
  ff: `precision mediump float;varying vec3 c;void main(){gl_FragColor=vec4(c,0.);}`,
};
