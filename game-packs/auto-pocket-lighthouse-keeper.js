/* Pocket Lighthouse Keeper — turn the beacon to each ship's bearing and signal the harbor. */
(() => {
  'use strict';
  const directions=['NORTH','EAST','SOUTH','WEST'];
  const harbors=[
    {name:'NORTH COVE',ships:[1,3,2]},
    {name:'TIDAL PASS',ships:[2,0,3]},
    {name:'STORM POINT',ships:[3,1,0]}
  ];
  window.PocketOddities.register(
    ['Pocket Lighthouse Keeper','reflex','🗼','Guide ships safely into three harbors by aiming a rotating lighthouse beacon at each vessel.','Rotate the beacon LEFT or RIGHT until it points toward the incoming ship, then FLASH to signal it. Each harbor has three ships. A wrong signal costs a mistake; three mistakes end the night watch. Complete all three harbors for 60 points.'],
    api=>{
      const {base,R,O,S,L,T}=api.art;
      let s;
      function controls(){
        api.controls([
          ['ROTATE LEFT','left',true],['FLASH BEACON','flash',true],
          ['ROTATE RIGHT','right',true],['RESTART WATCH','restart',false]
        ]);
      }
      function reset(){
        s=api.state;
        Object.assign(s,{harbor:0,ship:0,angle:0,mistakes:0,elapsed:0,t:110,score:0,ended:false,note:'Aim the beam at the ship, then flash.'});
        controls();
      }
      function finish(won,message){if(!s.ended)api.finish(won,message);}
      function rotate(step){
        s.angle=(s.angle+step+4)%4;
        s.note='Beacon points '+directions[s.angle]+'.';
        api.beep(360+s.angle*55);
      }
      function flash(){
        if(s.ended)return;
        const target=harbors[s.harbor].ships[s.ship];
        if(s.angle!==target){
          s.mistakes++;s.note='Missed signal. Ship is still waiting to see the correct beam. '+s.mistakes+'/3 mistakes.';
          api.beep(150);
          if(s.mistakes>=3)finish(false,'Three ships missed their beacon signal. The lighthouse watch is over.');
          return;
        }
        api.beep(650);
        s.ship++;
        if(s.ship===3){
          api.addScore(20);
          if(s.harbor===harbors.length-1){
            finish(true,'All nine ships guided safely home. The lighthouse watch is complete!');
            return;
          }
          s.harbor++;s.ship=0;s.angle=0;
          s.note='Harbor cleared. A new fleet is approaching '+harbors[s.harbor].name+'.';
        }else{
          s.note='Signal received. Next vessel approaching from '+directions[harbors[s.harbor].ships[s.ship]]+'.';
        }
      }
      return{
        init(){reset();},
        action(name){
          if(name==='restart'){reset();return;}
          if(!s||s.ended)return;
          if(name==='left')rotate(-1);
          else if(name==='right')rotate(1);
          else if(name==='flash')flash();
        },
        update(dt){if(s&&!s.ended)s.elapsed+=Math.max(0,Number(dt)||0);},
        timeout(){finish(false,'The night watch ended before all ships reached harbor.');},
        draw(){
          if(!s)return;
          const harbor=harbors[s.harbor],target=harbor.ships[s.ship]??0;
          const cx=180,cy=225;
          const endpoints=[[180,112],[292,225],[180,338],[68,225]];
          const [ex,ey]=endpoints[s.angle];
          base('#142638');R(0,0,360,450,'#142638');
          T('LIGHTHOUSE KEEPER',180,29,21,'#f4d99d');
          T(harbor.name+'  ·  HARBOR '+(s.harbor+1)+'/3',180,55,11,'#b8d9e7');
          T('SHIP '+(s.ship+1)+'/3  ·  MISSES '+s.mistakes+'/3',180,78,11,s.mistakes?'#ffad9d':'#f5e8c9');
          R(24,99,312,263,'#1e3b50',13);
          for(let i=0;i<4;i++){
            const [x,y]=endpoints[i];
            L(cx,cy,x,y,'#31546a',1);
            T(directions[i][0],x,y,11,'#8eb4c5');
          }
          O(cx,cy,42,'#e0b86f');
          R(cx-15,cy-45,30,90,'#e8d8b1',6);
          O(cx,cy-31,10,'#fff0bb');
          L(cx,cy-32,ex,ey,'#ffe59a',5);
          L(cx,cy-32,ex,ey,'#fff5cf',2);
          const [sx,sy]=endpoints[target];
          O(sx,sy,15,'#e7a16e');
          T('SHIP',sx,sy+31,8,'#f6e5c9');
          O(cx,cy,5,'#243c50');
          R(24,374,312,48,'#1e3b50',9);
          T('BEAM '+directions[s.angle]+'  ·  TARGET '+directions[target],180,394,11,'#f4d99d');
          T(s.note,180,440,9,'#b8d9e7');
        }
      };
    }
  );
})();
