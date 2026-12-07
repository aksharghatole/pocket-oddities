/* Pocket Paperclip Engineer — build a tiny paperclip bridge that can carry each parcel. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Paperclip Engineer','strategy','🖇️','Choose a load-safe chain of paperclips to carry tiny parcels across the desk gap.','Tap links to add or remove clips. Each link shows its safe load; connect the red depot to the blue platform with at most four clips. Test the bridge three times, with heavier parcels each round. Clear and rebuild after a weak route; three failed tests end the shift.'],
  api => {
   const nodes=[
    {x:40,y:225},{x:112,y:140},{x:112,y:310},
    {x:180,y:112},{x:180,y:225},{x:180,y:338},
    {x:248,y:140},{x:248,y:310},{x:320,y:225}
   ];
   const links=[
    [0,1,3],[0,2,4],[1,3,4],[1,4,2],[2,4,4],[2,5,5],
    [3,4,4],[3,6,4],[4,6,3],[4,7,2],[5,7,5],[6,8,3],[7,8,4]
   ];
   const loads=[2,3,4];
   function widestPath(){
    const best=Array(nodes.length).fill(0);best[0]=99;
    for(let pass=0;pass<nodes.length;pass++){
     let changed=false;
     for(const i of api.state.clips){
      const [u,v,capacity]=links[i],score=Math.min(best[u],capacity);
      if(score>best[v]){best[v]=score;changed=true;}
      const back=Math.min(best[v],capacity);
      if(back>best[u]){best[u]=back;changed=true;}
     }
     if(!changed)break;
    }
    return best[8];
   }
   function toggleLink(i){
    const s=api.state;if(s.ended||s.round>=loads.length||i<0||i>=links.length)return;
    const at=s.clips.indexOf(i);
    if(at>=0){s.clips.splice(at,1);s.note='Clip removed. Choose another span.';api.beep(290);return;}
    if(s.clips.length>=4){s.note='Four clips is the bridge limit. Remove one to reroute.';api.beep(150);return;}
    s.clips.push(i);s.note='Clip '+s.clips.length+' set. Find a continuous safe route.';api.beep(390+i*12);
   }
   function testBridge(){
    const s=api.state;if(s.ended)return;
    const capacity=widestPath(),needed=loads[s.round];
    if(capacity>=needed){
     s.note='Safe! The parcel crossed on a '+capacity+'-unit route.';
     api.addScore(16+s.round*8);api.beep(620+s.round*90);s.round++;s.clips=[];
     if(s.round===loads.length)api.finish(true,'Three heavier parcels crossed without a clip bending.');
    }else{
     s.misses++;s.note=capacity?'A clip bent under the parcel. Try a stronger route.':'The bridge does not reach the platform.';
     api.beep(135);
     if(s.misses>=3)api.finish(false,'Three parcels fell through the paperclip bridge.');
    }
   }
   return{
    init(){
     const s=api.state;s.round=0;s.misses=0;s.clips=[];s.note='Build a chain from the depot to the platform.';
    },
    action(name){if(name==='test-bridge')testBridge();else if(name==='clear-clips'){api.state.clips=[];api.state.note='Bridge cleared. Try a different route.';}},
    tap(x,y){
     if(y>=378&&y<=425){if(x<205)testBridge();else{api.state.clips=[];api.state.note='Bridge cleared. Try a different route.';}return;}
     for(let i=0;i<links.length;i++){
      const [u,v]=links[i],a=nodes[u],b=nodes[v],dx=b.x-a.x,dy=b.y-a.y;
      const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
      const d=Math.hypot(x-(a.x+t*dx),y-(a.y+t*dy));
      if(d<13){toggleLink(i);return;}
     }
    },
    timeout(){if(!api.state.ended)api.finish(false,'The parcel desk closed before the last load crossed.');},
    draw(){
     const s=api.state,a=api.art,load=loads[Math.min(s.round,2)];
     a.base('#e9e2d3');
     a.T('PAPERCLIP ENGINEER',180,25,17,'#293944');
     a.T('LOAD '+load+'   ROUND '+Math.min(s.round+1,3)+'/3',180,49,11,'#596c70');
     a.T('BENT '+s.misses+'/3     CLIPS '+s.clips.length+'/4',180,68,9,s.misses===2?'#b94f43':'#667775');
     a.R(26,91,308,258,'#d8d0be',14);
     a.R(34,104,55,223,'#c8b7a1',7);a.R(271,104,55,223,'#c8b7a1',7);
     a.T('DEPOT',61,119,8,'#8d433a');a.T('PLATFORM',298,119,8,'#365d77');
     for(let i=0;i<links.length;i++){
      const [u,v,capacity]=links[i],p=nodes[u],q=nodes[v],selected=s.clips.includes(i);
      a.L(p.x,p.y,q.x,q.y,selected?'#b47c31':'#82908a',selected?7:3);
      if(selected){
       const mx=(p.x+q.x)/2,my=(p.y+q.y)/2;
       a.R(mx-10,my-8,20,16,'#fff1ca',5);
       a.L(mx-5,my-4,mx+5,my-4,'#8b5a24',1);
       a.L(mx-5,my+4,mx+5,my+4,'#8b5a24',1);
      }
      const mx=(p.x+q.x)/2,my=(p.y+q.y)/2;
      a.O(mx,my,9,selected?'#fff1ca':'#f4eee1');
      a.T(String(capacity),mx,my+3,8,capacity>=load?'#36594f':'#9a5142');
     }
     for(let i=0;i<nodes.length;i++){
      const n=nodes[i],color=i===0?'#c85b4c':i===8?'#5b8eaa':'#687b70';
      a.O(n.x,n.y,i===0||i===8?13:8,color);
      if(i===0||i===8)a.O(n.x,n.y,4,'#f8efdc');
     }
     a.R(27,366,146,55,'#60776d',10);a.T('TEST BRIDGE',100,397,12,'#fff6e6');
     a.R(187,366,146,55,'#8b7164',10);a.T('CLEAR CLIPS',260,397,12,'#fff6e6');
     a.R(28,429,304,16,'#d5cbb8',5);a.T(s.note,180,438,8,'#435458');
    }
   };
  }
 );
})();
