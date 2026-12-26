import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-stitch-cipher.js',import.meta.url),'utf8');
const patterns=[
  ['00100','01110','11111','11011','01010'],
  ['00100','01110','11111','00100','00100'],
  ['01110','10001','10001','11111','01110']
];

function createGame(){
  let factory,metadata;
  const window={PocketOddities:{register:(meta,make)=>{metadata=meta;factory=make;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[],buttons:[]};
  const api={
    state,colors:{},helpers:{},
    art:{base(){},R(...args){result.draws.push(['R',...args]);},O(){},L(){},T(){}},
    controls(value){result.buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;
  result.game=factory(api);
  result.state=state;
  result.game.init();
  return result;
}

function embroider(run,pattern){
  pattern.forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')run.game.tap(104+(x+.5)*40,150+(y+.5)*40);}));
  run.game.action('check');
}

test('Pocket Stitch Cipher registers accessible controls and derives the Moth clues',()=>{
  const run=createGame();
  expect(run.metadata.slice(0,2)).toEqual(['Pocket Stitch Cipher','puzzle']);
  expect(run.buttons.map(button=>button[1])).toEqual(['undo','clear','check']);
  expect(run.state.clues.rows).toEqual([[1],[3],[5],[2,2],[1,1]]);
  expect(run.state.clues.cols).toEqual([[2],[4],[3],[4],[2]]);
  run.game.draw();
  expect(run.draws.filter(draw=>draw[0]==='R').length).toBeGreaterThan(25);
});

test('Pocket Stitch Cipher supports undo, clear, mistakes, and a full restart',()=>{
  const run=createGame();
  run.game.tap(124,170); // Place a wrong square, then undo the placement.
  run.game.action('undo');
  expect(run.state.cells[0][0]).toBe(false);
  run.game.tap(124,170);
  run.game.tap(124,170); // Lift it; undo must restore the removed stitch.
  run.game.action('undo');
  expect(run.state.cells[0][0]).toBe(true);
  run.game.tap(224,170);
  run.game.action('clear');
  expect(run.state.cells.flat().some(Boolean)).toBe(false);
  run.game.action('check');
  expect(run.state.bobbins).toBe(2);
  run.game.action('check');
  run.game.action('check');
  expect(run.outcome?.won).toBe(false);
  run.state.ended=false; // The engine clears its terminal flag before calling init on restart.
  run.game.init();
  expect(run.state.level).toBe(1);
  expect(run.state.bobbins).toBe(3);
  expect(run.state.cells.flat().some(Boolean)).toBe(false);
  expect(run.state.ended).toBe(false);
});

test('Pocket Stitch Cipher completes all three clue patterns with touch-friendly taps',()=>{
  const run=createGame();
  for(const pattern of patterns)embroider(run,pattern);
  expect(run.outcome?.won).toBe(true);
  expect(run.outcome?.message).toContain('stitched cipher is complete');
  expect(run.state.score).toBe(75);
});

test('Pocket Stitch Cipher finishes all three emblems on an Android-sized canvas',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Stitch Cipher');
  await page.getByRole('button',{name:'Play Pocket Stitch Cipher',exact:true}).tap();
  const canvas=page.locator('#arena');
  const tapCell=async(x,y)=>{
    const box=await canvas.boundingBox();
    await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
  };
  const press=async name=>page.getByRole('button',{name,exact:true}).tap();
  for(const pattern of patterns){
    for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(pattern[y][x]==='1')await tapCell(104+(x+.5)*40,150+(y+.5)*40);
    await press('CHECK');
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three clues decoded');
  expect(errors).toEqual([]);
});
