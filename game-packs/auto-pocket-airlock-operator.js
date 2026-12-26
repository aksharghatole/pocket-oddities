/* Pocket Airlock Operator — safely cycle pressure before opening either hatch. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Airlock Operator','strategy','🚀','Operate a three-stage space airlock by equalizing cabin pressure before cycling the hatches.','Close the inner hatch, vent the airlock to the exterior pressure, open and close the outer hatch, then pump back to cabin pressure and reopen the inner hatch. Never open a hatch across an unsafe pressure difference.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const exterior=[60,40,20];
      function reset(s){
        s.stage=0;s.pressure=100;s.innerOpen=true;s.outerOpen=false;
        s.exited=false;s.moves=0;s.moveLimit=14;s.mistakes=0;
        s.mistakeLimit=3;s.remaining=120;s.t=120;s.ended=false;
        s.note='Crew aboard. Close the inner hatch to begin.';
      }
      function fail(s,message){
        s.mistakes++;s.note=message;api.beep(160);
        if(s.mistakes>=s.mistakeLimit)api.finish(false,'Three unsafe hatch operations. Mission control aborted the transfer.');
      }
      function spend(s){
        s.moves++;
        if(s.moves>=s.moveLimit){
          api.finish(false,'The airlock cycle exceeded its operating budget.');
          return true;
        }
        return false;
      }
      function completeStage(s){
        const bonus=Math.max(0,s.moveLimit-s.moves)*2;
        api.addScore(40+bonus);api.beep(720);
        s.stage++;
        if(s.stage>=exterior.length){
          api.finish(true,'All three airlock transfers completed safely. Welcome home!');
          return;
        }
        s.pressure=100;s.innerOpen=true;s.outerOpen=false;s.exited=false;
        s.moves=0;s.note='Next transfer. Close the inner hatch.';
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([
            ['INNER HATCH','inner',true],
            ['OUTER HATCH','outer',true],
            ['VENT −20','vent'],
            ['PUMP +20','pump'],
            ['RESTART','restart',false]
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='inner'){
            if(s.innerOpen){
              if(s.outerOpen){fail(s,'Both hatches cannot be open together.');return;}
              s.innerOpen=false;s.note='Inner hatch sealed. Adjust pressure for the exterior.';
            }else if(!s.outerOpen&&s.exited&&s.pressure>=90){
              s.innerOpen=true;if(spend(s))return;completeStage(s);return;
            }else{
              fail(s,s.pressure<90?'Cabin pressure is still too high for the inner hatch.':'Complete the exterior transfer before returning inside.');
              return;
            }
            spend(s);return;
          }
          if(name==='outer'){
            if(s.outerOpen){
              s.outerOpen=false;s.note='Outer hatch sealed. Restore cabin pressure.';
            }else if(s.innerOpen){
              fail(s,'Seal the inner hatch before opening the outer hatch.');return;
            }else if(Math.abs(s.pressure-exterior[s.stage])<=10){
              s.outerOpen=true;s.exited=true;s.note='Safe exterior pressure. Crew transfer complete; close the outer hatch.';
            }else{
              fail(s,'Pressure mismatch! Equalize to '+exterior[s.stage]+' kPa before opening.');
              return;
            }
            spend(s);return;
          }
          if(name==='vent'||name==='pump'){
            if(s.innerOpen||s.outerOpen){
              fail(s,'Both hatches must be sealed before changing pressure.');return;
            }
            const next=s.pressure+(name==='pump'?20:-20);
            if(next<0||next>100){s.note='Pressure limit reached. Use the other valve.';return;}
            s.pressure=next;s.note=(name==='pump'?'Pumping':'Venting')+' · '+s.pressure+' kPa.';
            spend(s);
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
          if(s.remaining<=0)api.finish(false,'The transfer window closed before the crew returned.');
        },
        tap(x,y){
          if(y>340&&y<430){
            if(x<72)this.action('inner');
            else if(x<144)this.action('outer');
            else if(x<216)this.action('vent');
            else if(x<288)this.action('pump');
            else this.action('restart');
          }
        },
        draw(){
          const s=api.state,target=exterior[Math.min(s.stage,2)];
          base('#101f34');
          T('POCKET AIRLOCK OPERATOR',180,31,19,U.yellow);
          T('TRANSFER '+Math.min(s.stage+1,3)+' / 3',180,58,12,U.mint);
          R(22,82,316,244,'#1d354c',16);
          R(52,121,256,150,'#263f55',12);
          R(142,142,76,108,'#13283d',9);
          O(180,192,25,'#8cb7c7');
          T('AIRLOCK',180,235,10,U.white);
          R(62,155,74,78,s.innerOpen?'#65bd9c':'#a35d68',8);
          R(224,155,74,78,s.outerOpen?'#65bd9c':'#a35d68',8);
          T(s.innerOpen?'OPEN':'SEALED',99,248,10,U.white);
          T(s.outerOpen?'OPEN':'SEALED',261,248,10,U.white);
          T('CABIN',99,145,10,U.mint);
          T('SPACE',261,145,10,U.mint);
          R(38,286,284,22,'#10283a',8);
          R(38,286,284*(s.pressure/100),22,s.pressure>=target-10&&s.pressure<=target+10?'#79d7b2':'#e7b36e',8);
          T('AIRLOCK PRESSURE  '+s.pressure+' kPa',180,319,11,U.white);
          R(22,348,316,58,'#203b50',10);
          T('TARGET '+target+' kPa  ·  CABIN 100 kPa',180,367,11,U.yellow);
          T('MOVES '+s.moves+'/'+s.moveLimit+'  ·  ERRORS '+s.mistakes+'/'+s.mistakeLimit,180,390,10,U.white);
          T(s.note,180,438,10,U.muted);
        }
      };
    }
  );
})();
