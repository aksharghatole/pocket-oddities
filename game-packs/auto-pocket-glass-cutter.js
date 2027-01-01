/* Pocket Glass Cutter — measure, score and snap three custom glass panes to exact dimensions. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Glass Cutter','puzzle','🪟','Cut three glass panes to exact workshop measurements with a steady scoring wheel.','For each order, adjust width, height and cutter pressure to match the template. Tap SCORE & SNAP only when all three measurements match. A wrong cut wastes a pane; three mistakes or the 120-second timer ends the shift.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const orders=[
        {name:'ORIEL WINDOW',width:18,height:24,pressure:2,detail:'Tall clear pane · fine scoring'},
        {name:'LANTERN PANEL',width:12,height:16,pressure:4,detail:'Small reinforced panel · firm scoring'},
        {name:'CABINET DOOR',width:22,height:14,pressure:3,detail:'Wide display pane · steady scoring'}
      ];
      const controls=[
        ['WIDTH −','width-down',true],['WIDTH +','width-up',true],
        ['HEIGHT −','height-down',true],['HEIGHT +','height-up',true],
        ['PRESSURE −','pressure-down',true],['PRESSURE +','pressure-up',true],
        ['SCORE & SNAP','cut',true],['RESTART','restart',true]
      ];
      function load(s,index){Object.assign(s,{order:index,width:16,height:20,pressure:3,note:'Match the order card, then score and snap.'});}
      function reset(s){Object.assign(s,{score:0,errors:0,remaining:120,ended:false});load(s,0);}
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='width-down')s.width=Math.max(8,s.width-1);
        else if(name==='width-up')s.width=Math.min(28,s.width+1);
        else if(name==='height-down')s.height=Math.max(8,s.height-1);
        else if(name==='height-up')s.height=Math.min(28,s.height+1);
        else if(name==='pressure-down')s.pressure=Math.max(1,s.pressure-1);
        else if(name==='pressure-up')s.pressure=Math.min(5,s.pressure+1);
        else if(name==='cut'){
          const o=orders[s.order];
          if(s.width!==o.width||s.height!==o.height||s.pressure!==o.pressure){
            s.errors++;
            const issues=[];
            if(s.width!==o.width)issues.push(s.width>o.width?'Pane too wide.':'Pane too narrow.');
            if(s.height!==o.height)issues.push(s.height>o.height?'Pane too tall.':'Pane too short.');
            if(s.pressure!==o.pressure)issues.push(s.pressure>o.pressure?'Scoring pressure too high.':'Scoring pressure too light.');
            s.note=issues.join(' ')+' Wasted panes '+s.errors+'/3.';
            api.beep(155);
            if(s.errors>=3)finish(false,'Three panes cracked or missed their measurements. The glazing bench is closed.');
            return;
          }
          api.addScore(20);api.beep(720);s.order++;
          if(s.order===orders.length){finish(true,'Three clean cuts! Every pane fits its frame.');return;}
          load(s,s.order);s.note='Clean snap. The next glass order is ready.';
        }else return;
        if(!s.ended&&name!=='cut')s.note='Width '+s.width+' cm · Height '+s.height+' cm · Pressure '+s.pressure+'/5.';
      }
      return {
        init(){reset(api.state);api.controls(controls);},action,
        update(dt){const s=api.state;if(s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));if(s.remaining<=0)finish(false,'The glazing shift ran out of time.');},
        timeout(){finish(false,'The glazing shift ran out of time.');},
        tap(x,y){if(!api.state.ended&&x>=28&&x<=332&&y>=120&&y<=300)api.beep(330);},
        draw(){
          const s=api.state,o=orders[Math.min(s.order,orders.length-1)];
          base('#1d2933');R(0,0,360,450,'#1d2933');
          T('POCKET GLASS CUTTER',180,29,18,'#f0d79d');
          T('ORDER '+Math.min(s.order+1,3)+'/3 · '+o.name,180,53,10,'#d6e5e9');
          T('SCORE '+s.score+'   CRACKS '+s.errors+'/3   '+Math.ceil(s.remaining)+'s',180,75,10,'#f6f2e9');
          R(25,92,310,214,'#344651',12);
          const w=58+s.width*4.2,h=66+s.height*4.1,x=180-w/2,y=190-h/2;
          R(x,y,w,h,'#bce6e8',4);R(x+5,y+5,w-10,h-10,'#d8f3ef',2);
          for(let i=0;i<5;i++)L(x+10+i*(w-20)/4,y+8,x+10+i*(w-20)/4,y+h-8,'#ffffff55',1);
          L(x-12,y+h+10,x+w+12,y+h+10,'#f0d79d',2);L(x-12,y-10,x-12,y+h+10,'#f0d79d',2);
          T(s.width+' cm',180,y+h+23,10,'#f0d79d');T(s.height+' cm',x-26,190,9,'#f0d79d');
          O(x,y,4,'#f0d79d');O(x+w,y,4,'#f0d79d');O(x,y+h,4,'#f0d79d');O(x+w,y+h,4,'#f0d79d');
          T('GLASS DIMENSIONS',180,111,9,'#d6e5e9');
          T('WIDTH '+s.width+' CM',95,337,11,'#f0d79d');T('HEIGHT '+s.height+' CM',265,337,11,'#f0d79d');
          R(30,352,300,34,'#344651',8);T('CUTTER PRESSURE  '+s.pressure+'/5',180,374,11,'#f0d79d');
          T('TARGET '+o.width+' × '+o.height+' CM  ·  PRESSURE '+o.pressure,180,403,10,'#ffffff');
          T(o.detail,180,420,9,'#b9d4d5');T(s.note,180,440,8,'#f6f2e9');
        }
      };
    }
  );
})();
