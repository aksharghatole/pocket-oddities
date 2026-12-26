import { test, expect } from '@playwright/test';

const pathThroughShift = [
  [180,274],'WAIT',[86,174],[274,354],
  'WAIT',[274,274],[180,354],[86,354]
];

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Mole Patrol');
  await page.getByRole('button', { name: 'Play Pocket Mole Patrol' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Mole Patrol');
  await expect(page.locator('#clock')).toHaveText('55s');
}

async function tapCanvas(page, x, y) {
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  await canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
}

test('patrol the burrows and leave the sleeping stones alone',async({page})=>{
  await start(page);
  for(const step of pathThroughShift) {
    if(step==='WAIT') await page.getByRole('button',{name:'WAIT',exact:true}).tap();
    else await tapCanvas(page,step[0],step[1]);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Six moles safely tucked away');
  await expect(page.locator('#score')).not.toHaveText('0');
});

test('three empty taps end the shift and restart restores the patrol',async({page})=>{
  await start(page);
  await tapCanvas(page,10,10); // Miss the opening mole.
  await tapCanvas(page,180,174); // Snap at a stone.
  await page.getByRole('button',{name:'WAIT',exact:true}).tap(); // Let the next mole escape.
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('vanished');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('55s');
  await tapCanvas(page,180,274);
  await expect(page.locator('#game-overlay')).toBeHidden();
});
