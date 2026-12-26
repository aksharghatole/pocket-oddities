import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-dye-house.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const outcome={value:null};
  const api={
    state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    art:{base(){},R(){},O(){},T(){}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;outcome.value={won,message};},
    beep(){}
  };
  const game=factory(api);
  return{game,state,metadata,buttons:()=>buttons,outcome};
}
function batch(run,amounts){
  const keys=['madder','indigo','weld','mordant','water'];
  amounts.forEach((n,i)=>{for(let k=0;k<n;k++)run.game.action('add-'+keys[i]);});
  run.game.action('test');
}

test('registers the dye puzzle and exposes all measured ingredient controls',()=>{
  const run=createGame();run.game.init();
  expect(run.metadata[0]).toBe('Pocket Dye House');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.buttons().map(x=>x[0])).toEqual(['MADDER +','INDIGO +','WELD +','MORDANT +','WATER +','TEST SWATCH','EMPTY VAT']);
});

test('three exact natural-dye recipes complete the shift for 60 points',()=>{
  const run=createGame();run.game.init();
  batch(run,[2,0,1,1,2]);
  expect(run.state.round).toBe(1);
  expect(run.state.score).toBe(20);
  batch(run,[0,2,1,1,2]);
  expect(run.state.round).toBe(2);
  batch(run,[1,2,0,2,3]);
  expect(run.outcome.value?.won).toBe(true);
  expect(run.state.score).toBe(60);
});

test('three incorrect swatches end the shift without awarding points',()=>{
  const run=createGame();run.game.init();
  run.game.action('test');run.game.action('test');run.game.action('test');
  expect(run.state.misses).toBe(3);
  expect(run.outcome.value?.won).toBe(false);
  expect(run.state.score).toBe(0);
});

test('vat capacity is capped and emptying restores the ingredients',()=>{
  const run=createGame();run.game.init();
  for(let i=0;i<10;i++)run.game.action('add-madder');
  expect(run.state.vat.reduce((a,b)=>a+b,0)).toBe(8);
  run.game.action('empty');
  expect(run.state.vat).toEqual([0,0,0,0,0]);
});

test('timeout ends an unfinished dye shift',()=>{
  const run=createGame();run.game.init();run.game.timeout();
  expect(run.outcome.value?.won).toBe(false);
});

test('compact Android touchscreen can mix and test all three cloths',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Dye House',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  async function press(label,count=1){
    for(let i=0;i<count;i++)await controls.filter({hasText:label}).tap();
  }
  await press('MADDER',2);await press('WELD',1);await press('MORDANT',1);await press('WATER',2);await press('TEST SWATCH');
  await expect(page.locator('#score')).toHaveText('20');
  await press('INDIGO',2);await press('WELD',1);await press('MORDANT',1);await press('WATER',2);await press('TEST SWATCH');
  await expect(page.locator('#score')).toHaveText('40');
  await press('MADDER',1);await press('INDIGO',2);await press('MORDANT',2);await press('WATER',3);await press('TEST SWATCH');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).not.toHaveClass(/hidden/);
  await expect(page.locator('#overlay-message')).toContainText('Three cloths dyed');
});
