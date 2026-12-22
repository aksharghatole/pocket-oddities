/* Pocket Ice Core Lab — recover intact ice layers by matching drill speed and feed. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Ice Core Lab','strategy','🧊','Extract three ancient ice cores without cracking their delicate layers.','Each layer needs the right drill RPM and feed. Adjust both dials, then drill once. Read the feedback after a miss and recover all nine layers before three cracks or the shift timer.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const cores=[
   {name:'NORTH SHELF',layers:[{rpm:2,feed:2,kind:'FIRN'},{rpm:3,feed:2,kind:'COMPACT ICE'},{rpm:2,feed:3,kind:'BUBBLE ICE'}]},
   {name:'BLUE BASIN',layers:[{rpm:3,feed:3,kind:'DENSE BLUE'},{rpm:4,feed:2,kind:'CLEAR ICE'},{rpm:3,feed:2,kind:'FRACTURE ZONE'}]},
   {name:'ANCIENT LAKE',layers:[{rpm:2,feed:4,kind:'SEDIMENT ICE'},{rpm:3,feed:3,kind:'LAKE ICE'},{rpm:4,feed:3,kind:'BASAL ICE'}]}
  ];
  function reset(s){
   s.core=0;s.layer=0;s.rpm=2;s.feed=2;s.cracks=0;s.remaining=110;s.samples=0;
   s.note='Tune RPM and feed, then extract the first layer.';s.ended=false;
  }
  function adjust(s,key,d,min,max){if(!s.ended)s[key]=Math.max(min,Math.min(max,s[key]+d));}
  function drill(s){
   if(s.ended)return;
   const c=cores[s.core],layer=c.layers[s.layer];
   const rpmOk=Math.abs(s.rpm-layer.rpm)<=1,feedOk=Math.abs(s.feed-layer.feed)<=1;
   if(rpmOk&&feedOk){
    s.samples++;api.addScore(30);api.beep(560+s.layer*55);
    s.note=layer.kind+' recovered intact.';
    s.layer++;
    if(s.layer===3){
     s.core++;s.layer=0;
     if(s.core===cores.length){api.finish(true,'All three ice cores recovered. The climate archive is preserved!');return;}
     s.note=cores[s.core].name+' reached. Recalibrate for the next core.';
    }
   }else{
    s.cracks++;api.beep(145);
    if(!rpmOk&&!feedOk)s.note='Core chatter: RPM and feed both need adjustment.';
    else if(!rpmOk)s.note=s.rpm<layer.rpm?'Drill is too slow. Increase RPM.':'Drill is too fast. Reduce RPM.';
    else s.note=s.feed<layer.feed?'Feed is too gentle. Increase feed.':'Feed is too aggressive. Reduce feed.';
    if(s.cracks>=3)api.finish(false,'Three cracked samples. The ice archive is lost.');
   }
  }
  return{
   init(){
    reset(api.state);
    api.controls([['RPM −','rpm-down',true],['RPM +','rpm-up',true],['FEED −','feed-down',true],['FEED +','feed-up',true],['DRILL LAYER','drill',true],['RESTART','restart']]);
   },
   action(name){
    const s=api.state;
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    if(name==='rpm-down')adjust(s,'rpm',-1,1,5);
    if(name==='rpm-up')adjust(s,'rpm',1,1,5);
    if(name==='feed-down')adjust(s,'feed',-1,1,5);
    if(name==='feed-up')adjust(s,'feed',1,1,5);
    if(name==='drill')drill(s);
   },
   update(dt){const s=api.state;if(s.ended)return;s.remaining=Math.max(0,s.remaining-dt);if(s.remaining<=0)api.finish(false,'The field shift ended before the cores were recovered.');},
   timeout(){if(!api.state.ended)api.finish(false,'The field shift ended before the cores were recovered.');},
   draw(){
    const s=api.state,c=cores[Math.min(s.core,2)],layer=c.layers[Math.min(s.layer,2)];
    base('#142635');R(0,0,360,450,'#142635');
    T('POCKET ICE CORE LAB',180,27,19,'#e4f4f2');
    T('CORE '+Math.min(s.core+1,3)+' / 3',92,54,11,'#9bc8d1');
    T('CRACKS '+s.cracks+' / 3',270,54,11,'#f0a795');
    R(26,73,308,258,'#213d4d',16);
    T(c.name,180,96,15,'#d9e9e5');
    T('LAYER '+(s.layer+1)+' / 3 · '+layer.kind,180,119,11,'#a9d6d7');
    R(138,145,84,146,'#0b1b28',12);
    R(151,157,58,120,'#bde9eb',8);
    for(let i=0;i<8;i++){const y=166+i*14;L(153,y,207,y,'#80b8c7',1);}
    O(180,148,11,'#dceff0');O(180,148,5,'#668d9d');
    T('RECOVERED',180,309,10,'#a9d6c8');
    R(38,344,284,54,'#203a49',10);
    T('RPM  '+s.rpm+'     FEED  '+s.feed,180,363,16,'#f3d59a');
    T('SAMPLES '+s.samples+'/9 · '+Math.ceil(s.remaining)+'s',180,385,10,'#c8dbe0');
    T(s.note,180,426,10,s.cracks?'#ffb69f':'#b8e0d5');
   }
  };
 }
);
})();