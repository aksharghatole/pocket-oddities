import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-film-projectionist.js',import.meta.url),'utf8');
const routes=[
  ['supply','upper','gate','lower','takeup'],
  ['supply','sound','upper','gate','lower','takeup'],
  ['supply','upper','gate','sound','lower','takeup']
];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[]};
  const api={
    state,colors:{mint:'#00ff00',yellow:'#ffff00',white:'#ffffff',muted:'#888888'},
    art:{base(){},R(...a){result.draws.push(['R',...a]);},O(...a){result.draws.push(['O',...a]);},L(){},T(...a){result.draws.push(['T',...a]);}},
    controls(value){buttons=value??[];},addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}
  };
  result.metadata=metadata;result.game=factory(api);result.state=state;
  result.buttons=()=>buttons;result.result=result;return result;
}

test('registers six projector controls and threads all three reel formats',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Film Projectionist');
  expect(g.buttons().map(b=>b[1])).toEqual(['supply','upper','gate','sound','lower','takeup']);
  expect(g.state.t).toBe(120);
  routes.forEach(route=>route.forEach(part=>g.game.action(part)));
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.completed).toEqual([true,true,true]);
  g.game.draw();
  expect(g.result.draws.length).toBeGreaterThan(0);
});

test('three incorrect threading choices cancel the screening',()=>{
  const g=createGame();g.game.init();
  g.game.action('takeup');g.game.action('takeup');g.game.action('takeup');
  expect(g.result.outcome?.won).toBe(false);
  expect(g.state.misses).toBe(3);
});

test('a mis-thread rewinds the current reel without losing completed reels',()=>{
  const g=createGame();g.game.init();
  routes[0].forEach(part=>g.game.action(part));
  expect(g.state.completed[0]).toBe(true);
  g.game.action('takeup');
  expect(g.state.reel).toBe(1);expect(g.state.step).toBe(0);
  expect(g.state.completed).toEqual([true,false,false]);
  expect(g.state.misses).toBe(1);
});

test('restart restores a clean projection shift after failure',()=>{
  const g=createGame();g.game.init();
  g.game.action('takeup');g.game.action('takeup');g.game.action('takeup');
  expect(g.state.ended).toBe(true);
  g.game.init();
  expect(g.state.ended).toBe(false);expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.reel).toBe(0);
  expect(g.state.completed).toEqual([false,false,false]);
  routes.forEach(route=>route.forEach(part=>g.game.action(part)));
  expect(g.result.outcome?.won).toBe(true);
});

test('timeout ends an unfinished screening and unknown actions are ignored',()=>{
  const g=createGame();g.game.init();
  g.game.action('projector-lamp');
  expect(g.state.step).toBe(0);
  g.game.timeout();
  expect(g.result.outcome?.won).toBe(false);
});

test('compact Android touchscreen threads all three reels',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Film Projectionist',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);
  const tap=async(label)=>controls.filter({hasText:label}).tap();
  for(const label of ['SUPPLY REEL','UPPER SPROCKET','FILM GATE','LOWER SPROCKET','TAKE-UP REEL',
    'SUPPLY REEL','OPTICAL SOUND','UPPER SPROCKET','FILM GATE','LOWER SPROCKET','TAKE-UP REEL',
    'SUPPLY REEL','UPPER SPROCKET','FILM GATE','OPTICAL SOUND','LOWER SPROCKET','TAKE-UP REEL']){
    await tap(label);
  }
  await expect(page.getByText(/All three reels are threaded and on screen/i)).toBeVisible();
});
