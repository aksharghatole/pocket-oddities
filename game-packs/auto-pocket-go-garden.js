/* Pocket Go Garden — a compact 5×5 territory game against a patient garden bot. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Go Garden','strategy','⚫','Grow a living garden on a tiny Go board. Capture stones, protect your groups and claim territory.','You play black; the garden bot plays white. Tap an empty intersection to place a stone. Surround enemy groups to capture them. PASS twice in a row to score the board. Two passes end the game. You may not play a suicide move or repeat the previous board position.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const N=5, X0=60, Y0=135, STEP=60;
      const points=Array.from({length:N*N},(_,i)=>[X0+(i%N)*STEP,Y0+Math.floor(i/N)*STEP]);
      const neighbors=i=>{const x=i%N,y=Math.floor(i/N),a=[];if(x)a.push(i-1);if(x<N-1)a.push(i+1);if(y)a.push(i-N);if(y<N-1)a.push(i+N);return a;};
      let s;
      function clone(board){return board.slice();}
      function group(board,start){
        const color=board[start],stones=new Set([start]),liberties=new Set(),stack=[start];
        while(stack.length){const i=stack.pop();for(const n of neighbors(i)){if(board[n]===0)liberties.add(n);else if(board[n]===color&&!stones.has(n)){stones.add(n);stack.push(n);}}}
        return {stones,liberties};
      }
      function position(board){return board.join('');}
      function simulate(board,index,color,koForbidden){
        if(board[index]!==0)return null;
        const next=clone(board);next[index]=color;const captured=new Set();
        for(const n of neighbors(index)){if(next[n]===3-color){const g=group(next,n);if(g.liberties.size===0)for(const stone of g.stones)captured.add(stone);}}
        for(const stone of captured)next[stone]=0;
        if(group(next,index).liberties.size===0)return null;
        if(koForbidden&&position(next)===koForbidden)return null;
        return {board:next,captured:[...captured]};
      }
      function area(board){
        let black=board.filter(v=>v===1).length,white=board.filter(v=>v===2).length;
        const seen=new Set();
        for(let i=0;i<board.length;i++)if(board[i]===0&&!seen.has(i)){
          const region=new Set([i]),stack=[i],border=new Set();seen.add(i);
          while(stack.length){const p=stack.pop();for(const n of neighbors(p)){if(board[n]===0&&!seen.has(n)){seen.add(n);region.add(n);stack.push(n);}else if(board[n]!==0)border.add(board[n]);}}
          if(border.size===1){if(border.has(1))black+=region.size;else if(border.has(2))white+=region.size;}
        }
        return {black,white:white+2.5};
      }
      function finishGame(){
        const score=area(s.board),won=score.black>score.white;
        const margin=Math.abs(score.black-score.white).toFixed(1);
        if(won)api.addScore(Math.max(1,Math.round(score.black-score.white)));
        api.finish(won,'Garden scored: Black '+score.black+' · White '+score.white+' (includes 2.5 komi). '+(won?'You win by ':'The garden bot wins by ')+margin+'.');
      }
      function pass(color){
        s.passes++;s.note=(color===1?'You':'The bot')+' passed ('+s.passes+'/2).';
        if(s.passes>=2){finishGame();return;}
        s.turn=3-color;
      }
      function botMove(){
        if(s.ended)return;
        let best=null,bestValue=-Infinity;
        for(let i=0;i<N*N;i++){
          const result=simulate(s.board,i,2,s.koForbidden);if(!result)continue;
          const own=group(result.board,i),adj=neighbors(i);
          const friendly=adj.filter(n=>result.board[n]===2).length;
          const threatened=adj.filter(n=>result.board[n]===1&&group(result.board,n).liberties.size===1).length;
          const center=Math.abs(i%N-2)+Math.abs(Math.floor(i/N)-2);
          const value=result.captured.length*20+threatened*7+own.liberties.size*2+friendly-center*.35-i*.0001;
          if(value>bestValue){bestValue=value;best={index:i,...result};}
        }
        if(!best){pass(2);return;}
        s.koForbidden=position(s.board);s.board=best.board;s.lastMove=best.index;s.moves++;s.captures[1]+=best.captured.length;s.passes=0;s.turn=1;
        if(best.captured.length)s.note='The bot captured '+best.captured.length+' stone'+(best.captured.length===1?'':'s')+'. Find a counterplay.';
        else s.note='The bot played white. Your turn.';
      }
      function reset(){
        s.board=Array(N*N).fill(0);s.score=0;s.turn=1;s.passes=0;s.moves=0;s.captures=[0,0];s.lastMove=-1;s.koForbidden=null;s.elapsed=0;s.t=120;s.ended=false;s.note='Your turn · place a black stone.';
      }
      function place(index){
        if(s.ended||s.turn!==1||index<0||index>=N*N)return;
        const result=simulate(s.board,index,1,s.koForbidden);
        if(!result){s.note='Illegal move: occupied, suicide or ko. Try another point.';api.beep(150);return;}
        s.koForbidden=position(s.board);s.board=result.board;s.lastMove=index;s.moves++;s.captures[0]+=result.captured.length;s.passes=0;
        if(result.captured.length){api.addScore(result.captured.length*2);s.note='Captured '+result.captured.length+' white stone'+(result.captured.length===1?'':'s')+'.';api.beep(620);}
        else{s.note='Black stone placed. The bot is thinking…';api.beep(390);}
        s.turn=2;botMove();
      }
      function hit(x,y){
        let best=-1,distance=27;
        points.forEach((p,i)=>{const d=Math.hypot(x-p[0],y-p[1]);if(d<distance){distance=d;best=i;}});
        return best;
      }
      return {
        init(){s=api.state;reset();api.controls([['PASS TURN','pass',true],['RESTART','restart',false]]);},
        action(name){
          if(name==='restart'){reset();return;}
          if(name==='pass'&&!s.ended&&s.turn===1){pass(1);if(!s.ended&&s.turn===2)botMove();}
        },
        tap(x,y){if(s.ended)return;const i=hit(x,y);if(i>=0)place(i);},
        update(dt){if(s.ended)return;s.elapsed+=dt;s.t-=dt;if(s.t<=0)api.finish(false,'The garden closed at the end of your 120-second session.');},
        timeout(){if(!s.ended)api.finish(false,'Time ran out before the garden was scored.');},
        draw(){
          base('#172b27');T('POCKET GO GARDEN',180,27,20,'#f2e6c4');T('YOU  BLACK   ·   BOT  WHITE',180,52,11,'#c8d9bf');
          T('CAPTURES  '+s.captures[0]+' : '+s.captures[1]+'     PASSES  '+s.passes+'/2',180,74,10,'#b9d0b5');
          R(31,105,298,298,'#c99759',13);R(43,117,274,274,'#e4bd7c',5);
          for(let i=0;i<N;i++){const p=X0+i*STEP;L(p,Y0,p,Y0+STEP*4,'#72502f',2);L(X0,Y0+i*STEP,X0+STEP*4,Y0+i*STEP,'#72502f',2);}
          [[1,1],[3,1],[2,2],[1,3],[3,3]].forEach(([x,y])=>O(X0+x*STEP,Y0+y*STEP,3,'#9d7042'));
          s.board.forEach((v,i)=>{if(!v)return;const [x,y]=points[i];O(x+1,y+2,15,'#654b32');O(x,y,14,v===1?'#17201e':'#f7f2df');if(v===2)O(x-4,y-4,3,'#d5d0c2');});
          if(s.lastMove>=0){const [x,y]=points[s.lastMove];O(x,y,4,'#e5a83e');}
          R(24,411,312,31,'#29443a',8);T(s.note,180,431,10,'#f5efda');
          T('TAP AN INTERSECTION  ·  TWO PASSES SCORE THE BOARD',180,447,8,'#b8cdb7');
        }
      };
    }
  );
})();
