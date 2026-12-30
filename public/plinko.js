

const {
    Engine,
    Runner,
    Bodies,
    Body,
    Composite,
    Events
} = Matter;


// ========================================================
// CONFIGURACIÓN
// ========================================================

const MULTIPLIERS = [
    '10x',
    '2x',
    '0.5x',
    '2x',
    '10x'
];

const SLOT_VALUES = [
    10,
    2,
    0.5,
    2,
    10
];

const SLOT_COLORS = [
    '#ffd54a',
    '#a77bff',
    '#ff5c7a',
    '#a77bff',
    '#ffd54a'
];

const SLOT_WEIGHTS = [
    5,
    12,
    66,
    12,
    5
];

const STEER = 0.6;
const GRAVITY = 2;

// ========================================================
// COSTO
// ========================================================

const BET_COST = 15; // Solo para fichas de demostración sin apuesta enviada



// ========================================================
// AUDIO PLINKO - Web Audio API (sin archivos externos)
// ========================================================
const W = 400;
const H = 600;

const BX = 24;
const BY = 96;
const BW = 352;
const BH = 480;

const BOTTOM = BY + BH;

const NUM_SLOTS = 5;
const SW = BW / NUM_SLOTS;

const COIN_R = 9;
const PEG_R = 5;

const DIVIDER_TOP = 484;


// ========================================================
// CANVAS
// ========================================================

const dpr = window.devicePixelRatio || 1;

const canvas = document.getElementById('c');

canvas.width = W * dpr;
canvas.height = H * dpr;

const ctx = canvas.getContext('2d');

ctx.scale(dpr, dpr);


// ========================================================
// MATTER ENGINE
// ========================================================

const engine = Engine.create();

engine.gravity.y = GRAVITY;

engine.positionIterations = 10;
engine.velocityIterations = 8;
engine.constraintIterations = 4;


// ========================================================
// OBJETOS
// ========================================================

const coins = [];
const pegs = [];
const dividers = [];
const caps = [];
const slots = [];


// ========================================================
// PAREDES
// ========================================================

const wallOpts = {
    isStatic: true,
    restitution: 0.65,
    friction: 0,
    label: 'wall'
};

const leftWall = Bodies.rectangle(
    BX - 5,
    BY + BH / 2,
    10,
    BH + 40,
    wallOpts
);

const rightWall = Bodies.rectangle(
    BX + BW + 5,
    BY + BH / 2,
    10,
    BH + 40,
    wallOpts
);

const floor = Bodies.rectangle(
    W / 2,
    BOTTOM + 5,
    BW + 20,
    10,
    {
        isStatic: true,
        restitution: 0.1,
        friction: 0.02,
        label: 'floor'
    }
);


// ========================================================
// PEGS
// ========================================================

const ROWS = 10;
const ROW_SPACING = 33;
const FIRST_ROW_Y = 140;

const COLS = 8;
const MARGIN = 28;

const PEG_SPACING =
    (BW - MARGIN * 2) / (COLS - 1);

for(let r = 0; r < ROWS; r++){

    const even = r % 2 === 0;

    const count =
        even ? COLS : COLS - 1;

    const x0 =
        BX +
        MARGIN +
        (even ? 0 : PEG_SPACING / 2);

    const y =
        FIRST_ROW_Y +
        r * ROW_SPACING;

    for(let i = 0; i < count; i++){

        pegs.push(
            Bodies.circle(
                x0 + i * PEG_SPACING,
                y,
                PEG_R,
                {
                    isStatic:true,
                    restitution:0.6,
                    friction:0.015,
                    label:'peg'
                }
            )
        );

    }
}


// ========================================================
// DIVISORES
// ========================================================

for(let i = 1; i < NUM_SLOTS; i++){

    const x =
        BX + i * SW;

    dividers.push(
        Bodies.rectangle(
            x,
            (DIVIDER_TOP + BOTTOM) / 2,
            4,
            BOTTOM - DIVIDER_TOP,
            {
                isStatic:true,
                restitution:0.25,
                friction:0.01,
                label:'divider'
            }
        )
    );

    caps.push(
        Bodies.circle(
            x,
            DIVIDER_TOP,
            3.5,
            {
                isStatic:true,
                restitution:0.5,
                friction:0,
                label:'cap'
            }
        )
    );

}


// ========================================================
// SLOTS
// ========================================================

for(let i = 0; i < NUM_SLOTS; i++){

    const s =
        Bodies.rectangle(
            BX + i * SW + SW / 2,
            540,
            SW - 6,
            70,
            {
                isStatic:true,
                isSensor:true,
                label:'sensor'
            }
        );

    s.data = {
        index:i,
        multiplier:MULTIPLIERS[i],
        multValue:SLOT_VALUES[i],
        color:SLOT_COLORS[i],
        flash:0
    };

    slots.push(s);
}


// ========================================================
// MUNDO
// ========================================================

Composite.add(
    engine.world,
    [
        leftWall,
        rightWall,
        floor,
        ...pegs,
        ...dividers,
        ...caps,
        ...slots
    ]
);


// ========================================================
// VISIBILIDAD
// ========================================================

let hideTimeout = null;



function rr(
    x,
    y,
    w,
    h,
    r
){

    ctx.beginPath();

    ctx.moveTo(
        x + r,
        y
    );

    ctx.arcTo(
        x + w,
        y,
        x + w,
        y + h,
        r
    );

    ctx.arcTo(
        x + w,
        y + h,
        x,
        y + h,
        r
    );

    ctx.arcTo(
        x,
        y + h,
        x,
        y,
        r
    );

    ctx.arcTo(
        x,
        y,
        x + w,
        y,
        r
    );

    ctx.closePath();
}


// ========================================================
// GOLD GRAD
// ========================================================

function goldGrad(
    x0,
    y0,
    x1,
    y1
){

    const g =
        ctx.createLinearGradient(
            x0,
            y0,
            x1,
            y1
        );

    g.addColorStop(
        0,
        '#fff3b0'
    );

    g.addColorStop(
        0.35,
        '#ffd54a'
    );

    g.addColorStop(
        0.7,
        '#b8860b'
    );

    g.addColorStop(
        1,
        '#ffe38a'
    );

    return g;
}


// ========================================================
// BULBS
// ========================================================

const bulbs = [];

for(
    let x = 20;
    x <= 380;
    x += 20
){

    bulbs.push([x,7]);
    bulbs.push([x,593]);
}

for(
    let y = 27;
    y <= 573;
    y += 20
){

    bulbs.push([7,y]);
    bulbs.push([393,y]);
}


// ========================================================
// CABINET
// ========================================================

function drawCabinet(t){

    const bg =
        ctx.createRadialGradient(
            200,
            300,
            30,
            200,
            300,
            380
        );

    bg.addColorStop(
        0,
        '#2b1559'
    );

    bg.addColorStop(
        0.6,
        '#120a2b'
    );

    bg.addColorStop(
        1,
        '#05030d'
    );

    rr(
        0,
        0,
        W,
        H,
        24
    );

    ctx.fillStyle = bg;

    ctx.fill();

    rr(
        7,
        7,
        W - 14,
        H - 14,
        18
    );

    ctx.lineWidth = 14;

    ctx.strokeStyle =
        goldGrad(
            0,
            0,
            W,
            H
        );

    ctx.stroke();

    rr(
        14,
        14,
        W - 28,
        H - 28,
        12
    );

    ctx.lineWidth = 2;

    ctx.strokeStyle =
        'rgba(0,0,0,.65)';

    ctx.stroke();

    bulbs.forEach(
        ([x,y]) => {

            const phase =
                (x + y) / 20;

            const lit =
                winFlash > 0

                ? Math.floor(
                    t / 90 -
                    phase * 0.3
                  ) % 2 === 0

                : Math.floor(
                    t / 320 -
                    phase
                  ) % 3 !== 0;

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                3.2,
                0,
                Math.PI * 2
            );

            if(lit){

                ctx.shadowColor =
                    '#ffe38a';

                ctx.shadowBlur = 9;

                ctx.fillStyle =
                    '#fffbe0';

            }
            else{

                ctx.shadowBlur = 0;

                ctx.fillStyle =
                    '#7a5a1c';

            }

            ctx.fill();

            ctx.shadowBlur = 0;

        }
    );
}


// ========================================================
// HEADER
// ========================================================

function drawHeader(t){

    rr(
        24,
        24,
        352,
        62,
        12
    );

    const g =
        ctx.createLinearGradient(
            0,
            24,
            0,
            86
        );

    g.addColorStop(
        0,
        '#24134f'
    );

    g.addColorStop(
        1,
        '#0b061c'
    );

    ctx.fillStyle = g;

    ctx.fill();

    ctx.lineWidth = 2;

    ctx.strokeStyle =
        goldGrad(
            24,
            24,
            376,
            86
        );

    ctx.stroke();

    rr(
        28,
        28,
        344,
        54,
        9
    );

    ctx.lineWidth = 1;

    ctx.strokeStyle =
        'rgba(255,213,74,.22)';

    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font =
        '700 40px Teko';

    ctx.letterSpacing =
        '3px';

    ctx.shadowColor =
        'rgba(255,213,74,.75)';

    ctx.shadowBlur = 14;

    const tg =
        ctx.createLinearGradient(
            0,
            34,
            0,
            66
        );

    tg.addColorStop(
        0,
        '#fff8d0'
    );

    tg.addColorStop(
        0.5,
        '#ffd54a'
    );

    tg.addColorStop(
        1,
        '#c48a10'
    );

    ctx.fillStyle = tg;

    ctx.fillText(
        plinkoTitle,
        200,
        51,
        330
    );

    ctx.shadowBlur = 0;

    ctx.font =
        '700 9px Rajdhani';

    ctx.letterSpacing =
        '5px';

    ctx.fillStyle =
        '#d9c48a';

    ctx.fillText(
        '★ LUCKY DROP ★',
        200,
        75
    );

    ctx.letterSpacing = '0px';

    rr(
        322,
        36,
        44,
        18,
        9
    );

    ctx.fillStyle =
        'rgba(0,0,0,.5)';

    ctx.fill();

    ctx.strokeStyle =
        'rgba(255,92,122,.6)';

    ctx.lineWidth = 1;

    ctx.stroke();

    ctx.beginPath();

    ctx.arc(
        332,
        45,
        3,
        0,
        Math.PI * 2
    );

    ctx.fillStyle =
        `rgba(
            255,
            92,
            122,
            ${0.55 + 0.45 * Math.sin(t / 250)}
        )`;

    ctx.fill();

    ctx.font =
        '700 9px Rajdhani';

    ctx.letterSpacing =
        '1px';

    ctx.fillStyle =
        '#ffd0d8';

    ctx.textAlign = 'left';

    ctx.fillText(
        'LIVE',
        340,
        46
    );

    ctx.letterSpacing = '0px';

    ctx.textAlign = 'center';
}


// ========================================================
// BOARD
// ========================================================

function drawBoard(){

    rr(
        BX,
        BY,
        BW,
        BH,
        10
    );

    const g =
        ctx.createLinearGradient(
            0,
            BY,
            0,
            BOTTOM
        );

    g.addColorStop(
        0,
        '#1c0f3e'
    );

    g.addColorStop(
        1,
        '#06031a'
    );

    ctx.fillStyle = g;

    ctx.fill();

    const sp =
        ctx.createRadialGradient(
            200,
            BY + 40,
            10,
            200,
            BY + 40,
            260
        );

    sp.addColorStop(
        0,
        'rgba(190,140,255,.16)'
    );

    sp.addColorStop(
        1,
        'rgba(190,140,255,0)'
    );

    rr(
        BX,
        BY,
        BW,
        BH,
        10
    );

    ctx.fillStyle = sp;

    ctx.fill();

    rr(
        BX,
        BY,
        BW,
        BH,
        10
    );

    ctx.lineWidth = 1.5;

    ctx.strokeStyle =
        'rgba(255,213,74,.5)';

    ctx.stroke();
}


// ========================================================
// SLOTS
// ========================================================

function drawSlots(){

    const h =
        BOTTOM - DIVIDER_TOP;

    for(
        let i = 0;
        i < NUM_SLOTS;
        i++
    ){

        const x =
            BX + i * SW;

        const s =
            slots[i].data;

        const f =
            s.flash;

        ctx.globalAlpha =
            0.16 + f * 0.4;

        ctx.fillStyle =
            s.color;

        ctx.fillRect(
            x + 2,
            DIVIDER_TOP,
            SW - 4,
            h
        );

        ctx.globalAlpha = 1;

        const shade =
            ctx.createLinearGradient(
                0,
                DIVIDER_TOP,
                0,
                BOTTOM
            );

        shade.addColorStop(
            0,
            'rgba(5,3,15,0)'
        );

        shade.addColorStop(
            1,
            'rgba(5,3,15,.75)'
        );

        ctx.fillStyle = shade;

        ctx.fillRect(
            x + 2,
            DIVIDER_TOP,
            SW - 4,
            h
        );

        ctx.shadowColor =
            s.color;

        ctx.shadowBlur =
            6 + f * 10;

        ctx.fillStyle =
            s.color;

        ctx.fillRect(
            x + 3,
            DIVIDER_TOP,
            SW - 6,
            2
        );

        ctx.textAlign = 'center';

        ctx.textBaseline =
            'middle';

        ctx.font =
            '700 '+(String(s.multiplier).length>5?'18':'25')+'px Teko';

        ctx.fillStyle =
            f > 0
            ? '#fff'
            : s.color;

        ctx.fillText(
            s.multiplier,
            x + SW / 2,
            DIVIDER_TOP + h / 2 + 4
        );

        ctx.shadowBlur = 0;
    }
}


// ========================================================
// DIVIDERS
// ========================================================

function drawDividers(){

    for(
        const d of dividers
    ){

        const x =
            d.position.x;

        ctx.fillStyle =
            goldGrad(
                x - 2,
                DIVIDER_TOP,
                x + 2,
                BOTTOM
            );

        ctx.fillRect(
            x - 1.5,
            DIVIDER_TOP,
            3,
            BOTTOM - DIVIDER_TOP
        );

        ctx.beginPath();

        ctx.arc(
            x,
            DIVIDER_TOP,
            3.5,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            '#ffe38a';

        ctx.fill();
    }
}


// ========================================================
// PEGS
// ========================================================

function drawPegs(){

    for(
        const p of pegs
    ){

        const {
            x,
            y
        } = p.position;

        const glow =
            ctx.createRadialGradient(
                x,
                y,
                0,
                x,
                y,
                PEG_R + 6
            );

        glow.addColorStop(
            0,
            'rgba(255,213,74,.35)'
        );

        glow.addColorStop(
            1,
            'rgba(255,213,74,0)'
        );

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            PEG_R + 6,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            glow;

        ctx.fill();

        const pg =
            ctx.createRadialGradient(
                x - 1.5,
                y - 1.5,
                0.5,
                x,
                y,
                PEG_R
            );

        pg.addColorStop(
            0,
            '#ffffff'
        );

        pg.addColorStop(
            0.4,
            '#ffe38a'
        );

        pg.addColorStop(
            1,
            '#a8740a'
        );

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            PEG_R,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            pg;

        ctx.fill();
    }
}


// ========================================================
// COINS
// ========================================================

function drawCoins(){

    for(
        const c of coins
    ){

        const {
            x,
            y
        } = c.position;

        const glow =
            ctx.createRadialGradient(
                x,
                y,
                2,
                x,
                y,
                COIN_R + 8
            );

        glow.addColorStop(
            0,
            'rgba(255,213,74,.5)'
        );

        glow.addColorStop(
            1,
            'rgba(255,213,74,0)'
        );

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            COIN_R + 8,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            glow;

        ctx.fill();

        const cg =
            ctx.createRadialGradient(
                x - 3,
                y - 3,
                1,
                x,
                y,
                COIN_R
            );

        cg.addColorStop(
            0,
            '#fff8d0'
        );

        cg.addColorStop(
            0.45,
            '#ffd54a'
        );

        cg.addColorStop(
            1,
            '#a8740a'
        );

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            COIN_R,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            cg;

        ctx.fill();

        ctx.lineWidth = 1.2;

        ctx.strokeStyle =
            '#fff2a8';

        ctx.stroke();

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            COIN_R - 3.5,
            0,
            Math.PI * 2
        );

        ctx.lineWidth = 1;

        ctx.strokeStyle =
            'rgba(120,80,0,.6)';

        ctx.stroke();
    }
}


// ========================================================
// GLASS
// ========================================================

function drawGlass(){

    ctx.beginPath();

    ctx.moveTo(
        BX + 4,
        BY + 2
    );

    ctx.lineTo(
        BX + 130,
        BY + 2
    );

    ctx.lineTo(
        BX + 4,
        BY + 210
    );

    ctx.closePath();

    ctx.fillStyle =
        'rgba(255,255,255,.035)';

    ctx.fill();
}


// ========================================================
// RENDER
// ========================================================


let plinkoTitle='PLINKO DROP',plinkoHue=0; // 0.64: Widgets → Plinko → Apariencia
const widget=document.getElementById('widget'),popup=document.getElementById('popup');
const PREVIEW=new URLSearchParams(location.search).get('preview')==='1';
document.getElementById('pu').style.fontFamily="'Rajdhani','Segoe UI','Segoe UI Symbol','Cambria Math','Segoe UI Historic','Segoe UI Emoji',sans-serif";
let winFlash=0,frameId=null,timerId=null,active=null,mode='',session='',context='',motion=true,currentPlinkoPolicy=null,displayedPolicy='';
function applyPlinkoPolicy(policy){
  const prizes=policy?.prizes;if(!Array.isArray(prizes)||prizes.length!==5||!prizes.every(n=>Number.isSafeInteger(n)&&n>=0))return;
  const signature=JSON.stringify([policy.id,policy.stake,prizes]);if(signature===displayedPolicy)return;displayedPolicy=signature;
  const legacy=policy.id==='plinko-demo-v1'&&policy.stake===15&&prizes.every((n,i)=>n===[150,30,7,30,150][i]);
  for(let i=0;i<5;i++)slots[i].data.multiplier=legacy?MULTIPLIERS[i]:new Intl.NumberFormat('es-HN',{notation:'compact',maximumFractionDigits:1}).format(prizes[i]);
  widget.dataset.policy=String(policy.id||'');widget.dataset.slotPrizes=JSON.stringify(prizes);
}
const visualQueue=[],seen=new Set();
function paint(now=0){
  ctx.clearRect(0,0,W,H);drawCabinet(now);drawHeader(now);drawBoard();drawSlots();drawDividers();drawPegs();drawCoins();drawGlass();
  widget.dataset.frames=String(Number(widget.dataset.frames||0)+1);
}
function reset(){
  cancelAnimationFrame(frameId);clearTimeout(timerId);frameId=null;timerId=null;active=null;visualQueue.length=0;coins.length=0;
  for(const slot of slots)slot.data.flash=0;winFlash=0;popup.classList.remove('show');applyPlinkoPolicy(currentPlinkoPolicy);
  widget.classList.toggle('show',PREVIEW&&['simulator','tiktok'].includes(mode));widget.dataset.active='false';paint();
}
function showPrize(result){
  slots[result.slot].data.flash=1;winFlash=1.2;paint();
  document.getElementById('pu').textContent=result.name;
  document.getElementById('pm').textContent=slots[result.slot].data.multiplier;
  document.getElementById('points').textContent='Premio: '+result.prize.toLocaleString('es-HN')+' puntos';
  popup.style.setProperty('--c',SLOT_COLORS[result.slot]);popup.classList.add('show');
  widget.dataset.landedSlot=String(result.slot);widget.dataset.prize=String(result.prize);
  timerId=setTimeout(()=>{
    popup.classList.remove('show');coins.length=0;slots[result.slot].data.flash=0;winFlash=0;active=null;widget.dataset.active='false';
    if(visualQueue.length)startNext();else{applyPlinkoPolicy(currentPlinkoPolicy);widget.classList.toggle('show',PREVIEW&&['simulator','tiktok'].includes(mode));paint();}
  },2200);
}
function startNext(){
  if(active||!visualQueue.length||document.hidden)return;
  active=visualQueue.shift();const result=active,target=BX+result.slot*SW+SW/2;
  applyPlinkoPolicy(result.policySnapshot||{id:'plinko-demo-v1',stake:15,prizes:[150,30,7,30,150]});
  const coin={position:{x:W/2,y:BY+16}};coins.push(coin);
  widget.classList.add('show');widget.dataset.active='true';widget.dataset.commandId=result.commandId;
  const started=performance.now(),duration=motion?3500:1;
  function frame(now){
    if(active!==result)return;
    const p=Math.min(1,Math.max(0,(now-started)/duration)),horizontal=Math.min(1,p/.82),ease=horizontal*horizontal*(3-2*horizontal);
    coin.position.x=W/2+(target-W/2)*ease+Math.sin(p*Math.PI*20)*Math.max(0,1-horizontal)*12;
    coin.position.y=BY+16+(DIVIDER_TOP+30-(BY+16))*p;paint(now);
    if(p<1)frameId=requestAnimationFrame(frame);
    else{coin.position.x=target;widget.dataset.coinX=String(target);widget.dataset.coinY=String(coin.position.y);showPrize(result);}
  }
  frameId=requestAnimationFrame(frame);
}
window.streamnestSubscribe(state=>{
  mode=state.mode;session=state.session;motion=state.config.motion;currentPlinkoPolicy=state.gamePolicy?.plinko||{id:'plinko-demo-v1',stake:15,prizes:[150,30,7,30,150]};
  const look=state.gameAppearance?.plinko;let restyled=false;if(look&&(look.title!==plinkoTitle||look.hue!==plinkoHue)){plinkoTitle=look.title;plinkoHue=look.hue;canvas.style.filter=plinkoHue?'hue-rotate('+plinkoHue+'deg)':'';restyled=true;}
  if(!active){const before=displayedPolicy;applyPlinkoPolicy(currentPlinkoPolicy);if(displayedPolicy!==before||restyled)paint();}
  const next=JSON.stringify([mode,session]);if(context!==next){context=next;seen.clear();reset();}
},connected=>{if(!connected)reset();},()=>{},result=>{
  if(!['simulator','tiktok'].includes(mode)||result.source!==mode||result.session!==session||result.game!=='plinko')return;
  if(!Number.isInteger(result.slot)||result.slot<0||result.slot>=5)return;
  const key=JSON.stringify([result.source,result.commandId]);if(seen.has(key))return;seen.add(key);if(seen.size>1000)seen.delete(seen.values().next().value);
  if(visualQueue.length>=5){widget.dataset.dropped=String(Number(widget.dataset.dropped||0)+1);return;}
  visualQueue.push(result);startNext();
});
addEventListener('pagehide',reset,{once:true});document.addEventListener('visibilitychange',reset);

