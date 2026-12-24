import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-magnet-salvage.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[];
  const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0a'},
    art:{base(){},R(){},O(){},L(){},T(){}},
    controls(value){buttons=value??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;outcome.value={won,message};}};
  const game=factory(api);game.init();return{metadata,state,game,buttons,outcome};
}
function solve(g,parts){
  for(const p of parts){
    while(g.state.col<p.c)g.game.action('right');
    while(g.state.col>p.c)g.game.action('left');
    while(g.state.depth<p.d)g.game.action('down');
    while(g.state.depth>p.d)g.game.action('up');
    if(g.state.polarity!==p.p)g.game.action('flip');
    g.game.action('grab');
  }
}
const plans=[
  [{c:1,d:2,p:'N'},{c:2,d:1,p:'S'},{c:0,d:3,p:'N'}],
  [{c:2,d:3,p:'S'},{c:0,d:1,p:'N'},{c:1,d:2,p:'S'}],
  [{c:0,d:2,p:'S'},{c:2,d:2,p:'N'},{c:1,d:3,p:'S'}]
];
test('registers the magnetic crane and touch controls',()=>{
  const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Magnet Salvage','strategy']);
  expect(g.buttons.map(b=>b[1])).toEqual(['left','right','up','down','flip','grab','restart']);
});
test('recovers all nine components across three bays',()=>{
  const g=boot();for(const bay of plans)solve(g,bay);
  expect(g.outcome.value?.won).toBe(true);expect(g.state.score).toBe(90);
  expect(g.state.bay).toBe(2);expect(g.state.step).toBe(3);g.game.draw();
});
test('rejects a component when column, depth or polarity is wrong',()=>{
  const g=boot();g.game.action('right');g.game.action('grab');
  expect(g.state.mistakes).toBe(1);expect(g.state.score).toBe(0);
  g.game.action('left');g.game.action('flip');g.game.action('grab');
  expect(g.state.mistakes).toBe(2);
});
test('three failed grabs overload the crane',()=>{
  const g=boot();g.game.action('right');g.game.action('grab');
  g.game.action('grab');g.game.action('grab');
  expect(g.outcome.value?.won).toBe(false);
});
test('movement remains inside the three-column and three-depth work envelope',()=>{
  const g=boot();for(let i=0;i<8;i++)g.game.action('left');for(let i=0;i<8;i++)g.game.action('up');
  expect(g.state.col).toBe(0);expect(g.state.depth).toBe(1);
  for(let i=0;i<8;i++)g.game.action('right');for(let i=0;i<8;i++)g.game.action('down');
  expect(g.state.col).toBe(2);expect(g.state.depth).toBe(3);
});
test('restart clears recovered components, score, mistakes and timer',()=>{
  const g=boot();g.game.action('grab');g.game.action('restart');
  expect(g.state.score).toBe(0);expect(g.state.bay).toBe(0);expect(g.state.step).toBe(0);
  expect(g.state.mistakes).toBe(0);expect(g.state.remaining).toBe(100);
});
test('timeout ends the salvage shift',()=>{
  const g=boot();g.game.update(101);expect(g.outcome.value?.won).toBe(false);
});
test('Android compact touchscreen can move, flip polarity and grab',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Magnet Salvage',exact:true}).first().tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(7);
  await controls.nth(5).tap();
  await controls.nth(1).tap();await controls.nth(2).tap();await controls.nth(4).tap();await controls.nth(5).tap();
  await expect(page.locator('#score')).toHaveText('20');
});
