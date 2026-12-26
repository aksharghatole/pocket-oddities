/* Pocket Lint Lasso — catch drifting dust bunnies with one careful finger loop. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Lint Lasso',
    'reflex',
    '🧶',
    'Draw a closed loop around one drifting lint bunny. A neat capture earns a point; an empty or tangled loop costs a snag.',
    'Drag one finger to draw a loop around exactly one lint bunny, then lift near where you started. Capture all five before time runs out. Three empty, open, tangled, or multi-bunny loops end the round.'
  ], api => {
    const {base,R,O,S,L,T,panel}=api.art;
    const U=api.colors;
    const box={left:26,right:334,top:116,bottom:372};
    const start=[
      {x:70,y:151,vx:13,vy:11,hue:U.pink},
      {x:176,y:151,vx:-11,vy:13,hue:U.yellow},
      {x:278,y:159,vx:-14,vy:10,hue:U.blue},
      {x:111,y:294,vx:12,vy:-13,hue:U.mint},
      {x:246,y:313,vx:14,vy:-9,hue:U.purple}
    ];
    const state=()=>api.state;
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    function area(points){
      let sum=0;
      for(let i=0;i<points.length;i++){
        const a=points[i],b=points[(i+1)%points.length];
        sum+=a.x*b.y-b.x*a.y;
      }
      return Math.abs(sum/2);
    }
    function contains(point,polygon){
      let inside=false;
      for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
        const a=polygon[i],b=polygon[j];
        if(((a.y>point.y)!==(b.y>point.y))&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
      }
      return inside;
    }
    function crosses(a,b,c,d){
      const side=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
      return side(a,b,c)*side(a,b,d)<-0.01&&side(c,d,a)*side(c,d,b)<-0.01;
    }
    function simple(points){
      const n=points.length;
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
        if(j===i+1||(i===0&&j===n-1))continue;
        if(crosses(points[i],points[(i+1)%n],points[j],points[(j+1)%n]))return false;
      }
      return true;
    }
    function snag(message){
      const s=state();
      s.misses++;
      s.note=message;
      api.beep(150);
      if(s.misses>=3)api.finish(false,'Three snags. The laundry basket kept its fluff.');
    }
    function capture(points){
      const s=state();
      if(points.length<9){snag('Too short. Give the bunny a proper loop.');return;}
      if(distance(points[0],points[points.length-1])>38){snag('Open loop! Bring your finger back near its start.');return;}
      if(points.some(p=>p.x<box.left||p.x>box.right||p.y<box.top||p.y>box.bottom)){
        snag('Keep the loop inside the basket.');return;
      }
      if(!simple(points)){snag('Tangled line. Try one smooth loop.');return;}
      const size=area(points);
      if(size<700||size>9500){snag('Too tiny or too roomy. Aim for one bunny.');return;}
      const caught=s.targets.filter(target=>contains(target,points));
      if(caught.length!==1){snag(caught.length?'Two bunnies in one loop!':'No bunny in that loop.');return;}
      s.targets=s.targets.filter(target=>target!==caught[0]);
      s.captured++;
      api.addScore(1);
      api.beep(560+s.captured*35);
      s.note=s.captured===5?'Basket cleared!':'Got one! The rest are still drifting.';
      if(s.captured===5)api.finish(true,'Five fluffy fugitives captured. Laundry wins this round.');
    }
    return {
      init(){
        const s=state();
        s.t=55;s.captured=0;s.misses=0;s.targets=start.map(target=>({...target}));
        s.path=[];s.drawing=false;s.note='Trace around one bunny. Close the loop.';
        api.controls([]);
      },
      down(x,y){
        const s=state();
        if(s.ended||x<box.left||x>box.right||y<box.top||y>box.bottom)return;
        s.drawing=true;s.path=[{x,y}];
      },
      move(x,y){
        const s=state();
        if(!s.drawing||s.ended)return;
        const p={x,y};
        if(distance(s.path[s.path.length-1],p)>=4){
          s.path.push(p);
          if(s.path.length>100)s.path.length=100;
        }
      },
      up(){
        const s=state();
        if(!s.drawing)return;
        s.drawing=false;
        const path=s.path;
        s.path=[];
        capture(path);
      },
      tap(){},
      update(dt){
        const s=state();
        if(!s||s.ended)return;
        const step=Math.min(dt,0.05);
        for(const target of s.targets){
          target.x+=target.vx*step;target.y+=target.vy*step;
          if(target.x<box.left+15||target.x>box.right-15){target.vx*=-1;target.x=Math.max(box.left+15,Math.min(box.right-15,target.x))}
          if(target.y<box.top+15||target.y>box.bottom-15){target.vy*=-1;target.y=Math.max(box.top+15,Math.min(box.bottom-15,target.y))}
        }
      },
      timeout(){api.finish(false,'Time ran out. The lint bunnies escaped into the socks.');},
      draw(){
        const s=state();if(!s)return;
        base('#17202d');
        for(let i=0;i<24;i++)O((i*83+29)%360,(i*137+44)%450,(i%3)+1,'#d5e3ed18');
        R(18,23,324,57,'#283443',15);
        T('LINT LASSO',180,43,16,U.white);
        T('CAPTURE '+s.captured+' / 5',96,96,13,U.mint);
        T('SNAGS '+s.misses+' / 3',267,96,13,U.pink);
        R(box.left-5,box.top-5,box.right-box.left+10,box.bottom-box.top+10,'#253747',18);
        S(180,244,144,'#93aabe33',2);
        for(let x=48;x<330;x+=34)L(x,box.top+8,x+12,box.top+8,'#a5b9c833',2);
        for(const target of s.targets){
          O(target.x,target.y+4,16,'#09121c88');
          O(target.x-6,target.y,9,target.hue);
          O(target.x+5,target.y-3,10,target.hue);
          O(target.x,target.y-7,8,'#e7d5ba');
          O(target.x-2,target.y-8,2,'#263242');
          O(target.x+3,target.y-8,2,'#263242');
          S(target.x,target.y,17,'#ffffff55',1.5);
        }
        if(s.drawing&&s.path.length>1){
          for(let i=1;i<s.path.length;i++)L(s.path[i-1].x,s.path[i-1].y,s.path[i].x,s.path[i].y,U.yellow,3);
          const first=s.path[0],last=s.path[s.path.length-1];
          if(distance(first,last)<46)L(last.x,last.y,first.x,first.y,'#ffe18d88',2);
        }
        panel(25,389,310,47,'#283443');
        T(s.note,180,405,11,U.white);
        T('DRAG A LOOP  •  LIFT TO LASSO',180,424,10,U.muted);
      }
    };
  });
})();
