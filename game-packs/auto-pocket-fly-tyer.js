/* Pocket Fly Tyer — build three classic trout flies at a compact tying bench. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Fly Tyer','strategy','🎣','Tie three trout flies by matching hook size, thread colour, hackle and winding count.','Study each fly card, adjust the hook and materials, wind the correct number of turns, then whip-finish. Complete all three patterns for 60 points. Three spoiled flies or the 110-second timer ends the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const threads=['OLIVE','TAN','BLACK'];
      const hackles=['GRIZZLY','GINGER','BLACK'];
      const patterns=[
        {name:'BROOK NYMPH',hook:2,thread:0,hackle:0,wraps:3,body:'#78905a'},
        {name:'CADDIS DRY',hook:1,thread:1,hackle:1,wraps:2,body:'#c39b5b'},
        {name:'STONEFLY NYMPH',hook:3,thread:2,hackle:2,wraps:4,body:'#4c4b46'}
      ];
      const controls=[
        ['HOOK −','hook-down',true],['HOOK +','hook-up',true],
        ['THREAD NEXT','thread-next',true],['HACKLE NEXT','hackle-next',true],
        ['WIND','wind',true],['WHIP FINISH','finish',true]
      ];
      function reset(s){s.score=0;s.elapsed=0;s.ended=false;s.t=110;s.level=1;s.pattern=0;s.mistakes=0;clear(s);s.note='Select materials, wind the body, then whip-finish.';}
      function clear(s){s.hook=1;s.thread=0;s.hackle=0;s.wraps=0;}
      function spoil(s,msg){s.mistakes++;clear(s);s.note=msg+' · spoiled '+s.mistakes+'/3';api.beep(150);if(s.mistakes>=3)api.finish(false,'Three flies were spoiled. Reset the tying bench and try again.');}
      function action(name){
        const s=api.state;if(s.ended||s.pattern>=patterns.length)return;
        if(name==='hook-down')s.hook=api.helpers.clamp(s.hook-1,1,4);
        else if(name==='hook-up')s.hook=api.helpers.clamp(s.hook+1,1,4);
        else if(name==='thread-next')s.thread=(s.thread+1)%threads.length;
        else if(name==='hackle-next')s.hackle=(s.hackle+1)%hackles.length;
        else if(name==='wind'){
          if(s.wraps>=5){spoil(s,'Too many thread turns');return;}
          s.wraps++;s.note='Thread turns: '+s.wraps+'/5.';
        }else if(name==='finish'){
          const p=patterns[s.pattern];
          if(s.hook!==p.hook||s.thread!==p.thread||s.hackle!==p.hackle||s.wraps!==p.wraps){spoil(s,'The fly profile is out of balance');return;}
          api.addScore(20);s.pattern++;s.level=s.pattern+1;
          if(s.pattern===patterns.length){api.finish(true,'Three flies tied cleanly. The trout stream is ready!');return;}
          clear(s);s.note=patterns[s.pattern].name+' · start the next fly.';api.beep(620);
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The tying session ran out of time.');},
        timeout(){if(!api.state.ended)api.finish(false,'The tying session ran out of time.');},
        draw(){
          const s=api.state,p=patterns[Math.min(s.pattern,patterns.length-1)];
          base('#202b2c');R(0,0,360,450,'#202b2c');
          T('POCKET FLY TYER',180,32,22,'#e6d6ae');
          T('PATTERN '+Math.min(s.pattern+1,3)+' / 3 · '+p.name,180,58,11,'#b9d6c7');
          T('SPOILED '+s.mistakes+'/3',180,79,10,'#f0a6a6');
          R(24,94,312,190,'#344847',14);R(42,112,276,154,'#d6c7a1',8);
          R(57,128,246,122,'#e9dfc5',5);
          L(83,190,277,190,'#76583d',8);
          for(let i=0;i<s.wraps;i++)L(112+i*27,178,121+i*27,202,threads[s.thread]==='OLIVE'?'#667c42':threads[s.thread]==='TAN'?'#b78348':'#303030',4);
          for(let i=0;i<4;i++)L(170+i*7,183,164+i*8,151,hackles[s.hackle]==='GRIZZLY'?'#69716b':hackles[s.hackle]==='GINGER'?'#b86d37':'#343434',3);
          O(83,190,7,'#b7a27d');
          T('HOOK '+s.hook+'  ·  '+threads[s.thread]+' THREAD',180,304,11,'#f0dfb4');
          T(hackles[s.hackle]+' HACKLE  ·  '+s.wraps+' TURNS',180,322,10,'#c6d9c8');
          R(24,340,312,49,'#344847',9);
          T('TARGET: HOOK '+p.hook+' · '+threads[p.thread]+' · '+hackles[p.hackle]+' · '+p.wraps+' TURNS',180,359,9,'#f3e4bd');
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s',180,379,10,'#ffffff');
          T(s.note,180,420,10,'#c6d9c8');
        }
      };
    }
  );
})();
