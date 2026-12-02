/* Pocket Soot Sprites — catch the moonlit visitors, not their ash decoys. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Soot Sprites','reflex','🧹','Tiny moonlit visitors are sneaking through four chimney pots. Catch the silver sprite; leave the ash decoy alone.','Tap the chimney holding the silver sprite. An ash decoy appears elsewhere each round. Catch eight sprites; three wrong taps end the sweep.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const sprites=[2,0,3,1,0,2,1,3];
      const ash=[0,3,1,2,3,1,2,0];
      function choose(lane){
        const m=api.state;
        if(m.ended)return;
        if(lane===sprites[m.wave]){
          m.feedback='Caught! A tiny star joins the sweep.';
          api.addScore(5);
        }else{
          m.misses++;
          m.feedback=lane===ash[m.wave]?'Ash puff! The sprite slipped away.':'Wrong chimney. The sprite darted off.';
          api.beep(150);
        }
        m.wave++;
        if(m.misses>=3)api.finish(false,'Three sprites escaped into the night. Try another sweep.');
        else if(m.wave===sprites.length)api.finish(true,'Eight sprites safely tucked into the moonlit belfry!');
      }
      return {
        init(){
          const m=api.state;m.wave=0;m.misses=0;m.feedback='Find the silver sprite in the chimney row.';
          api.controls([['CHIMNEY 1','chimney-0'],['CHIMNEY 2','chimney-1'],['CHIMNEY 3','chimney-2'],['CHIMNEY 4','chimney-3']]);
        },
        action(name){const match=/^chimney-([0-3])$/.exec(name);if(match)choose(Number(match[1]));},
        tap(x,y){if(y>=132&&y<=350)choose(Math.max(0,Math.min(3,Math.floor(x/90))));},
        draw(){
          const m=api.state,show=Math.min(m.wave,sprites.length-1);
          base('#151a30');R(0,0,360,450,'#151a30',0);
          T('POCKET SOOT SPRITES',180,39,20,U.yellow);
          T('SPRITES '+Math.min(m.wave+1,8)+' / 8     MISSES '+m.misses+' / 3',180,70,11,U.mint);
          T('CATCH THE SILVER VISITOR',180,106,11,U.white);
          for(let lane=0;lane<4;lane++){
            const x=lane*90+9;
            R(x,139,72,184,lane===sprites[show]?'#34405a':'#252d44',12);
            T('POT '+(lane+1),x+36,160,9,U.mint);
            R(x+8,184,56,92,'#30374a',8);
            R(x+3,269,66,13,'#927a65',6);
            if(lane===sprites[show]){
              O(x+36,222,22,'#d8e9ff');
              T('✦',x+36,229,21,'#334262');
              O(x+36,222,29,'#a8c9ff');
              T('✦',x+36,229,21,'#334262');
            }else if(lane===ash[show]){
              O(x+27,226,13,'#858797');O(x+43,218,16,'#9a9aaa');O(x+51,230,11,'#777b8d');
              T('· ·',x+36,261,10,U.white);
            }else{
              T('…',x+36,228,22,'#697187');
            }
          }
          T(m.feedback,180,354,10,m.misses?U.yellow:U.mint);
          R(53,382,254,38,'#252f49',12);
          T('ONE QUICK TAP PER CHIMNEY',180,407,10,U.yellow);
          T('Catch the glow. Let the ash drift.',180,438,9,U.white);
        }
      };
    }
  );
})();
