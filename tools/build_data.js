// Régénère app/data/game.json depuis Data Dragon (patch courant). Usage : node tools/build_data.js
const fs=require('fs'),path=require('path');const D='https://ddragon.leagueoflegends.com';
const strip=s=>(s||'').replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const ROLES={
 top:'Aatrox Ambessa Camille Chogath Darius DrMundo Fiora Garen Gnar Gwen Illaoi Irelia Jax Jayce KSante Kennen Malphite Mordekaiser Nasus Ornn Renekton Riven Rumble Sett Shen Sion Teemo Tryndamere Urgot Volibear Yorick',
 jungle:'Amumu Belveth Briar Diana Ekko Elise Evelynn Fiddlesticks Graves Hecarim JarvanIV Karthus Kayn Khazix Kindred LeeSin Lillia MasterYi Nidalee Nocturne RekSai Rengar Sejuani Shaco Shyvana Skarner Talon Udyr Vi Viego Warwick XinZhao Zac',
 mid:'Ahri Akali Akshan Anivia Annie AurelionSol Aurora Azir Cassiopeia Fizz Galio Hwei Kassadin Katarina Leblanc Lissandra Lux Malzahar Orianna Qiyana Ryze Sylas Syndra Taliyah TwistedFate Veigar Vex Viktor Vladimir Xerath Yasuo Yone Zed Zoe',
 adc:'Aphelios Ashe Caitlyn Corki Draven Ezreal Jhin Jinx Kaisa Kalista KogMaw Lucian MissFortune Nilah Samira Sivir Smolder Tristana Twitch Varus Vayne Xayah Yunara Zeri',
 sup:'Alistar Bard Blitzcrank Brand Braum Janna Karma Leona Lulu Milio Morgana Nami Nautilus Pyke Rakan Rell Renata Senna Seraphine Sona Soraka Swain TahmKench Taric Thresh Yuumi Zilean Zyra'};
(async()=>{
 const j=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status+' '+u);return r.json()};
 const v=(await j(D+'/api/versions.json'))[0],b=`${D}/cdn/${v}/data/fr_FR/`;
 const [C,I,R]=await Promise.all([j(b+'championFull.json'),j(b+'item.json'),j(b+'runesReforged.json')]);
 const T={};for(const l of fs.readFileSync(path.join(__dirname,'champs.txt'),'utf8').split(/\r?\n/)){if(!l||l[0]=='#')continue;
  const [a,c]=l.split('/');const p=a.trim().split(/\s+/);T[p[0]]={dmg:p[1],fl:p[2].replace('-',''),cc:(c||'').trim().split(/\s+/).filter(Boolean)}}
 const champs={};for(const [id,c] of Object.entries(C.data)){const t=T[id];if(!t){console.warn('A CLASSER dans champs.txt :',id);continue}
  champs[id]={n:c.name,k:+c.key,r:c.stats.attackrange,...t,p:{n:c.passive.name,d:strip(c.passive.description),i:c.passive.image.full},skins:c.skins.filter(s=>!s.parentSkin).map(s=>s.num),s:c.spells.map(s=>({n:s.name,d:strip(s.description),cd:s.cooldownBurn,i:s.image.full}))}}
 for(const r in ROLES){ROLES[r]=ROLES[r].split(' ');for(const x of ROLES[r])if(!champs[x])throw Error('role inconnu '+x)}
 const items={};for(const [id,i] of Object.entries(I.data)){if(!i.maps['11']||!(i.gold.purchasable||i.specialRecipe)||+id>=10000)continue;
  items[id]={n:i.name,g:i.gold.total,d:strip(i.description.replace(/<\/?(stats|mainText)>/g,' ').replace(/<br>/g,' · ')),f:i.from||[]}}
 const runes={};for(const t of R){runes[t.key]={n:t.name,i:t.icon,id:t.id};for(const s of t.slots)for(const r of s.runes)runes[r.key]={n:r.name,i:r.icon,id:r.id,d:strip(r.shortDesc)}}
 fs.writeFileSync(path.join(__dirname,'../app/data/game.json'),JSON.stringify({v,champs,items,runes,roles:ROLES}));
 console.log(v,Object.keys(champs).length,'champions',Object.keys(items).length,'objets');
 if(process.argv[2])for(const k of ['Nunu'])console.log(champs[k]);
 for(const k of Object.keys(runes).filter(k=>/Storm|Phase|Nimbus|Celer|Water|Triumph|Haste|Axiom|Transc|Harvest|Sorcery|Precision/i.test(k)))console.log(k,runes[k].n);
 for(const k of [6653,3742,3065,3075,3143,3110,2504,3165,3157,3047,3111,3020,3041,1082,4401,3116,8020,3135,6665,3089,1102,2055,3364,3076,3916,3158,3340,2502,3068])console.log(k,items[k]?.n,items[k]?.g);
})();
