/* Pocket Noodle Puller — stretch fresh dough to each order's exact length. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Noodle Puller','reflex','🍜','Stretch fresh noodle dough to the exact length each kitchen order needs.','Touch the dough at the left grip and drag right. Release inside the glowing target band. Short noodles are rejected; pulling too far snaps the dough. Complete three orders before time runs out. Three spoiled batches end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const orders=[
        {name:'RAMEN',target:166,kind:'Springy wheat'},
        {name:'UDON',target:198,kind:'Thick wheat'},
        {name:'SOBA',target:142,kind:'Buckwheat blend'}
      ];
      function reset(m){m.order=0;m.length=0;m.dragging=false;m.misses=0;m.note='Grip the dough and pull to the right.';m.t=105;m.elapsed=0;}
      function finishOrder(m){
        const target=orders[m.order].target;
        if(m.length>target+34){
          m.misses++;m.note='SNAP! Too much force spoiled the batch.';api.beep(140);
        }else if(Math.abs(m.length-target)<=13){
          api.addScore(100);m.note='Perfect stretch! Order ready.';api.beep(560);
          m.order++;
          if(m.order===orders.length){api.finish(true,'Three perfect noodle batches. The kitchen is ready!');return;}
        }else{
          m.misses++;m.note=m.length<target?'Too short. The noodle needs more length.':'Too long. Ease off before the target.';
          api.beep(180);
        }
        m.length=0;m.dragging=false;
        if(m.misses>=3)api.finish(false,'Three batches spoiled. Try a gentler, more precise pull.');
      }
      return {
        init(){reset(api.state);api.controls([['RESET DOUGH','reset']]);},
        action(name){if(name==='reset'&&!api.state.ended){api.state.length=0;api.state.dragging=false;api.state.note='Fresh dough. Start your pull again.';}},
        down(x,y){const m=api.state;if(m.ended||m.order>=orders.length||y<155||y>330||x<42||x>112)return;m.dragging=true;m.startX=x;m.length=0;m.note='Keep pulling… release in the target band.';},
        move(x,y){const m=api.state;if(!m.dragging)return;m.length=Math.max(0,Math.min(270,x-m.startX));},
        up(){const m=api.state;if(m.dragging)finishOrder(m);},
        tap(x,y){const m=api.state;if(m.ended)return;if(y>350&&x<100){m.length=0;m.dragging=false;m.note='Dough reset.';}},
        update(dt){const m=api.state;if(m.ended)return;m.t=Math.max(0,m.t-dt);if(m.t===0)api.finish(false,'The kitchen shift ended before the orders were ready.');},
        draw(){
          const m=api.state,order=orders[Math.min(m.order,2)],target=order.target;
          base('#282139');R(0,0,360,450,'#282139');
          T('POCKET NOODLE PULLER',180,34,19,U.yellow);
          T('ORDER '+Math.min(m.order+1,3)+' / 3   ·   SPOILED '+m.misses+'/3',180,63,11,U.white);
          R(24,91,312,266,'#41334a',20);
          T(order.name+'  ·  '+order.kind,180,119,14,U.mint);
          R(55,187,250,74,'#30283c',15);
          const bandX=70+target;
          R(bandX-13,175,26,98,'#b8a2d5',8);
          R(bandX-8,175,16,98,'#e8d7a6',6);
          L(70,224,70+Math.max(0,m.length),224,'#f2c66d',13);
          for(let i=0;i<Math.max(1,Math.floor(m.length/8));i++){
            const x=76+i*8;if(x<70+m.length)L(x,218+Math.sin(i*.7)*5,x+5,230+Math.sin(i*.7)*5,'#fff0c4',2);
          }
          O(70,224,17,'#f2c66d');O(70,224,7,'#fff0c4');
          T('GRIP',70,282,10,U.white);
          T('TARGET',bandX,282,10,U.mint);
          R(47,305,266,13,'#5a4b60',6);
          R(47,305,Math.min(266,266*m.length/target),13,m.length>target+34?'#e67c79':U.yellow,6);
          T(m.dragging?'PULLING '+Math.round(m.length)+' px':'DRAG FROM THE GRIP →',180,340,12,U.white);
          T(m.note,180,387,10,m.note.startsWith('Perfect')?U.mint:U.white);
          R(36,407,288,22,'#41334a',8);
          T('TIME '+Math.ceil(m.t)+'s     SCORE '+m.score,180,422,11,U.yellow);
        }
      };
    }
  );
})();
