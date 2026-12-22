/* Pocket Gelato Spiral — trace a smooth soft-serve ribbon from cone to crown. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Gelato Spiral','puzzle','🍦','Draw a clean soft-serve spiral that matches three gelato orders.','Drag from the cone tip to the crown, following the pale guide ribbon. Keep your swirl smooth and cover the full height. Clear the three orders before time runs out; three misshapen cones end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      const TAU=Math.PI*2;
      const orders=[
        {name:'VANILLA TWIST',turns:2.5,radius:38},
        {name:'CHOCOLATE RIPPLE',turns:3.25,radius:49},
        {name:'PISTACHIO TOWER',turns:4,radius:56}
      ];
      function targetX(order,t){
        return 180+Math.sin(t*order.turns*TAU)*order.radius*(0.2+0.8*t);
      }
      function reset(s){
        s.order=0;s.misses=0;s.remaining=90;s.t=90;
        s.path=[];s.drawing=false;s.note='Drag one continuous ribbon from cone tip to crown.';
        s.ended=false;
      }
      function judge(s){
        const order=orders[s.order],points=s.path;
        if(points.length<8){miss(s,'Too short — trace the whole cone.');return;}
        const ts=points.map(p=>clamp((350-p.y)/185,0,1));
        const coverage=Math.max(...ts)-Math.min(...ts);
        const error=points.reduce((sum,p,i)=>sum+Math.abs(p.x-targetX(order,ts[i])),0)/points.length;
        if(coverage<0.82||error>23){
          miss(s,coverage<0.82?'The swirl did not reach the crown.':'The ribbon wandered outside the guide.');
          return;
        }
        const pointsEarned=55+Math.round(Math.max(0,45-error*2));
        api.addScore(pointsEarned);api.beep(560+s.order*100);
        s.order++;s.path=[];
        if(s.order>=orders.length){api.finish(true,'Three picture-perfect swirls. The gelato window is open!');return;}
        s.note=orders[s.order].name+' — trace the next ribbon.';
      }
      function miss(s,message){
        s.misses++;s.path=[];s.note=message+'  ·  '+s.misses+'/3 misses';
        api.beep(160);
        if(s.misses>=3)api.finish(false,'Three cones collapsed. The gelato shift is over.');
      }
      return {
        init(){
          reset(api.state);
          api.controls([['CLEAR SWIRL','clear',true],['RESTART','restart',false]]);
        },
        down(x,y){
          const s=api.state;if(s.ended||y<145||y>380||x<55||x>305)return;
          s.drawing=true;s.path=[{x,y}];s.note='Keep the ribbon flowing up the cone.';
        },
        move(x,y){
          const s=api.state;if(!s.drawing||s.ended)return;
          const last=s.path[s.path.length-1];
          if(Math.hypot(x-last.x,y-last.y)>=2&&s.path.length<180)s.path.push({x,y});
        },
        up(){
          const s=api.state;if(!s.drawing)return;
          s.drawing=false;judge(s);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(name==='clear'&&!s.ended){s.path=[];s.drawing=false;s.note='Cone cleared. Try a smoother ribbon.';}
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
          if(s.remaining<=0)api.finish(false,'The gelato window closed before the final order.');
        },
        draw(){
          const s=api.state,order=orders[Math.min(s.order,2)];
          base('#20243b');R(0,0,360,450,'#20243b');
          T('POCKET GELATO SPIRAL',180,29,19,'#fff0d8');
          T('ORDER '+Math.min(s.order+1,3)+' / 3',88,58,11,'#b7e6d6');
          T('MISSES '+s.misses+'/3',273,58,11,'#f3b2a5');
          R(35,82,290,286,'#303650',18);
          T(order.name,180,105,13,'#ffe0a9');
          L(112,353,180,145,'#d8b28c',5);L(248,353,180,145,'#d8b28c',5);L(112,353,248,353,'#d8b28c',5);
          for(let i=0;i<8;i++)L(130+i*7,300+i*3,230-i*7,300+i*3,'#b58b70',1);
          let previous=null;
          for(let i=0;i<=90;i++){
            const t=i/90,p={x:targetX(order,t),y:350-t*185};
            if(previous)L(previous.x,previous.y,p.x,p.y,'#f5edcf66',7);
            previous=p;
          }
          for(let i=1;i<s.path.length;i++)L(s.path[i-1].x,s.path[i-1].y,s.path[i].x,s.path[i].y,'#8cf0c8',7);
          if(s.path.length)O(s.path[s.path.length-1].x,s.path[s.path.length-1].y,5,'#ffffff');
          R(44,383,272,28,'#34405a',8);
          T('TIME '+Math.ceil(s.remaining)+'s',180,402,12,'#ffe0a9');
          T(s.note,180,438,10,s.misses?'#ffc0aa':'#c9e5dc');
        }
      };
    }
  );
})();
