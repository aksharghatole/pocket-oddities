/* Button Mender — a timing-and-aim game about catching the moving needle at each buttonhole. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Button Mender','reflex','🧵','Mend a runaway coat button by catching a sweeping needle at six holes.','Tap the highlighted hole when the moving needle crosses it. The needle speeds up after every good stitch. You have three missed stitches to finish six holes. Touch the buttonhole on the canvas.'],
    api => {
      const {base,R,O,S,L,T}=api.art, holes=[72,180,288], order=[0,2,1,2,0,1];
      function settle(m,ok){
        if(ok){
          m.step++;m.misses=0;m.speed=Math.min(265,m.speed+24);m.flash=.3;
          api.addScore(1);api.beep(520+60*m.step);
          if(m.step>=order.length){m.done=true;api.finish(true,'The button holds. Six clean stitches, one rescued coat.');}
          return;
        }
        m.misses++;m.flash=.3;api.beep(160);
        if(m.misses>=3){m.done=true;api.finish(false,'The thread slipped away. Take a breath and try the mend again.');}
      }
      return {
        init(){
          const m=api.state;m.step=0;m.misses=0;m.speed=112;m.x=72;m.dir=1;m.flash=0;m.done=false;m.note='Wait for the needle, then stitch.';
          api.controls([]);
        },
        update(dt){
          const m=api.state;if(m.done)return;
          m.x+=m.dir*m.speed*dt;
          if(m.x>=306){m.x=306;m.dir=-1;}else if(m.x<=54){m.x=54;m.dir=1;}
          m.flash=Math.max(0,m.flash-dt);
        },
        action(name){if(name==='stitch'&&!api.state.done)this.tap(holes[order[api.state.step]]||72,270);},
        tap(x,y){
          const m=api.state;if(m.done||m.step>=order.length||y<210||y>330)return;
          const target=holes[order[m.step]],aim=Math.abs(x-target)<=38,aligned=Math.abs(m.x-target)<=25;
          if(aim&&aligned){m.note='Neat stitch!';settle(m,true);}else{m.note=aim?'Too early or late. Follow the needle.':'Aim for the glowing hole.';settle(m,false);}
        },
        draw(){
          const m=api.state;base('#262238');R(0,0,360,450,'#262238');
          T('POCKET BUTTON MENDER',180,40,20,'#f2d9ad');
          T('STITCH '+Math.min(m.step+1,6)+' / 6',180,73,13,'#b9d6e5');
          T('MISSES '+m.misses+' / 3',180,98,12,'#f4a9a0');
          R(25,135,310,220,'#38334a',25);
          R(42,152,276,186,'#756275',20);
          for(let y=169;y<330;y+=14)L(48,y,312,y,'#88748a',1);
          O(180,245,71,'#c9904c');O(180,245,60,'#e0b86f');O(180,245,50,'#725d51');
          const target=holes[order[Math.min(m.step,order.length-1)]];
          holes.forEach((x,i)=>{
            const active=x===target;
            O(x,270,active?22:16,active?'#fff0ba':'#282238');
            O(x,270,active?10:6,active?'#bd8051':'#181624');
            if(active)S(x,270,27,'#ffe5a3',3);
          });
          L(m.x,218,m.x,296,'#f8eee0',4);O(m.x,218,7,'#e6ad6e');
          T('FOLLOW THE NEEDLE',180,317,10,'#eedaa9');
          R(48,375,264,13,'#433c51',6);R(48,375,264*(m.x-54)/252,13,'#90cad2',6);
          T(m.note,180,416,12,m.flash?'#fff0ba':'#d4cbd7');
          if(m.done){R(35,177,290,119,'#211d31',18);T(m.step>=6?'BUTTON SECURE':'THREAD LOST',180,222,20,'#ffe5a3');T(m.step>=6?'Six stitches finished':'Three slips. Try once more.',180,257,12,'#ffffff');}
        }
      };
    }
  );
})();
