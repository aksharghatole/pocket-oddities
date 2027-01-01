/* Pocket Gold Leaf Gilder — prepare bole, activate it and burnish three delicate panels. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Gold Leaf Gilder','strategy','✨','Restore a tiny illuminated manuscript by laying flawless gold leaf across three intricate panels.','Match each panel’s bole coats, water activation and burnishing pressure. Adjust the three settings, tap LAY LEAF, then BURNISH. Each finished panel earns 20 points. Three spoiled leaves or the 105-second timer ends the restoration.'],
    api => {
      const {base,R,O,T}=api.art;
      const panels=[
        {name:'ILLUMINATED INITIAL',coats:2,water:1,pressure:2,color:'#d7a93f',mark:'A'},
        {name:'GOLDEN BORDER',coats:3,water:2,pressure:1,color:'#e0bd59',mark:'✦'},
        {name:'CELESTIAL STAR',coats:1,water:3,pressure:3,color:'#f0cf72',mark:'★'}
      ];
      const controls=[
        ['BOLE UP','bole-up',true],['BOLE DOWN','bole-down',true],
        ['WATER UP','water-up',true],['WATER DOWN','water-down',true],
        ['PRESSURE UP','pressure-up',true],['PRESSURE DOWN','pressure-down',true],
        ['LAY LEAF','lay',true],['BURNISH','burnish',true]
      ];
      function clearPanel(s){s.coats=0;s.water=0;s.pressure=1;s.laid=false;}
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=105;s.level=1;
        s.panel=0;s.mistakes=0;clearPanel(s);
        s.note='Prepare the bole, activate with water, then lay and burnish the leaf.';
      }
      function mistake(s,message){
        s.mistakes++;clearPanel(s);s.note=message+' · '+s.mistakes+'/3 spoiled leaves';
        api.beep(165);
        if(s.mistakes>=3)api.finish(false,'Three gold leaves were spoiled. The manuscript needs a fresh start.');
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.panel>=panels.length)return;
        const p=panels[s.panel];
        if(name==='bole-up'||name==='bole-down'||name==='water-up'||name==='water-down'||name==='pressure-up'||name==='pressure-down'){
          if(s.laid){mistake(s,'Do not adjust the panel after laying the leaf');return;}
          if(name.startsWith('bole-'))s.coats=api.helpers.clamp(s.coats+(name==='bole-up'?1:-1),0,4);
          if(name.startsWith('water-'))s.water=api.helpers.clamp(s.water+(name==='water-up'?1:-1),0,4);
          if(name.startsWith('pressure-'))s.pressure=api.helpers.clamp(s.pressure+(name==='pressure-up'?1:-1),1,4);
          s.note='Bole '+s.coats+'/4 · Water '+s.water+'/4 · Pressure '+s.pressure+'/4.';
        }else if(name==='lay'){
          if(s.laid){mistake(s,'The leaf is already laid');return;}
          if(s.coats!==p.coats||s.water!==p.water){mistake(s,'Bole or water activation is not ready');return;}
          s.laid=true;s.note='Leaf laid. Burnish gently at pressure '+p.pressure+'.';api.beep(420);
        }else if(name==='burnish'){
          if(!s.laid){mistake(s,'Lay the gold leaf before burnishing');return;}
          if(s.pressure!==p.pressure){mistake(s,'Burnishing pressure is too high or too low');return;}
          api.addScore(20);s.panel++;s.level=s.panel+1;
          if(s.panel===panels.length){api.finish(true,'Three luminous gold panels restored. The manuscript shines again!');return;}
          clearPanel(s);s.note=panels[s.panel].name+' · prepare the next panel.';
          api.beep(620);
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The gilding session ran out of time.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The gilding session ran out of time.');},
        draw(){
          const s=api.state,p=panels[Math.min(s.panel,panels.length-1)];
          base('#242238');R(0,0,360,450,'#242238');
          T('GOLD LEAF GILDER',180,34,21,'#f6df8c');
          T('PANEL '+Math.min(s.panel+1,3)+' / 3 · '+p.name,180,61,11,'#d9c9f2');
          T('SPOILED '+s.mistakes+'/3',180,82,10,'#f0a6a6');
          R(26,100,308,177,'#40374f',14);
          R(48,119,264,139,'#f0e2bc',8);
          R(58,129,244,159,'#a76d37',5);
          R(67,138,226,141,'#e8d8ac',3);
          R(77,148,206,121,'#f4e7c5',3);
          O(180,208,42,p.color);O(180,208,31,'#f5e4a9');
          T(p.mark,180,219,43,'#a77b24');
          T(s.laid?'LEAF DOWN · READY TO BURNISH':'BOLE '+s.coats+'  WATER '+s.water+'  PRESSURE '+s.pressure,180,299,10,'#f6df8c');
          R(27,316,306,63,'#40374f',11);
          T('TARGET  BOLE '+p.coats+'  ·  WATER '+p.water+'  ·  PRESSURE '+p.pressure,180,339,10,'#f6df8c');
          T(s.laid?'LAY COMPLETE':'LAY LEAF WHEN BOLE + WATER MATCH',180,361,9,'#e6d7ef');
          R(27,391,306,34,'#51465e',10);
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s',180,413,12,'#fff0cf');
          T(s.note,180,444,9,'#e6d7ef');
        }
      };
    }
  );
})();
