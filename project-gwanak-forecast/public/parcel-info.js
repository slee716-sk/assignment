import {pathRings,shapesOverlap,shapeContained,nearbyFacilities} from './parcel-geometry.js';
export function parcelRenewal(rings,zones,year=2025){
  const end=year+'-12-31',overlaps=[],uncertain=[];
  for(const zone of zones){
    if(zone.start&&zone.start>end||zone.end&&zone.end<=end)continue;
    const shape=zone.rings||pathRings(zone.path);
    if(!shapesOverlap(rings,shape))continue;
    if(!zone.start||zone.boundaryStart&&zone.boundaryStart>end)uncertain.push(zone.name);
    else overlaps.push({...zone,rings:shape});
  }
  const inside=overlaps.some(zone=>shapeContained(rings,zone.rings));
  return {state:uncertain.length?'경계 확인 필요':inside?'구역 안':overlaps.length?'일부 겹침':'구역 밖',names:[...overlaps.map(z=>z.name),...uncertain]};
}
export function facilitySummary(context,center){
  const around=nearbyFacilities(context.facilities,...center,500);
  const counts=context.uses.map(()=>[0,0]);
  for(const p of around){counts[p[2]][1]++;if(Math.hypot(p[0]-center[0],p[1]-center[1])<=5)counts[p[2]][0]++;}
  return {around,counts:counts.map((count,i)=>({name:context.uses[i],values:count})).filter(r=>r.values[1]>0).sort((a,b)=>b.values[1]-a.values[1])};
}
