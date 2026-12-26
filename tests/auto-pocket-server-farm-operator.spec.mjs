import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-server-farm-operator.js',import.meta.url),'utf8');
const solution=[0,0,0,1,2,0,1,0,2,0,1,0];

function create(){
  let metadata,factory;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},T(){}},controls:buttons=>{api.buttons=buttons;},addScore:n=>{state.score+=n;},beep(){},finish:(won,message)=>{state.ended=true;api.result={won,message};}};
  const game=factory(api);
  game.init();
  return {metadata,state,api,game};
}

async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Server Farm Operator');
  await page.getByRole('button',{name:'Play Pocket Server Farm Operator',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Server Farm Operator');
}

test('registers three server choices and a restart action',()=>{
  const g=create();
  expect(g.metadata[0]).toBe('Pocket Server Farm Operator');
  expect(g.metadata[1]).toBe('strategy');
  expect(g.api.buttons.map(button=>button[1])).toEqual(['server-0','server-1','server-2','restart']);
});

test('balances all twelve deterministic workloads for a perfect 60 points',()=>{
  const g=create();
  for(const rack of solution)g.game.action('server-'+rack);
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.job).toBe(12);
});

test('rejects a dispatch that would exceed CPU or thermal capacity',()=>{
  const g=create();
  g.state.servers[0].cpu=105;
  g.game.action('server-0');
  expect(g.state.job).toBe(0);
  expect(g.state.faults).toBe(1);
  expect(g.state.score).toBe(0);
});

test('three unsafe dispatches shut down the shift',()=>{
  const g=create();
  g.state.servers[0].cpu=105;
  for(let i=0;i<3;i++)g.game.action('server-0');
  expect(g.api.result.won).toBe(false);
  expect(g.state.faults).toBe(3);
});

test('restart clears faults, rack load, score and the job queue',()=>{
  const g=create();
  g.state.servers[0].cpu=105;
  g.game.action('server-0');
  g.game.action('restart');
  expect(g.state.faults).toBe(0);
  expect(g.state.job).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.servers.every(server=>server.cpu===0&&server.heat===0)).toBe(true);
});

test('timeout ends the shift',()=>{
  const g=create();
  g.game.timeout();
  expect(g.api.result.won).toBe(false);
});

test('compact Android touchscreen dispatches all workloads using real taps',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:320,height:680});
  await start(page);
  const buttons=['TURBO RACK','TURBO RACK','TURBO RACK','BALANCED RACK','ECO RACK','TURBO RACK','BALANCED RACK','TURBO RACK','ECO RACK','TURBO RACK','BALANCED RACK','TURBO RACK'];
  for(const label of buttons)await page.getByRole('button',{name:label,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
