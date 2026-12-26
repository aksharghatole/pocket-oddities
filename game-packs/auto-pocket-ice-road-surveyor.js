/* Pocket Ice Road Surveyor — probe the lake, reinforce thin ice, and guide the sled to shore. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Ice Road Surveyor','puzzle','🧊','Survey a frozen lake tile by tile, then build a safe route for a loaded rescue sled.','Tap a tile to select it, then PROBE ICE to reveal its strength. Drive only onto a neighboring surveyed tile. Strength 3 is safe; strength 2 needs a plank. Strength 1 cannot carry the sled. You have two planks and must reach the far shore.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const grid=[
        [3,3,1,3,3],
        [1,3,2,3,1],
        [3,2,3,2,3],
        [1,3,1,3,2],
        [3,3,3,3,3]
      ];
      const key=(r,c)=>r+','+c;
      const inside=(r,c)=>r>=0&&r<5&&c>=0&&c<5;
      function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
      function reset(s){
        Object.assign(s,{row:0,col:0,selected:'0,0',surveyed:new Set(['0,0']),reinforced:new Set(),planks:2,moves:0,cracks:0,elapsed:0,remaining:100,ended:false,note:'Probe the ice before moving. The sled starts at the near shore.'});
      }
      function probe(){
        const s=api.state;if(s.ended)return;
        const k=s.selected,[r,c]=k.split(',').map(Number);
        if(!inside(r,c))return;
        if(s.surveyed.has(k)){s.note='Already surveyed: strength '+grid[r][c]+'.';return;}
        s.surveyed.add(k);
        const strength=grid[r][c];
        s.note=strength===3?'Thick ice. The sled can cross safely.':strength===2?'Thin ice. Reinforce with a plank before driving.':'Dangerously thin. Find another route.';
        api.beep(300+strength*100);
      }
      function reinforce(){
        const s=api.state;if(s.ended)return;
        const k=s.selected,[r,c]=k.split(',').map(Number);
        if(!inside(r,c)||!s.surveyed.has(k)){s.note='Probe this tile before placing a plank.';return;}
        if(grid[r][c]!==2){s.note='Planks are reserved for thin ice.';return;}
        if(s.reinforced.has(k)){s.note='This tile is already reinforced.';return;}
        if(s.planks<=0){s.note='No planks left. Find a thicker route.';return;}
        s.reinforced.add(k);s.planks--;s.note='Plank secured. Thin ice can now support the sled.';api.beep(520);
      }
      function drive(){
        const s=api.state;if(s.ended)return;
        const k=s.selected,[r,c]=k.split(',').map(Number);
        if(!inside(r,c)||Math.abs(r-s.row)+Math.abs(c-s.col)!==1){s.note='Choose one of the four neighboring tiles.';return;}
        if(!s.surveyed.has(k)){s.note='Unsurveyed ice is too risky. Probe first.';return;}
        const strength=grid[r][c];
        if(strength===1||(strength===2&&!s.reinforced.has(k))){
          s.cracks++;s.note=strength===1?'The ice groans under the sled. That route is impassable.':'The thin ice needs a plank first.';
          api.beep(130);if(s.cracks>=3)finish(s,false,'Three unsafe approaches cracked the lake.');return;
        }
        s.row=r;s.col=c;s.moves++;api.addScore(10);api.beep(460);
        s.note='Safe crossing. '+(8-s.moves)+' moves to the far shore.';
        if(r===4&&c===4)finish(s,true,'The rescue sled reached the far shore. The route is secure.');
      }
      function act(name){
        if(name==='probe')probe();
        else if(name==='plank')reinforce();
        else if(name==='drive')drive();
        else if(name==='restart')reset(api.state);
      }
      return {
        init(){reset(api.state);api.controls([['PROBE ICE','probe',true],['USE PLANK','plank',true],['DRIVE SLED','drive',true],['RESTART','restart']]);},
        action:act,
        tap(x,y){
          const s=api.state;if(s.ended)return;
          const bx=60,by=112,size=48;
          if(x>=bx&&x<bx+240&&y>=by&&y<by+240){
            const c=Math.floor((x-bx)/size),r=Math.floor((y-by)/size);
            s.selected=key(r,c);const strength=grid[r][c];
            s.note=s.surveyed.has(s.selected)?'Surveyed strength '+strength+'. Choose an action.':'Tile selected. Probe to read its ice strength.';
          }
        },
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,dt));s.remaining=Math.max(0,100-s.elapsed);if(s.remaining<=0)finish(s,false,'The rescue window closed before the sled reached shore.');},
        timeout(){finish(api.state,false,'The rescue window closed before the sled reached shore.');},
        draw(){
          const s=api.state;base('#142536');
          T('ICE ROAD SURVEYOR',180,28,19,'#b9e7f2');
          T('SHORE TO SHORE  ·  '+Math.ceil(s.remaining)+'s',180,52,10,'#d8edf0');
          T('PLANKS '+s.planks+'   CRACKS '+s.cracks+'/3   MOVES '+s.moves+'/8',180,76,10,'#f2d18c');
          R(48,101,264,264,'#28475a',14);
          for(let r=0;r<5;r++)for(let c=0;c<5;c++){
            const k=key(r,c),x=60+c*48,y=112+r*48,seen=s.surveyed.has(k),here=s.row===r&&s.col===c,selected=s.selected===k;
            const fill=seen?(grid[r][c]===3?'#6daeb7':grid[r][c]===2?'#b2a76f':'#9b7379'):'#49788b';
            R(x+2,y+2,44,44,fill,6);
            if(selected)S(x+24,y+24,19,'#fff2b4',2);
            if(seen)T(String(grid[r][c]),x+24,y+30,17,'#102b3b');
            else T('?',x+24,y+30,18,'#d9f0f2');
            if(s.reinforced.has(k))T('▰',x+24,y+13,10,'#fff0b2');
            if(here){O(x+24,y+24,9,'#f4c56f');O(x+24,y+24,4,'#203c4b');}
          }
          T('1 = unsafe     2 = plank needed     3 = solid',180,388,9,'#d3e7e8');
          R(22,408,316,34,'#233d50',8);T(s.note,180,430,9,'#eff7ed');
        }
      };
    }
  );
})();