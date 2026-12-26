import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-ship-in-a-bottle-builder.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,metadata,buttons,outcome:()=>outcome};
}
const plans=[
  [['hull',0],['mast',1],['sail',3]],
  [['mast',2],['hull',1],['sail',0]],
  [['hull',3],['sail',2],['mast',1]]
];
function buildAll(g){
  for(const plan of plans){
    for(const [part,turns] of plan){
      g.game.action('part-'+part);
      for(let i=0;i<turns;i++)g.game.action('turn');
      g.game.action('insert');
    }
  }
}
test('registers the builder and all accessible part controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Ship-in-a-Bottle Builder','puzzle']);
  expect(g.buttons.map(b=>b[1])).toEqual(['part-hull','part-mast','part-sail','turn','insert','restart']);
});
test('builds all three ships in the required order for 60 points',()=>{
  const g=boot();buildAll(g);
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.build).toBe(3);
});
test('rejects a part inserted in the wrong order',()=>{
  const g=boot();g.game.action('part-sail');g.game.action('insert');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.step).toBe(0);
});
test('rejects an incorrect rotation without placing the part',()=>{
  const g=boot();g.game.action('part-hull');g.game.action('turn');g.game.action('insert');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.placed).toEqual([]);
});
test('three jams end the workshop',()=>{
  const g=boot();g.game.action('part-sail');for(let i=0;i<3;i++)g.game.action('insert');
  expect(g.outcome()?.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});
test('prevents selecting a part that is already inside the bottle',()=>{
  const g=boot();g.game.action('part-hull');g.game.action('insert');
  g.game.action('part-mast');g.game.action('part-hull');
  expect(g.state.selected).toBe('mast');
  expect(g.state.step).toBe(1);
  expect(g.state.placed).toEqual(['hull']);
});
test('restart restores the initial build after failure',()=>{
  const g=boot();g.game.action('part-sail');for(let i=0;i<3;i++)g.game.action('insert');
  g.game.action('restart');
  expect(g.state.ended).toBe(false);
  expect(g.state.build).toBe(0);expect(g.state.step).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.mistakes).toBe(0);
  expect(g.state.rotations).toEqual({hull:0,mast:0,sail:0});
});
test('timeout ends an unfinished bottle',()=>{
  const g=boot();g.game.update(111);
  expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen builds the complete three-ship fleet',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ship-in-a-Bottle Builder');
  await page.getByRole('button',{name:'Play Pocket Ship-in-a-Bottle Builder',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const [part,turns] of plans.flat()){
    await tap(part.toUpperCase());
    for(let i=0;i<turns;i++)await tap('TURN PART');
    await tap('INSERT PART');
  }
  await expect(page.locator('#score')).toHaveText('60');
});
