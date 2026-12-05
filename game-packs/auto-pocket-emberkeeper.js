/* Pocket Emberkeeper — keep a tiny stove ember alive without smothering it. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Emberkeeper','strategy','🔥','Nurse one stubborn ember through a windy night.','Watch the heat meter. Tap BELLOWS to warm a cooling ember, but wait if it is already bright: three overheated blasts smother the fire. Keep the ember alive until dawn.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function puff() {
        const s=api.state;
        if(s.ended)return;
        if(s.heat>=72) {
          s.smoke++;
          s.note='Too hot — ash in the bellows! '+s.smoke+'/3.';
          api.beep(145);
          if(s.smoke>=3)api.finish(false,'Three smoky blasts smothered the ember.');
          return;
        }
        s.heat=clamp(s.heat+20,0,100);
        s.puffs++;
        s.note=s.heat>62?'A bright flare. Let it breathe.':'A warm little glow.';
        api.addScore(5);
        api.beep(360+s.heat*2);
      }
      return {
        init() {
          const s=api.state;
          s.t=20;s.heat=46;s.smoke=0;s.puffs=0;s.survived=0;s.note='A gentle puff when it starts to fade.';
          api.controls([['BELLOWS','puff',true]]);
        },
        action(name) { if(name==='puff')puff(); },
        update(dt) {
          const s=api.state;
          if(s.ended)return;
          const step=Math.min(dt,0.08);
          s.survived+=step;
          s.heat=Math.max(0,s.heat-4.3*step);
          if(s.heat<=8) {
            api.finish(false,'The night wind stole the last spark.');
            return;
          }
          if(s.survived>=20)api.finish(true,'Dawn! The little stove is still glowing.');
        },
        timeout(){if(!api.state.ended)api.finish(true,'Dawn! The little stove is still glowing.');},
        draw() {
          const s=api.state;
          const warm=s.heat>72?'#ff745f':s.heat>42?'#ffc56d':'#93c7dd';
          base('#171a31');
          T('POCKET EMBERKEEPER',180,35,20,'#ffddb0');
          T('NIGHT '+Math.min(20,Math.floor(s.survived))+' / 20',180,66,13,'#c5d1ea');
          T('SMOKY BLASTS '+s.smoke+' / 3',180,89,12,'#ffaaa0');
          R(38,110,284,230,'#2b304b',22);
          R(57,130,246,95,'#191d34',15);
          T('EMBER HEAT',180,151,12,'#c7cce0');
          R(78,178,204,24,'#38405c',12);
          R(80,180,200*s.heat/100,20,warm,10);
          for(let i=0;i<5;i++)L(83+i*48,175,83+i*48,203,'#fff5db',1);
          T(Math.round(s.heat)+'°',180,217,17,'#fff1cc');
          O(180,282,47,'#63394a');O(180,285,31,'#a6403c');
          const core=8+s.heat*.22;
          O(180,272,core,warm);O(180,266,core*.47,'#fff3b6');
          for(let i=0;i<4;i++) {
            const x=130+i*34, sway=Math.sin(s.survived*2+i)*8;
            L(x,322,x+sway,299,'#e7b57a',3);
          }
          T(s.note,180,376,11,'#eef0ff');
          T('Low heat: puff · high heat: wait',180,410,11,'#b7c2df');
        }
      };
    }
  );
})();
