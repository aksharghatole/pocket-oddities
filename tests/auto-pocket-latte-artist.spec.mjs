import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-latte-artist.js',import.meta.url),'utf8');
const orders=[
  {tilt:2,height:1,flow:'steady'},
  {tilt:3,height:2,flow:'pulse'},
  {tilt:1,height:3,flow:'steady'}
];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[]};
  const api={
    state,
    colors:{mint:'#00ff00',yellow:'#ffff00',white:'#ffffff',muted:'#888888'},
    art:{base(){},R(...a){result.draws.push(['R',...a]);},O(...a){result.draws.push(['O',...a]);},L(...a){result.draws.push(['L',...a]);},T(...a){result.draws.push(['T',...a]);}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;result.game=factory(api);result.state=state;result.buttons=()=>buttons;result.result=result;
  return result;
}
function setTo(g,order){
  while(g.state.tilt<order.tilt)g.game.action('tilt-up');
  while(g.state.tilt>order.tilt)g.game.action('tilt-down');
  while(g.state.height<order.height)g.game.action('height-up');
  while(g.state.height>order.height)g.game.action('height-down');
  if(g.state.flow!==order.flow)g.game.action('flow');
  g.game.action('pour');
}

test('registers six large controls and completes all three signature pours',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Latte Artist');
  expect(g.buttons().map(b=>b[1])).toEqual(['tilt-down','tilt-up','height-down','height-up','flow','pour']);
  orders.forEach(order=>setTo(g,order));
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.completed).toEqual([true,true,true]);
});

test('three incorrect pours end the café shift',()=>{
  const g=createGame();g.game.init();
  g.game.action('pour');g.game.action('pour');g.game.action('pour');
  expect(g.result.outcome?.won).toBe(false);
  expect(g.state.misses).toBe(3);
});

test('tilt and height stay bounded and flow toggles',()=>{
  const g=createGame();g.game.init();
  for(let i=0;i<8;i++){g.game.action('tilt-up');g.game.action('height-down');}
  expect(g.state.tilt).toBe(3);expect(g.state.height).toBe(1);
  g.game.action('flow');expect(g.state.flow).toBe('pulse');
});

test('timeout ends an unfinished order',()=>{
  const g=createGame();g.game.init();g.game.timeout();
  expect(g.result.outcome?.won).toBe(false);
});

test('compact Android touchscreen completes all three pours',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Latte Artist',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);
  const tap=async(label)=>controls.filter({hasText:label}).tap();
  // Heart: default tilt, close pour, steady flow.
  await tap('HEIGHT −');await tap('POUR');
  // Tulip: high tilt, mid height, pulse flow.
  await tap('TILT +');await tap('FLOW: STEADY');await tap('POUR');
  // Rosetta: gentle tilt, high pour, steady flow.
  await tap('TILT −');await tap('TILT −');await tap('HEIGHT +');await tap('HEIGHT +');
  await tap('FLOW: PULSE');await tap('POUR');
  await expect(page.getByText(/Three signature pours served/i)).toBeVisible();
});
