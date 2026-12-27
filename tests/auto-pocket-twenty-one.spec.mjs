import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-twenty-one.js',import.meta.url),'utf8');
const drawOrder=[
  [10,'♠'],[8,'♥'],[10,'♦'],[7,'♣'],[3,'♠'],
  [10,'♥'],[9,'♦'],[9,'♣'],[7,'♠'],[2,'♥'],
  [10,'♦'],[9,'♣'],[9,'♥'],[8,'♠']
].map(([rank,suit])=>({rank,suit}));
function setup(order=drawOrder){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),
    helpers:{shuffle(){return order.slice().reverse();}},
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}
  };
  const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers Pocket Twenty-One with large thumb controls',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Twenty-One','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['hit','stand','next','restart']);
  expect(g.state.player).toHaveLength(2);expect(g.state.dealer).toHaveLength(2);
});
test('dealer draws to at least 17 and player wins a hand',()=>{
  const g=setup();g.game.action('stand');
  expect(g.state.phase).toBe('result');expect(g.state.result).toBe('WIN');
  expect(g.state.wins).toBe(1);expect(g.state.score).toBe(20);
  expect(g.state.dealer.reduce((n,c)=>n+(c.rank===14?11:Math.min(c.rank,10)),0)).toBe(18);
});
test('natural blackjack beats a non-natural dealer hand',()=>{
  const order=[[14,'♠'],[8,'♥'],[13,'♦'],[7,'♣']].map(([rank,suit])=>({rank,suit}));
  const g=setup(order);
  expect(g.state.phase).toBe('result');expect(g.state.result).toBe('WIN');
  expect(g.state.wins).toBe(1);expect(g.state.score).toBe(20);
});
test('matching natural blackjacks push, while a dealer natural beats a regular hand',()=>{
  const both=[[14,'♠'],[10,'♥'],[13,'♦'],[14,'♣']].map(([rank,suit])=>({rank,suit}));
  const push=setup(both);
  expect(push.state.result).toBe('PUSH');expect(push.state.pushes).toBe(1);
  const dealer=[[10,'♠'],[14,'♥'],[9,'♦'],[13,'♣']].map(([rank,suit])=>({rank,suit}));
  const loss=setup(dealer);
  expect(loss.state.result).toBe('HOUSE');expect(loss.state.losses).toBe(1);
});
test('three winning hands complete the shift for 60 points',()=>{
  const g=setup();
  g.game.action('stand');g.game.action('next');
  g.game.action('stand');g.game.action('next');
  g.game.action('stand');
  expect(g.state.round).toBe(3);expect(g.state.wins).toBe(3);
  expect(g.state.score).toBe(60);expect(g.api.result.won).toBe(true);
});
test('hit draws a card and busting over 21 loses the hand',()=>{
  const order=[[10,'♠'],[8,'♥'],[9,'♦'],[7,'♣'],[5,'♠']].map(([rank,suit])=>({rank,suit}));
  const g=setup(order);g.game.action('hit');
  expect(g.state.phase).toBe('result');expect(g.state.result).toBe('BUST');
  expect(g.state.losses).toBe(1);
});
test('a tied hand is a push and awards half credit',()=>{
  const order=[[10,'♠'],[10,'♥'],[8,'♦'],[8,'♣']].map(([rank,suit])=>({rank,suit}));
  const g=setup(order);g.game.action('stand');
  expect(g.state.result).toBe('PUSH');expect(g.state.pushes).toBe(1);
  expect(g.state.score).toBe(10);
});
test('restart restores a fresh three-hand table and score',()=>{
  const g=setup();g.game.action('stand');g.game.action('next');g.game.action('restart');
  expect(g.state.round).toBe(1);expect(g.state.wins).toBe(0);
  expect(g.state.pushes).toBe(0);expect(g.state.losses).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.timer).toBe(100);
  expect(g.state.phase).toBe('player');expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished table session',()=>{
  const g=setup();g.game.update(100);
  expect(g.state.ended).toBe(true);expect(g.api.result.won).toBe(false);
});
test('invalid and post-finish actions are harmless',()=>{
  const g=setup();g.game.action('unknown');expect(g.state.phase).toBe('player');
  g.game.timeout();g.game.action('hit');expect(g.state.player).toHaveLength(2);
});
test('compact Android touchscreen plays three hands with actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox').fill('Pocket Twenty-One');
  await page.getByRole('button',{name:'Play Pocket Twenty-One',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Twenty-One');
  for(let hand=0;hand<3;hand++){
    await page.getByRole('button',{name:'STAND',exact:true}).tap();
    if(hand<2)await page.getByRole('button',{name:'NEXT HAND',exact:true}).tap();
  }
  await expect(page.locator('#game-overlay')).toBeVisible();
});
