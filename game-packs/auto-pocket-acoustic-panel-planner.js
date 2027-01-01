/* Pocket Acoustic Panel Planner — tame room echo by placing the right absorbers and diffusers. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Acoustic Panel Planner','strategy','🎚️','Treat three tricky rooms by choosing the correct acoustic finish for each wall.','Select LEFT or RIGHT wall, choose a panel material, and assign it. Treat both walls then run the clap test. Fabric and foam absorb echo; diffusers scatter reflections; heavy curtains tame low-frequency boom. Three failed rooms or the 120-second timer ends the session.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const rooms=[
        {name:'VOICE BOOTH',left:'foam',right:'fabric',hint:'Short, dry speech with no flutter echo.'},
        {name:'PODCAST STUDIO',left:'fabric',right:'diffuser',hint:'Warm speech, but keep the room lively.'},
        {name:'SMALL CONCERT HALL',left:'diffuser',right:'curtain',hint:'Scatter early reflections and tame bass boom.'}
      ];
      const materials=['foam','fabric','diffuser','curtain'];
      const controls=[
        ['LEFT WALL','wall-left',true],['RIGHT WALL','wall-right',true],
        ['FOAM','material-foam',true],['FABRIC','material-fabric',true],
        ['DIFFUSER','material-diffuser',true],['HEAVY CURTAIN','material-curtain',true],
        ['CLAP TEST','test',true],['RESTART','restart']
      ];
      function clearRoom(s){s.left='';s.right='';s.wall='left';s.material='';s.note='Choose a wall, then assign an acoustic material.';}
      function reset(s){Object.assign(s,{score:0,room:0,errors:0,remaining:120,ended:false});clearRoom(s);}
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function fail(s,message){s.errors++;s.note=message+' · '+s.errors+'/3 failed tests';api.beep(150);if(s.errors>=3)finish(false,'Three rooms failed their acoustic treatment.');}
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='wall-left'||name==='wall-right'){s.wall=name.slice(5);s.note='Selected '+s.wall.toUpperCase()+' wall.';return;}
        if(name.startsWith('material-')){s.material=name.slice(9);s[s.wall]=s.material;s.note=s.material.toUpperCase()+' assigned to '+s.wall+' wall.';return;}
        if(name!=='test')return;
        const room=rooms[s.room];
        if(!s.left||!s.right){s.note='Assign a material to both walls before the clap test.';return;}
        if(s.left!==room.left||s.right!==room.right){fail(s,'The room still has a strong echo or an uneven reflection.');clearRoom(s);return;}
        api.addScore(20);api.beep(650);s.room++;
        if(s.room===rooms.length){finish(true,'Three balanced rooms. The studio sounds fantastic!');return;}
        clearRoom(s);
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));if(s.remaining<=0)finish(false,'The acoustic commissioning session ran out of time.');},
        timeout(){finish(false,'The acoustic commissioning session ran out of time.');},
        draw(){
          const s=api.state,r=rooms[Math.min(s.room,rooms.length-1)];
          base('#172531');R(0,0,360,450,'#172531');
          T('ACOUSTIC PANEL PLANNER',180,29,16,'#e8d39b');
          T('ROOM '+Math.min(s.room+1,3)+' / 3 · '+r.name,180,53,11,'#b9d8e5');
          T('SCORE '+s.score+'   ERRORS '+s.errors+'/3   '+Math.ceil(s.remaining)+'s',180,76,10,'#edf1f2');
          R(28,96,304,192,'#263d4b',10);
          R(48,118,264,145,'#d8d3c3',5);
          R(60,130,240,120,'#536d77',4);
          R(60,130,240,14,'#9bb1b4');R(60,236,240,14,'#9bb1b4');
          R(60,144,14,92,'#9bb1b4');R(286,144,14,92,'#9bb1b4');
          T('LEFT WALL',112,163,9,'#f6f1e5');T('RIGHT WALL',248,163,9,'#f6f1e5');
          const drawPanel=(x,y,v)=>{R(x-31,y-18,62,40,v?'#d5b76b':'#304b58',5);T(v?v.toUpperCase():'EMPTY',x,y+4,8,'#162b34');};
          drawPanel(112,207,s.left);drawPanel(248,207,s.right);
          T('ROOM PROFILE',180,312,10,'#e8d39b');
          T(r.hint,180,333,10,'#dce9ed');
          R(27,350,306,54,'#263d4b',9);
          T('ACTIVE: '+s.wall.toUpperCase()+' WALL',180,369,10,'#f1dca4');
          T('MATERIAL: '+(s.material?s.material.toUpperCase():'NONE'),180,388,10,'#dce9ed');
          T(s.note,180,427,9,'#dce9ed');
        }
      };
    }
  );
})();
