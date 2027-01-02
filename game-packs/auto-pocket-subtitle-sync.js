/* Pocket Subtitle Sync — align captions with dialogue cues in three short scenes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Subtitle Sync','puzzle','💬','Time captions to dialogue by matching subtitle start offsets and reading windows.','Study the dialogue waveform, adjust caption offset and display duration, preview the timing, then sync it. Align all three scenes for 60 points. Three failed syncs or the 115-second timer ends the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const U=api.colors;
      const scenes=[
        {name:'THE LAST TRAIN',line:'Platform change: track four.',offset:-1,hold:3,accent:'#83c5ff'},
        {name:'RAINY ROOFTOP',line:'I left the blue umbrella downstairs.',offset:2,hold:4,accent:'#f3a5d0'},
        {name:'ORBITAL GARDEN',line:'The seedlings are responding to sunlight.',offset:0,hold:2,accent:'#8af0c8'}
      ];
      const controls=[
        ['OFFSET −','offset-down',true],['OFFSET +','offset-up',true],
        ['HOLD −','hold-down',true],['HOLD +','hold-up',true],
        ['PREVIEW','preview',true],['SYNC CAPTION','sync',true]
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=115;s.level=1;
        s.scene=0;s.offset=0;s.hold=2;s.mistakes=0;s.previewed=false;
        s.note='Match the caption bar to the dialogue waveform.';
      }
      function next(s){
        s.scene++;s.level=s.scene+1;s.offset=0;s.hold=2;s.previewed=false;
        s.note='New scene. Align its caption before syncing.';
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.scene>=scenes.length)return;
        if(name==='offset-down'){s.offset=api.helpers.clamp(s.offset-1,-4,4);s.previewed=false;}
        else if(name==='offset-up'){s.offset=api.helpers.clamp(s.offset+1,-4,4);s.previewed=false;}
        else if(name==='hold-down'){s.hold=api.helpers.clamp(s.hold-1,1,6);s.previewed=false;}
        else if(name==='hold-up'){s.hold=api.helpers.clamp(s.hold+1,1,6);s.previewed=false;}
        else if(name==='preview'){
          s.previewed=true;s.note='Preview ready. Check the caption against the speech cue.';api.beep(520);
        }else if(name==='sync'){
          if(!s.previewed){s.note='Preview the caption before syncing.';api.beep(180);return;}
          const target=scenes[s.scene];
          if(s.offset!==target.offset||s.hold!==target.hold){
            s.mistakes++;s.previewed=false;s.note='Caption missed the dialogue · '+s.mistakes+'/3';api.beep(150);
            if(s.mistakes>=3)api.finish(false,'Three captions missed their dialogue. Restart the subtitle desk.');
            return;
          }
          api.addScore(20);
          if(s.scene===scenes.length-1){api.finish(true,'All three captions are synchronized. The screening is ready!');return;}
          next(s);api.beep(680);
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The subtitle session ran out of time.');},
        timeout(){if(!api.state.ended)api.finish(false,'The subtitle session ran out of time.');},
        draw(){
          const s=api.state,scene=scenes[Math.min(s.scene,scenes.length-1)];
          base('#182238');R(0,0,360,450,'#182238');
          T('POCKET SUBTITLE SYNC',180,31,20,U.yellow);
          T('SCENE '+Math.min(s.scene+1,3)+' / 3 · '+scene.name,180,58,11,U.mint);
          T('MISSED '+s.mistakes+'/3',180,79,10,U.pink);
          R(22,98,316,100,'#293653',13);
          T('DIALOGUE',42,116,10,U.muted,'left');
          T(scene.line,180,148,14,U.white);
          R(30,214,300,112,'#293653',12);
          T('TIMING TRACK',48,232,10,U.muted,'left');
          const x0=58,scale=27,center=180;
          L(x0,270,302,270,'#697797',2);
          for(let i=-4;i<=4;i++){
            const x=center+i*scale;L(x,262,x,278,'#8290ad',1);
            T(i===0?'0':String(i),x,290,9,U.muted);
          }
          const targetX=center+scene.offset*scale;
          const captionX=center+s.offset*scale;
          R(targetX,248,scene.hold*scale,14,scene.accent,5);
          R(captionX,307,s.hold*scale,12,s.previewed?U.yellow:'#91baff',5);
          T('DIALOGUE',targetX+scene.hold*scale/2,244,8,scene.accent);
          T('CAPTION',captionX+s.hold*scale/2,319,8,s.previewed?U.yellow:U.blue);
          R(22,342,316,55,'#293653',10);
          T('OFFSET '+(s.offset>0?'+':'')+s.offset+'  ·  HOLD '+s.hold+'s',180,359,13,U.white);
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s',180,380,10,U.mint);
          T(s.note,180,424,10,U.muted);
        }
      };
    }
  );
})();