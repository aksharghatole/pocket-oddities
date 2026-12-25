/* Pocket Glider Trim School — tune a paper glider for changing mountain winds. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Glider Trim School','strategy','🪂','Tune a training glider to land safely in three changing wind conditions.','Read each wind briefing, set the elevator pitch and move the ballast. Launch only when the trim matches the conditions. Three bad landings end the flight school.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const U=api.colors;
      const stages=[
        {name:'RIDGE RUN',wind:'HEADWIND · 12 KT',direction:'Wind pushes against the nose.',pitch:0,ballast:-1,clue:'Keep the nose level; shift weight forward.'},
        {name:'CROSSWIND PASS',wind:'CROSSWIND · 18 KT',direction:'A strong gust lifts the left wing.',pitch:1,ballast:1,clue:'Raise the nose slightly; move weight aft.'},
        {name:'VALLEY GLIDE',wind:'TAILWIND · 9 KT',direction:'A steady push from behind the tail.',pitch:-1,ballast:0,clue:'Lower the nose; keep weight centered.'}
      ];
      const pitchNames=['NOSE DOWN','PITCH LEVEL','NOSE UP'];
      const ballastNames=['BALLAST FORWARD','BALLAST CENTER','BALLAST AFT'];
      function reset(m){
        m.stage=0;m.pitch=0;m.ballast=0;m.lives=3;m.landed=0;m.score=0;
        m.t=110;m.elapsed=0;m.ended=false;m.won=false;
        m.note='Read the wind. Set your trim, then fly.';
        m.lastFlight='';m.flightQuality=0;
      }
      function finish(m,won,message){
        if(m.ended)return;
        m.ended=true;m.won=won;api.finish(won,message);
      }
      return {
        init(){
          const m=api.state;reset(m);
          api.controls([
            ['NOSE DOWN','pitch-down'],['PITCH LEVEL','pitch-level'],['NOSE UP','pitch-up'],
            ['BALLAST FORWARD','ballast-forward'],['BALLAST CENTER','ballast-center'],['BALLAST AFT','ballast-aft'],
            ['FLY','launch'],['RESTART','restart']
          ]);
        },
        action(name){
          const m=api.state;
          if(name==='restart'){reset(m);return;}
          if(m.ended)return;
          if(name==='pitch-down')m.pitch=-1;
          else if(name==='pitch-level')m.pitch=0;
          else if(name==='pitch-up')m.pitch=1;
          else if(name==='ballast-forward')m.ballast=-1;
          else if(name==='ballast-center')m.ballast=0;
          else if(name==='ballast-aft')m.ballast=1;
          else if(name==='launch'){
            const target=stages[m.stage];
            if(!target)return;
            if(m.pitch===target.pitch&&m.ballast===target.ballast){
              m.landed++;m.lastFlight='CLEAN LANDING';m.flightQuality=1;
              api.addScore(20);api.beep(660);
              if(m.landed===stages.length){finish(m,true,'Three clean landings. Your glider is ready for the open sky.');return;}
              m.stage++;m.pitch=0;m.ballast=0;
              m.note='Excellent trim. Read the next wind briefing.';
            }else{
              m.lives--;m.lastFlight='ROUGH LANDING';m.flightQuality=-1;
              api.beep(170);
              if(m.lives<=0){finish(m,false,'Three rough landings. The flight school is closed for today.');return;}
              m.note='The glider drifted off the landing strip. Re-trim and try again.';
            }
          }
        },
        timeout(){finish(api.state,false,'Time ran out before the glider completed its training flights.');},
        draw(){
          const m=api.state,s=stages[m.stage]||stages[2];
          base('#142238');
          R(0,0,360,450,'#142238');
          T('GLIDER TRIM SCHOOL',180,34,19,U.yellow);
          T('FLIGHT '+Math.min(m.stage+1,3)+' / 3',88,66,11,U.mint);
          T('LIVES '+m.lives+' / 3',276,66,11,m.lives<3?U.pink:U.white);
          R(25,84,310,104,'#203750',13);
          T(s.name,180,107,15,U.white);
          T(s.wind,180,132,13,U.yellow);
          T(s.direction,180,154,10,U.muted);
          T(s.clue,180,176,10,U.mint);
          R(25,204,310,145,'#1c3149',13);
          T('YOUR GLIDER',180,225,11,U.white);
          L(79,278,281,278,'#6d8299',2);
          L(180,244,180,313,'#526d85',1);
          L(180,278,250,278+m.pitch*22,'#f4d17a',5);
          L(180,278,180+m.ballast*35,295,'#8fe0ca',4);
          O(180,278,6,U.white);
          T('PITCH: '+(m.pitch<0?'DOWN':m.pitch>0?'UP':'LEVEL'),105,326,10,U.yellow);
          T('WEIGHT: '+(m.ballast<0?'FORWARD':m.ballast>0?'AFT':'CENTER'),255,326,10,U.mint);
          R(25,359,310,48,'#203750',12);
          T(m.note,180,379,10,U.white);
          T('CLEAN LANDINGS '+m.landed+' / 3',180,395,10,U.mint);
          T(m.lastFlight,180,430,12,m.flightQuality>0?U.mint:m.flightQuality<0?U.pink:U.muted);
          if(m.ended){
            R(47,185,266,72,'#0b1727',12);
            T(m.won?'FLIGHT SCHOOL PASSED':'FLIGHT SCHOOL CLOSED',180,214,15,m.won?U.mint:U.pink);
            T(m.landed+' clean landings · '+m.lives+' lives left',180,238,10,U.white);
          }
        }
      };
    }
  );
})();
