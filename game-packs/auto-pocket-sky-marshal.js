/* Pocket Sky Marshal — route incoming kites through clear air lanes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Sky Marshal','reflex','🛩️','Route a parade of tiny aircraft through safe altitude lanes.','Read the incoming aircraft’s clear lanes, then tap LOW, MID, or HIGH before it reaches the tower. Six aircraft make a shift. Three unsafe routes end it.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const flights=[
        {name:'PAPER PLANE',safe:[0,2],hazard:1},
        {name:'TINY KITE',safe:[1],hazard:0},
        {name:'SOAP BIPLANE',safe:[0,1],hazard:2},
        {name:'MIGRATING TEACUP',safe:[2],hazard:1},
        {name:'POSTCARD GLIDER',safe:[0,2],hazard:1},
        {name:'POCKET ZEPPELIN',safe:[1,2],hazard:0}
      ];
      const lanes=['LOW','MID','HIGH'], y=[262,190,118];
      function init(){
        const m=api.state;m.flight=0;m.misses=0;m.phase='route';m.message='Choose a clear altitude.';m.flash=0;
        api.controls([['LOW','low'],['MID','mid',true],['HIGH','high']]);
      }
      function action(name){
        const m=api.state;if(m.phase!=='route')return;
        const lane={low:0,mid:1,high:2}[name];if(lane===undefined)return;
        const f=flights[m.flight];
        if(f.safe.includes(lane)){api.addScore();m.message='Clear air! Good routing.';}
        else{m.misses++;m.message='Near miss! Read the clear lanes.';}
        m.flight++;
        if(m.misses>=3){m.phase='done';api.finish(false,'Too many close calls. The sky needs a steadier marshal.');}
        else if(m.flight===flights.length){m.phase='done';api.finish(true,'A flawless shift across all six altitudes.');}
      }
      return {
        init,action,
        tap(x,yc){if(yc<350||yc>445)return;action(x<120?'low':x>240?'high':'mid');},
        draw(){
          const m=api.state,f=flights[Math.min(m.flight,flights.length-1)];
          base('#14273b');T('POCKET SKY MARSHAL',180,34,19,'#e9f5ff');
          T('FLIGHT '+Math.min(m.flight+1,6)+' / 6     NEAR MISSES '+m.misses+'/3',180,60,10,'#adc9dc');
          R(38,80,284,248,'#1b354a',18);
          for(let i=0;i<3;i++){
            L(62,y[i],298,y[i],'#48677b',2);
            T(lanes[i],80,y[i]-12,9,'#b9cfda');
            if(f.hazard===i){R(230,y[i]-17,43,34,'#b86b54',8);T('CLOUD',251,y[i]+4,8,'#fff2d5');}
            if(f.safe.includes(i))O(287,y[i],8,'#88d9ba');
          }
          O(120,y[1],16,'#f2c96d');T('✈',120,y[1]+5,17,'#19273a');
          T(f.name,180,302,12,'#fff0d5');
          T('GREEN DOTS = CLEAR ROUTE',180,344,10,'#91e0c2');
          [['LOW',75],['MID',180],['HIGH',285]].forEach(([label,x])=>{R(x-45,374,90,48,'#31536b',12);T(label,x,403,13,'#e9f5ff');});
          T(m.message,180,440,9,'#c5d8e5');
        }
      };
    }
  );
})();