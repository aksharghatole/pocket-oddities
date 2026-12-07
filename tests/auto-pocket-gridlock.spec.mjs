import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-gridlock.js',import.meta.url),'utf8');

function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,make)=>{metadata=meta;factory=make;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[]};
  const api={
    state,
    colors:{white:'#fff'},
    helpers:{},
    art:{base(){},R(...args){result.draws.push(['R',...args]);},O(){},L(){},T(){}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;
  result.game=factory(api);
  result.state=state;
  result.buttons=()=>buttons;
  result.result=result;
  result.game.init();
  return result;
}

function select(run,id){
  const car=run.state.cars.find(item=>item.id===id);
  const x=45+(car.x+(car.axis==='h'?car.len/2:.5))*44;
  const y=105+(car.y+(car.axis==='v'?car.len/2:.5))*44;
  run.game.tap(x,y);
}

function solve(run){
  select(run,'H');run.game.action('left');
  select(run,'A');run.game.action('down');
  if(run.state.level===2){select(run,'J');run.game.action('left');}
  select(run,'B');run.game.action('down');
  select(run,'R');run.game.action('right');
}

test('Pocket Gridlock registers accessible touch controls and clears two jams',()=>{
  const run=createGame();
  expect(run.metadata[0]).toBe('Pocket Gridlock');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.buttons().map(button=>button[1])).toEqual(['left','up','down','right']);
  run.game.draw();
  expect(run.result.draws.some(draw=>draw[0]==='R'&&draw[3]===6*44)).toBe(true);
  solve(run);
  expect(run.state.level).toBe(2);
  expect(run.state.moves).toBe(0);
  solve(run);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.score).toBeGreaterThan(0);
});

test('Pocket Gridlock prevents wrong-axis moves and detects a jam without a clean route',()=>{
  const run=createGame();
  select(run,'H');
  run.game.action('up');
  expect(run.state.moves).toBe(0);
  expect(run.state.note).toContain('only slides');
  for(let i=0;i<8&&!run.state.ended;i++){
    select(run,'H');
    run.game.action(i%2===0?'left':'right');
  }
  expect(run.result.outcome?.won).toBe(false);
  expect(run.result.outcome?.message).toContain('Too many moves');
  run.state.ended=false;
  run.game.init();
  expect(run.state.level).toBe(1);
  expect(run.state.moves).toBe(0);
  expect(run.state.ended).toBe(false);
});

test('Pocket Gridlock can be solved with compact Android touch taps',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gridlock');
  await page.getByRole('button',{name:'Play Pocket Gridlock',exact:true}).tap();
  const canvas=page.locator('#arena');
  const tapCanvas=async(x,y)=>{
    const box=await canvas.boundingBox();
    await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
  };
  const tapCar=async(id)=>{
    const pos=await page.evaluate(id=>{
      const s=window.__pocketOdditiesTestState;
      if(s){
        const c=s.cars.find(item=>item.id===id);
        return {x:45+(c.x+c.len/2)*44,y:105+(c.y+c.len/2)*44};
      }
      return null;
    },id);
    if(pos){await tapCanvas(pos.x,pos.y);return;}
    // Layout positions are deterministic for the two jams.
    const positions={H:{x:177,y:259},A:{x:155,y:171},B:{x:287,y:171},R:{x:89,y:215},J:{x:265,y:259}};
    await tapCanvas(positions[id].x,positions[id].y);
  };
  const press=async direction=>page.getByRole('button',{name:direction,exact:true}).tap();
  await tapCar('H');await press('LEFT');
  await tapCar('A');await press('DOWN');
  await tapCar('B');await press('DOWN');
  await tapCar('R');await press('RIGHT');
  await tapCar('H');await press('LEFT');
  await tapCar('A');await press('DOWN');
  await tapCar('J');await press('LEFT');
  await tapCar('B');await press('DOWN');
  await tapCar('R');await press('RIGHT');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Both traffic jams cleared');
  expect(errors).toEqual([]);
});
