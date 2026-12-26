import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-aquarium-chemist.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},T(){}},controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{game,state,api,metadata};
}
function balance(g,target){
  const names=['ph','oxygen','nitrate'];
  names.forEach((name,i)=>{
    while(g.state.values[i]<target[i])g.game.action(name+'-up');
    while(g.state.values[i]>target[i])g.game.action(name+'-down');
  });
  g.game.action('check');
}
test('Aquarium Chemist registers six dosing controls, check and restart',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Aquarium Chemist');
  expect(g.api.buttons.map(x=>x[1])).toEqual(['ph-down','ph-up','oxygen-down','oxygen-up','nitrate-down','nitrate-up','check','restart']);
});
test('all three habitats can be balanced for a full win',()=>{
  const g=boot();balance(g,[6,8,2]);balance(g,[7,6,3]);balance(g,[8,7,1]);
  expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(225);
  expect(Array.from(g.state.history)).toEqual(['CORAL NURSERY','MOON JELLY BAY','KELP FOREST']);
});
test('wrong chemistry is rejected and consumes one rejection',()=>{
  const g=boot();g.game.action('check');expect(g.state.tank).toBe(0);
  expect(g.state.mistakes).toBe(1);expect(g.state.score).toBe(0);
});
test('three rejected water samples end the shift',()=>{
  const g=boot();g.game.action('check');g.game.action('check');g.game.action('check');
  expect(g.api.result.won).toBe(false);expect(g.state.mistakes).toBe(3);
});
test('dosing controls clamp readings between zero and ten',()=>{
  const g=boot();for(let i=0;i<20;i++)g.game.action('ph-down');
  expect(g.state.values[0]).toBe(0);for(let i=0;i<20;i++)g.game.action('oxygen-up');
  expect(g.state.values[1]).toBe(10);
});
test('restart resets tank, readings, errors, score and timer',()=>{
  const g=boot();balance(g,[6,8,2]);g.game.action('restart');
  expect(g.state.tank).toBe(0);expect(Array.from(g.state.values)).toEqual([4,5,5]);
  expect(g.state.mistakes).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.t).toBe(120);expect(g.state.ended).toBe(false);
});
test('timer expiry fails an unfinished water lab',()=>{
  const g=boot();g.game.update(121);expect(g.api.result.won).toBe(false);expect(g.state.t).toBe(0);
});
test('compact Android touchscreen can balance all habitats',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Aquarium Chemist');
  await page.getByRole('button',{name:'Play Pocket Aquarium Chemist',exact:true}).tap();
  const orders=[
    [['pH +',2],['OXYGEN +',3],['NITRATE −',3]],
    [['pH −',2],['OXYGEN +',2],['NITRATE −',3]],
    [['pH +',2],['OXYGEN −',2],['NITRATE −',3]]
  ];
  for(const order of orders){
    for(const [label,count] of order)for(let i=0;i<count;i++)await page.getByRole('button',{name:label,exact:true}).tap();
    await page.getByRole('button',{name:'CHECK WATER',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
