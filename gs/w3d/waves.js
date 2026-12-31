// Dependency-free wave maths shared by the 3D sea shader, ship buoyancy, spray and the 2D CV hero ship.
// ONE wave table, ONE wave-height function, ONE clock: hull, water, foam and spray all live in the same world.
// dir x, dir z, amplitude (m), wavelength (m), speed factor
export const WAVES=[[.3,1,.55,38,1],[-.6,.8,.32,21,1],[.9,.4,.18,11,1.1],[-.2,-1,.09,6,1.2],[.7,-.5,.035,3.2,1.3]];
export const SCROLL=2.2;           // the sea slides past the hull at this speed (m/s) -> ship appears to sail
const TAU=6.2831853;

// Open-sea height at world (x,z) and time t (no hull damping). Matches the vertex shader.
export function openHeight(x,z,t){
 let y=0;const qz=z+t*SCROLL;
 for(const [dx,dz,A,L,sp] of WAVES){const l=Math.hypot(dx,dz),k=TAU/L,c=Math.sqrt(9.8/k);y+=A*Math.sin(k*((dx*x+dz*qz)/l-c*sp*t))}
 return y}
const sstep=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
// Height as the shader draws it: waves are calmed to 25% right around the hull.
export function waveHeight(x,z,t){const e=Math.hypot(x/3.6,z/15);return openHeight(x,z,t)*(.25+.75*sstep(.9,2.4,e))}

// ---- ship buoyancy: heave from the mean of four hull samples, pitch from bow/stern, roll from port/starboard,
// each smoothed by a critically damped spring so the motion is frame-rate independent and never twitchy.
export function makeBuoy({halfLen=12,halfBeam=3,rollGain=1.7,pitchGain=1.5,omega=2.4}={}){
 const s={y:0,vy:0,pitch:0,vp:0,roll:0,vr:0,bowVel:0};
 const damp=(x,v,target,dt)=>{const o=omega,e=Math.exp(-o*dt),d=x-target,tmp=(v+o*d)*dt;return [target+(d+tmp)*e,(v-o*tmp)*e]};
 s.update=(t,dt)=>{dt=Math.min(.05,Math.max(1e-4,dt));
  const hB=openHeight(0,-halfLen,t),hS=openHeight(0,halfLen,t),hP=openHeight(-halfBeam,0,t),hT=openHeight(halfBeam,0,t);
  const heave=(waveHeight(0,-halfLen,t)+waveHeight(0,halfLen,t)+waveHeight(-halfBeam,0,t)+waveHeight(halfBeam,0,t))/4;
  const pt=Math.max(-.05,Math.min(.05,-Math.atan2(hS-hB,2*halfLen)*pitchGain));
  const rt=Math.max(-.07,Math.min(.07,Math.atan2(hT-hP,2*halfBeam)*rollGain));
  const oldPitch=s.pitch;
  [s.y,s.vy]=damp(s.y,s.vy,heave,dt);[s.pitch,s.vp]=damp(s.pitch,s.vp,pt,dt);[s.roll,s.vr]=damp(s.roll,s.vr,rt,dt);
  s.bowVel=-(s.pitch-oldPitch)/dt;      // + when the bow is plunging down
  return s};
 s.apply=o=>{o.position.y=s.y;o.rotation.x=s.pitch;o.rotation.z=s.roll};
 return s}

