/* Pocket Kintsugi Studio — restore three ceramic vessels by rotating their fragments into alignment. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kintsugi Studio','puzzle','🏺',
      'Restore three treasured ceramic vessels by turning each fragment until its golden repair seam lines up.',
      'Select SHARD 1, 2 or 3, then tap ROTATE to turn it clockwise in quarter-turns. When all three fragments match the repair guide, tap CHECK REPAIR. Three failed checks end the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const rounds=[
        {name:'TEA BOWL',target:[1,2,3],hint:'A calm, shallow bowl with three clean breaks.'},
        {name:'MOON VASE',target:[3,1,2],hint:'A tall vessel with a narrow neck.'},
        {name:'TRAVEL CUP',target:[2,3,1],hint:'A sturdy cup ready for one final journey.'}
      ];
      function reset(s){
        s.round=0;s.rotations=[0,0,0];s.selected=0;s.misses=0;s.score=0;
        s.timer=120;s.note='Select a shard and turn it to match the gold guide.';
        s.ended=false;
      }
      function controls(){
        api.controls([
          ['SHARD 1','piece-0',true],['SHARD 2','piece-1',true],['SHARD 3','piece-2',true],
          ['ROTATE ↻','rotate',true],['CHECK REPAIR','check',true],['RESTART','restart']
        ]);
      }
      return {
        init(){reset(api.state);controls();},
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);controls();return;}
          if(s.ended)return;
          if(name==='piece-0'||name==='piece-1'||name==='piece-2'){
            s.selected=Number(name.slice(-1));
            s.note='Shard '+(s.selected+1)+' selected. Turn it to the gold guide.';
            api.beep(300+s.selected*45);return;
          }
          if(name==='rotate'){
            s.rotations[s.selected]=(s.rotations[s.selected]+1)%4;
            s.note='Shard '+(s.selected+1)+' rotated '+s.rotations[s.selected]+' quarter-turns.';
            api.beep(390);return;
          }
          if(name!=='check')return;
          const target=rounds[s.round].target;
          if(s.rotations.every((v,i)=>v===target[i])){
            api.addScore(20);api.beep(660+s.round*70);s.round++;
            if(s.round===rounds.length){
              api.finish(true,'All three vessels are whole again. Their golden seams tell a new story.');
              return;
            }
            s.rotations=[0,0,0];s.selected=0;
            s.note='Beautiful repair. Next vessel: '+rounds[s.round].name+'.';
          }else{
            s.misses++;api.beep(155);
            const wrong=s.rotations.map((v,i)=>v===target[i]?null:i+1).filter(v=>v!==null);
            s.note='The seams do not meet on shard '+wrong.join(', ')+'. Adjust and check again. '+s.misses+'/3 failed checks.';
            if(s.misses>=3)api.finish(false,'Three repair checks failed. The fragments need a steadier hand.');
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));
          if(s.timer===0)api.finish(false,'The restoration session ended before the vessels were complete.');
        },
        timeout(){
          if(!api.state.ended)api.finish(false,'The restoration session ended before the vessels were complete.');
        },
        draw(){
          const s=api.state,idx=Math.min(s.round,rounds.length-1),round=rounds[idx];
          base('#242a32');R(0,0,360,450,'#242a32');
          T('KINTSUGI STUDIO',180,29,20,'#f4d58b');
          T('VESSEL '+Math.min(s.round+1,3)+' / 3  ·  '+round.name,180,55,11,'#e8e2d6');
          R(18,78,324,42,'#3a4148',8);T(round.hint,180,99,10,'#d9d2c4');
          for(let i=0;i<3;i++){
            const x=66+i*114,selected=s.selected===i;
            R(x-48,139,96,174,selected?'#65553e':'#3a4148',10);
            O(x,208,34,'#c8bba4');O(x,208,27,'#8d9a9a');
            const a=s.rotations[i]*Math.PI/2;
            L(x-18*Math.cos(a),208-18*Math.sin(a),x+18*Math.cos(a),208+18*Math.sin(a),'#f2c96f',5);
            L(x-12*Math.sin(a),208-12*Math.cos(a),x+12*Math.sin(a),208+12*Math.cos(a),'#f7e4b3',3);
            O(x,208,5,'#f2c96f');
            T('SHARD '+(i+1),x,263,10,selected?'#ffe7a5':'#e8e2d6');
            T('TURN '+s.rotations[i]+'/3',x,282,9,'#d5c7a6');
            if(selected)T('SELECTED',x,300,8,'#ffe7a5');
          }
          R(30,329,300,36,'#4a463c',8);
          T('GOLD GUIDE  ·  MATCH ALL THREE SEAMS',180,351,10,'#f4d58b');
          T('FAILED CHECKS '+s.misses+'/3     TIME '+Math.ceil(s.timer)+'s',180,389,11,'#e8e2d6');
          T(s.note,180,423,9,'#f3e7d2');
        }
      };
    }
  );
})();
