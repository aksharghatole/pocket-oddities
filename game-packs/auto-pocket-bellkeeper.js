/* Pocket Bellkeeper — match each moth's chime to the right bell. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bellkeeper','reflex','🔔','Fog has hidden the path home. Match eight moth-chimes to the village bells before the night runs out.','Watch the glowing chime mark and tap the bell with the same pitch. A wrong bell costs a lantern, but you can retry the same moth. Three mistakes end the watch.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const tune=[2,0,3,1,1,2,0,3];
      const names=['LOW','MID LOW','MID HIGH','HIGH'];
      const hz=[262,330,392,523];
      const colors=['#8bc8ef','#a8e6c4','#f2c76b','#eb9bb3'];
      const glyphs=['●','◐','◑','○'];
      function ring(n){
        const m=api.state;if(m.ended)return;
        if(n===tune[m.step]){
          m.step++;m.message='Right bell. One moth found its way home.';
          api.addScore(1);api.beep(hz[n]);
          if(m.step===tune.length){api.finish(true,'Eight small lights found their way home. The village can sleep.');return;}
        }else{
          m.misses++;m.message='Not that chime. Listen again; this moth is still waiting.';
          api.beep(150);
          if(m.misses>=3){api.finish(false,'Three moths lost in the fog. The bells will be here tomorrow.');return;}
        }
      }
      return {
        init(){
          const m=api.state;m.step=0;m.misses=0;m.message='Match the glowing chime to its bell.';
          api.controls(names.map((label,i)=>[label,'bell-'+i]));
        },
        action(name){const match=/^bell-([0-3])$/.exec(name);if(match)ring(Number(match[1]));},
        tap(x,y){if(y<260||y>410)return;const n=Math.max(0,Math.min(3,Math.floor((x-25)/78)));ring(n);},
        draw(){
          const m=api.state,target=tune[Math.min(m.step,tune.length-1)];
          base('#111a2a');R(0,0,360,450,'#111a2a',0);
          T('POCKET BELLKEEPER',180,38,21,U.yellow);
          T('MOTHS HOME  '+m.step+' / 8     FOG  '+m.misses+' / 3',180,69,11,U.mint);
          R(45,99,270,110,'#202e45',16);
          T('THE LOST CHIME',180,126,10,U.white);
          O(180,168,31,colors[target]);O(180,168,19,'#172337');
          T(glyphs[target],180,177,28,colors[target]);
          T(names[target],180,221,12,colors[target]);
          T('TAP THE MATCHING VILLAGE BELL',180,262,10,U.mint);
          for(let i=0;i<4;i++){
            const x=64+i*77;
            R(x-29,290,58,76,'#283750',13);
            O(x,321,20,colors[i]);O(x,321,12,'#172337');
            T(glyphs[i],x,327,17,colors[i]);
            T(names[i],x,352,7,U.white);
          }
          T(m.message,180,397,9,U.white);
          for(let i=0;i<3;i++)O(153+i*27,424,6,i<m.misses?'#ed806c':'#46576e');
          T('Wrong bell? The same moth waits for another try.',180,442,8,U.muted);
        }
      };
    }
  );
})();
