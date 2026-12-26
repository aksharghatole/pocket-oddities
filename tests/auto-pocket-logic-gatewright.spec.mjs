import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-logic-gatewright.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[];
  const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    art:{base(){},R(){},T(){},L(){}},
    controls(value){buttons=value??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;outcome.value={won,message};}};
  const game=factory(api);game.init();return{metadata,state,game,buttons,outcome};
}
test('registers four gate choices, check and restart controls',()=>{
  const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Logic Gatewright','puzzle']);
  expect(g.buttons.map(b=>b[1])).toEqual(['AND','OR','XOR','NAND','check','restart']);
});
test('repairs all three boards using their matching truth tables',()=>{
  const g=boot();
  for(const gate of ['XOR','AND','NAND']){g.game.action(gate);g.game.action('check');}
  expect(g.outcome.value?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.board).toBe(3);
  g.game.draw();
});
test('rejects an incorrect gate without awarding points',()=>{
  const g=boot();g.game.action('OR');g.game.action('check');
  expect(g.state.errors).toBe(1);expect(g.state.score).toBe(0);expect(g.state.board).toBe(0);
});
test('three incorrect circuits end the workshop',()=>{
  const g=boot();for(let i=0;i<3;i++){g.game.action('OR');g.game.action('check');}
  expect(g.outcome.value?.won).toBe(false);expect(g.state.errors).toBe(3);
});
test('restart clears board progress, score, errors and timer',()=>{
  const g=boot();g.game.action('XOR');g.game.action('check');g.game.action('restart');
  expect(g.state.board).toBe(0);expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(100);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished workshop',()=>{
  const g=boot();g.game.update(101);expect(g.outcome.value?.won).toBe(false);
});
test('Android compact touchscreen repairs all three logic boards',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Logic Gatewright',exact:true}).first().tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);
  await controls.filter({hasText:'XOR'}).tap();await controls.filter({hasText:'CHECK'}).tap();
  await page.getByRole('button',{name:'AND',exact:true}).tap();await controls.filter({hasText:'CHECK'}).tap();
  await controls.filter({hasText:'NAND'}).tap();await controls.filter({hasText:'CHECK'}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
