import { test, expect } from '@playwright/test';

const maps = [
  {nodes:[[82,196],[278,196],[278,330],[82,330]],route:[0,1,2,3,0,2]},
  {nodes:[[180,133],[271,196],[237,311],[123,311],[89,196]],route:[0,1,2,3,4,0,2]},
  {nodes:[[180,118],[263,153],[263,274],[180,326],[97,274],[97,153]],route:[0,1,2,3,4,5,0,2,4]},
  {nodes:[[180,248],[91,193],[98,104],[262,104],[269,193],[269,319],[91,319],[180,373]],route:[7,0,1,2,3,0,4,5,6,0]},
];

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Starpath Courier');
  await page.getByRole('button',{name:'Play Pocket Starpath Courier'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Starpath Courier');
  await expect(page.locator('#clock')).toHaveText('85s');
}

async function tapNode(page,box,node) {
  await page.touchscreen.tap(box.x+box.width*node[0]/360,box.y+box.height*node[1]/450);
}

test('trace all four constellations with Android touch',async({page})=>{
  await start(page);
  const canvas=page.locator('#arena');
  await canvas.scrollIntoViewIfNeeded();
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  for(const map of maps) {
    for(const nodeIndex of map.route.slice(1)) await tapNode(page,box,map.nodes[nodeIndex]);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Four routes');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three reused bridges fail; reset starts a clean map',async({page})=>{
  await start(page);
  const canvas=page.locator('#arena');
  await canvas.scrollIntoViewIfNeeded();
  const box=await canvas.boundingBox(),nodes=maps[0].nodes;
  for(let i=0;i<3;i++) {
    await tapNode(page,box,nodes[1]);
    await tapNode(page,box,nodes[0]);
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three routes slipped');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#clock')).toHaveText('85s');
  await tapNode(page,box,nodes[1]);
  await page.getByRole('button',{name:'RESET ROUTE',exact:true}).tap();
  await tapNode(page,box,nodes[3]);
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
