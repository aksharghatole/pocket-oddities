/* Pocket Teacup — pour to the marked line without wasting a drop. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Teacup','strategy','🍵','Measure three tiny pours by eye and serve each cup at its marked level.','Tap POUR +5 ml until the tea reaches the gold line, then SERVE. Overshooting is okay if you empty and try again, but each rejected cup costs one of three patience leaves.'],
    api => {
      const {base,R,L,O,T}=api.art,U=api.colors;
      const targets=[35,55,45];
      function pour(m){m.ml=Math.min(100,m.ml+5);m.note=m.ml>targets[m.cup]?'Too much? Empty the cup and try again.':'A little more tea.';}
      function act(name){
        const m=api.state;if(m.ended)return;
        if(name==='pour'){pour(m);return;}
        if(name==='empty'){m.ml=0;m.note='Fresh cup. Take your time.';return;}
        if(name!=='serve')return;
        if(m.ml===targets[m.cup]){
          api.addScore(10);m.cup++;m.ml=0;m.note='Lovely pour. Next cup!';
          if(m.cup===targets.length)api.finish(true,'Three perfect pours. The tea party is saved!');
        }else{
          m.leaves--;m.note=m.ml<targets[m.cup]?'Short pour. The guest is still waiting.':'Spilled over the mark. Try a fresh cup.';
          api.beep(150);
          if(m.leaves===0)api.finish(false,'The guests have gone home. Your best pours still count.');
        }
      }
      return {
        init(){const m=api.state;m.cup=0;m.ml=0;m.leaves=3;m.note='Pour in 5 ml steps and watch the gold mark.';api.controls([['POUR +5 ML','pour'],['EMPTY CUP','empty'],['SERVE','serve',true]]);},
        action(name){act(name);},
        tap(x,y){if(y<285)return;act(x<120?'pour':x<240?'empty':'serve');},
        draw(){
          const m=api.state,index=Math.min(m.cup,targets.length-1),target=targets[index];
          base('#211c2c');
          T('POCKET TEACUP',180,39,23,U.yellow);
          T('CUP '+Math.min(m.cup+1,3)+' / 3   ·   PATIENCE '+m.leaves,180,70,12,U.mint);
          R(48,100,264,267,'#30283b',20);
          T('THE HOST ASKED FOR',180,132,12,U.muted);
          T(target+' ml',180,160,29,U.yellow);
          R(127,184,106,151,'#171723',18);
          const h=130*m.ml/100,mark=130*(1-target/100);
          R(137,205+130-h,86,h,'#bf769b',12);
          L(113,205+mark,247,205+mark,U.yellow,4);
          T('GOLD LINE',91,207+mark,9,U.yellow);
          T(m.ml+' ml',180,348,15,U.white);
          T(m.note,180,393,11,m.note.startsWith('Lovely')?U.mint:U.white);
          T('Pour · empty · serve',180,435,11,U.muted);
        }
      };
    }
  );
})();
