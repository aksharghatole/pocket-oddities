/* Pocket Echo Architect — tame room reflections with carefully placed acoustic panels. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Echo Architect','puzzle','🔉','Treat three lively rooms by placing the right acoustic panel at each reflection point.','Choose felt, foam, or diffuser, then tap the matching wall position. Calm all three rooms before the studio shift ends.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const rooms=[
        {name:'TILE ATRIUM',panels:[{slot:0,mat:'felt'},{slot:2,mat:'foam'},{slot:4,mat:'diffuser'}]},
        {name:'WOOD HALL',panels:[{slot:1,mat:'foam'},{slot:3,mat:'felt'},{slot:2,mat:'diffuser'}]},
        {name:'GLASS GALLERY',panels:[{slot:4,mat:'diffuser'},{slot:0,mat:'foam'},{slot:3,mat:'felt'}]}
      ];
      const materials={felt:{label:'FELT',color:'#e7a7c5'},foam:{label:'FOAM',color:'#8ed9b5'},diffuser:{label:'DIFFUSER',color:'#9bb9f2'}};
      const xs=[52,116,180,244,308];
      function reset(s){
        s.score=0;s.room=0;s.step=0;s.material='felt';s.mistakes=0;s.mistakeLimit=3;
        s.remaining=100;s.t=100;s.ended=false;s.note='Choose a panel, then tap a reflection point.';
        s.placed=[];s.echo=5;
      }
      function place(s,slot){
        if(s.ended)return;
        const target=rooms[s.room].panels[s.step];
        if(slot!==target.slot||s.material!==target.mat){
          s.mistakes++;s.note='Wrong panel or wall position. Read the reflection map again.';api.beep(165);
          if(s.mistakes>=s.mistakeLimit)api.finish(false,'Too many panels were wasted. The room is still echoing.');
          return;
        }
        s.placed.push({slot,mat:s.material});s.echo=Math.max(0,s.echo-1);s.step++;
        api.addScore(10);api.beep(620);s.note='Good placement. '+(9-s.room*3-s.step)+' panels remain.';
        if(s.step===3){
          if(s.room===2){api.finish(true,'All three rooms are acoustically balanced. The studio is ready!');return;}
          s.room++;s.step=0;s.placed=[];s.echo=5;s.note='Room balanced. Move to the next space.';
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([['FELT','felt',true],['FOAM','foam',true],['DIFFUSER','diffuser',true],['RESTART','restart',false]]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(materials[name]){s.material=name;s.note=materials[name].label+' selected. Tap a wall position.';}
        },
        tap(x,y){
          const s=api.state;if(s.ended||y<190||y>340)return;
          const slot=xs.findIndex(cx=>Math.abs(cx-x)<27);
          if(slot>=0)place(s,slot);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
          if(s.remaining<=0)api.finish(false,'Studio time is up. The rooms still need acoustic treatment.');
        },
        draw(){
          const s=api.state,room=rooms[s.room],target=room.panels[s.step];
          base('#172338');
          T('POCKET ECHO ARCHITECT',180,31,19,U.yellow);
          T('ROOM '+(s.room+1)+' / 3  ·  '+room.name,180,59,12,U.mint);
          R(18,82,324,252,'#24374b',15);
          R(38,104,284,195,'#182c40',10);
          T('SPEAKER',180,126,11,U.white);
          T(target?'NEXT: '+materials[target.mat].label+' AT W'+(target.slot+1):'ROOM COMPLETE',180,190,9,U.yellow);
          O(180,151,12,'#f5c66b');O(180,151,5,'#172338');
          L(180,165,180,188,'#f5c66b',2);
          xs.forEach((x,i)=>{
            R(x-23,202,46,79,'#30475b',8);
            R(x-18,208,36,66,'#415c70',6);
            T('W'+(i+1),x,292,10,U.white);
            const p=s.placed.find(v=>v.slot===i);
            if(p){R(x-17,218,34,48,materials[p.mat].color,5);T('✓',x,249,18,'#172338');}
            else if(target&&target.slot===i){O(x,240,24,'#f4d36a44');S(x,240,25,U.yellow,2);}
          });
          R(30,310,300,12,'#101b2a',6);
          R(30,310,300*(s.step/3),12,U.mint,6);
          R(20,350,320,54,'#263c52',11);
          T('PANEL: '+materials[s.material].label,180,370,12,materials[s.material].color);
          T('PLACED '+s.step+'/3  ·  ERRORS '+s.mistakes+'/3',180,391,10,U.white);
          T(s.note,180,434,10,U.muted);
        }
      };
    }
  );
})();
