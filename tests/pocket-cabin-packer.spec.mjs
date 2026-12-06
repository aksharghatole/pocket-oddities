import {test,expect} from '@playwright/test';

async function openCabin(page){
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.locator('#game-search').fill('Pocket Cabin Packer');
  await page.getByRole('button',{name:'Play Pocket Cabin Packer'}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Cabin Packer');
}
async function touchArena(page,x,y){
  const box=await page.locator('#arena').boundingBox();
  await page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/450);
}

test('Pocket Cabin Packer fits the full campsite footprint through touch placement',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openCabin(page);
  // The visible footprint has a fixed, valid four-piece packing.
  await touchArena(page,72,96); // poles at (0,0)
  await touchArena(page,141,365); // tins card
  await touchArena(page,158,96); // tins at (2,0)
  await touchArena(page,219,365); // quilt card
  await touchArena(page,158,182); // quilt at (2,2)
  await touchArena(page,297,365); // map card
  await touchArena(page,72,225); // map at (0,3)
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All four pieces fit');
  expect(errors).toEqual([]);
});

test('Pocket Cabin Packer rejects overlap, supports undo, and restarts by touch',async({page})=>{
  await openCabin(page);
  await touchArena(page,72,96); // valid poles
  await touchArena(page,141,365); // tins
  await touchArena(page,72,96); // overlaps poles: must remain unplaced
  await expect(page.locator('#game-overlay')).toBeHidden();
  await page.getByRole('button',{name:'UNDO'}).click();
  await touchArena(page,72,96); // poles are selectable again
  await page.getByRole('button',{name:'UNDO'}).click();
  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});

test('Pocket Cabin Packer ends after three bad fits and starts fresh',async({page})=>{
  await openCabin(page);
  for(let i=0;i<3;i++)await touchArena(page,115,96); // poles would spill beyond the footprint
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three bad fits');
  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
