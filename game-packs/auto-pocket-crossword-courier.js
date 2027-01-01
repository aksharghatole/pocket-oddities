/* Pocket Crossword Courier — complete a tiny interlocking crossword by decoding its clues. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Crossword Courier','puzzle','🧩','Deliver three interlocking answers by solving a tiny touch-friendly crossword.','Read the across and down clues, then tap each white square to cycle its letter. The shared letters must agree. Check the grid when all seven squares spell the three answers. Three incorrect checks or the 90-second timer ends the delivery.'],
    api => {
      const {base,R,L,T}=api.art, U=api.colors;
      const cells=[
        {r:0,c:0,answer:'S',choices:['A','S']},
        {r:0,c:1,answer:'U',choices:['O','U']},
        {r:0,c:2,answer:'N',choices:['M','N']},
        {r:1,c:1,answer:'S',choices:['E','S']},
        {r:2,c:1,answer:'E',choices:['A','E']},
        {r:2,c:2,answer:'A',choices:['I','A']},
        {r:2,c:3,answer:'R',choices:['T','R']}
      ];
      const x0=92,y0=175,size=42,step=44;
      function reset(m){m.picks=Array(cells.length).fill(0);m.selected=0;}
      return {
        init(){
          const m=api.state;
          m.t=90;m.elapsed=0;m.score=0;m.mistakes=0;m.ended=false;
          m.note='Tap each square to cycle its letter.';reset(m);
          api.controls([['CHECK GRID','check',true],['RESET LETTERS','reset']]);
        },
        tap(x,y){
          const m=api.state;if(m.ended)return;
          for(let i=0;i<cells.length;i++){
            const cell=cells[i],left=x0+cell.c*step,top=y0+cell.r*step;
            if(x>=left&&x<=left+size&&y>=top&&y<=top+size){
              m.selected=i;m.picks[i]=(m.picks[i]+1)%cell.choices.length;
              m.note='Square '+(i+1)+' · '+cell.choices[m.picks[i]];
              return;
            }
          }
        },
        action(name){
          const m=api.state;if(m.ended)return;
          if(name==='reset'){reset(m);m.note='Letters reset. Read the clues and try again.';return;}
          if(name!=='check')return;
          const correct=cells.every((cell,i)=>cell.choices[m.picks[i]]===cell.answer);
          if(correct){api.addScore(70);m.ended=true;api.finish(true,'All three clues interlock. The crossword reached its destination!');return;}
          m.mistakes++;m.note='The crossings do not agree. Check the three clues again.';
          api.beep(180);
          if(m.mistakes>=3){m.ended=true;api.finish(false,'Three incorrect grids. The crossword was returned to the sender.');}
        },
        timeout(){const m=api.state;if(!m.ended){m.ended=true;api.finish(false,'The delivery window closed before the crossword was solved.');}},
        draw(){
          const m=api.state;base('#142337');
          T('CROSSWORD COURIER',180,30,21,U.yellow);
          T('ONE GRID · THREE CLUES',180,53,11,U.mint);
          R(24,68,312,76,'#263b50',12);
          T('1 ACROSS · A STAR WE SEE BY DAY',180,86,11,U.white);
          T('2 DOWN · TO EMPLOY',180,108,11,U.white);
          T('3 ACROSS · HEARING ORGAN',180,130,11,U.white);
          cells.forEach((cell,i)=>{
            const x=x0+cell.c*step,y=y0+cell.r*step;
            R(x,y,size,size,i===m.selected?'#ffe18d':'#e9f0ed',7);
            R(x+3,y+3,size-6,size-6,'#314b60',5);
            T(String(i+1),x+7,y+8,8,U.mint);
            T(cell.choices[m.picks[i]],x+size/2,y+size/2+3,23,U.white);
            if(i===m.selected)Omitted();
          });
          R(24,326,312,64,'#263b50',12);
          T('TAP A SQUARE TO CHANGE ITS LETTER',180,346,11,U.mint);
          T('The shared letters must agree.',180,367,12,U.white);
          T('MISTAKES '+m.mistakes+' / 3',180,414,12,m.mistakes?U.yellow:U.muted);
          T(m.note,180,438,9,U.white);
        }
      };
    }
  );
})();
