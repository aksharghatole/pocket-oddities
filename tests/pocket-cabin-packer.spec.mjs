import {test,expect} from '@playwright/test';

async function openCabin(page){
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.locator('#game-search').fill('Pocket Cabin Packer');
  await page.getByRole('button',{name:'Play Pocket Cabin Packer'}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Cabin Packer');
}
async function touchArena(page,x,y){
  const arena=page.locator('#arena');
  const box=await arena.boundingBox();
  expect(box).not.toBeNull();
  // Locator.tap scrolls the canvas into the compact device viewport first,
  // then dispatches a real touch at a canvas-relative point.
  await arena.tap({position:{x:x*box.width/360,y:y*box.height/450}});
}

test('Pocket Cabin Packer fits the full campsite footprint through touch placement',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openCabin(page);
  // The visible footprint has a fixed, valid four-piece packing.
  await touchArena(page,93,117); // poles at (0,0)
  await touchArena(page,136,381); // tins card
  await touchArena(page,179,117); // tins at (2,0)
  await touchArena(page,214,381); // quilt card
  await touchArena(page,179,203); // quilt at (2,2)
  await touchArena(page,292,381); // map card
  await touchArena(page,93,246); // map at (0,3)
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All four pieces fit');
  expect(errors).toEqual([]);
});

test('Pocket Cabin Packer rejects overlap and supports touch undo',async({page})=>{
  await openCabin(page);
  await touchArena(page,93,117); // valid poles
  await touchArena(page,136,381); // tins
  await touchArena(page,93,117); // overlaps poles: must remain unplaced
  await expect(page.locator('#game-overlay')).toBeHidden();
  await page.getByRole('button',{name:'UNDO'}).click();
  await touchArena(page,93,117); // poles are selectable again
  await page.getByRole('button',{name:'UNDO'}).click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});

test('Pocket Cabin Packer ends after three bad fits and starts fresh',async({page})=>{
  await openCabin(page);
  for(let i=0;i<3;i++)await touchArena(page,265,117); // poles at column 4 spill beyond the footprint
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three bad fits');
  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
