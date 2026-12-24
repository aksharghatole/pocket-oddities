/* Pocket Hydroponics Lab — tune nutrient strength and pH across three hydroponic beds. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Hydroponics Lab','strategy','🪴','Balance nutrient strength and acidity for three crops in a tiny hydroponic greenhouse.','Read each bed’s target EC and pH. Use NUTRIENT, FLUSH, ACID, and BASE to adjust the solution, then TEST BED. Three failed tests or an expired shift ends the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const beds=[
        {name:'LEAFY GREENS',ec0:1.0,ph0:6.8,ec:1.6,ph:6.2},
        {name:'HERB RAFT',ec0:2.0,ph0:5.4,ec:1.4,ph:6.0},
        {name:'FRUITING VINE',ec0:1.2,ph0:7.0,ec:1.8,ph:6.4}
      ];
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      function loadBed(s){
        const b=beds[s.bed];
        s.ec=b.ec0;s.ph=b.ph0;s.adjustments=0;
        s.note='Read the target bands, adjust the tank, then test the bed.';
      }
      function reset(s){
        s.score=0;s.bed=0;s.misses=0;s.remaining=110;s.t=110;s.ended=false;
        loadBed(s);
      }
      function finish(s,won,message){
        if(s.ended)return;
        api.finish(won,message);
      }
      function adjust(s,kind){
        if(s.ended)return;
        if(kind==='nutrient')s.ec=clamp(s.ec+0.2,0.4,3.0);
        else if(kind==='flush'){
          s.ec=clamp(s.ec-0.2,0.4,3.0);
          s.ph=clamp(s.ph+(s.ph<6?0.2:-0.2),4.0,8.0);
        }else if(kind==='acid')s.ph=clamp(s.ph-0.2,4.0,8.0);
        else if(kind==='base')s.ph=clamp(s.ph+0.2,4.0,8.0);
        s.adjustments++;
        s.note=kind.toUpperCase()+' applied. Check the live EC and pH before the next dose.';
        api.beep(360+s.adjustments*18);
      }
      function testBed(s){
        if(s.ended)return;
        const b=beds[s.bed];
        const ecOk=Math.abs(s.ec-b.ec)<=0.051;
        const phOk=Math.abs(s.ph-b.ph)<=0.051;
        if(ecOk&&phOk){
          api.addScore(20);api.beep(680);
          s.bed++;
          if(s.bed===beds.length){
            finish(s,true,'All three nutrient beds are balanced. The greenhouse is thriving!');
            return;
          }
          loadBed(s);
          return;
        }
        s.misses++;
        s.note=(ecOk?'EC is in range. ':'EC needs adjustment. ')+(phOk?'pH is in range.':'pH needs adjustment.')+' Failed tests: '+s.misses+'/3.';
        api.beep(145);
        if(s.misses>=3)finish(s,false,'Three failed solution tests spoiled the greenhouse run.');
      }
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='nutrient'||name==='flush'||name==='acid'||name==='base')adjust(s,name);
        else if(name==='test')testBed(s);
      }
      const controls=[
        ['NUTRIENT +','nutrient',true],['FLUSH','flush',true],
        ['ACID −','acid',true],['BASE +','base',true],
        ['TEST BED','test',true],['RESTART','restart']
      ];
      return {
        init(){reset(api.state);api.controls(controls);},
        action:act,
        tap(x,y){
          if(y<330||y>430)return;
          const i=clamp(Math.floor(x/60),0,5);
          act(['nutrient','flush','acid','base','test','restart'][i]);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));s.t=s.remaining;
          if(s.remaining<=0)finish(s,false,'The greenhouse shift ended before the nutrient beds were balanced.');
        },
        timeout(){finish(api.state,false,'The greenhouse shift ended before the nutrient beds were balanced.');},
        draw(){
          const s=api.state,b=beds[Math.min(s.bed,beds.length-1)];
          base('#172b2a');
          R(0,0,360,450,'#172b2a');
          T('POCKET HYDROPONICS LAB',180,28,17,'#f2d98a');
          T('BED '+Math.min(s.bed+1,3)+'/3 · '+b.name+' · '+Math.ceil(s.remaining)+'s',180,53,10,'#b9e3d1');
          T('SCORE '+s.score+'   FAILED TESTS '+s.misses+'/3',180,75,10,'#f1d5a3');
          R(24,91,312,237,'#25453d',14);
          R(48,112,264,181,'#1b342f',10);
          R(91,143,178,119,'#365f50',9);
          R(104,157,152,91,'#234a43',7);
          for(let i=0;i<5;i++){
            const x=119+i*30;
            L(x,176,x,225,'#79bd93',3);
            O(x,174,7,'#9ed28e');
            O(x-5,187,5,'#79bd93');
            O(x+5,193,5,'#79bd93');
          }
          R(115,232,130,14,'#7cc5d2',5);
          T('SOLUTION TANK',180,126,9,'#d7eee1');
          R(39,306,282,46,'#294c42',9);
          T('LIVE EC  '+s.ec.toFixed(1)+' mS/cm',108,325,11,'#9ce0d0');
          T('pH  '+s.ph.toFixed(1),250,325,11,'#f4d18a');
          R(24,363,312,49,'#25453d',9);
          T('TARGET EC  '+b.ec.toFixed(1)+'   ·   TARGET pH  '+b.ph.toFixed(1),180,383,11,'#f4d18a');
          T('DOSES '+s.adjustments+'   ·   TEST WHEN BOTH MATCH',180,401,9,'#d5e9dd');
          T(s.note,180,435,9,'#d5e9dd');
        }
      };
    }
  );
})();