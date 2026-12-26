/* Pocket Shadow Puppeteer — rotate a little paper puppet into the moon's shadow. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Shadow Puppeteer','puzzle','🦇','Turn a paper puppet until its shadow meets the moon mark.','The moon shows the pose it wants. Turn your puppet left or right, then cast its shadow. Match six moon poses; three misses end the show.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const targets=[1,3,0,2,1,3];
      const icons=['↑','→','↓','←'];
      const names=['UP','RIGHT','DOWN','LEFT'];
      function init(){
        const m=api.state;
        m.pose=0;m.round=0;m.misses=0;m.note='Turn the puppet, then cast.';
        m.done=false;
        api.controls([['↶ TURN LEFT','left'],['CAST SHADOW','cast',true],['TURN RIGHT ↷','right']]);
      }
      function act(name){
        const m=api.state;
        if(m.done)return;
        if(name==='left'){m.pose=(m.pose+3)%4;return;}
        if(name==='right'){m.pose=(m.pose+1)%4;return;}
        if(name!=='cast')return;
        if(m.pose===targets[m.round]){
          api.addScore();
          m.note='A perfect little shadow!';
          m.round++;
          if(m.round===targets.length){
            m.done=true;
            api.finish(true,'Six moon poses matched. The paper theatre takes its bow.');
          }
        }else{
          m.misses++;
          m.note='The shadow missed. Turn the puppet toward the moon.';
          if(m.misses>=3){
            m.done=true;
            api.finish(false,'Three shadows missed the mark. The moon will wait for another show.');
          }
        }
      }
      return {
        init,
        action:act,
        tap(x,y){
          if(y<355||y>446)return;
          if(x<135)act('left');else if(x>225)act('right');else act('cast');
        },
        draw(){
          const m=api.state,goal=targets[Math.min(m.round,targets.length-1)];
          base('#171827');
          T('POCKET SHADOW THEATRE',180,37,18,'#f1e4c9');
          T('SHOW '+String(Math.min(m.round+1,6)).padStart(2,'0')+' / 06',180,65,11,'#b8b0a0');
          R(28,88,304,228,'#222333',20);
          O(274,139,31,'#e6d9b8');
          O(286,130,31,'#222333');
          T(icons[goal],274,142,22,'#202130');
          T('MOON WANTS',180,111,10,'#d3c6ab');
          L(70,282,290,282,'#8e7a61',5);
          L(180,282,180,210,'#d3b58a',5);
          const a=m.pose*Math.PI/2-Math.PI/2;
          const ex=180+70*Math.cos(a),ey=210+70*Math.sin(a);
          L(180,226,ex,ey,'#f2d4a4',7);
          O(ex,ey,13,'#f2d4a4');
          O(180,210,12,'#f2d4a4');
          L(180,276,180,246,'#d3b58a',4);
          O(180,241,13,'#d3b58a');
          T(icons[m.pose]+'  '+names[m.pose],180,306,14,'#f4d7a8');
          T('YOUR PUPPET',180,332,10,'#b8b0a0');
          const labels=['↶ TURN LEFT','CAST SHADOW','TURN RIGHT ↷'];
          [82,180,278].forEach((x,i)=>{
            R(x-48,365,96,54,i===1?'#705b78':'#303044',13);
            T(labels[i],x,392,i===1?10:9,'#fff0d5');
          });
          R(48,432,264,5,'#3d3b4d',3);
          R(48,432,264*m.round/6,5,'#e2bf83',3);
          T(m.note+'  ·  MISSES '+m.misses+'/3',180,419,10,'#c7bda9');
        }
      };
    }
  );
})();
