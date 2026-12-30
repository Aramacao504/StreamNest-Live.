'use strict';
let runtimeConfig = {}, connectionReady = false, currentItem = null;
const queueStats = {
  agrupados: 0,
  limitados: 0,
  descartados: 0
}, scoreTimes = new Map(), audioCache = new Map(), normalizedItems = new WeakSet();
let shownAt = 0;let queueGapTimer=null;
const audioStatus = {
  state: "idle",
  tipo: null,
  detail: ""
};
function notifyAudio(state, tipo, detail = "") {
  Object.assign(audioStatus, {
    state,
    tipo,
    detail
  });
  window.dispatchEvent(new CustomEvent("streamnest:audio", {
    detail: {
      ...audioStatus
    }
  }));
  const note = document.getElementById("streamnestAudioStatus");
  if (note) note.textContent = detail || (state === "playing" ? "Sonido reproducido · " + tipo : "");
  if (state === "blocked" || state === "error") console.warn("STREAMNEST audio: " + detail);
}
function renewVisibleTimer(item, delay = item.duracion) {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    notificacion.classList.remove("visible");
    queueGapTimer=setTimeout(mostrarSiguiente, PAUSA_ENTRE_AVISOS);
  }, delay);
}
const priorities = {
  error: 4,
  ayuda: 4,
  aviso: 3,
  cooldown: 2,
  info: 2,
  puntos: 1
};
const normalizarNombre = value => String(value ?? '').normalize('NFKC');
function reportQueue() {
  const text = 'Cola: ' + cola.length + ' · agrupados: ' + queueStats.agrupados + ' · limitados: ' + queueStats.limitados + ' · descartados: ' + queueStats.descartados;
  const el = document.getElementById('streamnestQueueStats');
  if (el) el.textContent = text;
  window.dispatchEvent(new CustomEvent('streamnest:queue', {
    detail: {
      ...queueStats,
      pendientes: cola.length
    }
  }));
}
function durationFor(item) {
  const requested = Number(item.duracion), base = item.tipo === 'ayuda' ? DURACION_AYUDA : item.tipo === 'puntos' ? DURACION_PUNTOS : DURACION_AVISO;
  if (runtimeConfig.duracionAdaptativa === false) return Math.min(20000, Math.max(2000, requested || base));
  const count = Array.from([item.usuario, item.titulo, item.mensaje, ...item.lineas || []].filter(Boolean).join(' ')).length, min = Number(runtimeConfig.duracionMinima) || 5000, max = Math.max(min, Number(runtimeConfig.duracionMaxima) || 20000);
  return Math.min(max, Math.max(min, Number.isFinite(requested) && requested > 0 ? requested : base, 1800 + count * 45));
}
function encolar(item) {
  item = {
    ...item,
    usuario: normalizarNombre(item.usuario)
  };
  normalizedItems.add(item);
  item.duracion = durationFor(item);
  item.clave = JSON.stringify([item.tipo, item.usuario, item.titulo, item.mensaje, item.puntos, item.lineas]);
  if (item.tipo === 'puntos') {
    const key = item.usuario.toLocaleLowerCase(), pending = cola.find(x => x.tipo === 'puntos' && x.usuario.toLocaleLowerCase() === key);
    if (pending) {
      Object.assign(pending, item);
      queueStats.agrupados++;
      reportQueue();
      return;
    }
    if (currentItem?.tipo === 'puntos' && currentItem.usuario.toLocaleLowerCase() === key && notificacion.classList.contains('visible')) {
      const changed = Number(currentItem.puntos) !== Number(item.puntos);
      currentItem.puntos = item.puntos;
      puntos.textContent = Number(item.puntos).toLocaleString('en-US');
      if (changed) {
        const ceiling = Math.max(currentItem.duracion, Math.min(20000, Number(runtimeConfig.duracionMaxima) || 20000)), remaining = Math.max(0, ceiling - (performance.now() - shownAt));
        currentItem.duracion = item.duracion;
        renewVisibleTimer(currentItem, Math.min(item.duracion, remaining));
      }
      queueStats.agrupados++;
      reportQueue();
      return;
    }
    const now = Date.now(), last = scoreTimes.get(key);
    if (last !== undefined && now - last < (Number(runtimeConfig.scoreIntervalo) || 10000)) {
      queueStats.limitados++;
      reportQueue();
      return;
    }
    scoreTimes.delete(key);
    scoreTimes.set(key, now);
    while (scoreTimes.size) {
      const first = scoreTimes.keys().next().value;
      if (scoreTimes.size <= 2000 && now - scoreTimes.get(first) <= 60000) break;
      scoreTimes.delete(first);
    }
  }
  if (cola.some(x => x.clave === item.clave)) {
    queueStats.agrupados++;
    reportQueue();
    return;
  }
  const max = Number(runtimeConfig.maxCola) || 24;
  if (cola.length >= max) {
    const priority = priorities[item.tipo] || 1;
    let victim = -1;
    for (let i = 0; i < cola.length; i++) if ((priorities[cola[i].tipo] || 1) < priority && (victim < 0 || (priorities[cola[i].tipo] || 1) < (priorities[cola[victim].tipo] || 1))) victim = i;
    if (victim >= 0) {
      cola.splice(victim, 1);
      queueStats.descartados++;
    } else if (!(priority >= 4 && cola.length < 64)) {
      queueStats.descartados++;
      reportQueue();
      console.warn('STREAMNEST: cola llena; se conservan los avisos de mayor prioridad.');
      return;
    }
  }
  cola.push(item);
  reportQueue();
  if (!mostrando) mostrarSiguiente();
}
function mostrarSiguiente() {
  if (!cola.length) {
    mostrando = false;
    currentItem = null;
    return;
  }
  let index = 0;
  for (let i = 1; i < cola.length; i++) if ((priorities[cola[i].tipo] || 1) > (priorities[cola[index].tipo] || 1)) index = i;
  const item = cola.splice(index, 1)[0];
  currentItem = item;
  mostrando = true;
  reportQueue();
  shownAt = performance.now();
  dibujar(item);
  renewVisibleTimer(item);
}
function playTypeSound(type) {
  const suffix = type[0].toUpperCase() + type.slice(1), src = runtimeConfig['sonido' + suffix];
  if (!src) {
    notifyAudio('empty', type, 'No hay sonido configurado para ' + type + '.');
    return Promise.resolve(false);
  }
  for (const audio of audioCache.values()) {
    audio.pause();
    audio.currentTime = 0;
  }
  let audio = audioCache.get(type);
  if (!audio || audio.getAttribute('src') !== src) {
    audio = new Audio(src);
    audio.preload = 'none';
    audioCache.set(type, audio);
  }
  audio.volume = Math.max(0, Math.min(1, (Number(runtimeConfig['volumen' + suffix]) || 0) / 100));
  return Promise.resolve().then(() => audio.play()).then(() => {
    notifyAudio('playing', type);
    return true;
  }).catch(error => {
    const blocked = error?.name === 'NotAllowedError', detail = blocked ? 'El navegador bloqueó el sonido. Habilita el audio en la fuente y usa Probar sonido local.' : 'No se pudo reproducir el sonido. Revisa el archivo y el formato.';
    const note = document.getElementById('panelNota');
    if (note) note.textContent = detail;
    notifyAudio(blocked ? 'blocked' : 'error', type, detail);
    return false;
  });
}
let connectionStarted=false,stopLocal=null,liveContext='',streamnestLiveState=null;
function resetNotifications(){clearTimeout(temporizador);clearTimeout(queueGapTimer);cola.length=0;mostrando=false;currentItem=null;scoreTimes.clear();notificacion.classList.remove('visible');reportQueue();}
function connectStatus(text,ready=false){connectionReady=ready;const el=document.getElementById('panelEstado');if(el)el.textContent='StreamNest: '+text;}
function conectar(){if(!window.streamnestSubscribe){connectStatus('abre el enlace local de StreamNest para recibir avisos');return;}stopLocal=window.streamnestSubscribe(state=>{streamnestLiveState=state;const next=JSON.stringify([state.mode,state.session]);if(liveContext&&liveContext!==next)resetNotifications();liveContext=next;if(window.StreamNestLocalView)window.StreamNestLocalView.refresh(state.notificationRevision);},connected=>{connectStatus(connected?'conectado a la aplicación':'reconectando',connected);if(!connected)resetNotifications();},()=>{},()=>{},()=>{},message=>{if(!message?.payload)return;recibirPayload(message.payload);});}
window.StreamNestRuntime={configure(config){runtimeConfig={...config};DURACION_PUNTOS=Number(config.duracion)||5000;DURACION_AVISO=DURACION_PUNTOS;},start(){if(!connectionStarted){connectionStarted=true;conectar();}},stats:queueStats,audioStatus,normalizarNombre,durationFor,playSound:playTypeSound,clear:resetNotifications};
addEventListener('pagehide',()=>{stopLocal?.();clearTimeout(temporizador);audioCache.forEach(audio=>audio.pause());},{once:true});
const notificacion = document.getElementById("notificacion");
const titulo = document.getElementById("titulo");
const usuario = document.getElementById("usuario");
const puntos = document.getElementById("puntos");
const bloquePuntos = document.getElementById("bloquePuntos");
const bloqueAviso = document.getElementById("bloqueAviso");
const avisoUsuario = document.getElementById("avisoUsuario");
const avisoTexto = document.getElementById("avisoTexto");
const avisoLineas = document.getElementById("avisoLineas");
let DURACION_PUNTOS = 5000;
let DURACION_AVISO = 5000;
const DURACION_AYUDA = 9000;
const PAUSA_ENTRE_AVISOS = 450;
const TIPOS = {
  puntos: {
    tema: "",
    icono: "moneda"
  },
  cooldown: {
    tema: "t-cooldown",
    icono: "reloj"
  },
  aviso: {
    tema: "",
    icono: "alerta"
  },
  error: {
    tema: "t-error",
    icono: "alerta"
  },
  info: {
    tema: "t-info",
    icono: "info"
  },
  ayuda: {
    tema: "t-info",
    icono: "ayuda"
  }
};
(function () {
  const e = parseFloat(new URLSearchParams(window.location.search).get("escala"));
  if (Number.isFinite(e)) {
    document.documentElement.style.setProperty("--escala", String(Math.min(Math.max(e, 0.5), 4)));
  }
})();
let temporizador = null;
let mostrando = false;
const cola = [];
function dibujar(item) {
  if (!normalizedItems.has(item)) item = {
    ...item,
    usuario: normalizarNombre(item.usuario)
  };
  const tipo = TIPOS[item.tipo] || TIPOS.info;
  notificacion.classList.remove("visible", "t-cooldown", "t-error", "t-info");
  if (tipo.tema) notificacion.classList.add(tipo.tema);
  notificacion.setAttribute("data-icono", tipo.icono);
  if (item.tipo === "puntos") {
    titulo.textContent = "¡Tus puntos!";
    usuario.textContent = item.usuario;
    puntos.textContent = Number(item.puntos).toLocaleString("en-US");
    bloquePuntos.style.display = "";
    bloqueAviso.style.display = "none";
    avisoLineas.style.display = "none";
  } else {
    titulo.textContent = item.titulo || "";
    titulo.style.display = item.titulo ? "" : "none";
    avisoUsuario.textContent = item.usuario ? item.usuario : "";
    avisoTexto.textContent = item.mensaje || "";
    bloqueAviso.style.display = item.usuario || item.mensaje ? "" : "none";
    bloquePuntos.style.display = "none";
    avisoLineas.textContent = "";
    if (item.lineas && item.lineas.length) {
      item.lineas.forEach(texto => {
        const li = document.createElement("li");
        texto = String(texto);
        if (texto.charAt(0) === "!") {
          const corte = texto.indexOf(" ");
          const cmd = document.createElement("span");
          cmd.className = "cmd";
          cmd.textContent = corte === -1 ? texto : texto.slice(0, corte);
          li.appendChild(cmd);
          if (corte !== -1) li.appendChild(document.createTextNode(texto.slice(corte + 1)));
        } else {
          li.textContent = texto;
        }
        avisoLineas.appendChild(li);
      });
      avisoLineas.style.display = "";
    } else {
      avisoLineas.style.display = "none";
    }
  }
  if (item.tipo === "puntos") titulo.style.display = "";
  window.StreamNestView?.onDraw(item);
  playTypeSound(item.tipo);
  void notificacion.offsetWidth;
  notificacion.classList.add("visible");
}
function mostrarAlerta(nombre, cantidad, duracion = DURACION_PUNTOS) {
  encolar({
    tipo: "puntos",
    usuario: String(nombre ?? ""),
    puntos: Number(cantidad) || 0,
    duracion: duracion
  });
}
function mostrarAviso(p) {
  const tipo = TIPOS[p.tipo] ? p.tipo : "info";
  let duracion = Number(p.duracion);
  if (!Number.isFinite(duracion) || duracion <= 0) {
    duracion = tipo === "ayuda" ? DURACION_AYUDA : DURACION_AVISO;
  }
  duracion = Math.min(Math.max(duracion, 2000), 20000);
  encolar({
    tipo: tipo,
    titulo: p.titulo ? String(p.titulo) : "",
    usuario: p.usuario ? String(p.usuario) : "",
    mensaje: p.mensaje ? String(p.mensaje) : "",
    lineas: Array.isArray(p.lineas) ? p.lineas.map(String).slice(0, 10) : [],
    duracion: duracion
  });
}
let ultimoEco = 0;
function recibirPayload(payload) {
  if (payload?.evento === "MostrarPuntos") {
    ultimoEco = Date.now();
    mostrarAlerta(payload.usuario, payload.puntos, payload.duracion);
  } else if (payload?.evento === "Notificacion") {
    ultimoEco = Date.now();
    mostrarAviso(payload);
  }
}
const params = new URLSearchParams(window.location.search);
let pedidoTest = params.has("test") && params.get("test") !== "off";
try {
  if (params.get("test") === "off") localStorage.removeItem("panelTestActivo"); else if (params.has("test")) localStorage.setItem("panelTestActivo", "1"); else if (localStorage.getItem("panelTestActivo") === "1") pedidoTest = true;
} catch (e) {}
const panelTest = document.getElementById("panelTest");
const panelEstado = document.getElementById("panelEstado");
const panelNota = document.getElementById("panelNota");
const soloLocal = document.getElementById("soloLocal");
const ESPERA_ECO_MS = 1500;
if (pedidoTest) panelTest.classList.add("activo");
function estadoPanel(conectado) {
  panelEstado.textContent = conectado ? "● StreamNest conectado" : "● StreamNest desconectado";
  panelEstado.className = "panel-estado " + (conectado ? "ok" : "mal");
}
estadoPanel(false);
const PRUEBAS = {
  puntos: () => [{
    evento: "MostrarPuntos",
    usuario: "StreamNest_Test",
    puntos: 5000
  }],
  cooldown: () => [{
    evento: "Notificacion",
    tipo: "cooldown",
    titulo: "¡Ruleta!",
    usuario: "StreamNest_Test",
    mensaje: "espera 2:45 para girar otra vez"
  }],
  saldo: () => [{
    evento: "Notificacion",
    tipo: "error",
    titulo: "¡Ruleta!",
    usuario: "StreamNest_Test",
    mensaje: "tienes 15 puntos y necesitas 100"
  }],
  aviso: () => [{
    evento: "Notificacion",
    tipo: "aviso",
    titulo: "¡Ruleta!",
    usuario: "StreamNest_Test",
    mensaje: "Este juego utiliza puntos del simulador, sin valor monetario."
  }],
  info: () => [{
    evento: "Notificacion",
    tipo: "info",
    titulo: "¡Ruleta!",
    usuario: "StreamNest_Test",
    mensaje: "escribe !spin. El costo fijo de prueba es 100 puntos."
  }],
  ayuda: () => [{
    evento: "Notificacion",
    tipo: "ayuda",
    titulo: "Comandos",
    usuario: "",
    mensaje: "",
    duracion: 9000,
    lineas: ["!puntos consulta tu saldo", "!spin cuesta 100 puntos del simulador", "!plinko cuesta 15 puntos del simulador", "1 por comentario, 1 por like y 10 por diamante"]
  }],
  nombre: () => [{
    evento: "MostrarPuntos",
    usuario: "ᰔᩚ┋𝐆𝐚𝐥𝐢𝐜𝐢𝐚 😈 con un nombre larguísimo",
    puntos: 1234567
  }, {
    evento: "Notificacion",
    tipo: "cooldown",
    titulo: "¡Plinko!",
    usuario: "ᰔᩚ┋𝐆𝐚𝐥𝐢𝐜𝐢𝐚 😈 con un nombre larguísimo",
    mensaje: "espera 20 s para tirar otra ficha"
  }]
};
PRUEBAS.todos = () => [].concat(PRUEBAS.puntos(), PRUEBAS.cooldown(), PRUEBAS.saldo(), PRUEBAS.aviso(), PRUEBAS.info(), PRUEBAS.ayuda());
function lanzarPruebas(lista){panelNota.textContent='Prueba local: no cambia puntos ni se envía a otras fuentes.';lista.forEach(recibirPayload);}
soloLocal.checked=true;soloLocal.disabled=true;
PRUEBAS.ayuda=()=>[{evento:'Notificacion',tipo:'ayuda',titulo:'Comandos de StreamNest',lineas:(streamnestLiveState?.commands||[]).filter(c=>c.enabled).slice(0,10).map(c=>c.trigger+' · '+c.name+(c.cost?' · '+c.cost+' puntos':''))}];
document.querySelectorAll("#panelTest button").forEach(boton => {
  boton.addEventListener("click", () => {
    const que = boton.getAttribute("data-prueba");
    if (PRUEBAS[que]) lanzarPruebas(PRUEBAS[que]());
  });
});
const queueReadout = document.createElement("div");
queueReadout.id = "streamnestQueueStats";
queueReadout.className = "panel-nota";
panelTest.append(queueReadout);
reportQueue();
const audioReadout = document.createElement("div");
audioReadout.id = "streamnestAudioStatus";
audioReadout.className = "panel-nota";
audioReadout.setAttribute("role", "status");
panelTest.append(audioReadout);
const soundButton = document.createElement("button");
soundButton.textContent = "Probar sonido local";
soundButton.onclick = () => {
  const type = Object.keys(priorities).find(type => runtimeConfig["sonido" + type[0].toUpperCase() + type.slice(1)]);
  playTypeSound(type || "puntos");
};
panelTest.append(soundButton);

