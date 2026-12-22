/* Pocket Window Washer — wipe grime from a set of sunlit shop windows. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Window Washer','reflex','🧽','Clean three shopfront windows by wiping every stubborn mark before your strokes run out.','Drag across the glass to wipe grime. Each swipe can clear several nearby marks. Clean every pane with the fewest strokes you can manage.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const scenes=[
        {name:'THE FLOWER SHOP',spots:[[76,164],[143,205],[255,152],[292,245],[112,307],[218,330]]},
        {name:'THE OLD BOOKSHOP',spots:[[91,151],[238,173],[167,229],[80,286],[274,314],[145,347]]},
        {name:'THE TEA ROOM',spots:[[104,158],[260,164],[180,211],[88,282],[246,292],[177,347]]}
      ];
      function fresh(s){s.scene=0;s.cleaned=0;s.strokes=0;s.drawing=false;s.moved=false;s.last=null;s.spots=scenes[0].spots.map(([x,y])=>({x,y,clean:false}));s.note='Wipe across the dusty marks.';s.ended=false;}
      function startScene(s){s.spots=scenes[s.scene].spots.map(([x,y])=>({x,y,clean:false}));s.cleaned=0;s.strokes=0;s.drawing=false;s.moved=false;s.last=null;s.tapHandled=false;s.note='Every mark must go.';}
      function segmentDistance(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy,t=den?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/den)):0;return Math.hypot(px-a.x-t*dx,py-a.y-t*dy);}
      function wipe(s,a,b){
        let count=0;for(const p of s.spots)if(!p.clean&&segmentDistance(p.x,p.y,a,b)<36){p.clean=true;s.cleaned++;count++;}
        if(count){api.addScore(count*12);s.note=count>1?'A lovely clean sweep!':'One mark polished away.';api.beep(540+count*65);}else s.note='That stroke missed the grime.';
        if(s.cleaned===s.spots.length){if(s.scene===scenes.length-1)api.finish(true,'Three spotless shopfronts. The whole street is shining.');else{s.scene++;startScene(s);s.note='Next window: '+scenes[s.scene].name;}}
      }
      return {
        init(){const s=api.state;fresh(s);s.t=95;},
        down(x,y){const s=api.state;if(s.ended)return;s.drawing=true;s.moved=false;s.tapHandled=false;s.last={x,y};},
        move(x,y){const s=api.state;if(!s.drawing||s.ended)return;const next={x,y};if(Math.hypot(next.x-s.last.x,next.y-s.last.y)>2)s.moved=true;wipe(s,s.last,next);s.last=next;},
        up(){const s=api.state;if(s.drawing&&!s.tapHandled){if(!s.moved&&s.last)wipe(s,s.last,s.last);s.strokes++;}s.drawing=false;s.last=null;s.tapHandled=true;if(s.strokes>12)api.finish(false,'The cleaning crew ran out of time and cloth.');},
        tap(x,y){const s=api.state;if(s.ended||s.tapHandled)return;const p={x,y};wipe(s,p,p);s.strokes++;s.tapHandled=true;if(s.strokes>12)api.finish(false,'The cleaning crew ran out of time and cloth.');},
        action(name){if(name==='restart'){fresh(api.state);api.state.t=95;}},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The shopkeepers opened before the windows were clean.');},
        draw(){
          const s=api.state,scene=scenes[s.scene];base('#172b3a');T('POCKET WINDOW WASHER',180,29,20,'#f4e8ce');T(scene.name,180,55,12,'#a9d8d0');T('WINDOW '+(s.scene+1)+'/3   CLEAN '+s.cleaned+'/6',180,81,11,'#f2d28b');
          R(38,105,284,270,'#294b5b',14);R(48,115,264,250,'#a6d8d8',9);for(let i=0;i<3;i++)L(136+i*44,116,136+i*44,364,'#e7f3e9',5);L(49,239,311,239,'#e7f3e9',6);
          for(const p of s.spots){if(p.clean){O(p.x,p.y,14,'#d9f5d6');T('✦',p.x,p.y+4,15,'#fff8d8');}else{O(p.x,p.y,13,'#806c55');O(p.x-4,p.y-3,4,'#b5a184');O(p.x+5,p.y+4,3,'#514c45');}}
          R(42,389,276,35,'#29414d',9);T('STROKES '+s.strokes+'/12',180,411,12,'#f4e3b9');T(s.note,180,446,10,'#a9c9c7');
        }
      };
    }
  );
})();
