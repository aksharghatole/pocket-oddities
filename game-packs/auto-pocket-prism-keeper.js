/* Pocket Prism Keeper — steer a little beam through a mirror maze. */
(() => {
  'use strict';

  window.PocketOddities.register(
    ['Pocket Prism Keeper','puzzle','🔮','A tiny lighthouse has lost its way. Turn one pocket mirror to guide six light-beams into their matching windows.','The source and the receiver change each round. Tap the mirror or TURN MIRROR to flip between / and \\. Tap SEND LIGHT when the beam preview reaches the golden receiver. Three wrong beams end the shift.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const stages=[
        {entry:'left',mode:0,target:'top'},
        {entry:'left',mode:1,target:'bottom'},
        {entry:'top',mode:1,target:'right'},
        {entry:'right',mode:0,target:'bottom'},
        {entry:'bottom',mode:1,target:'left'},
        {entry:'top',mode:0,target:'left'}
      ];
      const directions={
        left:{x:0,y:2,dx:1,dy:0,label:'WEST'},
        top:{x:2,y:0,dx:0,dy:1,label:'NORTH'},
        right:{x:4,y:2,dx:-1,dy:0,label:'EAST'},
        bottom:{x:2,y:4,dx:0,dy:-1,label:'SOUTH'}
      };
      const exits={left:'WEST',top:'NORTH',right:'EAST',bottom:'SOUTH'};
      const cell=50,x0=55,y0=145;
      const px=x=>x0+x*cell,py=y=>y0+y*cell;
      const mirrorCell={x:2,y:2};
      const reflect=(dx,dy,mode)=>mode===0?{dx:-dy,dy:-dx}:{dx:dy,dy:dx};

      function trace(stage,mode){
        const source=directions[stage.entry];
        let x=source.x,y=source.y,dx=source.dx,dy=source.dy;
        const cells=[[x,y]];
        for(let guard=0;guard<16;guard++){
          if(x===mirrorCell.x&&y===mirrorCell.y){
            ({dx,dy}=reflect(dx,dy,mode));
            x+=dx;y+=dy;
            while(x>=0&&x<=4&&y>=0&&y<=4){
              cells.push([x,y]);x+=dx;y+=dy;
            }
            return {cells,exit:Object.keys(directions).find(edge=>{
              const d=directions[edge];
              return (edge==='left'&&cells.at(-1)[0]===0)||
                     (edge==='right'&&cells.at(-1)[0]===4)||
                     (edge==='top'&&cells.at(-1)[1]===0)||
                     (edge==='bottom'&&cells.at(-1)[1]===4);
            })};
          }
          x+=dx;y+=dy;
          if(x<0||x>4||y<0||y>4)break;
          cells.push([x,y]);
        }
        return {cells,exit:null};
      }

      function rotate(){
        const m=api.state;
        if(m.ended)return;
        m.mode=1-m.mode;
        m.message=m.mode===0?'Mirror set to slash: /':'Mirror set to backslash: \\';
        api.beep(m.mode?610:470);
      }

      function pulse(){
        const m=api.state;
        if(m.ended)return;
        const stage=stages[m.round];
        const ray=trace(stage,m.mode);
        if(ray.exit===stage.target){
          m.hits++;
          api.addScore(8);
          m.message='A clean line! The receiver drinks the light.';
          api.beep(820);
          if(m.hits===stages.length){
            api.finish(true,'Six windows lit. The lighthouse can sleep again.');
            return;
          }
        }else{
          m.misses++;
          m.message='The beam escaped '+(exits[ray.exit]||'the edge')+'. Find the golden window.';
          api.beep(180);
        }
        m.round++;
        m.mode=0;
        if(m.misses>=3){
          api.finish(false,'Three beams lost in the dark. Tune the mirror and try again.');
          return;
        }
        if(m.round>=stages.length){
          api.finish(false,'The shift is over with '+m.hits+' of 6 windows lit. Try a cleaner route.');
          return;
        }
      }

      function activeStage(){return stages[Math.min(api.state.round,stages.length-1)];}

      return {
        init(){
          const m=api.state;
          m.round=0;m.hits=0;m.misses=0;m.mode=0;
          m.message='Read the entry and receiver. The beam preview moves as you turn.';
          api.controls([['TURN MIRROR','rotate'],['SEND LIGHT','pulse']]);
        },
        action(name){
          if(name==='rotate')rotate();
          if(name==='pulse')pulse();
        },
        tap(x,y){
          if(x>px(2)-30&&x<px(2)+30&&y>py(2)-30&&y<py(2)+30)rotate();
          else if(y>y0-25&&y<y0+cell*5+25&&x>x0-25&&x<x0+cell*5+25)rotate();
        },
        draw(){
          const m=api.state,stage=activeStage(),ray=trace(stage,m.mode);
          const source=directions[stage.entry],target=stage.target;
          base('#101827');
          R(0,0,360,450,'#101827',0);
          T('POCKET PRISM KEEPER',180,34,20,U.yellow);
          T('WINDOWS '+m.hits+' / 6     LOST '+m.misses+' / 3',180,62,11,U.mint);
          T('SOURCE  '+source.label+'                 RECEIVER  '+exits[target],180,91,9,U.white);
          R(25,106,310,284,'#172538',15);
          for(let row=0;row<5;row++)for(let col=0;col<5;col++){
            R(px(col)-23,py(row)-23,46,46,'#22364b',8);
          }
          for(let i=0;i<ray.cells.length-1;i++){
            const [ax,ay]=ray.cells[i],[bx,by]=ray.cells[i+1];
            L(px(ax),py(ay),px(bx),py(by),'#f1d27a',5);
            O(px(ax),py(ay),4,'#fff4c7');
          }
          const targetCell=directions[target];
          O(px(targetCell.x),py(targetCell.y),16,'#f1c75b');
          O(px(targetCell.x),py(targetCell.y),8,'#fff1b0');
          const end=ray.cells[ray.cells.length-1];
          if(end){
            O(px(end[0]),py(end[1]),13,ray.exit===target?'#9fe2bf':'#ef8a72');
            O(px(end[0]),py(end[1]),6,'#fff4c7');
          }
          R(px(2)-21,py(2)-21,42,42,'#f0b94f',9);
          L(px(2)-14,py(2)+(m.mode===0?14:-14),px(2)+14,py(2)+(m.mode===0?-14:14),'#fff7d1',5);
          O(px(source.x),py(source.y),10,'#72e0cc');
          O(px(source.x),py(source.y),4,'#e1fff7');
          T(m.mode===0?'MIRROR  /':'MIRROR  \\',180,354,12,U.yellow);
          T('TAP MIRROR TO TURN',180,375,9,U.mint);
          T(m.message,180,411,9,U.white);
          T('Read the ray before you send it.',180,432,9,U.muted);
        }
      };
    }
  );
})();
