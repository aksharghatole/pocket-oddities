/* Pocket Thermal Envelope — build insulating wall stacks for three sensitive cargo rooms. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Thermal Envelope','strategy','🧊','Design three insulating wall stacks to protect delicate cargo from heat and moisture.','Read each room brief, select a wall layer, then choose its material. Build the exact three-layer envelope and TEST it. Three failed tests spoil the cargo.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const materials=[
        {name:'CORK',r:3,v:1,color:'#b98550',hint:'breathable'},
        {name:'WOOL',r:4,v:2,color:'#e4d2a7',hint:'warm core'},
        {name:'FOIL',r:1,v:0,color:'#a8cbd0',hint:'radiant shield'},
        {name:'FOAM',r:5,v:3,color:'#8ab7a2',hint:'sealed core'},
        {name:'HEMP',r:2,v:2,color:'#c8ad72',hint:'moisture buffer'}
      ];
      const rooms=[
        {name:'ICE VAULT',cargo:'Frozen samples',target:[0,1,2],brief:'Breathable shell · warm core · radiant shield'},
        {name:'TRANSIT CRATE',cargo:'Temperature-sensitive medicine',target:[3,1,2],brief:'Sealed shell · warm core · radiant shield'},
        {name:'SEED CELLAR',cargo:'Dormant seed collection',target:[0,4,2],brief:'Breathable shell · moisture buffer · radiant shield'}
      ];
      function reset(s){s.room=0;s.stack=[-1,-1,-1];s.layer=0;s.mistakes=0;s.timer=105;s.score=0;s.note='Select a layer, then fit its material.';s.ended=false;s.t=105;}
      function action(name){
        const s=api.state;if(s.ended)return;
        if(name==='restart'){reset(s);return;}
        if(name==='check'){
          if(s.stack.some(x=>x<0)){s.note='Every layer needs a material before testing.';api.beep(180);return;}
          const target=rooms[s.room].target;
          if(s.stack.every((x,i)=>x===target[i])){
            s.score+=20;api.addScore(20);api.beep(660+s.room*90);
            s.room++;
            if(s.room===rooms.length){api.finish(true,'All three cargo rooms are protected. The thermal envelope is certified.');return;}
            s.stack=[-1,-1,-1];s.layer=0;s.note='Passed. New room: '+rooms[s.room].name+'.';
          }else{
            s.mistakes++;api.beep(150);s.stack=[-1,-1,-1];s.layer=0;
            s.note='Heat escaped the envelope. Rebuild the layers. '+s.mistakes+'/3 failed tests.';
            if(s.mistakes>=3)api.finish(false,'Three cargo loads were exposed to unsafe conditions.');
          }
          return;
        }
        const lm=/^layer-(\d)$/.exec(name);
        if(lm){s.layer=Number(lm[1]);s.note='Layer '+(s.layer+1)+' selected. Choose its material.';return;}
        const mm=/^material-(\d)$/.exec(name);
        if(mm){const m=Number(mm[1]);s.stack[s.layer]=m;s.note=materials[m].name+' fitted in layer '+(s.layer+1)+'.';api.beep(420+m*45);}
      }
      const buttons=[
        ['LAYER 1','layer-0',true],['LAYER 2','layer-1',true],['LAYER 3','layer-2',true],
        ['CORK','material-0',true],['WOOL','material-1',true],['FOIL','material-2',true],
        ['FOAM','material-3',true],['HEMP','material-4',true],['TEST WALL','check',true],['RESTART','restart']
      ];
      return {
        init(){reset(api.state);api.controls(buttons);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-dt);if(s.timer===0)api.finish(false,'The cargo exceeded its safe temperature range.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The cargo exceeded its safe temperature range.');},
        draw(){
          const s=api.state,room=rooms[Math.min(s.room,2)];
          base('#142c38');R(0,0,360,450,'#142c38');
          T('POCKET THERMAL ENVELOPE',180,27,17,'#e5f2ee');
          T('ROOM '+(s.room+1)+'/3 · '+room.name,180,53,12,'#9ed7d0');
          T(room.cargo,180,73,10,'#d5e6e1');
          R(22,91,316,67,'#234451',10);
          T('WALL BRIEF',180,109,10,'#f2c77c');
          T(room.brief,180,133,9,'#e4f0e8');
          for(let i=0;i<3;i++){
            const y=174+i*57,active=s.layer===i;
            R(35,y,290,47,active?'#365c68':'#203f4b',8);
            R(43,y+7,35,33,active?'#e4b86b':'#54717a',6);
            T(String(i+1),60,y+28,15,'#142c38');
            if(s.stack[i]>=0){
              const m=materials[s.stack[i]];
              R(91,y+7,56,33,m.color,6);
              T(m.name,119,y+28,10,'#142c38');
              T('R-'+m.r+' · '+m.hint,228,y+28,10,'#e5f0e9');
            }else{
              T('EMPTY LAYER',170,y+28,11,'#91aeb1');
            }
            if(active)T('◀',310,y+29,13,'#f2c77c');
          }
          R(25,354,310,35,'#234451',8);
          T('FAILED TESTS '+s.mistakes+'/3',180,377,11,'#f0c88c');
          T('TIME '+Math.ceil(s.timer)+'s',180,412,12,'#d9eee7');
          T(s.note,180,438,9,'#d9eee7');
        }
      };
    }
  );
})();
