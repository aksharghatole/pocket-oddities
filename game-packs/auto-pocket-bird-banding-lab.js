/* Pocket Bird Banding Lab — fit fictional specimen records with precise caliper and ring settings. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bird Banding Lab','puzzle','🪶','Fit three fictional bird specimens by matching their recorded wing and leg measurements to the correct sample ring.','Read the specimen card, adjust the two calipers and choose the matching ring size. Fit all three sample rings. This is a fictional arcade puzzle, not real wildlife-handling or band-sizing guidance.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const ringNames=['SMALL','MEDIUM','LARGE'];
      const birds=[
        {name:'MEADOW FINCH',habitat:'OPEN GRASSLAND',wing:62,tarsus:18,ring:0,startWing:60,startTarsus:20,startRing:1,colour:'#d9a45f'},
        {name:'RIVER KINGFISHER',habitat:'WOODLAND STREAM',wing:96,tarsus:24,ring:1,startWing:100,startTarsus:22,startRing:0,colour:'#69b7c1'},
        {name:'MARSH HERON',habitat:'REEDBED WETLAND',wing:184,tarsus:52,ring:2,startWing:180,startTarsus:56,startRing:1,colour:'#a3ad91'}
      ];
      function loadBird(s,index){
        const b=birds[index];s.round=index;s.wing=b.startWing;s.tarsus=b.startTarsus;
        s.ring=b.startRing;s.note='Match both caliper readings and the sample ring.';
      }
      function reset(s){
        s.round=0;s.mistakes=0;s.score=0;s.elapsed=0;s.t=105;
        s.ended=false;s.over=false;loadBird(s,0);
      }
      function finish(won,message){
        const s=api.state;if(s.over||s.ended)return;
        s.over=true;api.finish(won,message);
      }
      function fit(){
        const s=api.state;if(s.over||s.ended)return;
        const b=birds[s.round];
        if(s.wing===b.wing&&s.tarsus===b.tarsus&&s.ring===b.ring){
          api.addScore(20);api.beep(590+s.round*75);
          if(s.round===birds.length-1){
            s.round=birds.length;
            finish(true,'All three fictional specimen records are fitted and checked. The banding bench is clear!');
            return;
          }
          loadBird(s,s.round+1);
        }else{
          s.mistakes++;s.note='Fit mismatch. Recheck wing, tarsus and ring size.';
          api.beep(155);
          if(s.mistakes>=3)finish(false,'Three sample rings failed inspection. The session is over.');
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['WING -','wing-down',true],['WING +','wing-up',true],
            ['TARSUS -','tarsus-down',true],['TARSUS +','tarsus-up',true],
            ['RING -','ring-down',true],['RING +','ring-up',true],
            ['FIT RING','fit',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.over||s.ended)return;
          if(name==='wing-down')s.wing=Math.max(40,s.wing-2);
          if(name==='wing-up')s.wing=Math.min(200,s.wing+2);
          if(name==='tarsus-down')s.tarsus=Math.max(10,s.tarsus-2);
          if(name==='tarsus-up')s.tarsus=Math.min(60,s.tarsus+2);
          if(name==='ring-down')s.ring=Math.max(0,s.ring-1);
          if(name==='ring-up')s.ring=Math.min(2,s.ring+1);
          if(name==='fit')fit();
        },
        update(dt){
          const s=api.state;if(s.over||s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)finish(false,'The inspection session ended before all three specimen records were checked.');
        },
        timeout(){finish(false,'The inspection session ended before all three specimen records were checked.');},
        draw(){
          const s=api.state,b=birds[Math.min(s.round,birds.length-1)];
          base('#1d2b31');R(0,0,360,450,'#1d2b31');
          T('POCKET BIRD BANDING LAB',180,28,17,'#f0d7a7');
          T('SPECIMEN '+Math.min(s.round+1,3)+' / 3',91,54,10,'#a9dfd1');
          T('MISFITS '+s.mistakes+' / 3',274,54,10,s.mistakes?'#ff9e91':'#dce5df');
          R(22,70,316,83,'#344b4b',10);
          T(b.name,180,92,15,'#f2d7a4');
          T(b.habitat,180,112,10,'#d7e5d9');
          T('TARGET WING '+b.wing+' mm  ·  TARSUS '+b.tarsus+' mm',180,136,10,'#f3e8ce');
          R(32,166,296,104,'#e7e0ce',12);
          O(180,211,31,b.colour);O(199,203,18,b.colour);O(205,198,3,'#24323a');
          L(215,205,231,210,'#d9b46e',4);L(163,229,149,244,'#e5d4b5',3);L(191,237,196,252,'#e5d4b5',3);
          T('SAMPLE RING: '+ringNames[b.ring],180,288,12,'#f2d7a4');
          R(24,307,312,80,'#344b4b',9);
          T('WING '+s.wing+' mm',104,330,13,'#f4e5c8');
          T('TARSUS '+s.tarsus+' mm',256,330,13,'#f4e5c8');
          R(54,345,252,8,'#52666a',4);
          R(54,345,Math.max(4,252*(s.wing-40)/160),8,'#82c8c0',4);
          T('SELECTED RING  '+ringNames[s.ring],180,374,12,'#f4e5c8');
          R(20,399,320,34,'#344b4b',8);
          T('SCORE '+s.score+' / 60 · '+Math.ceil(s.t)+'s · '+s.note,180,420,9,'#f1e7d0');
          if(s.over||s.ended){
            R(42,177,276,78,'#121d24',11);
            T(s.score>=60?'RECORDS COMPLETE':'INSPECTION STOPPED',180,207,15,s.score>=60?'#a9e5c8':'#ff9e91');
            T(s.round+' / 3 specimens checked',180,232,11,'#e5eaf1');
          }
        }
      };
    }
  );
})();
