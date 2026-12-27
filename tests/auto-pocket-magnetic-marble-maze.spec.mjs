import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-magnetic-marble-maze.js',import.meta.url),'utf8');
const courses=[
  {start:[48,360],points:[[105,315],[200,230],[305,145]]},
  {start:[48,88],points:[[105,150],[190,260],[305,345]]},
  {start:[48,360],points:[[105,285],[190,155],[305,280]]}
];
function boot(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={
    state,
    art:{base(){},R(){},O(){},S(){},L(){},T(){}},
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){state.ended=true;api.result={won,message};}
  };
  const game=factory(api);game.init();
  return{game,state,api,metadata};
}
function drive(g,point){
  g.game.down(point[0],point[1]);
  g.game.move(point[0],point[1]);
  g.game.up();
  for(let i=0;i<35;i++)g.game.update(.1);
}
function solve(g){for(const course of courses)for(const point of course.points)drive(g,point);}

test('Magnetic Marble Maze registers a restart control and clears all three courses',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Magnetic Marble Maze');
  expect(g.api.buttons).toHaveLength(1);
  solve(g);
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(180);
  expect(g.state.course).toBe(2);
  expect(g.state.checkpoint).toBe(3);
});
test('three magnetic null-zone collisions end the run',()=>{
  const g=boot();
  for(let hit=0;hit<3;hit++){
    g.game.down(160,360);g.game.move(160,360);g.game.up();
    for(let i=0;i<20&&!g.state.ended;i++)g.game.update(.1);
  }
  expect(g.api.result.won).toBe(false);
  expect(g.state.misses).toBe(3);
});
test('restart resets course, marble, magnet, score, collisions and timer',()=>{
  const g=boot();
  drive(g,courses[0].points[0]);
  expect(g.state.score).toBe(20);
  g.state.misses=2;
  g.game.action('restart');
  expect(g.state.course).toBe(0);
  expect(g.state.checkpoint).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.t).toBe(110);
  expect(g.state.ball.x).toBe(48);expect(g.state.ball.y).toBe(360);
  expect(g.state.magnet.x).toBe(48);expect(g.state.magnet.y).toBe(360);
  expect(g.state.ended).toBe(false);
});
test('timeout ends the maze',()=>{
  const g=boot();g.game.timeout();
  expect(g.api.result.won).toBe(false);
});
test('compact Android touch-drag playthrough completes all nine checkpoints',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Magnetic Marble Maze');
  await page.getByRole('button',{name:'Play Pocket Magnetic Marble Maze',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Magnetic Marble Maze');
  const arena=page.locator('#arena');
  async function drag(from,to){
    await arena.evaluate((canvas,coords)=>{
      const rect=canvas.getBoundingClientRect();
      canvas.setPointerCapture=()=>{};
      const point=([x,y])=>({clientX:rect.left+x*rect.width/360,clientY:rect.top+y*rect.height/450});
      const send=(type,xy,buttons)=>canvas.dispatchEvent(new PointerEvent(type,{
        bubbles:true,cancelable:true,pointerId:31,pointerType:'touch',isPrimary:true,buttons,...point(xy)
      }));
      send('pointerdown',coords.from,1);
      send('pointermove',coords.to,1);
      send('pointerup',coords.to,0);
    },{from,to});
    await page.waitForTimeout(1100);
  }
  for(const course of courses){
    let from=course.start;
    for(const point of course.points){await drag(from,point);from=point;}
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All three courses cleared');
  expect(errors).toEqual([]);
});
