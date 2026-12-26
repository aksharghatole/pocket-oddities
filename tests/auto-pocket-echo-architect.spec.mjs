import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-echo-architect.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[];
  const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    art:{base(){},R(){},O(){},S(){},L(){},T(){}},
    controls(value){buttons=value??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;outcome.value={won,message};}};
  const game=factory(api);game.init();return{metadata,state,game,buttons,outcome};
}
function solveRoom(g,items){
  for(const [slot,mat] of items){g.game.action(mat);g.game.tap([52,116,180,244,308][slot],240);}
}
const plans=[
  [[0,'felt'],[2,'foam'],[4,'diffuser']],
  [[1,'foam'],[3,'felt'],[2,'diffuser']],
  [[4,'diffuser'],[0,'foam'],[3,'felt']]
];
test('registers the three acoustic materials and restart control',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Echo Architect','puzzle']);
  expect(g.buttons.map(b=>b[1])).toEqual(['felt','foam','diffuser','restart']);
  expect(g.state.room).toBe(0);
});
test('draws the next panel instruction and remains drawable after victory',()=>{const g=boot();g.game.draw();for(const room of plans)solveRoom(g,room);g.game.draw();expect(g.outcome.value?.won).toBe(true);});
test('balances all three rooms with nine correct panel placements',()=>{
  const g=boot();for(const room of plans)solveRoom(g,room);
  expect(g.outcome.value?.won).toBe(true);expect(g.state.score).toBe(90);
  expect(g.state.room).toBe(2);expect(g.state.step).toBe(3);
});
test('rejects wrong panel material and wrong wall position',()=>{
  const g=boot();g.game.action('foam');g.game.tap(52,240);
  expect(g.state.mistakes).toBe(1);expect(g.state.step).toBe(0);
  g.game.action('felt');g.game.tap(116,240);
  expect(g.state.mistakes).toBe(2);expect(g.state.score).toBe(0);
});
test('three wasted placements end the session',()=>{
  const g=boot();g.game.tap(116,240);g.game.tap(180,240);g.game.tap(244,240);
  expect(g.outcome.value?.won).toBe(false);
});
test('restart clears room progress, score, errors and timer',()=>{
  const g=boot();g.game.action('felt');g.game.tap(52,240);
  g.game.tap(116,240);g.game.action('restart');
  expect(g.state.room).toBe(0);expect(g.state.step).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.mistakes).toBe(0);
  expect(g.state.remaining).toBe(100);
});
test('timeout ends an unfinished room',()=>{
  const g=boot();g.game.update(101);expect(g.outcome.value?.won).toBe(false);
});
test('Android compact touchscreen can select material and treat a reflection point',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Echo Architect',exact:true}).first().tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);
  await controls.filter({hasText:'FELT'}).tap();
  await page.locator('#arena').click({position:{x:52,y:240}});
  await expect(page.locator('#score')).toHaveText('10');
});
