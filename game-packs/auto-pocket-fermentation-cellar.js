/* Pocket Fermentation Cellar — keep living cultures in their safe fermentation band. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Fermentation Cellar','strategy','🥬','Run a tiny fermentation cellar: tune temperature and brine, then keep each living culture stable while the cellar drifts.','Set the exact salt percentage and target temperature for each recipe. Start fermentation, watch the temperature drift, and correct it with the controls until the batch reaches five stable seconds. Complete all three ferments; three spoiled batches end the shift.'],
  api => {
   const {base,R,T}=api.art;
   const recipes=[
    {name:'SAUERKRAUT',temp:18,salt:2,tip:'Cool room · light brine'},
    {name:'SOURDOUGH STARTER',temp:24,salt:1.5,tip:'Warm room · gentle feed'},
    {name:'DILL PICKLES',temp:20,salt:3,tip:'Steady room · stronger brine'}
   ];
   function resetRecipe(s){
    s.temp=20;s.salt=1;s.active=false;s.progress=0;s.spoil=0;
    s.driftClock=0;s.driftDir=1;
   }
   function reset(s){
    s.recipe=0;s.rejects=0;s.shiftTime=0;s.remaining=100;s.note='Tune the cellar to the first recipe.';
    s.score=0;s.ended=false;resetRecipe(s);
   }
   function spoil(s){
    s.rejects++;s.active=false;s.progress=0;s.spoil=0;s.driftClock=0;
    s.temp=20;s.salt=1;s.note='Batch spoiled. Clean the crock and try the recipe again.';
    api.beep(150);
    if(s.rejects>=3)api.finish(false,'Three batches spoiled. The cellar culture has been lost.');
   }
   function complete(s){
    api.addScore(20);api.beep(620);s.recipe++;
    if(s.recipe>=recipes.length){
     api.finish(true,'Three living cultures are thriving. The cellar is ready for the next season!');
     return;
    }
    resetRecipe(s);s.note='Batch saved! Prepare the next culture.';
   }
   function action(name,s){
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    const r=recipes[Math.min(s.recipe,recipes.length-1)];
    if(name==='temp-up')s.temp=Math.min(30,s.temp+1);
    else if(name==='temp-down')s.temp=Math.max(14,s.temp-1);
    else if(name==='salt-up')s.salt=Math.min(4,Math.round((s.salt+.5)*10)/10);
    else if(name==='salt-down')s.salt=Math.max(.5,Math.round((s.salt-.5)*10)/10);
    else if(name==='start'){
     if(s.active){s.note='Fermentation is already underway.';return;}
     if(s.temp!==r.temp||s.salt!==r.salt){
      s.note='Recipe mismatch: match both temperature and brine before starting.';
      api.beep(180);return;
     }
     s.active=true;s.progress=0;s.spoil=0;s.driftClock=0;s.driftDir=1;
     s.note='Culture active. Keep the temperature on target!';
    }
   }
   return {
    init(){
     reset(api.state);
     api.controls([
      ['TEMP −1°','temp-down',true],['TEMP +1°','temp-up',true],
      ['BRINE −0.5%','salt-down',true],['BRINE +0.5%','salt-up',true],
      ['START FERMENT','start',true],['RESTART','restart',true]
     ]);
    },
    action(name){action(name,api.state);},
    update(dt){
     const s=api.state;if(s.ended)return;
     s.shiftTime+=dt;s.remaining=Math.max(0,100-s.shiftTime);s.t=s.remaining;
     if(s.remaining<=0){api.finish(false,'The cellar shift ended before all cultures were ready.');return;}
     if(!s.active)return;
     const r=recipes[s.recipe];
     if(s.temp===r.temp&&s.salt===r.salt){
      s.progress+=dt;s.spoil=Math.max(0,s.spoil-dt*.5);
     }else{
      s.spoil+=dt;s.note='OUT OF BAND! Correct the cellar before the culture spoils.';
     }
     if(s.progress>=5){complete(s);return;}
     if(s.spoil>=6){spoil(s);return;}
     s.driftClock+=dt;
     while(s.driftClock>=2.5){
      s.driftClock-=2.5;s.temp=Math.max(14,Math.min(30,s.temp+s.driftDir));s.driftDir*=-1;
      s.note='Cellar drift detected. Bring the temperature back to '+r.temp+'°C.';
     }
    },
    timeout(){if(!api.state.ended)api.finish(false,'The cellar shift ended before all cultures were ready.');},
    draw(){
     const s=api.state,r=recipes[Math.min(s.recipe,recipes.length-1)];
     base('#203b38');R(0,0,360,450,'#203b38');
     T('FERMENTATION CELLAR',180,30,19,'#f3d69a');
     T('CROCK '+Math.min(s.recipe+1,3)+' / 3',85,57,11,'#b9e2cf');
     T('SPOILED '+s.rejects+' / 3',274,57,11,'#ffb6a5');
     R(20,76,320,266,'#31534b',15);
     T(r.name,180,101,17,'#fff0c8');
     T(r.tip,180,123,11,'#c7e4d5');
     T('RECIPE TARGET',180,158,11,'#f3d69a');
     T(r.temp+'°C',102,193,27,s.temp===r.temp?'#a9edbd':'#ffffff');
     T('CELLAR TEMP',102,216,10,'#c5ded3');
     T(r.salt.toFixed(1)+'%',258,193,27,s.salt===r.salt?'#a9edbd':'#ffffff');
     T('BRINE TARGET',258,216,10,'#c5ded3');
     R(44,237,272,1,'#66877c');
     T('CURRENT',180,260,10,'#c5ded3');
     T(s.temp+'°C',104,287,21,s.temp===r.temp?'#a9edbd':'#ffcf8b');
     T(s.salt.toFixed(1)+'%',258,287,21,s.salt===r.salt?'#a9edbd':'#ffcf8b');
     T(s.active?'FERMENTING':'WAITING TO START',180,316,11,s.active?'#a9edbd':'#f3d69a');
     R(35,357,290,13,'#172d2a',6);
     R(35,357,290*Math.min(1,s.progress/5),13,'#8ed8ae',6);
     T('STABLE '+s.progress.toFixed(1)+' / 5.0 SEC',180,390,12,'#f3e8ca');
     T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,411,11,'#c5ded3');
     T(s.note,180,438,9,s.spoil>0?'#ffb6a5':'#e2eee5');
    }
   };
  }
 );
})();
