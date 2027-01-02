import {test,expect} from '@playwright/test';
const designs=[
 [[1,0,1,0],[0,1,0,1],[1,1,0,0],[0,0,1,1]],
 [[1,1,0,1],[0,1,1,0],[1,0,0,1],[0,1,0,0]],
 [[0,1,1,0],[1,0,1,1],[1,1,0,0],[0,0,1,1]]
];
async function openGame(page){
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Loom Weaver');
 await page.getByRole('button',{name:'Play Pocket Loom Weaver',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Loom Weaver');
}
async function weaveRow(page,row){
 for(let col=0;col<4;col++)if(row[col]){
  await page.locator('#arena').tap({position:{x:76+col*69,y:280}});
 }
 await page.getByRole('button',{name:'WEAVE ROW',exact:true}).tap();
}
test('compact Android touchscreen weaves all twelve commissioned rows',async({page})=>{
 await openGame(page);
 for(const design of designs)for(const row of design)await weaveRow(page,row);
 await expect(page.getByText(/All three textiles are woven without a broken thread/i)).toBeVisible();
});
test('compact Android touchscreen handles a snagged row and restarts',async({page})=>{
 await openGame(page);
 const weave=page.getByRole('button',{name:'WEAVE ROW',exact:true});
 for(let i=0;i<4;i++)await weave.tap();
 await expect(page.getByText(/Four rows snagged/i)).toBeVisible();
 await page.getByRole('button',{name:/Play again/i}).tap();
 await expect(weave).toBeVisible();
});
