/* Pocket Seismic Retrofit Engineer — choose the right strengthening system for each building. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Seismic Retrofit Engineer','strategy','🏢','Strengthen three vulnerable buildings by matching their structural weakness to an appropriate seismic retrofit.','Read each building report, then choose the retrofit that addresses its main weakness. X-bracing controls storey drift, shear walls resist lateral sway, and base isolation separates the structure from ground motion. Complete three safe retrofits; three unsuitable choices end the shift.'],
  api => {
   const {base,R,T,L}=api.art;
   const jobs=[
    {name:'OLD MARKET BLOCK',stories:5,weak:'Soft ground floor',detail:'Open shopfronts leave the first storey flexible.',target:'X-BRACING',hint:'Brace the open ground-storey frame.',choices:['X-BRACING','ROOF TRUSS','GLASS SKIN','TANK ANCHORS']},
    {name:'HILLSIDE CLINIC',stories:3,weak:'Lateral sway',detail:'Long corridors leave too little wall stiffness.',target:'SHEAR WALL',hint:'Add a stiff vertical wall line.',choices:['ROOF TRUSS','SHEAR WALL','FACADE TINT','PIPE CLAMPS']},
    {name:'RIVER ARCHIVE',stories:4,weak:'Strong ground shaking',detail:'Fragile collections need reduced vibration transfer.',target:'BASE ISOLATORS',hint:'Decouple the building from ground motion.',choices:['X-BRACING','WINDOW FILM','BASE ISOLATORS','ROOF TRUSS']}
   ];
   function reset(s){
    s.job=0;s.safe=0;s.errors=0;s.selected=-1;s.elapsed=0;s.remaining=110;
    s.note='Read the report and choose a retrofit.';s.ended=false;s.score=0;s.t=110;
   }
   function act(name,s){
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    if(name.startsWith('choice-')){
     const n=Number(name.slice(7));
     if(Number.isInteger(n)&&n>=0&&n<4){s.selected=n;s.note='Selected '+jobs[s.job].choices[n]+'. Tap INSPECT to confirm.';}
     return;
    }
    if(name!=='inspect')return;
    if(s.selected<0){s.note='Choose a retrofit before inspecting.';return;}
    const job=jobs[s.job];
    if(job.choices[s.selected]===job.target){
     s.safe++;api.addScore(20);api.beep(620);s.note='Safe retrofit · '+s.safe+'/3 buildings';
     s.job++;s.selected=-1;
     if(s.job===jobs.length)api.finish(true,'Three buildings strengthened. The retrofit crew is clear!');
    }else{
     s.errors++;api.beep(155);s.note='That system misses the weakness · '+s.errors+'/3';
     s.selected=-1;
     if(s.errors>=3)api.finish(false,'Three unsuitable retrofits were specified. Review the building reports.');
    }
   }
   return {
    init(){
     reset(api.state);
     api.controls([
      ['X-BRACING','choice-0',true],['SHEAR WALL','choice-1',true],
      ['BASE ISOLATORS','choice-2',true],['ROOF / OTHER','choice-3',true],
      ['INSPECT RETROFIT','inspect',true],['RESTART','restart',true]
     ]);
    },
    action(name){act(name,api.state);},
    update(dt){
     const s=api.state;if(s.ended)return;
     s.elapsed+=dt;s.remaining=Math.max(0,110-s.elapsed);s.t=s.remaining;
     if(s.remaining<=0)api.finish(false,'The retrofit inspection window closed.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The retrofit inspection window closed.');},
    draw(){
     const s=api.state,job=jobs[Math.min(s.job,2)];
     base('#172b38');R(0,0,360,450,'#172b38');
     T('SEISMIC RETROFIT',180,27,20,'#f2d6a0');
     T('BUILDING '+Math.min(s.job+1,3)+' / 3',85,53,11,'#b9d9e7');
     T('SAFE '+s.safe+'  ·  ERRORS '+s.errors+'/3',265,53,11,'#f0a79b');
     R(22,72,316,207,'#263f4a',15);
     T(job.name,180,100,15,'#f6dcae');
     T(job.stories+' STOREYS',180,124,10,'#a9c9d5');
     R(42,143,276,111,'#1b303b',10);
     T('STRUCTURAL REPORT',180,163,10,'#f2d6a0');
     T(job.weak.toUpperCase(),180,190,14,'#ffcf85');
     api.art.wrap(job.detail,180,215,244,11,'#d7e5e9',2);
     R(22,291,316,98,'#263f4a',13);
     T('RETROFIT OPTIONS',180,315,11,'#f2d6a0');
     job.choices.forEach((c,i)=>{
      const x=45+(i%2)*137,y=338+Math.floor(i/2)*23;
      R(x,y-12,128,20,s.selected===i?'#e5b85c':'#3b5865',6);
      T((i+1)+'. '+c,x+64,y+2,9,s.selected===i?'#172b38':'#edf4ed');
     });
     T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,411,11,'#f5e7c7');
     T(s.note,180,436,9,s.errors?'#ffb5a6':'#d3e2e8');
    }
   };
  }
 );
})();
