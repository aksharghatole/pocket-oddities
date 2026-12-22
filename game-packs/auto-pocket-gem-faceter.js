/* Pocket Gem Faceter — cut precise facets to reveal three brilliant stones. */
(() => {
  'use strict';
  const angles=[30,45,60,75];
  const stones=[
    {name:'CITRINE',color:'#f0b84f',targets:[45,60,45],hint:'Warm gold · bright table facets'},
    {name:'SAPPHIRE',color:'#6b9de2',targets:[60,45,75],hint:'Deep blue · steep crown facets'},
    {name:'TOURMALINE',color:'#67c69a',targets:[30,60,45],hint:'Green crystal · balanced pavilion'}
  ];
  window.PocketOddities.register(
    ['Pocket Gem Faceter','puzzle','💎','Reveal three rough gemstones by cutting each facet at its precise target angle.','Read the target angle, choose 30°, 45°, 60° or 75°, then CUT FACET. Finish three facets on each stone. Three incorrect cuts or an exhausted shift ends the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      function reset(s){
        s.stone=0;s.facet=0;s.angle=45;s.errors=0;s.timer=110;s.t=110;
        s.score=0;s.ended=false;s.note='Choose an angle, then cut the first facet.';
      }
      function complete(s){
        api.addScore(35);
        api.beep(560+s.facet*65);
        s.facet++;
        if(s.facet>=stones[s.stone].targets.length){
          s.stone++;s.facet=0;
          if(s.stone>=stones.length){
            api.addScore(Math.ceil(s.timer));
            api.finish(true,'Nine precise facets! Three brilliant stones leave the workshop.');
            return;
          }
          s.note=stones[s.stone].name+' is on the dop. Find its first angle.';
        }else s.note='Clean facet. Set the next angle.';
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['30°','angle-30',true],['45°','angle-45',true],
            ['60°','angle-60',true],['75°','angle-75',true],
            ['CUT FACET','cut',true],['RESTART','restart',true]
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name.startsWith('angle-')){
            const next=Number(name.slice(6));
            if(angles.includes(next)){s.angle=next;s.note='Set to '+next+'°. Press CUT FACET when ready.';}
            return;
          }
          if(name!=='cut')return;
          const stone=stones[s.stone],target=stone.targets[s.facet];
          if(s.angle!==target){
            s.errors++;s.note='Off-angle cut. Target is '+target+'°; reset the wheel carefully.';
            api.beep(155);
            if(s.errors>=3)api.finish(false,'Three facets were cut off-angle. The rough stones are lost.');
            return;
          }
          complete(s);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-dt);s.t=s.timer;
          if(s.timer<=0)api.finish(false,'The polishing shift ended before all three stones were finished.');
        },
        timeout(){
          const s=api.state;
          if(!s.ended)api.finish(false,'The polishing shift ended before all three stones were finished.');
        },
        draw(){
          const s=api.state,stone=stones[Math.min(s.stone,stones.length-1)];
          const target=stone.targets[Math.min(s.facet,2)];
          base('#171d32');R(0,0,360,450,'#171d32');
          T('POCKET GEM FACETER',180,30,20,'#f3d28b');
          T('STONE '+Math.min(s.stone+1,3)+' / 3 · '+stone.name,180,59,11,'#b9d5f4');
          T('ERRORS '+s.errors+'/3',278,82,10,'#ffb39f');
          R(34,94,292,196,'#27334d',16);
          const cx=180,cy=190;
          const pts=[[cx,cy-77],[cx+72,cy-29],[cx+54,cy+56],[cx,cy+78],[cx-54,cy+56],[cx-72,cy-29]];
          for(let i=0;i<pts.length;i++)L(pts[i][0],pts[i][1],pts[(i+1)%pts.length][0],pts[(i+1)%pts.length][1],stone.color,4);
          L(cx,cy-77,cx,cy+78,'#e8f1ff',2);
          L(cx-72,cy-29,cx+72,cy-29,'#e8f1ff',2);
          L(cx-54,cy+56,cx+54,cy+56,'#e8f1ff',2);
          L(cx-72,cy-29,cx+54,cy+56,'#e8f1ff',2);
          L(cx+72,cy-29,cx-54,cy+56,'#e8f1ff',2);
          O(cx,cy,8,'#fff4c9');
          T(stone.hint,180,275,9,'#c7d4ed');
          R(42,309,276,62,'#303d5a',10);
          T('TARGET FACET',104,330,10,'#b8cbe6');
          T(target+'°',245,347,28,'#f5d58e');
          T('SELECTED '+s.angle+'°',180,392,14,s.angle===target?'#9de8be':'#ffb39f');
          T('FACETS '+s.facet+'/3  ·  TIME '+Math.ceil(s.timer)+'s',180,417,11,'#dce7f8');
          T(s.note,180,441,9,'#c7d4ed');
          if(s.ended){
            R(42,164,276,112,'#101629',14);
            T(s.stone>=3?'GEM SET COMPLETE':'CUTTING STOPPED',180,203,16,s.stone>=3?'#9de8be':'#ffb39f');
            T('Stones finished: '+Math.min(s.stone,3)+' / 3',180,236,12,'#e7efff');
          }
        }
      };
    }
  );
})();
