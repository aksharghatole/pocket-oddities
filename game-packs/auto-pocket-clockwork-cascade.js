/* Pocket Clockwork Cascade — build a working train by matching gear tooth sums to shaft spacing. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Clockwork Cascade','puzzle','⚙️','Build three working clock mechanisms by choosing gears whose teeth fit the measured shaft gaps.','Choose an 8-, 12-, or 16-tooth gear, then tap one of the three empty shafts to install it. Adjacent gears mesh only when their tooth counts add up to the printed shaft gap. Fill all shafts and TEST TRAIN. Three failed tests stop the clock.'],
    api => {
      const puzzles=[
        {name:'HARBOR CLOCK',source:12,output:12,gaps:[20,24,28,24],solution:[8,16,12]},
        {name:'TOWER CLOCK',source:16,output:8,gaps:[24,20,24,20],solution:[8,12,12]},
        {name:'ASTRONOMY CLOCK',source:8,output:8,gaps:[24,28,20,16],solution:[16,12,8]}
      ];
      let s;
      function reset(){s.round=0;s.gears=[null,null,null];s.selected=8;s.misses=0;s.score=0;s.remaining=120;s.ended=false;s.note='Select a gear, then tap an empty shaft.';}
      function finish(won,message){if(!s.ended){s.ended=true;api.finish(won,message);}}
      function act(name){
        if(name==='restart'){reset();return;}
        if(s.ended)return;
        if(name==='small'||name==='medium'||name==='large'){
          s.selected=name==='small'?8:name==='medium'?12:16;
          s.note=s.selected+'-tooth gear selected. Choose a shaft.';return;
        }
        if(name==='undo'){
          const i=s.gears.findLastIndex(v=>v!==null);
          if(i>=0){s.gears[i]=null;s.note='Last installed gear removed.';}
          return;
        }
        if(name!=='test')return;
        if(s.gears.some(v=>v===null)){s.note='Install all three gears before testing.';return;}
        const p=puzzles[s.round],chain=[p.source,...s.gears,p.output];
        const good=chain.slice(0,4).every((teeth,i)=>teeth+chain[i+1]===p.gaps[i]);
        if(!good){
          s.misses++;s.note='The teeth do not mesh at every shaft. Adjust the train. '+s.misses+'/3 failures.';
          api.beep(160);
          if(s.misses>=3)finish(false,'Three gear trains jammed. The clockmaker closed the workshop.');
          return;
        }
        api.addScore(20);api.beep(720);s.round++;
        if(s.round===puzzles.length){finish(true,'All three clockworks run smoothly. Time is back in sync!');return;}
        s.gears=[null,null,null];s.selected=8;s.note='Perfect mesh! A new mechanism is ready.';
      }
      function drawGear(a,x,y,teeth,color){
        a.O(x,y,teeth===8?18:teeth===12?22:26,color);
        a.O(x,y,teeth===8?8:teeth===12?10:12,'#27343a');
        for(let i=0;i<teeth;i++){
          const angle=i*Math.PI*2/teeth;
          a.L(x+Math.cos(angle)*17,y+Math.sin(angle)*17,x+Math.cos(angle)*27,y+Math.sin(angle)*27,color,3);
        }
        a.O(x,y,4,'#e9d9b3');
      }
      function draw(){
        if(!s)return;
        const a=api.art,p=puzzles[s.round];
        a.base('#202b35');a.R(0,0,360,450,'#202b35');
        a.T('CLOCKWORK CASCADE',180,26,18,'#f0d49b');
        a.T(p.name+'  ·  MECHANISM '+(s.round+1)+'/3',180,51,10,'#bdd3d0');
        a.T('SCORE '+s.score+'   JAMMED '+s.misses+'/3   '+Math.ceil(s.remaining)+'s',180,75,10,'#efc7a0');
        a.R(18,104,324,178,'#35474d',10);
        const xs=[48,114,180,246,312],cy=180;
        for(let i=0;i<4;i++){
          a.L(xs[i]+10,cy,xs[i+1]-10,cy,'#b7a17a',3);
          a.T(String(p.gaps[i]),(xs[i]+xs[i+1])/2,145,10,'#f1d59f');
        }
        drawGear(a,xs[0],cy,p.source,'#d7b36f');
        drawGear(a,xs[4],cy,p.output,'#7fc3b2');
        for(let i=0;i<3;i++){
          if(s.gears[i]===null){a.O(xs[i+1],cy,25,'#26343b');a.S(xs[i+1],cy,25,'#aab8b2',2);a.T(''+(i+1),xs[i+1],cy+5,15,'#e7dfca');}
          else drawGear(a,xs[i+1],cy,s.gears[i],'#d99c69');
        }
        a.T('DRIVE',48,228,9,'#e6d6b3');a.T('CLOCK',312,228,9,'#b8e3d8');
        a.T('SHAFT GAP = SUM OF THE TWO GEAR SIZES',180,260,9,'#e4ddca');
        a.R(20,298,320,54,'#35474d',9);
        a.T('SELECTED: '+s.selected+' TOOTH',180,316,12,'#f0d49b');
        a.T('8 TOOTH       12 TOOTH       16 TOOTH',180,339,9,'#d5ded4');
        a.T(s.note,180,380,10,'#f0e7d1');
        a.T('PLACE THREE GEARS · THEN TEST THE TRAIN',180,420,9,'#bdd3d0');
      }
      return {
        init(){s=api.state;reset();api.controls([['8 TOOTH','small',true],['12 TOOTH','medium',true],['16 TOOTH','large',true],['TEST TRAIN','test',true],['UNDO','undo'],['RESTART','restart']]);},
        draw,action:act,
        tap(x,y){
          if(!s||s.ended||y<150||y>215)return;
          const centers=[114,180,246],i=centers.findIndex(cx=>Math.abs(cx-x)<=29);
          if(i<0)return;
          s.gears[i]=s.selected;s.note=s.selected+'-tooth gear installed at shaft '+(i+1)+'.';
        },
        update(dt){if(!s||s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));if(s.remaining<=0)finish(false,'The clockmaker ran out of time before the train could be tested.');},
        timeout(){finish(false,'The clockmaker ran out of time before the train could be tested.');}
      };
    }
  );
})();
