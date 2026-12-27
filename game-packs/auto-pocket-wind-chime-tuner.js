/* Pocket Wind Chime Tuner — tune hanging chimes to the notes on a workshop score. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Wind Chime Tuner','puzzle','🎐','Tune three wind chimes to match a simple musical score by adjusting their string tension.','Read the target note, then use TIGHTEN or LOOSEN to change the chime pitch. RING CHIME checks your tuning. Each chime starts at a different tension. Three wrong notes end the workshop.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const notes=['C','D','E','G','A','B'];
      const starts=[0,2,4],targets=[3,1,5];
      function reset(s){
        s.score=0;s.round=0;s.tension=starts[0];s.misses=0;s.timer=100;
        s.note='Adjust the string until it matches the score.';s.ended=false;s.t=100;
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='tighten'){
          if(s.tension<5)s.tension++;
          s.note='String tightened. Current note: '+notes[s.tension]+'.';api.beep(420+s.tension*35);
        }else if(name==='loosen'){
          if(s.tension>0)s.tension--;
          s.note='String loosened. Current note: '+notes[s.tension]+'.';api.beep(330+s.tension*35);
        }else if(name==='ring'){
          if(s.tension===targets[s.round]){
            api.addScore(20);api.beep(680+s.round*80);s.round++;
            if(s.round===targets.length){api.finish(true,'All three chimes sing the right notes. The garden is in tune!');return;}
            s.tension=starts[s.round];s.note='Lovely tone. Next chime: '+notes[targets[s.round]]+'.';
          }else{
            s.misses++;s.note='That note does not match. Listen and adjust the tension.';api.beep(150);
            if(s.misses>=3)api.finish(false,'Three wrong notes. The chime workshop needs another attempt.');
          }
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([['LOOSEN','loosen'],['TIGHTEN','tighten',true],['RING CHIME','ring',true],['RESTART','restart']]);
        },
        action,
        tap(x,y){
          if(y<245||y>405)return;
          if(x<120)action('loosen');else if(x<240)action('tighten');else action('ring');
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));
          if(s.timer<=0)api.finish(false,'The tuning session ran out of time.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The tuning session ran out of time.');},
        draw(){
          const s=api.state,target=targets[Math.min(s.round,2)];
          base('#17283a');R(0,0,360,450,'#17283a');
          T('WIND CHIME TUNER',180,31,21,U.yellow);
          T('CHIME '+Math.min(s.round+1,3)+' / 3  ·  MISSES '+s.misses+'/3',180,60,11,U.mint);
          R(38,86,284,74,'#29445a',12);
          T('WORKSHOP SCORE',180,106,10,U.muted);
          T('TARGET NOTE  '+notes[target],180,137,23,U.yellow);
          L(180,172,180,218,'#b7c8d6',3);
          L(110,178,250,178,'#b7c8d6',4);
          for(let i=0;i<5;i++){
            const x=118+i*21,len=52+(i%2)*17;
            L(x,181,x,181+len,'#d9e2e9',2);
            O(x,181+len,5,paletteColor(i));
          }
          R(42,278,276,90,'#29445a',13);
          T('CURRENT TENSION',180,301,11,U.muted);
          T(notes[s.tension],180,337,30,U.white);
          R(65,378,230,9,'#465a70',5);
          R(65,378,230*(s.tension/5),9,U.mint,5);
          T('TIME '+Math.ceil(s.timer)+'s',180,409,12,U.white);
          T(s.note,180,440,10,U.muted);
        }
      };
      function paletteColor(i){return ['#f2c66d','#7de0c2','#8ba7ef','#f0a6c8','#b5a2f5'][i];}
    }
  );
})();
