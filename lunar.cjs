// Regenerate with astronomy-engine 2.1.19. Dates are civil days in UTC+7.
const A=require('astronomy-engine'),fs=require('node:fs')
const day=t=>Math.floor((t.date.getTime()+7*3600000)/86400000)
const start=new Date('2018-10-01T00:00Z'),end=new Date('2101-02-01T00:00Z')
let moons=[],terms=[],solstice=[]
for(let d=start;d<end;){const next=A.SearchMoonPhase(0,d,32);moons.push(day(next));d=next.AddDays(25).date}
for(let d=start,k=210;d<end;k=(k+30)%360){const next=A.SearchSunLongitude(k,d,40);terms.push(day(next));if(k===270)solstice.push(moons.findLastIndex(x=>x<=day(next)));d=next.AddDays(24).date}
const rows=[]
for(let a=0;a<solstice.length-1;a++){
 let n=11,y=2018+a,leapt=false
 const first=solstice[a],last=solstice[a+1]
 for(let j=first;j<last;j++){
 const leap=j>first&&last-first===13&&!leapt&&!terms.some(x=>moons[j]<=x&&x<moons[j+1])
 if(leap)leapt=true
 else if(j>first){n=n%12+1;if(n===1)y++}
 rows.push([moons[j],n,y,Number(leap)])
 }
}
fs.writeFileSync('web/assets/moons.js','window.tmMonths='+JSON.stringify(rows)+';\n')
