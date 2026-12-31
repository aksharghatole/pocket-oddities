/* Pocket Radio Relay — tune field receivers to recover three lost broadcasts. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Radio Relay','puzzle','📻','Tune a field radio’s frequency and antenna bearing to recover three fading broadcasts.','Use FREQ − / + and ANTENNA ◀ / ▶ to tune the receiver. Lock the signal when the meter reaches the green zone. Each station allows ten adjustments; three bad locks end the relay.'],
    api => {
      const stations=[
        {name:'COAST WEATHER',start:90.0,target:91.2,bearing:30,initial:0},
        {name:'MOUNTAIN RESCUE',start:102.0,target:103.6,bearing:-45,initial:0},
        {name:'NIGHT TRAIN',start:105.0,target:107.0,bearing:60,initial:0}
      ];
      const {base,R,O,L,T}=api.art;
      const clamp=api.helpers.clamp;
      function reset(s){
        s.station=0;s.frequency=stations[0].start;s.bearing=stations[0].initial;
        s.adjustments=0;s.errors=0;s.note='Find the signal, then lock it.';
        s.ended=false;s.elapsed=0;s.t=90;s.strength=0;s.locked=0;
      }
      function loadStation(s){
        const st=stations[Math.min(s.station,stations.length-1)];s.frequency=st.start;s.bearing=st.initial;
        s.adjustments=0;s.strength=0;s.note='Tune the receiver to the broadcast.';
      }
      function strength(s){
        const st=stations[Math.min(s.station,stations.length-1)];
        const f=Math.abs(s.frequency-st.target);
        const a=Math.abs(s.bearing-st.bearing);
        return clamp(1-(f/1.2)*.62-(a/90)*.38,0,1);
      }
      function lock(s){
        if(s.ended)return;
        s.strength=strength(s);
        if(s.strength>=.94){
          s.locked++;api.addScore(40+Math.max(0,10-s.adjustments)*3);api.beep(720);
          s.station++;
          if(s.station>=stations.length){
            api.finish(true,'All three broadcasts recovered. Relay complete!');return;
          }
          loadStation(s);return;
        }
        s.errors++;s.note='Signal is still noisy. Adjust both dials.';
        api.beep(160);
        if(s.errors>=3)api.finish(false,'Three transmissions were lost in static.');
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([['FREQ −','freq-down',true],['FREQ +','freq-up',true],['ANTENNA ◀','bearing-left',true],['ANTENNA ▶','bearing-right',true],['LOCK SIGNAL','lock',true],['RESTART','restart',false]]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='lock'){lock(s);return;}
          if(s.adjustments>=10){s.note='Adjustment limit reached. Try locking the signal.';return;}
          if(name==='freq-down')s.frequency=clamp(Math.round((s.frequency-.4)*10)/10,88,108);
          else if(name==='freq-up')s.frequency=clamp(Math.round((s.frequency+.4)*10)/10,88,108);
          else if(name==='bearing-left')s.bearing=clamp(s.bearing-15,-90,90);
          else if(name==='bearing-right')s.bearing=clamp(s.bearing+15,-90,90);
          else return;
          s.adjustments++;s.strength=strength(s);s.note='Signal strength '+Math.round(s.strength*100)+'%.';
          api.beep(360);
        },
        tap(x,y){
          if(y>350&&y<430){
            if(x<90)this.action('freq-down');
            else if(x<180)this.action('freq-up');
            else if(x<270)this.action('bearing-left');
            else this.action('bearing-right');
          }else if(y>=300)this.action('lock');
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Math.min(.05,dt));
          if(s.elapsed>=90)api.finish(false,'The last broadcast faded before the relay was restored.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The last broadcast faded before the relay was restored.');},
        draw(){
          const s=api.state,st=stations[Math.min(s.station,2)],v=strength(s);
          base('#101f35');
          T('POCKET RADIO RELAY',180,28,20,'#f5df9b');
          T('STATION '+Math.min(s.station+1,3)+' / 3  ·  LOST '+s.errors+'/3',180,55,11,'#b7d9df');
          R(24,82,312,178,'#203c50',16);
          R(45,101,270,58,'#101c2b',9);
          T(st.name,180,119,11,'#9fc6d2');
          T(s.frequency.toFixed(1)+' MHz',180,143,23,'#f3e6c2');
          L(70,190,290,190,'#607e8b',3);
          for(let i=0;i<=10;i++){const x=70+i*22;L(x,185,x,195,'#9db9bf',1);}
          O(70+220*v,190,7,v>=.94?'#8cf0b8':'#f2c875');
          T('SIGNAL '+Math.round(v*100)+'%',180,218,13,v>=.94?'#8cf0b8':'#f2c875');
          R(38,278,284,42,'#263b50',10);
          T('ANTENNA  '+(s.bearing>0?'+':'')+s.bearing+'°',180,299,17,'#b6e3d4');
          T('ADJUSTMENTS '+s.adjustments+'/10',180,347,12,'#d5e3e4');
          T(s.note,180,390,11,'#f1dba4');
          T('TUNE FREQUENCY + BEARING, THEN LOCK',180,431,10,'#9fb9c6');
        }
      };
    }
  );
})();
