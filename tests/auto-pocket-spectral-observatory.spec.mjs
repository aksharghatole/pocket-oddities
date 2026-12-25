import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-spectral-observatory.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  let state=null;
  const result={outcome:null};
  const api={
    get state(){return state;},
    colors:{yellow:'#ffff00',white:'#ffffff',mint:'#00ff00',muted:'#888888'},
    art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;
  result.game=factory(api);
  state={score:0,ended:false,elapsed:0};
  result.state=state;
  result.game.init();
  result.buttons=()=>buttons;
  result.result=result;
  return result;
}

test('Spectral Observatory identifies all three deterministic emission fingerprints',()=>{
  const run=createGame();
  expect(run.metadata[0]).toBe('Pocket Spectral Observatory');
  expect(run.state.t).toBe(105);
  expect(run.buttons().map(x=>x[0])).toEqual(['HYDROGEN','HELIUM','SODIUM','NEON']);
  run.game.draw();
  run.game.action('hydrogen');
  expect(run.state.stage).toBe(1);
  run.game.action('sodium');
  expect(run.state.stage).toBe(2);
  run.game.action('neon');
  expect(run.state.score).toBe(60);
  expect(run.result.outcome?.won).toBe(true);
});

test('wrong fingerprints cost a strike and three mistakes end the observation',()=>{
  const run=createGame();
  run.game.init();
  run.game.action('helium');
  run.game.action('helium');
  run.game.action('helium');
  expect(run.state.mistakes).toBe(3);
  expect(run.result.outcome?.won).toBe(false);
});

test('canvas cards accept taps and ignore taps outside the four reference cards',()=>{
  const run=createGame();
  run.game.init();
  run.game.tap(8,8);
  expect(run.state.mistakes).toBe(0);
  run.game.tap(100,260);
  expect(run.state.stage).toBe(1);
});

test('timeout ends the observation cleanly',()=>{
  const run=createGame();
  run.game.init();
  run.game.timeout();
  expect(run.result.outcome?.won).toBe(false);
  expect(run.result.outcome?.message).toMatch(/window closed/i);
});

test('compact Android touchscreen can identify the stars by tapping the reference cards',async({page})=>{
  await page.setViewportSize({width:320,height:700});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Spectral Observatory');
  await page.getByRole('button',{name:'Play Pocket Spectral Observatory',exact:true}).tap();
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  for(const [x,y] of [[100,260],[100,355],[260,355]]){
    await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#overlay-message')).toContainText(/stellar fingerprints identified/i);
});
