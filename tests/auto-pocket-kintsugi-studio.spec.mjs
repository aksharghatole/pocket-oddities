import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-kintsugi-studio.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
const plans=[
  [[0,1],[1,2],[2,0]],
  [[2,3],[0,1],[1,2]],
  [[1,1],[2,3],[0,2]]
];
function fit(g,slot,turn){
  g.game.action('slot-left');g.game.action('slot-left');
  for(let i=0;i<slot;i++)g.game.action('slot-right');
  for(let i=0;i<turn;i++)g.game.action('rotate-right');
  g.game.action('fit');
}
function solve(g,plan){
  for(let i=0;i<3;i++){g.game.action(['shard-a','shard-b','shard-c'][i]);fit(g,...plan[i]);}
}
test('registers three vessels and accessible shard, rotation, slot and fit controls',()=>{
  const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Kintsugi Studio','puzzle']);
  expect(g.buttons.map(b=>b[1])).toEqual(['shard-a','shard-b','shard-c','rotate-left','rotate-right','slot-left','slot-right','fit','restart']);
  expect(g.state.remaining).toBe(115);
});
test('all nine correctly oriented shards restore three vessels',()=>{
  const g=boot();for(const p of plans)solve(g,p);
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.vessel).toBe(3);
});
test('wrong slot or rotation causes a crack without placing the shard',()=>{
  const g=boot();g.game.action('fit');
  expect(g.state.cracks).toBe(1);expect(g.state.placed).toEqual([false,false,false]);expect(g.state.score).toBe(0);
});
test('three bad fits end the restoration',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('fit');
  expect(g.outcome()?.won).toBe(false);expect(g.state.cracks).toBe(3);
});
test('slot and rotation controls remain within their bounds',()=>{
  const g=boot();for(let i=0;i<8;i++){g.game.action('slot-left');g.game.action('rotate-left');}
  expect(g.state.slot).toBe(0);expect(g.state.turn).toBe(0);
  for(let i=0;i<8;i++){g.game.action('slot-right');g.game.action('rotate-right');}
  expect(g.state.slot).toBe(2);expect(g.state.turn).toBe(0);
});
test('a fitted shard cannot be fitted twice',()=>{
  const g=boot();fit(g,0,1);g.game.action('shard-a');g.game.action('fit');
  expect(g.state.cracks).toBe(0);expect(g.state.placed[0]).toBe(true);
});
test('restart clears vessel progress, score, cracks, timer and settings',()=>{
  const g=boot();solve(g,plans[0]);g.game.action('restart');
  expect(g.state.vessel).toBe(0);expect(g.state.score).toBe(0);expect(g.state.cracks).toBe(0);
  expect(g.state.placed).toEqual([false,false,false]);expect(g.state.slot).toBe(1);expect(g.state.turn).toBe(0);expect(g.state.remaining).toBe(115);
});
test('timeout ends an unfinished restoration',()=>{
  const g=boot();for(let i=0;i<460;i++)g.game.update(.25);
  expect(g.outcome()?.won).toBe(false);
});
test('draw works before and after restoration',()=>{
  const g=boot();g.game.draw();for(const p of plans)solve(g,p);g.game.draw();
  expect(g.outcome()?.won).toBe(true);
});
test('Android compact touchscreen restores all three vessels',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kintsugi Studio');
  await page.getByRole('button',{name:'Play Pocket Kintsugi Studio',exact:true}).tap();
  const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
  const restore=async(plan)=>{
    for(let i=0;i<3;i++){
      await tap(['SHARD A','SHARD B','SHARD C'][i]);
      const [slot,turn]=plan[i];
      await tap('SLOT ◀');await tap('SLOT ◀');
      for(let j=0;j<slot;j++)await tap('SLOT ▶');
      for(let j=0;j<turn;j++)await tap('ROTATE ▶');
      await tap('FIT SHARD');
    }
  };
  for(const plan of plans)await restore(plan);
  await expect(page.locator('#score')).toHaveText('60');
});
