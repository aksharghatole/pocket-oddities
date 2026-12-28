import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-fiber-alignment-lab.js',import.meta.url),'utf8');
const jobs=[
  {target:[2,-1,1],start:[-2,2,-2]},
  {target:[-1,2,-2],start:[2,-2,2]},
  {target:[1,1,2],start:[-2,-1,-2]}
];
function boot(){
  let factory,metadata,outcome;
  const state={score:0,ended:false};
  const buttons=[];
  const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const art=Object.fromEntries(['base','R','O','L','T'].map(key=>[key,()=>{}]));
  const game=factory({state,art,controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}});
  game.init();
  return {game,state,buttons,metadata,outcome:()=>outcome};
}
function adjust(game,axis,from,to){
  const action=axis==='x'?(to>from?'x-right':'x-left'):axis==='y'?(to>from?'y-down':'y-up'):(to>from?'angle-cw':'angle-ccw');
  for(let i=0;i<Math.abs(to-from);i++)game.action(action);
}
function solve(game,job){
  adjust(game,'x',job.start[0],job.target[0]);
  adjust(game,'y',job.start[1],job.target[1]);
  adjust(game,'angle',job.start[2],job.target[2]);
  game.action('test');
}

test('registers the alignment bench and eight touch controls',()=>{
  const r=boot();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Fiber Alignment Lab','puzzle']);
  expect(r.buttons.map(row=>row[1])).toEqual(['x-left','x-right','y-up','y-down','angle-ccw','angle-cw','test','restart']);
  expect(()=>r.game.draw()).not.toThrow();
});
test('aligns all three fiber pairs and awards exactly 60 points',()=>{
  const r=boot();for(const job of jobs)solve(r.game,job);
  expect(r.state.score).toBe(60);expect(r.outcome()?.won).toBe(true);
});
test('three high-loss measurements end the maintenance shift',()=>{
  const r=boot();r.game.action('test');r.game.action('test');r.game.action('test');
  expect(r.state.mistakes).toBe(3);expect(r.outcome()?.won).toBe(false);
});
test('alignment controls stay within their calibrated travel limits',()=>{
  const r=boot();
  for(let i=0;i<12;i++){r.game.action('x-left');r.game.action('y-up');r.game.action('angle-ccw');}
  expect(r.state.x).toBe(-3);expect(r.state.y).toBe(-3);expect(r.state.angle).toBe(-3);
  for(let i=0;i<12;i++){r.game.action('x-right');r.game.action('y-down');r.game.action('angle-cw');}
  expect(r.state.x).toBe(3);expect(r.state.y).toBe(3);expect(r.state.angle).toBe(3);
});
test('restart resets the job, alignment, timer, score and mistakes',()=>{
  const r=boot();r.game.action('x-right');r.game.action('test');r.game.action('restart');
  expect(r.state.job).toBe(0);expect(r.state.x).toBe(-2);expect(r.state.y).toBe(2);expect(r.state.angle).toBe(-2);
  expect(r.state.score).toBe(0);expect(r.state.mistakes).toBe(0);expect(r.state.t).toBe(120);
});
test('timeout ends an unfinished calibration and finished games ignore controls',()=>{
  const r=boot();r.game.update(121);expect(r.outcome()?.won).toBe(false);
  r.game.action('restart');for(const job of jobs)solve(r.game,job);
  r.game.action('x-left');expect(r.state.score).toBe(60);
});
test('320px Android touchscreen completes all three fiber alignments and returns home',async({page})=>{
  await page.setViewportSize({width:320,height:720});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fiber Alignment Lab');
  await page.getByRole('button',{name:'Play Pocket Fiber Alignment Lab',exact:true}).tap();
  const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
  const align=async(job)=>{
    const [sx,sy,sa]=job.start,[tx,ty,ta]=job.target;
    for(let i=0;i<Math.abs(tx-sx);i++)await tap(tx>sx?'X RIGHT':'X LEFT');
    for(let i=0;i<Math.abs(ty-sy);i++)await tap(ty>sy?'Y DOWN':'Y UP');
    for(let i=0;i<Math.abs(ta-sa);i++)await tap(ta>sa?'ANGLE CW':'ANGLE CCW');
    await tap('TEST LOSS');
  };
  for(const job of jobs)await align(job);
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
