/* ===================== difficulty levels: Traveller (easy) · Standard · Resident (hard) ===================== */
const WORM_EASY='worm_easy.webp';
const WORM_HARD='worm_hard.webp';

/* --- extra scenes, same flat style as the rest of the board --- */
const cross2=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#e5484d" ${sw}/><path d="M${x-3} ${y-3} l6 6 M${x+3} ${y-3} l-6 6" stroke="#fff" stroke-width="2"/>`;
Object.assign(SCENES,{
  rash:()=>`<rect width="100" height="100" fill="#fbe9e1"/><path d="M-6 78 Q30 52 106 40 L106 70 Q40 80 -6 100z" fill="${SKIN[2]}" ${sw}/>`+
    [[22,74],[34,68],[46,64],[58,60],[70,57],[30,78],[52,70],[64,66],[80,58],[42,74]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${2+(i%3)*0.6}" fill="#e5484d" opacity=".85"/>`).join('')+
    `<path d="M40 40 l4 6 l4 -6 l4 6 M62 34 l4 6 l4 -6 l4 6" fill="none" stroke="#e5484d" stroke-width="1.8"/>`+drops(20,30,3,'#bfe8ff'),
  fever:()=>landBg(72)+person({x:40,y:90,s:1.35,skin:SKIN[1],shirt:SHIRT[4],face:'frown'})+`<circle cx="34" cy="44" r="3" fill="#ff8a8a" opacity=".6"/><circle cx="46" cy="44" r="3" fill="#ff8a8a" opacity=".6"/>`+
    drops(40,32,3,'#bfe8ff')+`<rect x="72" y="22" width="9" height="44" rx="4.5" fill="#fff" ${sw}/><rect x="74.5" y="30" width="4" height="34" rx="2" fill="#e5484d"/><circle cx="76.5" cy="70" r="7" fill="#e5484d" ${sw}/>`,
  cough:()=>landBg(72)+person({x:40,y:90,s:1.35,skin:SKIN[2],shirt:SHIRT[3],pose:'belly',face:'o'})+
    [[58,40,5],[66,36,6.5],[76,33,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#9fb4c2" stroke-width="1.4"/>`).join('')+`<path d="M82 52 q6 2 8 8" fill="none" stroke="#9fb4c2" stroke-width="1.6"/>`,
  hives:()=>landBg(72)+person({x:50,y:90,s:1.4,skin:SKIN[0],shirt:SKIN[0],pants:SHIRT[0],face:'frown'})+
    [[44,58,4,2.5],[56,62,3.5,2.2],[48,68,3,2],[36,62,3,2],[64,58,3,2]].map(([x,y,a,b])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#ff9fb0" stroke="#e5484d" stroke-width=".8"/>`).join('')+`<path d="M70 40 l3 5 l3 -5 l3 5" fill="none" stroke="#e5484d" stroke-width="1.6"/>`,
  aches:()=>landBg(72)+person({x:50,y:90,s:1.4,skin:SKIN[1],shirt:SHIRT[6],pose:'up',face:'grit'})+pain(50,28)+pain(70,64,'#9b5de5'),
  pool:()=>`<rect width="100" height="100" fill="#e9f6fb"/><rect x="8" y="34" width="84" height="56" rx="4" fill="#5cc8e8" ${sw}/>${[0,1,2,3].map(i=>`<path d="M${14+i*20} 48 q4 -2 8 0 q4 2 8 0" fill="none" stroke="#fff" stroke-width="1.3" opacity=".8"/>`).join('')}
    <path d="M78 22 v26 M86 22 v26 M78 30 h8 M78 38 h8" fill="none" stroke="#9aa5b1" stroke-width="2.4"/>`+person({x:40,y:86,s:.9,skin:SKIN[1],shirt:SKIN[1],pose:'up'})+`<rect x="8" y="60" width="84" height="30" rx="3" fill="#5cc8e8" opacity=".9"/><path d="M14 62 q4 -2 8 0 q4 2 8 0 M54 62 q4 -2 8 0 q4 2 8 0" fill="none" stroke="#fff" stroke-width="1.3" opacity=".8"/>`+check(16,20),
  sea:()=>sky()+`<rect y="38" width="100" height="44" fill="#1f6fb2"/>`+waves(46,82,'#fff',.45)+`<path d="M0 80 Q50 72 100 80 V100 H0z" fill="${SAND}"/>`+
    person({x:46,y:90,s:1,skin:SKIN[2],shirt:SKIN[2],pose:'up',face:'smile'})+`<rect y="62" width="100" height="16" fill="#1f6fb2" opacity=".85"/>`+`<path d="M0 80 Q50 72 100 80 V100 H0z" fill="${SAND}"/>`+check(84,22),
  boil:()=>`<rect width="100" height="100" fill="#fdf3e3"/><rect y="76" width="100" height="24" fill="#e2c88f"/>
    <path d="M30 76 l6 -12 l5 9 l5 -14 l5 13 l5 -9 l5 13z" fill="#ff8c42" ${sw}/><path d="M38 76 l4 -6 l4 5 l4 -7 l4 8z" fill="#ffd166"/>
    <rect x="26" y="42" width="48" height="24" rx="5" fill="#9aa5b1" ${sw}/><rect x="20" y="40" width="60" height="6" rx="3" fill="#7d8a96" ${sw}/>
    <path d="M38 34 q-4 -6 0 -12 M50 32 q-4 -6 0 -12 M62 34 q-4 -6 0 -12" fill="none" stroke="#9fb4c2" stroke-width="2"/>`+check(84,22),
  crossing:()=>riverBg(54)+`<rect x="34" y="52" width="10" height="13" rx="2" fill="#3b6fb6" ${sw}/>`+person({x:48,y:94,s:1.15,skin:SKIN[0],shirt:'#ffd166',pose:'hold'})+waterFront(70)+snail(82,88,.85),
  cattle:()=>riverBg(50)+`<ellipse cx="60" cy="62" rx="17" ry="9" fill="#8d5a3b" ${sw}/><path d="M48 66 v12 M54 68 v12 M68 68 v12 M74 66 v12" stroke="#5a3418" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="40" cy="70" rx="7" ry="5" fill="#8d5a3b" ${sw}/><path d="M36 65 q-4 -4 -6 -2 M44 65 q4 -4 6 -2" fill="none" ${sw}/><circle cx="38" cy="69" r="1" fill="${INK}"/>`+
    person({x:84,y:84,s:.9,skin:SKIN[3],shirt:SHIRT[2],pose:'hold',flip:true})+waterFront(72)+snail(16,88,.85),
  dishes:()=>riverBg(56)+`<path d="M0 64 Q30 58 56 62 L56 72 L0 74z" fill="${SAND2}"/>`+person({x:28,y:74,s:1.05,skin:SKIN[2],shirt:SHIRT[5],pose:'squat'})+
    `<ellipse cx="50" cy="72" rx="8" ry="3.5" fill="#9aa5b1" ${sw}/><ellipse cx="64" cy="76" rx="6" ry="3" fill="#c0c8d0" ${sw}/>`+waterFront(74)+snail(84,88,.85),
  anaemia:()=>landBg(72)+person({x:44,y:90,s:1.35,skin:'#b8907a',shirt:SHIRT[7],face:'frown'})+
    `<rect x="68" y="24" width="22" height="12" rx="2" fill="#fff" ${sw}/><rect x="90" y="27.5" width="3" height="5" fill="${INK}"/><rect x="70" y="26" width="4.5" height="8" fill="#e5484d"/>`,
  liver:()=>SCENES.belly()+`<path d="M38 60 q10 -7 20 -1 q2 7 -9 9 q-9 1 -11 -8z" fill="#9b3d2f" opacity=".85" ${sw}/>`,
  school:()=>`<rect width="100" height="100" fill="#f3ead6"/><rect x="14" y="14" width="72" height="34" rx="2" fill="#2f5d50" ${sw}/><path d="M22 26 h18 M22 34 h28 M56 26 h20" stroke="#e8efe9" stroke-width="2"/>
    <rect y="80" width="100" height="20" fill="#d8c69b"/><rect x="30" y="58" width="40" height="5" fill="#a0673a" ${sw}/><path d="M34 63 v17 M66 63 v17" stroke="#7a4b28" stroke-width="3"/>
    <rect x="44" y="66" width="12" height="4" fill="#c9a26b" ${sw}/><path d="M46 70 v10 M54 70 v10" stroke="#7a4b28" stroke-width="2"/>`+cross2(82,66),
  dip:()=>riverBg(50)+person({x:30,y:82,s:1,skin:SKIN[1],shirt:SHIRT[2],pose:'up',face:'smile'})+person({x:62,y:84,s:1,skin:SKIN[2],shirt:SHIRT[6],pose:'stand',face:'o'})+waterFront(66)+`<path d="M44 34 q6 -6 12 0" fill="none" stroke="${INK}" stroke-width="1.4"/><text x="46" y="30" font-size="9" font-family="Fredoka,sans-serif" fill="${INK}">c'mon!</text>`+snail(84,90,.8),
  boat:()=>riverBg(48)+`<path d="M18 66 h60 l-8 12 h-44z" fill="#c9733d" ${sw}/><rect x="44" y="50" width="3" height="16" fill="#7a4b28"/>`+person({x:56,y:68,s:.8,skin:SKIN[0],shirt:SHIRT[1],pose:'up',face:'o'})+drops(64,46,4,'#bfe8ff')+drops(30,54,3,'#bfe8ff')+waterFront(74)+snail(14,90,.8),
  snailhand:()=>riverBg(56)+`<path d="M30 48 q10 -10 28 -6 q10 2 10 10 q0 8 -14 8 q-18 0 -24 -12z" fill="${SKIN[2]}" ${sw}/>`+snail(50,46,1.2)+waterFront(70)+snail(80,88,.8)+`<path d="M70 26 l4 -8 M76 30 l7 -5" stroke="#e5484d" stroke-width="2.2" stroke-linecap="round"/><text x="74" y="18" font-size="14" font-weight="700" fill="#e5484d">?</text>`,
  dive:()=>sky()+`<rect y="40" width="100" height="60" fill="${WATER}"/>`+waves(48,100,'#fff',.35)+`<path d="M8 50 q20 -4 40 2" fill="none" stroke="#fff" stroke-width="2"/><rect x="40" y="42" width="30" height="5" rx="2.5" fill="#ff8c42" ${sw}/>`+person({x:56,y:62,s:.9,skin:SKIN[1],shirt:'#2b2d42',pose:'up',face:'smile'})+`<ellipse cx="56" cy="24" rx="6" ry="4" fill="#9ad1f5" stroke="${INK}" stroke-width="1.4"/>`+`<path d="M8 50 L48 40" stroke="${INK}" stroke-width="1.2"/>`+snail(86,92,.8),
  tummy:()=>landBg(72)+person({x:46,y:90,s:1.35,skin:SKIN[2],shirt:SHIRT[4],pose:'belly',face:'grit'})+pain(48,56,'#9b5de5'),
  tired:()=>landBg(72)+person({x:44,y:90,s:1.35,skin:SKIN[1],shirt:SHIRT[0],pose:'low',face:'frown'})+`<text x="64" y="34" font-size="13" font-weight="700" fill="${INK}" font-family="Fredoka,sans-serif">z</text><text x="72" y="24" font-size="16" font-weight="700" fill="${INK}" font-family="Fredoka,sans-serif">Z</text>`+[[70,48],[76,52],[82,48]].map(([x,y])=>`<path d="M${x} ${y} q3 -4 6 0" fill="none" stroke="#9fb4c2" stroke-width="1.6"/>`).join(''),
  kidney:()=>`<rect width="100" height="100" fill="#fbe9e1"/>`+`<path d="M30 30 q-14 4 -12 24 q2 18 16 16 q8 -2 6 -12 q-4 -6 0 -12 q6 -10 -10 -16z" fill="#b04a3a" ${sw}/><path d="M70 30 q14 4 12 24 q-2 18 -16 16 q-8 -2 -6 -12 q4 -6 0 -12 q-6 -10 10 -16z" fill="#b04a3a" ${sw}/>`+`<path d="M38 60 q6 10 10 22 M62 60 q-6 10 -10 22" fill="none" stroke="#e8c070" stroke-width="5" stroke-linecap="round"/><path d="M38 60 q6 10 10 22 M62 60 q-6 10 -10 22" fill="none" ${sw}/>`+cross2(84,16),
  appetite:()=>landBg(76)+person({x:34,y:92,s:1.25,skin:SKIN[0],shirt:SHIRT[3],face:'frown'})+`<ellipse cx="72" cy="74" rx="16" ry="5" fill="#fff" ${sw}/><ellipse cx="72" cy="72" rx="8" ry="3" fill="#f2c94c" ${sw}/><path d="M60 60 l24 0" stroke="#e5484d" stroke-width="0"/>`+cross2(84,50),
  towel:()=>riverBg(66)+`<path d="M0 66 Q30 60 60 64 L60 100 L0 100z" fill="${SAND}"/>`+person({x:36,y:92,s:1.3,skin:SKIN[2],shirt:SKIN[2],pants:'#2f80ed',pose:'up',face:'smile'})+`<path d="M18 44 q18 -10 36 0 l-2 10 q-16 -8 -32 0z" fill="#ffd166" ${sw}/>`+check(84,22),
  bridge:()=>riverBg(58)+`<path d="M0 54 Q50 40 100 54" fill="none" stroke="#7a4b28" stroke-width="5"/><path d="M0 50 Q50 36 100 50" fill="none" stroke="#a0673a" stroke-width="2"/>${[10,25,40,55,70,85].map(x=>`<path d="M${x} ${54-Math.sin(x/100*3.14)*13} v12" stroke="#7a4b28" stroke-width="3"/>`).join('')}`+person({x:50,y:46,s:.85,skin:SKIN[1],shirt:SHIRT[5],pose:'run',face:'smile'})+waterFront(76)+snail(80,92,.8)+check(14,20),
  pretravel:()=>SCENES.health()+`<rect x="58" y="58" width="30" height="22" rx="2" fill="#fff" ${sw}/><path d="M62 64 h22 M62 70 h16 M62 76 h20" stroke="${INK}" stroke-width="1.3"/>`+check(84,22),
  stunting:()=>landBg(80)+`<rect x="14" y="14" width="10" height="70" fill="#ffd166" ${sw}/>${[0,1,2,3,4,5,6].map(i=>`<path d="M14 ${20+i*10} h5" stroke="${INK}" stroke-width="1"/>`).join('')}`+
    person({x:44,y:92,s:1.3,skin:SKIN[1],shirt:SHIRT[3]})+person({x:72,y:92,s:.85,skin:SKIN[0],shirt:SHIRT[0],face:'frown'}),
  /* traveller-specific water contact */
  rinse:()=>riverBg(58)+`<path d="M0 58 Q30 52 62 56 L62 100 L0 100z" fill="${SAND}"/>`+person({x:70,y:88,s:1.1,skin:SKIN[1],shirt:SKIN[1],pose:'squat',face:'smile'})+`<path d="M12 44 q16 -8 32 0 l-2 9 q-14 -7 -28 0z" fill="#ff8c42" ${sw}/>`+waterFront(74)+snail(88,90,.8),
  flyfish:()=>riverBg(52)+person({x:42,y:86,s:1.1,skin:SKIN[0],shirt:SHIRT[1],pose:'hold',face:'smile'})+`<path d="M52 56 L86 26" stroke="${INK}" stroke-width="2"/><path d="M86 26 q6 14 -10 30" fill="none" stroke="#9fb4c2" stroke-width="1.2"/>`+waterFront(70)+snail(18,90,.8),
  splashplay:()=>riverBg(50)+person({x:36,y:84,s:1,skin:SKIN[2],shirt:SKIN[2],pose:'up',face:'smile'})+person({x:66,y:86,s:1,skin:SKIN[0],shirt:SKIN[0],pose:'up',face:'o'})+drops(50,40,5,'#bfe8ff')+drops(74,48,4,'#bfe8ff')+waterFront(68)+snail(14,92,.8),
  /* village-child daily water contact */
  fetchdawn:()=>riverBg(54)+person({x:34,y:88,s:1.15,skin:SKIN[1],shirt:SHIRT[2],pose:'hold'})+`<rect x="54" y="62" width="16" height="20" rx="3" fill="#ffd166" ${sw}/><path d="M56 62 q6 -8 12 0" fill="none" ${sw}/>`+waterFront(72)+snail(86,90,.85),
  siblingbath:()=>riverBg(56)+person({x:30,y:84,s:1.1,skin:SKIN[2],shirt:SHIRT[5],pose:'squat'})+person({x:56,y:88,s:.7,skin:SKIN[1],shirt:SKIN[1],pose:'up',face:'o'})+waterFront(74)+snail(84,90,.85),
  canoebail:()=>riverBg(48)+`<path d="M14 64 h66 l-9 13h-48z" fill="#c9733d" ${sw}/>`+person({x:46,y:66,s:.85,skin:SKIN[3],shirt:SHIRT[4],pose:'squat'})+drops(66,52,4,'#bfe8ff')+waterFront(76)+snail(16,92,.85),
  ricepaddy:()=>`<rect width="100" height="100" fill="#cfe8c0"/><rect y="52" width="100" height="48" fill="#7fb6c9"/>`+[12,30,48,66,84].map(x=>`<path d="M${x} 72 v-14 M${x-4} 66 l4 -8 l4 8" fill="none" stroke="#3f8f4f" stroke-width="2"/>`).join('')+person({x:52,y:88,s:1.05,skin:SKIN[0],shirt:SHIRT[3],pose:'squat'})+snail(90,94,.8),
  netmend:()=>riverBg(54)+person({x:34,y:86,s:1.1,skin:SKIN[2],shirt:SHIRT[6],pose:'hold'})+`<path d="M48 58 q18 -6 34 6 q-14 14 -34 8z" fill="none" stroke="#e8e0c8" stroke-width="1.6"/>${[0,1,2,3].map(i=>`<path d="M${52+i*8} 58 q2 10 0 16" fill="none" stroke="#e8e0c8" stroke-width="1"/>`).join('')}`+waterFront(74)+snail(88,92,.85),
  damplay:()=>riverBg(46)+`<path d="M0 46 h100 v8 H0z" fill="#9aa5b1" ${sw}/>`+person({x:38,y:84,s:1,skin:SKIN[1],shirt:SKIN[1],pose:'up',face:'smile'})+person({x:66,y:86,s:.9,skin:SKIN[3],shirt:SKIN[3],pose:'up',face:'smile'})+waterFront(70)+snail(14,92,.85)
});

/* --- the three levels --- */
const EASY_SCH = {
  98:{art:'rinse', label:'Rinsing off', title:'Rinsing off at the lake shore after a hike', text:'Rinsing sweat or mud off in a lake or river is water contact like any other. Snails release cercariae into fresh water and they cross the skin within minutes, even where the water looks clean.'},
  96:{art:'flyfish', label:'Fishing trip', title:'Wading in on a fishing trip', text:'Standing in the shallows with a rod is enough contact. Fish from a boat, a jetty or the bank instead, and keep your feet dry.'},
  94:{art:'splashplay', label:'Splashing', title:'Splashing about in the river', text:'A few minutes of larking about in fresh water is enough for cercariae to reach the skin. There is no safe short dip.'},
  92:{art:'dip', label:'Quick dip', title:'A friend talks you into "just a quick dip"', text:'It only takes one swim. Many travellers are infected in a group, after a single afternoon at a lake or pond. Saying no is the ladder here.'},
  78:{art:'boat', label:'Boat splash', title:'Wading out to the boat and getting splashed', text:'Wading out to board a boat, or sitting in spray and bilge water, gives cercariae a chance to reach the skin. Board from a jetty and keep your feet dry.'},
  61:{art:'snailhand', label:'Picking up snails', title:'Picking up snails from the shallows', text:'You cannot tell a harmless snail from a host snail by looking, and reaching into the water puts your hands right where infected snails release cercariae. Look, don\u2019t touch.'},
  50:{img:'50', label:'Lake swim', title:'Swimming in a freshwater lake', text:'Be sceptical when you are told a lake is free of schistosomes. Lake Malawi, Lake Victoria and Lake Volta are well-known sources of infection for travellers.'},
  47:{img:'47', label:'River swim', title:'Cooling off in a river on a hike', text:'Rivers and streams in endemic areas carry the same risk as lakes.'},
  44:{img:'44', label:'Jumping in', title:'Jumping into the river on a rafting trip', text:'Rafting trips on African rivers have caused outbreaks of schistosomiasis among travellers.'},
  39:{art:'dive', label:'Diving & skiing', title:'Scuba diving or water-skiing on a lake', text:'Diving and water-skiing in freshwater lakes are documented ways travellers pick up schistosomiasis. The sea is the safe place for water sports.'}
};
for (const k in EASY_SCH) EASY_SCH[k].to = SCHISTOS[k].to;
const LVL = {
  standard:{key:'standard', name:'Standard', icon:'🏘️', who:'A community by the river',
    blurb:'The original board: everyday water contact, a mix of early and long-term symptoms.',
    ladders:LADDERS, schistos:SCHISTOS, symptoms:SYMPTOMS, off:{}, hcs:HCS, chronic:CHRONIC,
    place:'health centre', placeLbl:'Health centre', treat:'get dewormed',
    dewormTitle:'Treated at the health centre', dewormText:'took a few steps back and got praziquantel. One dose kills the adult worms. Losing ground today beats losing your health for years.',
    mdaBand:'Mass Drug Administration', mdaTitle:'MDA day at the health centre', mdaText:'Praziquantel is being handed out to the whole community today.',
    chronicText:'Untreated schistosomiasis keeps going. The worms live for years, laying eggs that scar the bladder, gut and liver. Many people carry on like this because the symptoms feel "normal".',
    layer:()=>WORM_LAYER, start:'Everyone starts with 2 dice. Stay out of the river!'},
  easy:{key:'easy', name:'Traveller', icon:'🎒', who:'A visitor on holiday in an endemic area',
    blurb:'Easy. A holiday\u2019s worth of water temptations, but extra safe options. Symptoms are the early, acute kind.',
    ladders:Object.assign({}, LADDERS, {
      25:{to:45, art:'pool', label:'Pool, not lake', title:'Swimming in a chlorinated pool', text:'Well-chlorinated swimming pools are safe from schistosomes, even in endemic countries. Choose the pool over the lake.'},
      56:{to:75, art:'sea', label:'Sea swim', title:'Swimming in the sea', text:'Schistosomes and the snails they need live only in fresh water. Swimming in the ocean is safe.'},
      64:{to:86, art:'boil', label:'Safe bath water', title:'Making bath water safe', text:'Boil bath water for at least a minute and let it cool, or use water that has stood in a storage tank for a day or two.'},
      18:{to:38, art:'towel', label:'Towel off', title:'Towelling off hard and fast', text:'If you do touch fresh water by accident, drying off vigorously straight away may stop some cercariae getting in. It helps, but it is no guarantee, so still tell a doctor.'},
      34:{to:54, art:'pretravel', label:'Pre-trip advice', title:'Visiting a travel clinic before the trip', text:'A pre-travel visit tells you which lakes and rivers to avoid, and what to do if you are exposed.'},
      42:{to:62, art:'bridge', label:'Bridge, not ford', title:'Crossing on the bridge, not wading', text:'On a hike, use the bridge or stepping stones instead of wading through the stream.'}}),
    schistos:EASY_SCH,
    symptoms:{
      74:{art:'rash', label:'Itchy rash', title:"Swimmer's itch", text:'An itchy, bumpy rash can appear within a day where cercariae went through the skin (cercarial dermatitis). In first-time visitors it can last for days.', sev:1},
      15:{art:'tummy', label:'Stomach ache', title:'Stomach ache and diarrhoea', text:'As the young worms settle in the veins of the gut, belly pain and diarrhoea can follow the fever.', sev:1},
      57:{art:'fever', label:'Fever', title:'Katayama fever', text:'Weeks after the swim, a sudden fever with chills can start as the young worms mature: acute schistosomiasis, also called Katayama fever.', sev:1},
      17:{art:'tired', label:'Exhausted', title:'Exhausted and breathless', text:'Acute schistosomiasis can leave you drained for weeks. Some people also get short of breath, lose weight or feel unwell for a long time.', sev:1},
      10:{art:'cough', label:'Dry cough', title:'Dry cough', text:'A dry cough is common in acute schistosomiasis, while the young worms pass through the lungs.', sev:1},
      12:{art:'hives', label:'Hives', title:'Itchy hives', text:'Raised, itchy welts on the skin (urticaria) are another sign of acute schistosomiasis.', sev:1},
      53:{art:'aches', label:'Aches', title:'Headache and muscle aches', text:'Headache, muscle aches and feeling generally unwell often come with the fever.', sev:1}},
    off:{}, hcs:HCS, chronic:3,
    place:'travel clinic', placeLbl:'Travel clinic', treat:'get tested and treated',
    dewormTitle:'Seen at the travel clinic', dewormText:'told a doctor about the water contact. They arranged a test and praziquantel, timed for when the worms have matured so the drug works best.',
    mdaBand:'Check-up', mdaTitle:'Post-travel check-up', mdaText:'A check-up after a trip to an endemic area can catch an infection before it causes trouble.',
    chronicText:'Acute symptoms can fade, but the worms stay. Left untreated, a traveller\u2019s infection can turn into the long-term disease.',
    layer:()=>WORM_LAYER, start:'Traveller mode: enjoy the trip, and keep out of fresh water!'},
  hard:{key:'hard', name:'Resident', icon:'🧒🏾', who:'A child growing up in an endemic village',
    blurb:'Hard. Chores, play and the walk to school put you in the water several times a day, most days of your childhood. Health posts are farther apart and the symptoms are the long-term ones.',
    ladders:LADDERS,
    schistos:Object.assign({}, SCHISTOS, {
      66:{to:36, art:'crossing', label:'River crossing', title:'Crossing the river to school', text:'With no bridge, many children wade across a river on the way to school and back, every day.'},
      88:{to:67, art:'cattle', label:'Watering cattle', title:'Watering the cattle at the river', text:'Herding and watering animals keeps children standing in the shallows for long stretches.'},
      29:{to:6, art:'dishes', label:'Washing dishes', title:'Washing the pots at the lake shore', text:'Household chores at the water\u2019s edge mean contact every single day.'},
      13:{to:6, art:'fetchdawn', label:'Fetching water', title:'Fetching water before school', text:'Water for the household is carried from the river or lake every morning, often more than once a day. There is no tap to turn on instead.'},
      19:{to:12, art:'siblingbath', label:'Bathing a sibling', title:'Washing a younger brother at the shore', text:'Older children bathe the little ones where the family draws water. Two children exposed, not one.'},
      24:{to:17, art:'damplay', label:'Playing at the dam', title:'Playing at the dam with friends', text:'Dams and irrigation reservoirs hold still, warm water: ideal for the snails, and the only place for miles to cool off.'},
      33:{to:15, art:'ricepaddy', label:'Rice field', title:'Working barefoot in the rice field', text:'Flooded fields are prime snail habitat, and the work is done standing in the water for hours at a time.'},
      41:{to:36, art:'netmend', label:'Hauling nets', title:'Helping haul in the fishing nets', text:'Children are usually the ones sent into the shallows to free the nets and drag them in.'},
      49:{to:10, art:'canoebail', label:'Bailing the canoe', title:'Bailing out the canoe', text:'Bilge water sits against the skin for as long as the job takes, and the job comes round every day.'},
      55:{to:53, img:'92', label:'Fetching again', title:'A second trip for water', text:'One trip is never enough for a household. Every extra journey is another exposure, and over the years the worm burden builds.'},
      63:{to:57, img:'98', label:'Evening wash', title:'Washing at the end of the day', text:'With no water at home, the river is where the whole family washes, every single evening.'},
      76:{to:67, img:'94', label:'Swimming again', title:'Swimming after school', text:'For most children there is nowhere else to swim. Staying out of the water is not a real choice.'},
      83:{to:74, img:'78', label:'Washing clothes', title:'Washing the family\u2019s clothes', text:'Laundry at the water\u2019s edge takes hours, with hands, arms and legs in the water the whole time.'}}),
    symptoms:{
      74:{img:'15_74', label:'Blood in urine', title:'Blood in urine', text:'Eggs of S. haematobium damage the bladder. Over the years the damage spreads to the ureters and kidneys, and raises the risk of bladder cancer in adults.', sev:1},
      15:{art:'kidney', label:'Kidney damage', title:'Blocked, swollen kidneys', text:'Scarring from trapped eggs can narrow the tubes from the kidneys to the bladder, so urine backs up and the kidneys swell. Most of this heals after treatment.', sev:2},
      53:{img:'53', label:'Painful urination', title:'Painful, frequent urination', text:'Repeated infection keeps the bladder wall inflamed: needing to pee often, a burning feeling and pain low in the belly.', sev:1},
      10:{art:'anaemia', label:'Anaemia', title:'Anaemia', text:'Blood loss and constant inflammation leave children pale, weak and tired, with less energy to play, work or learn.', sev:1},
      12:{img:'1257', label:'Bloody diarrhoea', title:'Bloody diarrhoea', text:'In intestinal schistosomiasis, eggs pass through the gut wall, causing pain and bloody stools.', sev:1},
      57:{art:'liver', label:'Enlarged liver', title:'Enlarged liver', text:'Eggs trapped in the liver inflame it, and it swells. In endemic areas this is found in up to 80% of infected children.', sev:2},
      67:{art:'appetite', label:'No appetite', title:'Losing appetite and weight', text:'Intestinal schistosomiasis can take away the appetite. Together with the constant inflammation, this leaves many children undernourished.', sev:1},
      17:{img:'17', label:'Enlarged spleen', title:'Enlarged spleen and swollen belly', text:'A belly swollen by an enlarged spleen and liver is a late, serious stage of intestinal schistosomiasis.', sev:2},
      36:{art:'school', label:'Missing school', title:'Falling behind at school', text:'In children, schistosomiasis can reduce the ability to learn. The effects are usually reversible with treatment.', sev:1},
      6:{art:'stunting', label:'Stunted growth', title:'Stunted growth', text:'Long-term infection can stunt a child\u2019s growth. With treatment, children usually catch up.', sev:1}},
    off:{}, hcs:[8,30,51,70], chronic:2,
    place:'health post', placeLbl:'Health post', treat:'get treated',
    dewormTitle:'Treated at the health post', dewormText:'walked back to the health post and got praziquantel. Without it, the damage keeps building for years.',
    mdaBand:'School deworming day', mdaTitle:'Deworming day at school', mdaText:'Praziquantel tablets are handed out to every child at school. Regular treatment keeps worm numbers down even when children cannot avoid the water.',
    chronicText:'Untreated schistosomiasis keeps going. The worms live for years, laying eggs that scar the bladder, gut and liver. Many children grow up thinking this is normal.',
    layer:()=>WORM_HARD, start:'Resident mode: chores and play keep you near the water every day.'}
};
let PICK = (()=>{ const v = lsGet('sl_mode'); return LVL[v] ? v : 'standard'; })();
const modeOf = st => (st && st.mode && LVL[st.mode]) ? st.mode : (S ? (S.mode||'standard') : PICK);
const CFG = st => LVL[modeOf(st)];
const tileArt = T => T.art ? [T.art, T.label||T.title] : [ART[T.img][0], T.label||ART[T.img][1]];
document.head.insertAdjacentHTML('beforeend','<style>.sq.off svg.art{filter:grayscale(1) opacity(.45)}.sq.off .lbl{background:#8a8f94}.lvl{display:grid;gap:8px}.lvl button{display:grid;grid-template-columns:34px 1fr;gap:10px;align-items:center;text-align:left;padding:10px 12px;border-radius:12px;border:2.5px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer;font:600 15px Fredoka,Nunito,sans-serif;box-shadow:0 3px 0 var(--ink)}.lvl button.on{background:#fff3c4}.lvl button .i{font-size:24px;text-align:center}.lvl button small{display:block;font:600 12.5px Nunito,sans-serif;opacity:.8;margin-top:2px}.setup .card{max-height:calc(100vh - 32px);overflow:auto}.modechip{display:inline-block;font:700 12px Nunito,sans-serif;background:#fff;border:1.5px solid #cfe3ec;border-radius:999px;padding:2px 9px;margin-left:6px;vertical-align:middle}</style>');
(()=>{ const ul=document.querySelector('details.rules ul'); if(ul) ul.insertAdjacentHTML('beforeend','<li><b>Traveller.</b> A visitor\u2019s risks only: a quick dip, a boat splash, handling snails, diving, water-skiing. Extra safe options, and the early signs \u2014 swimmer\u2019s itch, Katayama fever.</li><li><b>Standard.</b> The original printed board.</li><li><b>Resident.</b> Thirteen extra trips to the water: fetching, washing, bathing a sibling, rice fields, nets, the crossing to school. Only four health posts, long-term symptoms, and the worst cost two dice.</li>'); })();

/* --- board, per level --- */
function nearestHCBehind(pos, hcs){ const b=(hcs||CFG(S).hcs).filter(h=>h<pos); return b.length?b[b.length-1]:null }
let BOARD_MODE=null;
function buildBoard(){ buildBoardFor(modeOf(S)); }
function buildBoardFor(mk){
  const C=LVL[mk], b=$('board'); BOARD_MODE=mk;
  b.querySelectorAll('.sq,.token').forEach(e=>e.remove());
  for(let n=1;n<=100;n++){
    const [x,y]=xy(n),d=document.createElement('div');
    d.className='sq '+((Math.floor((n-1)/10)+(n-1))%2?'a':'b');
    d.style.left=(x-50)/10+'%';d.style.top=(y-50)/10+'%';
    const T=C.ladders[n]||C.schistos[n]||C.symptoms[n];
    let inner='';
    if(T){const [k,l]=tileArt(T);d.classList.add(C.ladders[n]?'lad':C.schistos[n]?'sch':'sym');inner=sceneSVG(k,'art')+`<div class="lbl">${l}</div>`;d.title=T.title}
    else if(C.off[n]){const [k]=ART[SCHISTOS[n].img];d.classList.add('sch','off');inner=sceneSVG(k,'art')+'<div class="lbl">Not on your trip</div>';d.title='Local chore: not part of a traveller\u2019s day'}
    else if(C.hcs.includes(n)){d.classList.add('hc');inner=sceneSVG('health','art')+`<div class="lbl">${C.placeLbl}</div>`;d.title=C.placeLbl}
    else if(n===1){d.classList.add('special');inner=sceneSVG('home','art')+'<div class="lbl">Start</div>'}
    else if(n===100){d.classList.add('special');inner=sceneSVG('finish','art')+'<div class="lbl">Healthy!</div>'}
    else d.classList.add('plain');
    d.innerHTML=inner+`<span class="n">${n}</span>`;
    b.appendChild(d);
  }
  drawOverlay(C);
  if(D&&D.players&&D.players.length) placeTokens();
}
function drawOverlay(C){
  C=C||CFG(S);
  const o=$('overlay');let s='';
  for(const [f,L] of Object.entries(C.ladders)){
    const [x1,y1,x2,y2]=trim(xy(+f),xy(L.to),30,30),dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,px=-uy*13,py=ux*13;
    let rungs=[];for(let t=24;t<len-12;t+=28)rungs.push([x1+ux*t,y1+uy*t]);
    const rail=(k)=>`<line x1="${x1+k*px}" y1="${y1+k*py}" x2="${x2+k*px}" y2="${y2+k*py}"/>`;
    const rung=([cx,cy])=>`<line x1="${cx+px}" y1="${cy+py}" x2="${cx-px}" y2="${cy-py}"/>`;
    s+=`<g stroke="#0a2233" stroke-width="11" stroke-linecap="round" opacity=".25" transform="translate(3,5)">${rail(1)}${rail(-1)}</g>
    <g stroke="${INK}" stroke-linecap="round" stroke-width="7.5">${rungs.map(rung).join('')}</g><g stroke="#8fc0ff" stroke-linecap="round" stroke-width="3.5">${rungs.map(rung).join('')}</g>
    <g stroke="${INK}" stroke-width="11" stroke-linecap="round">${rail(1)}${rail(-1)}</g><g stroke="#2f80ed" stroke-width="6" stroke-linecap="round">${rail(1)}${rail(-1)}</g>`;
  }
  o.innerHTML=s;
  let wl=$('wormLayer');
  if(!wl){wl=document.createElement('img');wl.id='wormLayer';wl.alt='';$('board').appendChild(wl)}
  wl.src=C.layer();
}
function buildBoardOnce(){ const mk=modeOf(S); if(BOARD_MODE!==mk) buildBoardFor(mk); }
function freshState(players, mode){ const m=LVL[mode]?mode:'standard'; return {players, mode:m, cur:0, over:false, winner:null, seq:0, log:[{t:LVL[m].start}]} }

/* --- rules engine, per level --- */
function computeTurn(st, choice){
  const C = CFG(st), s = clone(st), i = s.cur, p = s.players[i], steps = [], logs = [];
  const L = (t) => logs.push({p:i, t});
  if (choice === 'skip'){
    steps.push({t:'skip'}); L('was skipped (away from the game).');
  } else {
    if (p.symptoms.length){
      if (choice === 'treat'){
        const hc = nearestHCBehind(p.pos, C.hcs);
        steps.push({t:'walk', to:hc});
        const had = p.symptoms.join(' + ');
        p.pos = hc; p.symptoms = []; p.streak = 0; p.level = Math.max(p.level, 2); p.dewormed++;
        steps.push({t:'upd', v:{pos:hc, symptoms:[], level:p.level, streak:0, dewormed:p.dewormed}});
        steps.push({t:'card', k:'deworm', had});
        L(`went back to the ${C.place} at ${hc} and was treated.`);
      } else {
        p.ignored++; p.streak++;
        L(`ignored ${p.symptoms.join(' + ')} and kept going.`);
        if (p.streak >= C.chronic){
          p.streak = 0;
          if (p.level > 0){ p.level--; steps.push({t:'upd', v:{level:p.level}}); steps.push({t:'card', k:'chronic', level:p.level}); L('let untreated symptoms get worse (−1 die).'); }
        }
        steps.push({t:'upd', v:{ignored:p.ignored, streak:p.streak}});
      }
    }
    const lv = effLevel(p), vals = dieSlots(lv).map(d => 1 + Math.floor(Math.random() * (d.weak ? 3 : 6)));
    const total = vals.reduce((a,b)=>a+b,0), raw = p.pos + total, target = raw > 100 ? 200 - raw : raw;
    steps.push({t:'roll', lv, vals});
    if (raw > 100){ steps.push({t:'move', to:100}); steps.push({t:'move', to:target}); } else steps.push({t:'move', to:target});
    p.pos = target;
    L(`rolled ${vals.join(' + ')} = ${total} → square ${target}${raw>100?` (bounced back ${raw-100})`:''}.`);
    const n = target;
    if (n === 100){ s.over = true; s.winner = i; steps.push({t:'win'}); L('reached 100 and wins!'); }
    else if (C.ladders[n]){ const Lr = C.ladders[n]; steps.push({t:'card', k:'ladder', n}); steps.push({t:'slide', to:Lr.to, ms:750}); p.pos = Lr.to; p.ladders++; L(`climbed: ${Lr.title.toLowerCase()} (${n}→${Lr.to}).`); }
    else if (C.schistos[n]){
      const W = C.schistos[n], Sy = C.symptoms[W.to], before = p.level, loss = Sy.sev || 1;
      steps.push({t:'card', k:'schisto', n}); steps.push({t:'slide', to:W.to, ms:950});
      p.pos = W.to; p.hits++; p.level = Math.max(0, p.level - loss);
      if (!p.symptoms.includes(Sy.title)) p.symptoms.push(Sy.title);
      steps.push({t:'upd', v:{level:p.level, symptoms:p.symptoms.slice(), hits:p.hits}});
      steps.push({t:'card', k:'symptom', n:W.to, before, after:p.level});
      L(`hit a schisto: ${W.title.toLowerCase()} → ${Sy.title.toLowerCase()} (${n}→${W.to}${loss>1?', −2 dice':''}).`);
    }
    else if (C.hcs.includes(n)){
      const had = p.symptoms.length > 0, before = p.level;
      p.level = Math.min(3, p.level + 1); p.symptoms = []; p.streak = 0; p.mda++;
      steps.push({t:'upd', v:{level:p.level, symptoms:[], streak:0, mda:p.mda}});
      steps.push({t:'card', k:'mda', n, had, before, after:p.level});
      L(`reached the ${C.place} at ${n}: ${C.mdaBand.toLowerCase()}${before<3?' (+1 die)':''}.`);
    }
    else if (C.off[n]) steps.push({t:'card', k:'local', n});
    else if (C.symptoms[n]) steps.push({t:'card', k:'meet', n});
  }
  if (!s.over) s.cur = (s.cur + 1) % s.players.length;
  s.seq++;
  s.log = s.log.concat(logs).slice(-40);
  return {state:s, rec:{seq:s.seq, by:i, steps}};
}

function cardArgs(step, st, by){
  const C = CFG(st), p = st.players[by], mine = isMine(by), who = mine ? '' : esc(p.name) + ' · ';
  const LT = LEVEL_TEXT, nm = mine ? 'You' : esc(p.name);
  const tile = T => T.art ? {art:T.art} : {img:T.img};
  switch(step.k){
    case 'deworm': return {band:who+(C.key==='easy'?'Treatment':'Deworming'), color:'var(--hc)', cross:true, title:C.dewormTitle,
      text:`${nm} ${C.dewormText} (${esc(step.had.toLowerCase())})`, effect:'Symptoms cleared · dice restored to 2', btn: mine ? 'Now roll' : 'OK'};
    case 'chronic': return {band:who+'The silent struggle', color:'var(--schisto)', img:SYMPTOMS[17].img, title:'Symptoms are getting worse', text:C.chronicText,
      effect:`Another die lost: now ${LT[step.level]}. The ${C.place} can still fix this.`, btn: mine ? 'Roll anyway' : 'OK'};
    case 'ladder': { const L = C.ladders[step.n]; return Object.assign({band:who+'Ladder · safe behaviour', color:'var(--ladder)', title:L.title, text:L.text, effect:`Climb from ${step.n} to ${L.to}!`, btn:'Climb ↑'}, tile(L)); }
    case 'schisto': { const W = C.schistos[step.n]; return Object.assign({band:who+'Schisto · unsafe behaviour', color:'var(--schisto)', title:W.title, text:W.text, effect:`Schistosomes picked up. Down to ${W.to}…`, btn:'Slide ↓'}, tile(W)); }
    case 'symptom': { const Sy = C.symptoms[step.n], lost = step.before - step.after;
      return Object.assign({band:who+(Sy.sev>1?'Severe symptom':'Symptom'), color:'var(--sym)', title:Sy.title, text:Sy.text,
      effect: lost===0 ? 'Already down to a weak die. Next turn, think about the '+C.place+'.' : `${lost>1?'Severe: two dice lost':'One die lost'}: now ${LT[step.after]}. Next turn: go back to the ${C.place}, or ignore it.`}, tile(Sy)); }
    case 'mda': return {band:who+C.mdaBand, color:'var(--hc)', cross:true, title:C.mdaTitle,
      text:`${C.mdaText} ${step.had?'Symptoms treated, and '+(mine?'you leave':'they leave')+' stronger.':''}`,
      effect: step.before<3 ? `${step.had?'Symptoms cleared · ':''}+1 die → ${LT[step.after]}` : (step.had?'Symptoms cleared · already at the maximum of 3 dice':'Already at the maximum of 3 dice')};
    case 'local': { const W = SCHISTOS[step.n]; return {band:who+'Local life', color:'#8a8f94', img:W.img, title:W.title,
      text:'People who live here do this every day. As a visitor you don\u2019t have to, which is a big part of why travellers are at far lower risk than the people who live there.', effect:'No effect on you. Try the Resident level to see the difference.'}; }
    case 'meet': { const Sy = C.symptoms[step.n]; return Object.assign({band:who+'You meet someone…', color:'var(--sym)', title:Sy.title, text:`Someone here is living with this. ${Sy.text}`, effect:'No penalty. This is a warning of what unsafe water contact leads to.'}, tile(Sy)); }
  }
}
function showCard({band,color,img,art,title,text,effect,btn='OK',cross=false}, autoMs=0){
  return new Promise(res=>{
    const key=art||(cross?'health':(img&&ART[img]?ART[img][0]:null));
    $('modalCard').innerHTML=`<div class="band" style="background:${color}">${band}</div>
      ${key?`<div class="art">${sceneSVG(key)}</div>`:''}
      <div class="body"><h2>${title}</h2><p>${text}</p>${effect?`<div class="effect">${effect}</div>`:''}
      ${img&&IMG[img]?`<details class="printed"><summary>Show the printed tile</summary><img src="${IMG[img]}" alt="Printed tile: ${esc(title)}"></details>`:''}
      <button class="btn" id="cardOk" style="background:${color}">${btn}</button></div>`;
    $('modal').classList.add('show');
    const done=()=>{clearTimeout(tm);$('modal').classList.remove('show');res()};
    const tm = autoMs ? setTimeout(done, autoMs) : 0;
    $('cardOk').focus();
    $('cardOk').onclick=done;
  });
}

function renderTurn(){
  const tb=$('turnBox');
  if (!S) return;
  if (S.over) return renderWin();
  const C=CFG(S), chip=`<span class="modechip">${C.icon} ${C.name}</span>`;
  const p=S.players[S.cur], nm=nmHTML(S,S.cur), mine=isMine(S.cur);
  if (!mine){
    tb.innerHTML=`<h3>Waiting for ${nm}…${chip}</h3><div class="msg">It's ${esc(p.name)}'s turn on their device. You'll see every move here as it happens.</div>${NET.isHost?`<button class="btn gold" id="autoplay">Play ${esc(p.name)}'s turn for them</button><button class="btn ghost" id="skip">Skip ${esc(p.name)}'s turn (away)</button>`:''}${roomLine()}`;
    if (NET.isHost){ $('skip').onclick=()=>act('skip'); $('autoplay').onclick=()=>act(p.symptoms.length?'treat':'roll'); }
    return;
  }
  const you = MODE==='online' ? 'Your turn' : `${nm}'s turn`;
  if (p.symptoms.length){
    const hc=nearestHCBehind(p.pos, C.hcs),steps=p.pos-hc;
    tb.innerHTML=`<h3>${you}${chip}</h3>
      <div class="msg">Living with <b style="color:var(--schisto)">${p.symptoms.map(esc).join(' + ')}</b>. Rolling <b>${LEVEL_TEXT[effLevel(p)]}</b> unless treated.${p.streak?` Ignored ${p.streak} turn${p.streak>1?'s':''} in a row.`:''}</div>
      ${diceHTML(effLevel(p))}
      <button class="btn green" id="goHC">🏥 Walk back ${steps} square${steps>1?'s':''} to the ${C.place} (${hc}) and ${C.treat}</button>
      <button class="btn red" id="ignore">🤐 Ignore the symptoms and roll anyway${p.streak+1>=C.chronic&&p.level>0?' (they will get worse: −1 die)':''}</button>${roomLine()}`;
    $('goHC').onclick=()=>act('treat');
    $('ignore').onclick=()=>act('ignore');
  } else {
    tb.innerHTML=`<h3>${you}${chip}</h3><div class="msg">Rolling <b>${LEVEL_TEXT[effLevel(p)]}</b>.${effLevel(p)<p.level?' Final stretch: one die only, and you need the exact number to reach 100.':''}</div>${diceHTML(effLevel(p))}
      <button class="btn gold" id="roll">Roll the dice</button>${roomLine()}`;
    $('roll').onclick=()=>act('roll');
  }
}

/* --- online: the host picks the level when creating the game --- */
async function createGame(nick, mode){
  const db=NET.db; let code=null;
  for(let k=0;k<6&&!code;k++){ const c=newCode(); const s=await db.doc('games/'+c).get(); if(!s.exists) code=c; }
  if(!code) throw {code:'unavailable'};
  await db.doc('games/'+code).set({code, host:NET.me, status:'lobby', mode:LVL[mode]?mode:'standard', created:Date.now(), updated:Date.now()});
  await db.doc(`games/${code}/seats/${NET.me}`).set({uid:NET.me, nick, joined:Date.now()});
  return code;
}
function renderLobby(g){
  NET.lobbyGame=g;
  const C=LVL[g.mode]||LVL.standard;
  if(BOARD_MODE!==C.key) buildBoardFor(C.key);
  const st=$('setup'); st.style.display='grid';
  const seats=(NET.seats||[]).slice(0,4), extra=(NET.seats||[]).length-4;
  st.innerHTML=`<div class="card"><div class="band" style="background:var(--river2)">Online game</div><div class="body">
    <h2>Game code: <span style="letter-spacing:3px">${esc(g.code)}</span></h2>
    <div class="msg"><b>${C.icon} ${C.name}</b> level: ${esc(C.who.toLowerCase())}.</div>
    <p>Send the other players this page and the code. Up to four can join.</p>
    <div class="players">${seats.map((s,i)=>`<div class="pl"><span class="dot" style="background:${COLORS[i]}"></span><div class="nm">${esc(s.nick)}${s.uid===NET.me?' (you)':''}${s.uid===g.host?' · host':''}</div><span></span></div>`).join('')||'<div class="msg">Waiting for players…</div>'}</div>
    ${extra>0?`<div class="msg">${extra} more will watch.</div>`:''}
    ${NET.isHost?`<button class="btn gold" id="startOnline" ${seats.length<1?'disabled':''}>Start the game with ${seats.length} player${seats.length===1?'':'s'}</button>`:'<div class="msg">Waiting for the host to start…</div>'}
    <button class="btn ghost" id="leave">Leave</button></div></div>`;
  if(NET.isHost) $('startOnline').onclick=startOnline;
  $('leave').onclick=()=>{stopOnline();showSetup()};
}
async function startOnline(){
  lock();
  const seats=(NET.seats||[]).slice(0,4), mode=(NET.lobbyGame&&NET.lobbyGame.mode)||'standard';
  const players=seats.map((s,i)=>newPlayer(s.nick, COLORS[i], s.uid));
  try{ await NET.db.doc('games/'+NET.code).update({status:'playing', state:freshState(players, mode), rec:null, updated:Date.now()}); }
  catch(e){ toast(writeErr(e)); renderLobby(NET.lobbyGame); }
}
async function rematch(){
  const players=S.players.map(p=>newPlayer(p.name,p.color,p.uid));
  const st=freshState(players, S.mode); st.seq=S.seq+1;
  try{ await NET.db.doc('games/'+NET.code).update({state:st, rec:{seq:st.seq, by:0, steps:[], reset:true}, updated:Date.now()}); }catch(e){ toast(writeErr(e)); }
}

/* --- setup with the level picker --- */
function levelPicker(){
  return `<div class="lvl">${['easy','standard','hard'].map(k=>{const C=LVL[k];return `<button data-lvl="${k}" class="${PICK===k?'on':''}"><span class="i">${C.icon}</span><span>${C.name}<small>${C.blurb}</small></span></button>`}).join('')}</div>`;
}
function showSetup(refresh){
  const st=$('setup');st.style.display='grid';
  let count=2;const names=['Amani','Baraka','Chiku','Dalia'];
  S=null; D={players:[],cur:0,over:false,log:[]}; buildBoardFor(PICK);
  const draw=(tab)=>{
    const onlineOK=!!NET.db && !!NET.me, nick0=lsGet('sl_nick')||NET.myName||'';
    st.dataset.tab=tab; const online=tab==='online';
    st.innerHTML=`<div class="card"><div class="band" style="background:var(--river2)">New game</div><div class="body">
      <div class="cnt" style="width:100%"><button class="${!online?'on':''}" id="tabLocal" style="width:auto;flex:1;padding:0 10px">This device</button><button class="${online?'on':''}" id="tabOnline" style="width:auto;flex:1;padding:0 10px">Online</button></div>
      <h2>Choose a level</h2>${levelPicker()}
      ${!online?`<h2>Who's playing?</h2>
      <div class="row"><span style="font-weight:700">Players</span><div class="cnt">${[1,2,3,4].map(n=>`<button class="${n===count?'on':''}" data-n="${n}">${n}</button>`).join('')}</div></div>
      ${Array.from({length:count},(_,i)=>`<div class="row"><span style="width:20px;height:20px;border-radius:50%;border:2.5px solid var(--ink);background:${COLORS[i]};flex:none"></span><input id="nm${i}" value="${esc(names[i])}" maxlength="14"></div>`).join('')}
      <button class="btn gold" id="go">Start</button>`
      : onlineOK ? `<h2>Play online</h2>
      <p>Each player opens this page on their own device. One creates a game and shares the code; the creator's level is used.</p>
      ${NET.canWrite===false?'<div class="effect">You can watch games, but to play you need edit access to this page. Ask its owner to share it with you as an editor.</div>':''}
      <div class="row"><span style="font-weight:700;width:90px">Your name</span><input id="nick" value="${esc(nick0)}" maxlength="14" placeholder="Name"></div>
      <button class="btn gold" id="create">Create a game</button>
      <div class="row"><input id="code" maxlength="4" placeholder="Code" value="${esc(lsGet('sl_code')||'')}" style="text-transform:uppercase;letter-spacing:3px;max-width:130px"><button class="btn" id="join" style="flex:1">Join or watch</button></div>`
      : `<h2>Play online</h2><div class="effect">${NET.db===null&&NET.tried?'Online play needs you to be signed in to claude.ai and to open the page there.':'Connecting to the game server…'}</div>`}
      </div></div>`;
    $('tabLocal').onclick=()=>draw('local'); $('tabOnline').onclick=()=>draw('online');
    st.querySelectorAll('.lvl button').forEach(b=>b.onclick=()=>{
      if(!online) for(let i=0;i<count;i++){const e=$('nm'+i); if(e) names[i]=e.value||names[i];}
      PICK=b.dataset.lvl; lsSet('sl_mode',PICK); buildBoardFor(PICK); draw(tab);
    });
    if(!online){
      st.querySelectorAll('.cnt button[data-n]').forEach(b=>b.onclick=()=>{for(let i=0;i<count;i++)names[i]=$('nm'+i).value||names[i];count=+b.dataset.n;draw('local')});
      $('go').onclick=()=>{
        const ps=Array.from({length:count},(_,i)=>newPlayer(($('nm'+i).value.trim()||names[i]),COLORS[i]));
        st.style.display='none'; stopOnline(); MODE='local'; S=freshState(ps, PICK); D=clone(S); buildBoardOnce(); renderAll(); renderTurn();
      };
    } else if(onlineOK){
      const nick=()=>{const v=($('nick').value||'').trim()||NET.myName||'Player';lsSet('sl_nick',v);return v.slice(0,14)};
      $('create').onclick=async()=>{lock2();try{const c=await createGame(nick(), PICK);enterRoom(c)}catch(e){toast(writeErr(e));draw('online')}};
      $('join').onclick=async()=>{const c=($('code').value||'').trim().toUpperCase();if(c.length!==4){toast('Enter the 4-character game code.');return}
        lock2();try{await joinGame(c,nick());enterRoom(c)}catch(e){toast(e.msg||writeErr(e));draw('online')}};
    }
  };
  const lock2=()=>st.querySelectorAll('button').forEach(b=>b.disabled=true);
  draw(st.dataset.tab||'local');
}

/* take over the setup screen that the page already drew */
buildBoardFor(PICK);
if($('setup').style.display!=='none') showSetup();
