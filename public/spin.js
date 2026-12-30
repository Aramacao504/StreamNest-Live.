function clearSpinTimeout(id){clearTimeout(id);spinTimers.delete(id);}
/* La ruleta representa resultados confirmados por el servidor; no calcula premios ni saldos. */
const spinTimers=new Set();
function spinTimeout(fn,delay){const id=setTimeout(()=>{spinTimers.delete(id);fn();},delay);spinTimers.add(id);return id;}



// ========================================================
// CONFIGURACIÓN DE SEGMENTOS
// Las cifras iniciales son la política predeterminada. Las partidas reciben
// la copia de su política ya confirmada por el núcleo de StreamNest.
const PRIZES = [

    0,      // casilla 0  -> SIN PREMIO
    10,
    25,
    50,
    75,
    100,
    0,      // casilla 6  -> SIN PREMIO
    250,
    350,
    500,
    750,
    1000

];


const SCALE_BY_BET = false;

const BASE_BET = 100;


const SLOT_COUNT =
    PRIZES.length;


const SEGMENT_ANGLE =
    360 / SLOT_COUNT;


// Tiempo entre un spin y el siguiente cuando hay cola (ms)

const QUEUE_GAP = 3200;


// ========================================================
// ELEMENTOS
// ========================================================

const widget =
    document.getElementById(
        'widget'
    );


const wheel =
    document.getElementById(
        'wheel'
    );


const labels =
    document.getElementById(
        'labels'
    );


const bulbs =
    document.getElementById(
        'bulbs'
    );


const winWedge =
    document.getElementById(
        'winWedge'
    );


const popup =
    document.getElementById(
        'popup'
    );


const popupUser =
    document.getElementById(
        'popupUser'
    );


const popupPrize =
    document.getElementById(
        'popupPrize'
    );


const popupInfo =
    document.getElementById(
        'popupInfo'
    );


// ========================================================
// FOCOS DEL MARCO
// ========================================================

const BULB_COUNT = 24;

const BULB_RADIUS = 181;


for(
    let i = 0;
    i < BULB_COUNT;
    i++
){

    const bulb =
        document.createElement(
            'div'
        );


    bulb.className =
        'bulb';


    const a =
        i *
        (360 / BULB_COUNT) *
        Math.PI /
        180;


    bulb.style.transform =

        `translate(
            ${Math.sin(a) * BULB_RADIUS}px,
            ${-Math.cos(a) * BULB_RADIUS}px
        )`;


    bulbs.appendChild(
        bulb
    );

}


// ========================================================
// CREAR NÚMEROS
//
// Cada número queda en el centro de su segmento y rotado
// en dirección radial (se lee del centro hacia afuera).
// ========================================================

const labelEls = [];


for(
    let i = 0;
    i < SLOT_COUNT;
    i++
){

    const label =
        document.createElement(
            'div'
        );


    label.className =
        'label';


    label.textContent =
        PRIZES[i];


    const angle =
        i * SEGMENT_ANGLE
        + SEGMENT_ANGLE / 2;


    const radius = 122;


    const radians =
        angle *
        Math.PI /
        180;


    const x =
        Math.sin(radians) *
        radius;


    const y =
        -Math.cos(radians) *
        radius;


    label.style.transform =

        `translate(
            ${x}px,
            ${y}px
        )
        rotate(
            ${angle - 90}deg
        )`;


    labels.appendChild(
        label
    );


    labelEls.push(
        label
    );

}


// ========================================================
// UTILIDADES DE NÚMEROS
// ========================================================

function formatPrize(n){

    n = Number(n) || 0;


    if(n >= 10000){

        const k = n / 1000;

        return (

            Number.isInteger(k)
                ? k
                : k.toFixed(1)

        ) + 'K';
    }


    return String(n);
}


function labelSize(text){

    if(text.length <= 3) return 28;

    if(text.length === 4) return 26;

    return 22;
}


function setLabels(values){

    for(
        let i = 0;
        i < SLOT_COUNT;
        i++
    ){

        const text =
            formatPrize(values[i]);


        labelEls[i].textContent =
            text;


        labelEls[i].style.setProperty(
            '--fs',
            labelSize(text) + 'px'
        );

        labelEls[i].classList.remove(
            'win'
        );

    }

}


// Acepta un arreglo o un texto "5,10,25,..." con 12 valores

function parsePrizes(raw){

    if(
        raw === undefined ||
        raw === null ||
        raw === ''
    ){
        return null;
    }


    let arr = raw;


    if(typeof raw === 'string'){

        try{

            arr = JSON.parse(raw);

        }
        catch(error){

            arr = raw.split(',');

        }

    }


    if(
        !Array.isArray(arr) ||
        arr.length !== SLOT_COUNT
    ){
        return null;
    }


    arr = arr.map(Number);


    return arr.every(Number.isFinite)
        ? arr
        : null;
}


setLabels(PRIZES);


// ========================================================
// SONIDO
//
// Todo se genera con Web Audio (no hay archivos de audio):
//  - "whoosh" al arrancar el giro
//  - un "tic" cada vez que una casilla pasa por el puntero
//    (se sincroniza con la rueda real, así baja de ritmo
//    cuando la rueda frena)
//  - sonido al terminar: fanfarria si ganó, tono suave si
//    recuperó menos de lo apostado, y descendente si no ganó
//
// En OBS: en las propiedades de la fuente de navegador
// marca "Controlar audio mediante OBS" para que el sonido
// salga en el mezclador y se escuche en el stream.
// ========================================================

// 0.64: controlled from Widgets → Spin → Apariencia (off by default, as before).
let SOUND_ENABLED = false;

let MASTER_VOLUME = 0.6;


let audioCtx = null;

let master = null;


function ensureAudio(){

    if(!SOUND_ENABLED) return null;


    try{

        if(!audioCtx){

            const AC =
                window.AudioContext ||
                window.webkitAudioContext;


            if(!AC) return null;


            audioCtx = new AC();


            master =
                audioCtx.createGain();

            master.gain.value =
                MASTER_VOLUME;

            master.connect(
                audioCtx.destination
            );

        }


        if(audioCtx.state === 'suspended'){

            audioCtx.resume();

        }

    }
    catch(error){

        console.warn(
            '[Spin] Audio no disponible:',
            error
        );

        return null;
    }


    return audioCtx;
}


// Si abres el widget en un navegador normal (no OBS),
// el primer clic activa el audio.

['pointerdown','keydown'].forEach(
    ev => window.addEventListener(
        ev,
        ensureAudio,
        { once:true }
    )
);


function tone(
    freq,
    start,
    dur,
    type,
    vol,
    slideTo
){

    if(!audioCtx || !master) return;


    const t0 =
        audioCtx.currentTime + start;


    const osc =
        audioCtx.createOscillator();

    const g =
        audioCtx.createGain();


    osc.type = type;

    osc.frequency.setValueAtTime(
        freq,
        t0
    );


    if(slideTo){

        osc.frequency.exponentialRampToValueAtTime(
            slideTo,
            t0 + dur
        );

    }


    g.gain.setValueAtTime(
        0.0001,
        t0
    );

    g.gain.exponentialRampToValueAtTime(
        vol,
        t0 + 0.008
    );

    g.gain.exponentialRampToValueAtTime(
        0.0001,
        t0 + dur
    );


    osc.connect(g);

    g.connect(master);


    osc.start(t0);

    osc.stop(t0 + dur + 0.02);
}


function playTick(vol){

    tone(1500, 0, 0.04, 'triangle', vol, 700);

    tone(320, 0, 0.05, 'sine', vol * 0.6, 160);
}


function playWhoosh(){

    if(!audioCtx || !master) return;


    const len =
        Math.floor(
            audioCtx.sampleRate * 0.7
        );


    const buffer =
        audioCtx.createBuffer(
            1,
            len,
            audioCtx.sampleRate
        );


    const data =
        buffer.getChannelData(0);


    for(
        let i = 0;
        i < len;
        i++
    ){

        data[i] =
            Math.random() * 2 - 1;

    }


    const src =
        audioCtx.createBufferSource();

    src.buffer = buffer;


    const filter =
        audioCtx.createBiquadFilter();

    filter.type = 'bandpass';

    filter.Q.value = 1.2;


    const g =
        audioCtx.createGain();


    const t =
        audioCtx.currentTime;


    filter.frequency.setValueAtTime(
        250,
        t
    );

    filter.frequency.exponentialRampToValueAtTime(
        2200,
        t + 0.6
    );


    g.gain.setValueAtTime(
        0.0001,
        t
    );

    g.gain.exponentialRampToValueAtTime(
        0.35,
        t + 0.15
    );

    g.gain.exponentialRampToValueAtTime(
        0.0001,
        t + 0.7
    );


    src.connect(filter);

    filter.connect(g);

    g.connect(master);


    src.start(t);
}


function playResultSound(
    prize,
    bet
){

    if(!ensureAudio()) return;


    // Sin premio: tres notas descendentes
    if(prize <= 0){

        tone(392, 0,    0.30, 'triangle', 0.25);
        tone(330, 0.20, 0.30, 'triangle', 0.25);
        tone(262, 0.40, 0.60, 'triangle', 0.25);

        return;
    }


    // Recuperó menos de lo apostado: dos notas suaves
    if(
        bet > 0 &&
        prize < bet
    ){

        tone(392, 0,    0.30, 'triangle', 0.25);
        tone(294, 0.20, 0.55, 'triangle', 0.25);

        return;
    }


    // Ganó (o recuperó): fanfarria
    tone(523,  0,    0.25, 'triangle', 0.30);
    tone(659,  0.11, 0.25, 'triangle', 0.30);
    tone(784,  0.22, 0.25, 'triangle', 0.30);

    tone(1047, 0.34, 0.80, 'triangle', 0.28);
    tone(1319, 0.34, 0.80, 'sine',     0.18);
    tone(1568, 0.34, 0.80, 'sine',     0.16);

    tone(2093, 0.50, 0.30, 'sine', 0.10);
    tone(2637, 0.60, 0.30, 'sine', 0.08);
}


// --------------------------------------------------------
// Ticks sincronizados con la rueda
// --------------------------------------------------------

let tickRAF = null;

let lastAngle = null;

let accumAngle = 0;

let lastBoundary = 0;


function wheelAngle(){

    const t =
        getComputedStyle(wheel).transform;


    if(!t || t === 'none') return 0;


    const m =
        t.match(/matrix\(([^)]+)\)/);


    if(!m) return 0;


    const v =
        m[1].split(',').map(Number);


    return Math.atan2(v[1], v[0]) * 180 / Math.PI;
}


function tickLoop(){

    const a =
        wheelAngle();


    if(lastAngle !== null){

        let d =
            a - lastAngle;


        if(d > 180)  d -= 360;

        if(d < -180) d += 360;


        accumAngle += d;


        const boundary =
            Math.floor(
                accumAngle / SEGMENT_ANGLE
            );


        const crossings =
            boundary - lastBoundary;


        if(crossings > 0){

            // Más fuerte cuando la rueda va lenta
            const speed =
                Math.abs(d);

            const slow =
                Math.max(0, 1 - speed / 20);

            const vol =
                0.14 + slow * 0.2;


            for(
                let k = 0;
                k < Math.min(crossings, 2);
                k++
            ){

                playTick(vol);

            }

        }


        lastBoundary =
            boundary;

    }


    lastAngle = a;


    tickRAF =
        requestAnimationFrame(
            tickLoop
        );
}


function startSpinSound(){

    if(!ensureAudio()) return;


    playWhoosh();


    lastAngle = null;

    accumAngle = wheelAngle();

    lastBoundary =
        Math.floor(
            accumAngle / SEGMENT_ANGLE
        );


    cancelAnimationFrame(
        tickRAF
    );

    tickRAF =
        requestAnimationFrame(
            tickLoop
        );
}


function stopSpinSound(){

    cancelAnimationFrame(
        tickRAF
    );

    tickRAF = null;
}


// ========================================================
// ESTADO
// ========================================================

let currentRotation = 0;

let popupTimer = null;

let hideTimer = null;

let spinning = false;

let busy = false;

const queue = [];


// ========================================================
// MOSTRAR
// ========================================================

function showWidget(){

    widget.classList.add(
        'show'
    );

    clearSpinTimeout(
        hideTimer
    );
}


// ========================================================
// OCULTAR
// ========================================================

function hideWidget(){

    clearSpinTimeout(
        hideTimer
    );


    hideTimer =

        spinTimeout(
            () => {

                if(!spinning){

                    widget.classList.toggle('show',PREVIEW&&['simulator','tiktok'].includes(liveMode));
                    popup.classList.remove('show');clearWin();setLabels(currentSpinPrizes);

                }

            },
            3500
        );
}


// ========================================================
// RESALTAR CASILLA GANADORA
// ========================================================

function clearWin(){

    winWedge.classList.remove(
        'show'
    );

    labelEls.forEach(
        el => el.classList.remove('win')
    );
}


function showWin(slot){

    winWedge.style.background =

        `conic-gradient(
            from ${slot * SEGMENT_ANGLE}deg,
            rgba(255,255,255,.4) 0deg ${SEGMENT_ANGLE}deg,
            transparent ${SEGMENT_ANGLE}deg 360deg
        )`;


    winWedge.classList.add(
        'show'
    );


    labelEls[slot].classList.add(
        'win'
    );
}


// ========================================================
// RESULTADO
//
// GANÓ = lo que recibe el jugador (el premio).
// NETO = premio - apuesta (lo que realmente ganó o perdió).
// ========================================================

function showResult(
    username,
    prize,
    bet
){

    popupUser.textContent =
        '@' + username;


    popupPrize.textContent =

        prize > 0
            ? 'GANÓ ' + formatPrize(prize)
            : 'SIN PREMIO';


    if(bet > 0){

        const net =
            prize - bet;


        const cls =

            net > 0
                ? 'pos'
                : net < 0
                    ? 'neg'
                    : 'even';


        const sign =
            net > 0 ? '+' : '';


        popupInfo.innerHTML =

            'APUESTA ' +
            formatPrize(bet) +
            ' · NETO <span class="net ' +
            cls +
            '">' +
            sign +
            formatPrize(net) +
            '</span>';

    }
    else{

        popupInfo.textContent = '';

    }


    popup.classList.add(
        'show'
    );


    clearSpinTimeout(
        popupTimer
    );


    popupTimer =

        spinTimeout(
            () => {

                popup.classList.remove(
                    'show'
                );

            },
            3500
        );
}


// ========================================================
// GIRO
//
// spinWheel() ahora pone el spin en una cola. Si llegan
// varios !spin seguidos, se muestran uno tras otro y no se
// pierde ninguno (antes se ignoraban y el jugador ya había
// pagado su apuesta).
// ========================================================

function spinWheel(
    slot,
    username,
    prize,
    bet,
    prizes
){

    if(
        !Number.isInteger(slot) ||
        slot < 0 ||
        slot >= SLOT_COUNT
    ){

        console.error(
            '[Spin] Slot inválido:',
            slot
        );

        return;
    }


    queue.push({

        slot,
        username,
        prize,
        bet,
        prizes: prizes || null

    });


    if(!busy){

        runNext();

    }
}


function runNext(){

    const job =
        queue.shift();


    if(!job){

        busy = false;

        hideWidget();

        return;
    }


    busy = true;

    spinning = true;


    const {
        slot,
        username,
        bet
    } = job;


    // ----------------------------------------------------
    // Números que se muestran en la rueda para esta apuesta
    // ----------------------------------------------------

    let values = job.prizes;


    if(!values){

        values =

            (SCALE_BY_BET && bet > 0)

                ? PRIZES.map(
                    p => Math.round(
                        p * bet / BASE_BET
                    )
                )

                : PRIZES;

    }


    // Premio que se muestra en el popup: el que manda
    // StreamNest; si no hay copia histórica, usa la cifra de esa casilla.

    const prize =

        (
            job.prize !== null &&
            Number.isFinite(job.prize)
        )
            ? job.prize
            : values[slot];


    // El núcleo de StreamNest es la fuente de verdad: el premio ya fue
    // calculado y acreditado allí. Nunca mostrar en la casilla
    // ganadora un valor distinto del premio real.
    if (
        job.prize !== null &&
        Number.isFinite(job.prize) &&
        Number(values[slot]) !== job.prize
    ) {
        console.warn(
            '[Spin] Sincronizando casilla con el premio confirmado de StreamNest:',
            { slot, premioRecibido: job.prize, numeroAnterior: values[slot], apuesta: bet }
        );
        values = values.slice();
        values[slot] = job.prize;
    }


    popup.classList.remove(
        'show'
    );

    clearWin();

    setLabels(values);

    showWidget();

    widget.classList.add(
        'spinning'
    );


    // ----------------------------------------------------
    // Centro exacto del segmento ganador
    // ----------------------------------------------------

    const targetCenter =
        slot * SEGMENT_ANGLE
        + SEGMENT_ANGLE / 2;


    // ----------------------------------------------------
    // Ángulo en el que debe quedar la rueda para que el
    // centro de la casilla ganadora quede bajo el puntero.
    //
    // CORRECCIÓN: antes se sumaba (360 - targetCenter) a la
    // rotación acumulada, y desde el segundo spin la rueda
    // caía en una casilla equivocada. Ahora se calcula lo
    // que falta desde donde quedó la rueda.
    // ----------------------------------------------------

    const desired =
        (360 - targetCenter) % 360;


    const currentMod =
        ((currentRotation % 360) + 360) % 360;


    const delta =
        (desired - currentMod + 360) % 360;


    const targetRotation =

        currentRotation +

        (360 * 7) +

        delta;


    currentRotation =
        targetRotation;


    wheel.style.transform =

        `rotate(
            ${targetRotation}deg
        )`;


    startSpinSound();


    spinTimeout(
        () => {

            spinning = false;

            widget.classList.remove(
                'spinning'
            );


            stopSpinSound();


            showWin(
                slot
            );


            showResult(
                username,
                prize,
                bet
            );


            playResultSound(
                prize,
                bet
            );


            if(queue.length){

                spinTimeout(
                    runNext,
                    QUEUE_GAP
                );

            }
            else{

                busy = false;

                hideWidget();

            }

        },
        5900
    );
}


// ========================================================
// ESTADO Y RESULTADOS DE StreamNest
// ========================================================


const PREVIEW=new URLSearchParams(location.search).get('preview')==='1';
let liveContext='',liveMode='',liveSession='',currentSpinPrizes=PRIZES.slice();
function validSpinPrizes(values){return Array.isArray(values)&&values.length===12&&values.every(n=>Number.isSafeInteger(n)&&n>=0)?values.slice():null;}
popupUser.style.fontFamily="'Rajdhani','Segoe UI','Segoe UI Symbol','Cambria Math','Segoe UI Historic','Segoe UI Emoji',sans-serif";
const seenGames=new Set();
function resetSpin(){
  for(const id of spinTimers)clearSpinTimeout(id);spinTimers.clear();queue.length=0;busy=false;spinning=false;
  stopSpinSound();popup.classList.remove('show');widget.classList.remove('spinning','show');clearWin();
  wheel.style.transition='none';wheel.style.transform='rotate(0deg)';currentRotation=0;void wheel.offsetWidth;wheel.style.transition='';
  setLabels(currentSpinPrizes);
  if(PREVIEW&&['simulator','tiktok'].includes(liveMode))showWidget();
}
// 0.64: keep a custom title on one line inside the 500px widget. Canvas measurement ignores the hidden scale(.92).
function fitSpinTitle(){
  const subtitle=document.querySelector('.subtitle');if(!subtitle)return;
  subtitle.style.whiteSpace='nowrap';subtitle.style.fontSize='';subtitle.style.letterSpacing='';
  const css=getComputedStyle(subtitle),text=subtitle.textContent,chars=[...text].length,measure=document.createElement('canvas').getContext('2d');
  measure.font=css.fontWeight+' 44px '+css.fontFamily;
  const need=measure.measureText(text).width+8*chars,room=500-16-8;
  if(need>room){const ratio=room/need;subtitle.style.fontSize=Math.max(16,Math.floor(44*ratio))+'px';subtitle.style.letterSpacing=Math.max(2,8*ratio).toFixed(1)+'px';}
}
window.streamnestSubscribe(state=>{
  liveMode=state.mode;liveSession=state.session;
  currentSpinPrizes=validSpinPrizes(state.gamePolicy?.spin?.prizes)||PRIZES.slice();
  if(!busy&&!popup.classList.contains('show'))setLabels(currentSpinPrizes);
  const next=JSON.stringify([liveMode,liveSession]);
  if(next!==liveContext){liveContext=next;seenGames.clear();resetSpin();}
  document.body.classList.toggle('no-motion',!state.config.motion);
  const look=state.gameAppearance?.spin;if(look){const subtitle=document.querySelector('.subtitle');if(subtitle&&subtitle.textContent!==look.title){subtitle.textContent=look.title;fitSpinTitle();document.fonts?.ready.then(fitSpinTitle);}widget.style.filter=look.hue?'hue-rotate('+look.hue+'deg)':'';SOUND_ENABLED=look.sound;MASTER_VOLUME=Math.max(0,Math.min(1,look.volume/100));if(master)master.gain.value=MASTER_VOLUME;}
},connected=>{if(!connected)resetSpin();},()=>{},result=>{
  if(!['simulator','tiktok'].includes(liveMode)||result.source!==liveMode||result.session!==liveSession||result.game!=='spin')return;
  const key=JSON.stringify([result.source,result.commandId]);if(seenGames.has(key))return;
  seenGames.add(key);if(seenGames.size>1000)seenGames.delete(seenGames.values().next().value);
  if(queue.length>=5){document.body.dataset.dropped=String(Number(document.body.dataset.dropped||0)+1);return;}
  widget.dataset.commandId=result.commandId;widget.dataset.slot=String(result.slot);widget.dataset.prize=String(result.prize);
  const prizes=validSpinPrizes(result.policySnapshot?.prizes)||PRIZES.slice();
  spinWheel(result.slot,result.name,result.prize,result.stake,prizes);
});
addEventListener('pagehide',resetSpin,{once:true});

