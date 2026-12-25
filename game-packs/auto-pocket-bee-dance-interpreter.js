/* Pocket Bee Dance Interpreter — decode a scout bee's waggle dance to find the nectar patch. */
(() => {
  'use strict';
  const rounds = [
    {name:'CLOVER MEADOW',direction:'NE',distance:'FAR',bearing:45,beats:6,flower:'CLOVER'},
    {name:'HEATHER BANK',direction:'SW',distance:'NEAR',bearing:225,beats:2,flower:'HEATHER'},
    {name:'SUNFLOWER FIELD',direction:'E',distance:'MID',bearing:90,beats:4,flower:'SUNFLOWER'}
  ];
  const headings=['N','NE','E','SE','S','SW','W','NW'];
  const ranges=['NEAR','MID','FAR'];
  const angle={N:0,NE:45,E:90,SE:135,S:180,SW:225,W:270,NW:315};
  window.PocketOddities.register(
    ['Pocket Bee Dance Interpreter','puzzle','🐝','Read a scout bee’s waggle dance and guide the hive to three nectar-rich flower patches.','The bee’s waggle angle points toward the flowers relative to the sun. Dance duration reveals distance: short is NEAR, medium is MID, long is FAR. Select a compass heading and distance, then send the foragers. Complete three flights before time runs out. Three wrong readings end the survey.'],
    api => {
      const {base,R,O,L,T}=api.art;
      function reset(s){Object.assign(s,{stage:0,heading:'N',distance:'NEAR',mistakes:0,score:0,elapsed:0,remaining:100,ended:false,note:'Decode the waggle angle and duration.',lastResult:null});}
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function deliver(){
        const s=api.state;if(s.ended)return;
        const r=rounds[s.stage];
        if(s.heading===r.direction&&s.distance===r.distance){
          api.addScore(20);api.beep(620+s.stage*80);s.lastResult='FOUND';s.stage++;
          if(s.stage===rounds.length){finish(true,'Three nectar routes mapped. The whole hive is thriving!');return;}
          s.heading='N';s.distance='NEAR';s.note='Excellent flight! A new scout is dancing.'; 
        }else{
          s.mistakes++;api.beep(170);s.lastResult='MISREAD';
          s.note=s.heading!==r.direction?'The bearing is off. Recheck the bee’s angle.':'The direction is right, but the waggle duration gives a different distance.';
          if(s.mistakes>=3)finish(false,'Three scout dances misread. The nectar window has closed.');
        }
      }
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='deliver'){deliver();return;}
        if(name.startsWith('heading-')){const h=name.slice(8);if(headings.includes(h))s.heading=h;return;}
        if(name.startsWith('range-')){const d=name.slice(6);if(ranges.includes(d))s.distance=d;}
      }
      const controls=[
        ['NORTH','heading-N'],['NORTH-EAST','heading-NE'],['EAST','heading-E'],['SOUTH-EAST','heading-SE'],
        ['SOUTH','heading-S'],['SOUTH-WEST','heading-SW'],['WEST','heading-W'],['NORTH-WEST','heading-NW'],
        ['NEAR','range-NEAR'],['MID','range-MID'],['FAR','range-FAR'],['SEND FORAGERS','deliver',true],['RESTART','restart']
      ];
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        tap(x,y){
          const s=api.state;if(s.ended)return;
          const dx=x-180,dy=180-y;
          if(Math.hypot(dx,dy)<34||Math.hypot(dx,dy)>112)return;
          const sector=Math.round((Math.atan2(dx,dy)/(Math.PI/4)+8)%8);
          action('heading-'+headings[sector]);
        },
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,100-s.elapsed);if(s.remaining<=0)finish(false,'The flowers have closed before the foragers could be guided.');},
        timeout(){finish(false,'The flowers have closed before the foragers could be guided.');},
        draw(){
          const s=api.state,r=rounds[Math.min(s.stage,2)];
          base('#172d27');R(0,0,360,450,'#172d27');
          T('BEE DANCE INTERPRETER',180,27,18,'#f5e6ad');
          T('FLIGHT '+Math.min(s.stage+1,3)+'/3 · '+r.flower,180,51,11,'#b9e0a9');
          T('SCORE '+s.score+'   MISREADS '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,73,10,'#f1d18c');
          R(28,88,304,48,'#28463a',9);
          T('SCOUT DANCE · WAGGLE ANGLE '+r.bearing+'°',180,107,10,'#f5e8c4');
          T('WAGGLE DURATION · '+r.beats+' BEATS',180,124,10,'#f5e8c4');
          O(180,247,35,'#e8b94e');T('HIVE',180,251,10,'#293b2d');
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4,x=180+Math.sin(a)*91,y=247-Math.cos(a)*91;
            O(x,y,18,s.heading===headings[i]?'#f4d47e':'#3f6851');
            T(headings[i],x,y+4,9,'#fff6d8');
          }
          R(28,354,304,62,'#28463a',9);
          T('YOUR READING',180,372,10,'#b8d9a7');
          T('BEARING '+angle[s.heading]+'°  ·  DISTANCE '+s.distance,180,395,11,'#fff0c6');
          T(s.note,180,438,8,s.mistakes?'#ffb5a1':'#c4dfc0');
        }
      };
    }
  );
})();