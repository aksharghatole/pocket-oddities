import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-airlock-operator.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[];
  const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const outcome={value:null};
  const api={
    state,
    colors:{yellow:'#ffff00',mint:'#00ff00',white:'#ffffff',muted:'#888888'},
    art:{base(){},R(){},O(){},S(){},L(){},T(){}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    beep(){},
    finish(won,message){state.ended=true;outcome.value={won,message};}
  };
  const game=factory(api);game.init();
  return{metadata,state,game,buttons,outcome};
}
function cycle(run,vents){
  run.game.action('inner');
  for(let i=0;i<vents;i++)run.game.action('vent');
  run.game.action('outer');
  run.game.action('outer');
  for(let i=0;i<vents;i++)run.game.action('pump');
  run.game.action('inner');
}
test('registers accessible hatch and pressure controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Airlock Operator','strategy']);
  expect(g.buttons.map(button=>button[1])).toEqual(['inner','outer','vent','pump','restart']);
  expect(g.state.pressure).toBe(100);
});
test('completes all three pressure-equalized transfers in safe hatch order',()=>{
  const g=boot();
  cycle(g,2);expect(g.state.stage).toBe(1);expect(g.state.score).toBe(52);
  cycle(g,3);expect(g.state.stage).toBe(2);expect(g.state.score).toBe(100);
  cycle(g,4);
  expect(g.outcome.value?.won).toBe(true);
  expect(g.state.score).toBe(144);
});
test('unsafe hatch order and pressure changes accumulate errors',()=>{
  const g=boot();
  g.game.action('outer');
  expect(g.state.mistakes).toBe(1);
  g.game.action('vent');
  expect(g.state.mistakes).toBe(2);
  g.game.action('pump');
  expect(g.outcome.value?.won).toBe(false);
});
test('restart resets a failed airlock and timer ends an unfinished transfer',()=>{
  const g=boot();
  for(let i=0;i<3;i++)g.game.action('outer');
  expect(g.outcome.value?.won).toBe(false);
  g.game.action('restart');
  expect(g.state.stage).toBe(0);expect(g.state.pressure).toBe(100);
  expect(g.state.innerOpen).toBe(true);expect(g.state.mistakes).toBe(0);
  const timer=boot();timer.game.update(121);
  expect(timer.outcome.value?.won).toBe(false);
});
test('Android compact touchscreen completes the first safe airlock transfer',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Airlock Operator',exact:true}).first().tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(5);
  await controls.filter({hasText:'INNER HATCH'}).tap();
  await controls.filter({hasText:'VENT'}).tap();
  await controls.filter({hasText:'VENT'}).tap();
  await controls.filter({hasText:'OUTER HATCH'}).tap();
  await controls.filter({hasText:'OUTER HATCH'}).tap();
  await controls.filter({hasText:'PUMP'}).tap();
  await controls.filter({hasText:'PUMP'}).tap();
  await controls.filter({hasText:'INNER HATCH'}).tap();
  await expect(page.locator('#score')).toHaveText('52');
  await expect(page.locator('#game-title')).toHaveText('Pocket Airlock Operator');
});
