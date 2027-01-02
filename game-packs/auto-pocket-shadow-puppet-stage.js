/* Pocket Shadow Puppet Stage — build silhouettes with simple puppets, facing and lamp height. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Shadow Puppet Stage','puzzle','🎭','Compose three crisp shadow scenes by choosing a puppet, facing and lamp height.','Read each stage cue, select the matching puppet, turn it toward the correct side, set the lamp height, then cast the shadow.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const scenes=[
        {name:'Moonlit Heron',cue:'A tall bird faces the moon.',puppet:'heron',facing:'left',height:'high',symbol:'♜'},
        {name:'River Crossing',cue:'A fish swims downstream.',puppet:'fish',facing:'right',height:'low',symbol:'◈'},
        {name:'Mountain Fox',cue:'A fox watches the sunrise.',puppet:'fox',facing:'left',height:'middle',symbol:'♟'}
      ];
      const puppets=['heron','fish','fox'];
      const facings=['left','right'];
      const heights=['low','middle','high'];
      function reset(m){
        m.score=0;m.round=0;m.misses=0;m.puppet='heron';m.facing='left';m.height='middle';
        m.t=110;m.elapsed=0;m.note='Set the puppet, facing and lamp height.';m.ended=false;
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['HERON','puppet-heron'],['FISH','puppet-fish'],['FOX','puppet-fox'],
            ['FACE LEFT','face-left'],['FACE RIGHT','face-right'],
            ['LAMP LOW','height-low'],['LAMP MID','height-middle'],['LAMP HIGH','height-high'],
            ['CAST SHADOW','cast'],['RESTART','restart']
          ]);
        },
        action(name){
          const m=api.state;
          if(name==='restart'){reset(m);return;}
          if(m.ended)return;
          if(name.startsWith('puppet-')&&puppets.includes(name.slice(7))){m.puppet=name.slice(7);return;}
          if(name.startsWith('face-')&&facings.includes(name.slice(5))){m.facing=name.slice(5);return;}
          if(name.startsWith('height-')&&heights.includes(name.slice(7))){m.height=name.slice(7);return;}
          if(name!=='cast')return;
          const target=scenes[m.round];
          if(m.puppet===target.puppet&&m.facing===target.facing&&m.height===target.height){
            api.addScore(20);m.round++;m.misses=0;
            if(m.round===scenes.length){m.ended=true;api.finish(true,'Three perfect silhouettes! The audience gives you a standing ovation.');return;}
            m.note='Beautiful shadow. Next stage: '+scenes[m.round].name+'.';
          }else{
            m.misses++;m.note='The silhouette is off. Adjust the puppet, facing or lamp.';
            api.beep(180);
            if(m.misses>=3){m.ended=true;api.finish(false,'The curtain falls. Three shadow casts missed their cue.');}
          }
        },
        update(dt){
          const m=api.state;if(m.ended)return;
          m.t=Math.max(0,m.t-dt);m.elapsed+=dt;
          if(m.t<=0){m.ended=true;api.finish(false,'The theatre ran out of time before the final curtain.');}
        },
        draw(){
          const m=api.state,s=scenes[Math.min(m.round,2)];
          base('#172033');
          T('SHADOW PUPPET STAGE',180,36,19,U.yellow);
          T('STAGE '+Math.min(m.round+1,3)+' / 3',180,62,12,U.mint);
          R(24,88,312,230,'#26364b',15);
          R(44,110,272,178,'#d9b878',10);
          R(57,123,246,152,'#f2dca8',8);
          O(180,196,55,'rgba(28,37,53,.10)');
          const cx=180,cy=m.height==='high'?163:m.height==='low'?232:198;
          L(80,145,cx,cy,'#fff4d6',3);
          O(80,145,12,'#fff0a6');
          const silhouette=m.puppet==='heron'?'♜':m.puppet==='fish'?'◈':'♟';
          T(silhouette,cx,cy+12,76,'#273044');
          T(m.facing==='left'?'◀':'▶',cx+(m.facing==='left'?-43:43),cy+8,25,'#273044');
          T(s.name,180,344,17,U.white);
          T(s.cue,180,369,12,U.mint);
          T('PUPPET '+m.puppet.toUpperCase()+' · '+m.facing.toUpperCase()+' · LAMP '+m.height.toUpperCase(),180,398,10,U.yellow);
          T('MISSES '+m.misses+'/3  ·  '+Math.ceil(m.t)+'s',180,428,12,U.white);
          T(m.note,180,447,10,U.muted);
        }
      };
    }
  );
})();
