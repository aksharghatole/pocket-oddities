import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-cairn-clash.js',import.meta.url),'utf8');
const rounds=[[1,2,4],[2,2,5],[1,3,6]];
function total(piles){return piles.reduce((n,x)=>n+x,0);}
function canWin(piles,memo=new Map()){
  const key=piles.join(',');if(memo.has(key))return memo.get(key);if(total(piles)===0)return true;memo.set(key,false);
  for(let i=0;i<piles.length;i++)for(let take=1;take<=Math.min(3,piles[i]);take++){
    const next=[...piles];next[i]-=take;if(total(next)>0&&!canWin(next,memo)){memo.set(key,true);return true;}
  }
  return false;
}
function winningMove(piles){
  for(let i=0;i<piles.length;i++)for(let take=1;take<=Math.min(3,piles[i]);take++){
    const next=[...piles];next[i]-=take;if(total(next)>0&&!canWin(next))return{i,take};
  }
  return null;
}
function crabMove(piles){
  for(let i=0;i<piles.length;i++)for(let take=1;take<=Math.min(3,piles[i]);take++){
    const next=[...piles];next[i]-=take;if(total(next)>0&&!canWin(next))return{i,take};
  }
  for(let i=0;i<piles.length;i++)if(piles[i]>0&&(piles[i]>1||total(piles)>1))return{i,take:1};
  return{i:piles.findIndex(n=>n>0),take:1};
}
function winningLine(start){
  const piles=[...start],line=[];let side='you',guard=0;
  while(total(piles)>0&&guard++<80){
    if(side==='you'){
      const move=winningMove(piles);if(!move)throw new Error(`No winning move from ${piles}`);
      line.push([move.i,move.take]);piles[move.i]-=move.take;
      if(total(piles)===0)throw new Error('winning line made the player take the final stone');
      side='crab';
    }else{
      const move=crabMove(piles);piles[move.i]-=move.take;
      if(total(piles)===0)break;
      side='you';
    }
  }
  return line;
}
function create(){
  let metadata,factory,controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={},noop=()=>{};
  const api={state,art:{base:noop,R:noop,O:noop,S:noop,L:noop,T:noop,panel:noop,meter:noop,wrap:noop},controls:value=>{controls=value;},beep:noop,addScore:value=>{state.score+=value;},finish:(won,message)=>{if(state.ended)return;state.ended=true;state.won=won;result.won=won;result.message=message;}};
  const game=factory(api);game.init();return{game,state,result,metadata,controls};
}
function playOptimal(run){
  let guard=0;
  while(!run.state.ended&&guard++<100){
    if(run.state.turn==='you'){
      const move=winningMove(run.state.piles);
      expect(move,`the player has no winning move in ${run.state.piles}`).not.toBeNull();
      run.game.action(`pile${move.i}`);run.game.action(`take${move.take}`);
    }else run.game.update(1);
  }
  return guard;
}

test('registers three clear misere cairn duels with touch-sized controls',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Cairn Clash');
  expect(run.controls.map(control=>control[1])).toEqual(['pile0','pile1','pile2','take1','take2','take3']);
  expect(run.state.piles).toEqual(rounds[0]);
});
test('best-of-three is winnable against a perfect moon-crab',()=>{
  const run=create();const moves=playOptimal(run);
  expect(moves).toBeLessThan(60);expect(run.state.wins).toBe(2);expect(run.state.ended).toBe(true);expect(run.result.won).toBe(true);expect(run.state.score).toBeGreaterThan(0);
});
test('taking the final stone loses the duel, and invalid lifts do nothing',()=>{
  const run=create();run.state.piles=[0,0,1];run.state.selected=2;
  run.game.action('take1');expect(run.state.losses).toBe(1);expect(run.state.duel).toBe(1);expect(run.state.piles).toEqual(rounds[1]);
  const before=[...run.state.piles];run.game.action('pile0');run.game.action('take3');expect(run.state.piles).toEqual(before);
});
test('touching a cairn selects it without lifting stones',()=>{
  const run=create();run.game.tap(180,220);expect(run.state.selected).toBe(1);expect(run.state.piles).toEqual(rounds[0]);
});
test('Android touch flow selects cairns, beats the crab, and restarts',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cairn Clash');
  await page.getByRole('button',{name:'Play Pocket Cairn Clash',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Cairn Clash');
  for(const start of rounds.slice(0,2)){
    for(const [pile,amount] of winningLine(start)){
      await page.getByRole('button',{name:`SELECT CAIRN ${pile+1}`,exact:true}).tap();
      await page.getByRole('button',{name:`TAKE ${amount}`,exact:true}).tap();
      await page.waitForTimeout(380);
      if(await page.locator('#game-overlay').isVisible())break;
    }
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.locator('#restart-btn').tap();await expect(page.locator('#game-overlay')).toBeHidden();
});
