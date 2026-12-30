(() => {
  'use strict';
  const CONFIG_PUBLICADA = null;
  const KEY = 'streamnest-notifications-editor-v1';
  const DEFAULTS = {
    "tema": "halloween",
    "fondo": "#1c1026",
    "borde": "#ff6a00",
    "acento": "#ffa347",
    "texto": "#ffffff",
    "detalle": "#b7ff3c",
    "brillo": "#ff6a00",
    "ancho": 370,
    "alto": 86,
    "radio": 16,
    "tamano": 21,
    "escala": 1,
    "duracion": 5000,
    "posicion": "inferior",
    "animacion": "deslizar",
    "icono": "",
    "mostrarIcono": true,
    "calabaza": true,
    "arana": true,
    "murcielagos": true,
    "movimiento": true,
    "opacidad": 42,
    "fuente": "halloween",
    "pos_calabaza": "fondo-derecha",
    "pos_arana": "superior-derecha",
    "pos_murcielagos": "colgando",
    "telaranas": false,
    "pos_telaranas": "superior-derecha",
    "fantasma": false,
    "pos_fantasma": "composicion",
    "luna": false,
    "pos_luna": "composicion",
    "esqueleto": false,
    "pos_esqueleto": "composicion",
    "gato": false,
    "pos_gato": "composicion",
    "reno": false,
    "pos_reno": "composicion",
    "muneco": false,
    "pos_muneco": "composicion",
    "arbol": false,
    "pos_arbol": "composicion",
    "luces": false,
    "pos_luces": "borde",
    "nevada": false,
    "pos_nevada": "todo",
    "gorro": false,
    "pos_gorro": "composicion",
    "baston": false,
    "pos_baston": "composicion",
    "regalos": false,
    "pos_regalos": "composicion",
    "pino": false,
    "pos_pino": "composicion",
    "muerdago": false,
    "pos_muerdago": "composicion",
    "catrina": false,
    "pos_catrina": "composicion",
    "cempasuchil": false,
    "pos_cempasuchil": "composicion",
    "papel": false,
    "pos_papel": "composicion",
    "velas": false,
    "pos_velas": "composicion",
    "vela": false,
    "pos_vela": "composicion",
    "sombrero": false,
    "pos_sombrero": "composicion",
    "monarcas": false,
    "pos_monarcas": "composicion",
    "pan": false,
    "pos_pan": "composicion",
    "estiloIcono": "halloween",
    "fuenteTitulo": "halloween",
    "fuenteTexto": "moderna",
    "pesoTitulo": "400",
    "pesoTexto": "500",
    "tamanoTexto": 15,
    "degradado1": "#1c1026",
    "degradado2": "#0d0a12",
    "degradado3": "#1f0d05",
    "angulo": 160,
    "paradaMedia": 55,
    "opacidadFondo": 100,
    "luz1": "#ff6a00",
    "luz2": "#7b2cff",
    "intensidad1": 30,
    "intensidad2": 26,
    "versionComposicion": 2,
    "iconoPuntos": "diamante",
    "iconoCooldown": "reloj",
    "iconoAviso": "campana",
    "iconoError": "alerta",
    "iconoInfo": "info",
    "iconoAyuda": "terminal",
    "tamanoSimbolo": 32,
    "trazoSimbolo": 1.35,
    "colorSimbolo": "#c5bfde",
    "colorSimboloTema": true,
    "marcoSimbolo": "ninguno",
    "animacionSimbolo": "ninguna",
    "versionSimbolos": 1,
    "svgPuntos": "",
    "svgCooldown": "",
    "svgAviso": "",
    "svgError": "",
    "svgInfo": "",
    "svgAyuda": "",
    "imagenPuntos": "",
    "imagenCooldown": "",
    "imagenAviso": "",
    "imagenError": "",
    "imagenInfo": "",
    "imagenAyuda": "",
    "tipoIconos": "imagen",
    "tamDecor_calabaza": 100,
    "alphaDecor_calabaza": 100,
    "tamDecor_arana": 100,
    "alphaDecor_arana": 100,
    "tamDecor_murcielagos": 100,
    "alphaDecor_murcielagos": 100,
    "tamDecor_telaranas": 100,
    "alphaDecor_telaranas": 100,
    "tamDecor_fantasma": 100,
    "alphaDecor_fantasma": 100,
    "tamDecor_luna": 100,
    "alphaDecor_luna": 100,
    "tamDecor_esqueleto": 100,
    "alphaDecor_esqueleto": 100,
    "tamDecor_gato": 100,
    "alphaDecor_gato": 100,
    "tamDecor_reno": 100,
    "alphaDecor_reno": 100,
    "tamDecor_muneco": 100,
    "alphaDecor_muneco": 100,
    "tamDecor_arbol": 100,
    "alphaDecor_arbol": 100,
    "tamDecor_luces": 100,
    "alphaDecor_luces": 100,
    "tamDecor_nevada": 100,
    "alphaDecor_nevada": 100,
    "tamDecor_gorro": 100,
    "alphaDecor_gorro": 100,
    "tamDecor_baston": 100,
    "alphaDecor_baston": 100,
    "tamDecor_regalos": 100,
    "alphaDecor_regalos": 100,
    "tamDecor_pino": 100,
    "alphaDecor_pino": 100,
    "tamDecor_muerdago": 100,
    "alphaDecor_muerdago": 100,
    "tamDecor_catrina": 100,
    "alphaDecor_catrina": 100,
    "tamDecor_cempasuchil": 100,
    "alphaDecor_cempasuchil": 100,
    "tamDecor_papel": 100,
    "alphaDecor_papel": 100,
    "tamDecor_velas": 100,
    "alphaDecor_velas": 100,
    "tamDecor_vela": 100,
    "alphaDecor_vela": 100,
    "tamDecor_sombrero": 100,
    "alphaDecor_sombrero": 100,
    "tamDecor_monarcas": 100,
    "alphaDecor_monarcas": 100,
    "tamDecor_pan": 100,
    "alphaDecor_pan": 100,
    "moverX_calabaza": 0,
    "moverY_calabaza": 0,
    "espejoH_calabaza": false,
    "espejoV_calabaza": false,
    "rotacion_calabaza": 0,
    "moverX_arana": 0,
    "moverY_arana": 0,
    "espejoH_arana": false,
    "espejoV_arana": false,
    "rotacion_arana": 0,
    "moverX_murcielagos": 0,
    "moverY_murcielagos": 0,
    "espejoH_murcielagos": false,
    "espejoV_murcielagos": false,
    "rotacion_murcielagos": 0,
    "moverX_telaranas": 0,
    "moverY_telaranas": 0,
    "espejoH_telaranas": false,
    "espejoV_telaranas": false,
    "rotacion_telaranas": 0,
    "moverX_fantasma": 0,
    "moverY_fantasma": 0,
    "espejoH_fantasma": false,
    "espejoV_fantasma": false,
    "rotacion_fantasma": 0,
    "moverX_luna": 0,
    "moverY_luna": 0,
    "espejoH_luna": false,
    "espejoV_luna": false,
    "rotacion_luna": 0,
    "moverX_esqueleto": 0,
    "moverY_esqueleto": 0,
    "espejoH_esqueleto": false,
    "espejoV_esqueleto": false,
    "rotacion_esqueleto": 0,
    "moverX_gato": 0,
    "moverY_gato": 0,
    "espejoH_gato": false,
    "espejoV_gato": false,
    "rotacion_gato": 0,
    "moverX_reno": 0,
    "moverY_reno": 0,
    "espejoH_reno": false,
    "espejoV_reno": false,
    "rotacion_reno": 0,
    "moverX_muneco": 0,
    "moverY_muneco": 0,
    "espejoH_muneco": false,
    "espejoV_muneco": false,
    "rotacion_muneco": 0,
    "moverX_arbol": 0,
    "moverY_arbol": 0,
    "espejoH_arbol": false,
    "espejoV_arbol": false,
    "rotacion_arbol": 0,
    "moverX_luces": 0,
    "moverY_luces": 0,
    "espejoH_luces": false,
    "espejoV_luces": false,
    "rotacion_luces": 0,
    "moverX_nevada": 0,
    "moverY_nevada": 0,
    "espejoH_nevada": false,
    "espejoV_nevada": false,
    "rotacion_nevada": 0,
    "moverX_gorro": 0,
    "moverY_gorro": 0,
    "espejoH_gorro": false,
    "espejoV_gorro": false,
    "rotacion_gorro": 0,
    "moverX_baston": 0,
    "moverY_baston": 0,
    "espejoH_baston": false,
    "espejoV_baston": false,
    "rotacion_baston": 0,
    "moverX_regalos": 0,
    "moverY_regalos": 0,
    "espejoH_regalos": false,
    "espejoV_regalos": false,
    "rotacion_regalos": 0,
    "moverX_pino": 0,
    "moverY_pino": 0,
    "espejoH_pino": false,
    "espejoV_pino": false,
    "rotacion_pino": 0,
    "moverX_muerdago": 0,
    "moverY_muerdago": 0,
    "espejoH_muerdago": false,
    "espejoV_muerdago": false,
    "rotacion_muerdago": 0,
    "moverX_catrina": 0,
    "moverY_catrina": 0,
    "espejoH_catrina": false,
    "espejoV_catrina": false,
    "rotacion_catrina": 0,
    "moverX_cempasuchil": 0,
    "moverY_cempasuchil": 0,
    "espejoH_cempasuchil": false,
    "espejoV_cempasuchil": false,
    "rotacion_cempasuchil": 0,
    "moverX_papel": 0,
    "moverY_papel": 0,
    "espejoH_papel": false,
    "espejoV_papel": false,
    "rotacion_papel": 0,
    "moverX_velas": 0,
    "moverY_velas": 0,
    "espejoH_velas": false,
    "espejoV_velas": false,
    "rotacion_velas": 0,
    "moverX_vela": 0,
    "moverY_vela": 0,
    "espejoH_vela": false,
    "espejoV_vela": false,
    "rotacion_vela": 0,
    "moverX_sombrero": 0,
    "moverY_sombrero": 0,
    "espejoH_sombrero": false,
    "espejoV_sombrero": false,
    "rotacion_sombrero": 0,
    "moverX_monarcas": 0,
    "moverY_monarcas": 0,
    "espejoH_monarcas": false,
    "espejoV_monarcas": false,
    "rotacion_monarcas": 0,
    "moverX_pan": 0,
    "moverY_pan": 0,
    "espejoH_pan": false,
    "espejoV_pan": false,
    "rotacion_pan": 0,
    "botHost": "127.0.0.1",
    "botPort": 8080,
    "botPassword": "",
    "botSecure": false,
    "scoreIntervalo": 10000,
    "maxCola": 24,
    "duracionAdaptativa": true,
    "duracionMinima": 5000,
    "duracionMaxima": 20000,
    "temaAutomatico": false,
    "temaFueraTemporada": "streamnest",
    "sonidoPuntos": "",
    "volumenPuntos": 50,
    "sonidoCooldown": "",
    "volumenCooldown": 50,
    "sonidoAviso": "",
    "volumenAviso": 50,
    "sonidoError": "",
    "volumenError": 50,
    "sonidoInfo": "",
    "volumenInfo": 50,
    "sonidoAyuda": "",
    "volumenAyuda": 50
  };
  const THEMES = {
    "halloween": {
      "tema": "halloween",
      "fondo": "#1c1026",
      "borde": "#ff6a00",
      "acento": "#ffa347",
      "texto": "#ffffff",
      "detalle": "#b7ff3c",
      "brillo": "#ff6a00",
      "ancho": 370,
      "alto": 86,
      "radio": 16,
      "tamano": 21,
      "escala": 1,
      "duracion": 5000,
      "posicion": "inferior",
      "animacion": "deslizar",
      "icono": "",
      "mostrarIcono": true,
      "calabaza": true,
      "arana": true,
      "murcielagos": true,
      "movimiento": true,
      "opacidad": 42,
      "fuente": "halloween",
      "telaranas": false,
      "fantasma": false,
      "luna": false,
      "esqueleto": false,
      "gato": false,
      "reno": false,
      "muneco": false,
      "arbol": false,
      "luces": false,
      "nevada": false,
      "gorro": false,
      "baston": false,
      "regalos": false,
      "pino": false,
      "muerdago": false,
      "catrina": false,
      "cempasuchil": false,
      "papel": false,
      "velas": false,
      "vela": false,
      "sombrero": false,
      "monarcas": false,
      "pan": false,
      "estiloIcono": "halloween",
      "degradado1": "#1c1026",
      "degradado2": "#0d0a12",
      "degradado3": "#1f0d05",
      "luz1": "#ff6a00",
      "luz2": "#7b2cff",
      "intensidad1": 30,
      "intensidad2": 26,
      "angulo": 160,
      "paradaMedia": 55,
      "opacidadFondo": 100,
      "fuenteTitulo": "halloween",
      "fuenteTexto": "moderna",
      "pesoTitulo": "400",
      "pesoTexto": "500",
      "tamanoTexto": 15
    },
    "streamnest": {
      "tema": "streamnest",
      "fondo": "#120e1e",
      "borde": "#60519b",
      "acento": "#c5bfde",
      "texto": "#ffffff",
      "detalle": "#cbd0f5",
      "brillo": "#60519b",
      "calabaza": false,
      "arana": false,
      "murcielagos": false,
      "fuente": "moderna",
      "telaranas": false,
      "fantasma": false,
      "luna": false,
      "esqueleto": false,
      "gato": false,
      "reno": false,
      "muneco": false,
      "arbol": false,
      "luces": false,
      "nevada": false,
      "gorro": false,
      "baston": false,
      "regalos": false,
      "pino": false,
      "muerdago": false,
      "catrina": false,
      "cempasuchil": false,
      "papel": false,
      "velas": false,
      "vela": false,
      "sombrero": false,
      "monarcas": false,
      "pan": false,
      "estiloIcono": "streamnest",
      "degradado1": "#211934",
      "degradado2": "#0c0b16",
      "degradado3": "#171126",
      "luz1": "#60519b",
      "luz2": "#c5bfde",
      "intensidad1": 24,
      "intensidad2": 14,
      "angulo": 160,
      "paradaMedia": 55,
      "opacidadFondo": 100,
      "fuenteTitulo": "moderna",
      "fuenteTexto": "moderna",
      "pesoTitulo": "700",
      "pesoTexto": "500",
      "tamanoTexto": 15
    },
    "navidad": {
      "tema": "navidad",
      "fondo": "#101e19",
      "borde": "#d7ad61",
      "acento": "#e8d2a1",
      "texto": "#ffffff",
      "detalle": "#9fe2bb",
      "brillo": "#b73b43",
      "calabaza": false,
      "arana": false,
      "murcielagos": false,
      "fuente": "moderna",
      "telaranas": false,
      "fantasma": false,
      "luna": false,
      "esqueleto": false,
      "gato": false,
      "reno": true,
      "muneco": false,
      "arbol": false,
      "luces": true,
      "nevada": true,
      "gorro": false,
      "baston": false,
      "regalos": false,
      "pino": true,
      "muerdago": false,
      "catrina": false,
      "cempasuchil": false,
      "papel": false,
      "velas": false,
      "vela": false,
      "sombrero": false,
      "monarcas": false,
      "pan": false,
      "estiloIcono": "navidad",
      "degradado1": "#17382b",
      "degradado2": "#0c1915",
      "degradado3": "#33151b",
      "luz1": "#d7ad61",
      "luz2": "#b73b43",
      "intensidad1": 22,
      "intensidad2": 22,
      "angulo": 160,
      "paradaMedia": 55,
      "opacidadFondo": 100,
      "fuenteTitulo": "moderna",
      "fuenteTexto": "moderna",
      "pesoTitulo": "700",
      "pesoTexto": "500",
      "tamanoTexto": 15
    },
    "minimal": {
      "tema": "minimal",
      "fondo": "#080808",
      "borde": "#555555",
      "acento": "#ffffff",
      "texto": "#ffffff",
      "detalle": "#cccccc",
      "brillo": "#222222",
      "calabaza": false,
      "arana": false,
      "murcielagos": false,
      "fuente": "moderna",
      "telaranas": false,
      "fantasma": false,
      "luna": false,
      "esqueleto": false,
      "gato": false,
      "reno": false,
      "muneco": false,
      "arbol": false,
      "luces": false,
      "nevada": false,
      "gorro": false,
      "baston": false,
      "regalos": false,
      "pino": false,
      "muerdago": false,
      "catrina": false,
      "cempasuchil": false,
      "papel": false,
      "velas": false,
      "vela": false,
      "sombrero": false,
      "monarcas": false,
      "pan": false,
      "estiloIcono": "minimal",
      "degradado1": "#202020",
      "degradado2": "#080808",
      "degradado3": "#151515",
      "luz1": "#ffffff",
      "luz2": "#888888",
      "intensidad1": 6,
      "intensidad2": 6,
      "angulo": 160,
      "paradaMedia": 55,
      "opacidadFondo": 100,
      "fuenteTitulo": "moderna",
      "fuenteTexto": "moderna",
      "pesoTitulo": "700",
      "pesoTexto": "500",
      "tamanoTexto": 15
    },
    "muertos": {
      "calabaza": false,
      "arana": false,
      "murcielagos": false,
      "telaranas": false,
      "fantasma": false,
      "luna": false,
      "esqueleto": false,
      "gato": false,
      "reno": false,
      "muneco": false,
      "arbol": false,
      "luces": false,
      "nevada": false,
      "gorro": false,
      "baston": false,
      "regalos": false,
      "pino": false,
      "muerdago": false,
      "catrina": true,
      "cempasuchil": true,
      "papel": true,
      "velas": false,
      "vela": false,
      "sombrero": false,
      "monarcas": false,
      "pan": false,
      "tema": "muertos",
      "fondo": "#25102e",
      "borde": "#ff9500",
      "acento": "#ffb52e",
      "texto": "#fff3e0",
      "detalle": "#91cd47",
      "brillo": "#e52d86",
      "fuente": "moderna",
      "estiloIcono": "muertos",
      "degradado1": "#291232",
      "degradado2": "#120b1b",
      "degradado3": "#3a142b",
      "luz1": "#ff9500",
      "luz2": "#e52d86",
      "intensidad1": 25,
      "intensidad2": 22,
      "angulo": 160,
      "paradaMedia": 55,
      "opacidadFondo": 100,
      "fuenteTitulo": "moderna",
      "fuenteTexto": "moderna",
      "pesoTitulo": "700",
      "pesoTexto": "500",
      "tamanoTexto": 15
    }
  };
  const ranges = {
    "ancho": [220, 850],
    "alto": [60, 300],
    "radio": [0, 70],
    "tamano": [12, 42],
    "escala": [0.5, 4],
    "duracion": [2000, 20000],
    "opacidad": [0, 100],
    "tamanoTexto": [12, 24],
    "angulo": [0, 360],
    "paradaMedia": [5, 95],
    "opacidadFondo": [0, 100],
    "intensidad1": [0, 70],
    "intensidad2": [0, 70],
    "tamanoSimbolo": [18, 60],
    "trazoSimbolo": [0.7, 2.5],
    "tamDecor_calabaza": [30, 200],
    "alphaDecor_calabaza": [0, 100],
    "tamDecor_arana": [30, 200],
    "alphaDecor_arana": [0, 100],
    "tamDecor_murcielagos": [30, 200],
    "alphaDecor_murcielagos": [0, 100],
    "tamDecor_telaranas": [30, 200],
    "alphaDecor_telaranas": [0, 100],
    "tamDecor_fantasma": [30, 200],
    "alphaDecor_fantasma": [0, 100],
    "tamDecor_luna": [30, 200],
    "alphaDecor_luna": [0, 100],
    "tamDecor_esqueleto": [30, 200],
    "alphaDecor_esqueleto": [0, 100],
    "tamDecor_gato": [30, 200],
    "alphaDecor_gato": [0, 100],
    "tamDecor_reno": [30, 200],
    "alphaDecor_reno": [0, 100],
    "tamDecor_muneco": [30, 200],
    "alphaDecor_muneco": [0, 100],
    "tamDecor_arbol": [30, 200],
    "alphaDecor_arbol": [0, 100],
    "tamDecor_luces": [30, 200],
    "alphaDecor_luces": [0, 100],
    "tamDecor_nevada": [30, 200],
    "alphaDecor_nevada": [0, 100],
    "tamDecor_gorro": [30, 200],
    "alphaDecor_gorro": [0, 100],
    "tamDecor_baston": [30, 200],
    "alphaDecor_baston": [0, 100],
    "tamDecor_regalos": [30, 200],
    "alphaDecor_regalos": [0, 100],
    "tamDecor_pino": [30, 200],
    "alphaDecor_pino": [0, 100],
    "tamDecor_muerdago": [30, 200],
    "alphaDecor_muerdago": [0, 100],
    "tamDecor_catrina": [30, 200],
    "alphaDecor_catrina": [0, 100],
    "tamDecor_cempasuchil": [30, 200],
    "alphaDecor_cempasuchil": [0, 100],
    "tamDecor_papel": [30, 200],
    "alphaDecor_papel": [0, 100],
    "tamDecor_velas": [30, 200],
    "alphaDecor_velas": [0, 100],
    "tamDecor_vela": [30, 200],
    "alphaDecor_vela": [0, 100],
    "tamDecor_sombrero": [30, 200],
    "alphaDecor_sombrero": [0, 100],
    "tamDecor_monarcas": [30, 200],
    "alphaDecor_monarcas": [0, 100],
    "tamDecor_pan": [30, 200],
    "alphaDecor_pan": [0, 100],
    "rotacion_calabaza": [-180, 180],
    "moverX_calabaza": [-100, 100],
    "moverY_calabaza": [-100, 100],
    "rotacion_arana": [-180, 180],
    "moverX_arana": [-100, 100],
    "moverY_arana": [-100, 100],
    "rotacion_murcielagos": [-180, 180],
    "moverX_murcielagos": [-100, 100],
    "moverY_murcielagos": [-100, 100],
    "rotacion_telaranas": [-180, 180],
    "moverX_telaranas": [-100, 100],
    "moverY_telaranas": [-100, 100],
    "rotacion_fantasma": [-180, 180],
    "moverX_fantasma": [-100, 100],
    "moverY_fantasma": [-100, 100],
    "rotacion_luna": [-180, 180],
    "moverX_luna": [-100, 100],
    "moverY_luna": [-100, 100],
    "rotacion_esqueleto": [-180, 180],
    "moverX_esqueleto": [-100, 100],
    "moverY_esqueleto": [-100, 100],
    "rotacion_gato": [-180, 180],
    "moverX_gato": [-100, 100],
    "moverY_gato": [-100, 100],
    "rotacion_reno": [-180, 180],
    "moverX_reno": [-100, 100],
    "moverY_reno": [-100, 100],
    "rotacion_muneco": [-180, 180],
    "moverX_muneco": [-100, 100],
    "moverY_muneco": [-100, 100],
    "rotacion_arbol": [-180, 180],
    "moverX_arbol": [-100, 100],
    "moverY_arbol": [-100, 100],
    "rotacion_luces": [-180, 180],
    "moverX_luces": [-100, 100],
    "moverY_luces": [-100, 100],
    "rotacion_nevada": [-180, 180],
    "moverX_nevada": [-100, 100],
    "moverY_nevada": [-100, 100],
    "rotacion_gorro": [-180, 180],
    "moverX_gorro": [-100, 100],
    "moverY_gorro": [-100, 100],
    "rotacion_baston": [-180, 180],
    "moverX_baston": [-100, 100],
    "moverY_baston": [-100, 100],
    "rotacion_regalos": [-180, 180],
    "moverX_regalos": [-100, 100],
    "moverY_regalos": [-100, 100],
    "rotacion_pino": [-180, 180],
    "moverX_pino": [-100, 100],
    "moverY_pino": [-100, 100],
    "rotacion_muerdago": [-180, 180],
    "moverX_muerdago": [-100, 100],
    "moverY_muerdago": [-100, 100],
    "rotacion_catrina": [-180, 180],
    "moverX_catrina": [-100, 100],
    "moverY_catrina": [-100, 100],
    "rotacion_cempasuchil": [-180, 180],
    "moverX_cempasuchil": [-100, 100],
    "moverY_cempasuchil": [-100, 100],
    "rotacion_papel": [-180, 180],
    "moverX_papel": [-100, 100],
    "moverY_papel": [-100, 100],
    "rotacion_velas": [-180, 180],
    "moverX_velas": [-100, 100],
    "moverY_velas": [-100, 100],
    "rotacion_vela": [-180, 180],
    "moverX_vela": [-100, 100],
    "moverY_vela": [-100, 100],
    "rotacion_sombrero": [-180, 180],
    "moverX_sombrero": [-100, 100],
    "moverY_sombrero": [-100, 100],
    "rotacion_monarcas": [-180, 180],
    "moverX_monarcas": [-100, 100],
    "moverY_monarcas": [-100, 100],
    "rotacion_pan": [-180, 180],
    "moverX_pan": [-100, 100],
    "moverY_pan": [-100, 100],
    "botPort": [1, 65535],
    "scoreIntervalo": [1000, 60000],
    "maxCola": [6, 64],
    "duracionMinima": [2000, 20000],
    "duracionMaxima": [2000, 20000],
    "volumenPuntos": [0, 100],
    "volumenCooldown": [0, 100],
    "volumenAviso": [0, 100],
    "volumenError": [0, 100],
    "volumenInfo": [0, 100],
    "volumenAyuda": [0, 100]
  };
  const choices = {
    "tema": ["halloween", "streamnest", "navidad", "minimal", "custom", "muertos"],
    "posicion": ["inferior", "superior", "izquierda", "derecha", "centro"],
    "animacion": ["deslizar", "fundido", "zoom", "ninguna"],
    "fuente": ["halloween", "moderna"],
    "pos_calabaza": ["fondo-derecha"],
    "pos_arana": ["superior-derecha"],
    "pos_murcielagos": ["fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_telaranas": ["fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_fantasma": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_luna": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_esqueleto": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_gato": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_reno": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_muneco": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_arbol": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_luces": ["borde"],
    "pos_nevada": ["todo"],
    "pos_gorro": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_baston": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_regalos": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_pino": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_muerdago": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_catrina": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_cempasuchil": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_papel": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_velas": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_vela": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_sombrero": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_monarcas": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "pos_pan": ["composicion", "fondo-derecha", "superior-derecha", "colgando", "inferior-derecha"],
    "estiloIcono": ["halloween", "navidad", "muertos", "streamnest", "minimal"],
    "fuenteTitulo": ["halloween", "moderna", "system", "arial", "verdana", "trebuchet", "georgia", "times", "courier", "inter", "montserrat", "poppins", "roboto", "roboto-condensed", "barlow", "barlow-condensed", "rubik", "sora", "outfit", "dm-sans", "space-grotesk", "oswald", "bebas", "anton", "teko", "russo", "orbitron", "exo", "chakra", "oxanium", "unbounded", "black-ops", "bangers", "fredoka", "cinzel", "pirata", "nosifer"],
    "fuenteTexto": ["halloween", "moderna", "system", "arial", "verdana", "trebuchet", "georgia", "times", "courier", "inter", "montserrat", "poppins", "roboto", "roboto-condensed", "barlow", "barlow-condensed", "rubik", "sora", "outfit", "dm-sans", "space-grotesk", "oswald", "bebas", "anton", "teko", "russo", "orbitron", "exo", "chakra", "oxanium", "unbounded", "black-ops", "bangers", "fredoka", "cinzel", "pirata", "nosifer"],
    "pesoTitulo": ["400", "600", "700"],
    "pesoTexto": ["400", "500", "600"],
    "versionComposicion": [2],
    "marcoSimbolo": ["ninguno", "suave", "contorno", "redondo"],
    "animacionSimbolo": ["ninguna", "respirar", "flotar"],
    "versionSimbolos": [1],
    "iconoPuntos": ["diamante", "destello", "estrella", "rayo", "trofeo", "corona", "escudo", "bandera", "corazon", "fuego", "regalo", "check", "reloj", "arena", "alerta", "info", "ayuda", "prohibido", "usuario", "mensaje", "terminal", "lista", "auriculares", "gamepad", "campana", "copito", "ninguno", "personalizado"],
    "iconoCooldown": ["diamante", "destello", "estrella", "rayo", "trofeo", "corona", "escudo", "bandera", "corazon", "fuego", "regalo", "check", "reloj", "arena", "alerta", "info", "ayuda", "prohibido", "usuario", "mensaje", "terminal", "lista", "auriculares", "gamepad", "campana", "copito", "ninguno", "personalizado"],
    "iconoAviso": ["diamante", "destello", "estrella", "rayo", "trofeo", "corona", "escudo", "bandera", "corazon", "fuego", "regalo", "check", "reloj", "arena", "alerta", "info", "ayuda", "prohibido", "usuario", "mensaje", "terminal", "lista", "auriculares", "gamepad", "campana", "copito", "ninguno", "personalizado"],
    "iconoError": ["diamante", "destello", "estrella", "rayo", "trofeo", "corona", "escudo", "bandera", "corazon", "fuego", "regalo", "check", "reloj", "arena", "alerta", "info", "ayuda", "prohibido", "usuario", "mensaje", "terminal", "lista", "auriculares", "gamepad", "campana", "copito", "ninguno", "personalizado"],
    "iconoInfo": ["diamante", "destello", "estrella", "rayo", "trofeo", "corona", "escudo", "bandera", "corazon", "fuego", "regalo", "check", "reloj", "arena", "alerta", "info", "ayuda", "prohibido", "usuario", "mensaje", "terminal", "lista", "auriculares", "gamepad", "campana", "copito", "ninguno", "personalizado"],
    "iconoAyuda": ["diamante", "destello", "estrella", "rayo", "trofeo", "corona", "escudo", "bandera", "corazon", "fuego", "regalo", "check", "reloj", "arena", "alerta", "info", "ayuda", "prohibido", "usuario", "mensaje", "terminal", "lista", "auriculares", "gamepad", "campana", "copito", "ninguno", "personalizado"],
    "tipoIconos": ["imagen", "linea"],
    "temaFueraTemporada": ["halloween", "streamnest", "navidad", "minimal", "muertos"]
  };
  const POSITIONS = [["composicion", "Composición de la temporada"], ["fondo-derecha", "Fondo derecha"], ["superior-derecha", "Esquina superior derecha"], ["colgando", "Colgando arriba, a la derecha"], ["inferior-derecha", "Esquina inferior derecha"]];
  const CATALOG = [["halloween", "calabaza", "Calabaza de fondo", "fondo-derecha"], ["halloween", "arana", "Araña colgante", "superior-derecha"], ["halloween", "murcielagos", "Murciélagos", "colgando"], ["halloween", "telaranas", "Telarañas en las esquinas", "superior-derecha"], ["halloween", "fantasma", "Fantasma", "superior-derecha"], ["halloween", "luna", "Luna llena", "superior-derecha"], ["halloween", "esqueleto", "Esqueleto", "fondo-derecha"], ["halloween", "gato", "Gato negro", "inferior-derecha"], ["navidad", "reno", "Reno", "superior-derecha"], ["navidad", "muneco", "Muñeco de nieve", "fondo-derecha"], ["navidad", "arbol", "Árbol de Navidad", "fondo-derecha"], ["navidad", "luces", "Luces en el borde", "borde"], ["navidad", "nevada", "Copos de nieve cayendo", "todo"], ["navidad", "gorro", "Gorro de Santa", "superior-derecha"], ["navidad", "baston", "Bastón de caramelo", "superior-derecha"], ["navidad", "regalos", "Regalos", "inferior-derecha"], ["navidad", "pino", "Ramas de pino con bolas", "colgando"], ["navidad", "muerdago", "Muérdago", "colgando"], ["muertos", "catrina", "Calavera de azúcar · catrina", "superior-derecha"], ["muertos", "cempasuchil", "Flores de cempasúchil", "inferior-derecha"], ["muertos", "papel", "Papel picado colgando", "colgando"], ["muertos", "velas", "Velas encendidas", "inferior-derecha"], ["muertos", "vela", "Vela con parpadeo", "inferior-derecha"], ["muertos", "sombrero", "Esqueleto con sombrero", "fondo-derecha"], ["muertos", "monarcas", "Mariposas monarca", "superior-derecha"], ["muertos", "pan", "Pan de muerto", "inferior-derecha"]];
  const SEASON_LABELS = {
    halloween: 'Halloween',
    navidad: 'Navidad',
    muertos: 'Día de Muertos'
  };
  const DECOR_PRESETS = {
    "halloween": ["calabaza", "arana", "murcielagos"],
    "navidad": ["reno", "luces", "nevada", "pino"],
    "muertos": ["catrina", "cempasuchil", "papel"]
  };
  function decorationPreset(season) {
    return Object.fromEntries(CATALOG.map(([, k]) => [k, (DECOR_PRESETS[season] || []).includes(k)]));
  }
  function initDecorations() {
    for (const [, key, , position] of CATALOG) {
      const wrap = document.createElement('div');
      wrap.className = 'f-decoration f-deco-' + key;
      wrap.setAttribute('aria-hidden', 'true');
      wrap.dataset.decoration = key;
      wrap.dataset.decoPosition = position;
      wrap.style.setProperty('--decoration-display', 'var(--ver-' + key + ')');
      if (['calabaza', 'arana', 'murcielagos'].includes(key)) {
        const selector = key === 'calabaza' ? '.calabaza-fondo' : key === 'arana' ? '.arana' : '.murcielago';
        card.querySelectorAll(selector).forEach(e => wrap.append(e));
        wrap.classList.add('f-original-decoration');
      } else wrap.innerHTML = '<div class="f-deco-art"></div>';
      card.insertBefore(wrap, card.querySelector('.icono'));
    }
  }
  function protectContent(target) {
    arrangeSeasonScene(target);
  }
  let activeSeason = 'halloween';
  function catalogUI() {
    const section = document.createElement('section');
    section.className = 'f-section';
    section.id = 'fDecorations';
    section.innerHTML = '<h2>05 / DECORACIONES</h2><p class="f-deco-note">Mezcla elementos de cualquier temporada. Cada casilla es independiente.</p><div class="f-season-tabs" role="tablist" aria-label="Temporadas de decoraciones"></div><div class="f-deco-quick"><button type="button" data-deco-action="all">Activar todo</button><button type="button" data-deco-action="none">Quitar todo</button><button type="button" data-deco-action="preset">Preset de la temporada</button></div><p class="f-deco-note" id="fDecorScope">Estos botones afectan solo a la temporada abierta.</p><div id="fDecorPanels"></div>';
    editor.insertBefore(section, editor.querySelector('#fExportTxt').closest('.f-section'));
    editor.querySelector('#fExportTxt').closest('.f-section').querySelector('h2').textContent = '06 / GUARDAR Y LLEVAR';
    for (const season of Object.keys(SEASON_LABELS)) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = 'fTab-' + season;
      tab.dataset.season = season;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', 'fSeason-' + season);
      tab.textContent = SEASON_LABELS[season];
      section.querySelector('.f-season-tabs').append(tab);
      const panel = document.createElement('div');
      panel.id = 'fSeason-' + season;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      $('fDecorPanels').append(panel);
      for (const [, key, label, position] of CATALOG.filter(d => d[0] === season)) {
        const row = document.createElement('div');
        row.id = 'fDecorRow-' + key;
        row.className = 'f-deco-row';
        panel.append(row);
        field(row.id, key, label, 'checkbox');
        if (!['borde', 'todo'].includes(position)) field(row.id, 'pos_' + key, 'Posición · ' + label, 'select', key === 'calabaza' ? [['fondo-derecha', 'Fondo derecha']] : key === 'arana' ? [['superior-derecha', 'Colgando arriba, derecha']] : POSITIONS); else {
          const note = document.createElement('small');
          note.textContent = position === 'borde' ? 'Distribuidas por el borde' : 'Distribuidos por toda la tarjeta';
          row.append(note);
        }
      }
      tab.onclick = () => selectSeason(season);
      tab.onkeydown = e => {
        const names = Object.keys(SEASON_LABELS), index = names.indexOf(season);
        let next;
        if (e.key === 'ArrowRight') next = (index + 1) % names.length;
        if (e.key === 'ArrowLeft') next = (index + names.length - 1) % names.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = names.length - 1;
        if (next !== undefined) {
          e.preventDefault();
          selectSeason(names[next]);
          $('fTab-' + names[next]).focus();
        }
      };
    }
    section.querySelectorAll('[data-deco-action]').forEach(b => b.onclick = () => {
      const action = b.dataset.decoAction;
      for (const [season, key, , position] of CATALOG) if (season === activeSeason) {
        cfg[key] = action === 'all' || action === 'preset' && DECOR_PRESETS[season].includes(key);
        if (action === 'preset') cfg['pos_' + key] = position;
      }
      apply();
      sync();
      save();
      preview();
      status(SEASON_LABELS[activeSeason] + ': ' + (action === 'all' ? 'todas activadas.' : action === 'none' ? 'decoraciones quitadas.' : 'preset aplicado.'));
    });
    selectSeason(activeSeason);
  }
  function selectSeason(season) {
    activeSeason = season;
    editor.querySelectorAll('[data-season]').forEach(b => {
      const selected = b.dataset.season === season;
      b.setAttribute('aria-selected', String(selected));
      b.tabIndex = selected ? 0 : -1;
      $(b.getAttribute('aria-controls')).hidden = !selected;
    });
  }
  function applyDecorations() {
    for (const [, key] of CATALOG) {
      document.documentElement.style.setProperty('--ver-' + key, cfg[key] ? 'block' : 'none');
      card.querySelector('[data-decoration="' + key + '"]').dataset.decoPosition = cfg['pos_' + key];
    }
    protectContent(card);
  }
  function mixColor(a, b, ratio) {
    const channels = [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - ratio) + parseInt(b.slice(i, i + 2), 16) * ratio));
    return '#' + channels.map(n => n.toString(16).padStart(2, '0')).join('');
  }
  function fitPosition() {
    const width = card.offsetWidth, height = card.offsetHeight;
    if (!width || !height) return;
    const scale = Math.min(cfg.escala, Math.max(.01, (innerWidth - 24) / width), Math.max(.01, (innerHeight - 24) / height));
    card.style.zoom = String(scale);
    const renderedWidth = width * scale, renderedHeight = height * scale;
    const desired = cfg.posicion === 'izquierda' ? innerWidth * .18 : cfg.posicion === 'derecha' ? innerWidth * .82 : innerWidth / 2;
    const center = Math.max(renderedWidth / 2 + 12, Math.min(innerWidth - renderedWidth / 2 - 12, desired));
    card.style.left = center / scale + 'px';
    if (cfg.posicion === 'inferior') {
      card.style.top = 'auto';
      card.style.bottom = Math.min(55, Math.max(12, innerHeight - renderedHeight - 12)) / scale + 'px';
    } else {
      const top = cfg.posicion === 'superior' ? Math.min(45, Math.max(12, innerHeight - renderedHeight - 12)) : (innerHeight - renderedHeight) / 2;
      card.style.top = top / scale + 'px';
      card.style.bottom = 'auto';
    }
  }
  function applyThemeColors() {
    const colors = {
      'theme-base': cfg.fondo,
      'theme-deep': mixColor(cfg.fondo, '#000000', .58),
      'theme-raised': mixColor(cfg.fondo, cfg.acento, .12),
      'theme-light': mixColor(cfg.acento, '#ffffff', .35),
      'theme-accent': cfg.acento,
      'theme-dark': mixColor(cfg.borde, '#000000', .63),
      'theme-glow': cfg.brillo + '47',
      'theme-glow-soft': cfg.brillo + '24',
      'theme-glow-faint': cfg.brillo + '14',
      'theme-left': cfg.borde + '38',
      'theme-right': cfg.detalle + '24',
      'theme-text-glow': cfg.detalle + '45',
      'theme-border-soft': cfg.borde + '99',
      'theme-accent-soft': cfg.acento + '88',
      'theme-title-shadow': mixColor(cfg.fondo, '#000000', .5)
    };
    for (const k in colors) document.documentElement.style.setProperty('--' + k, colors[k]);
    card.style.background = 'radial-gradient(circle at 12% 70%,var(--theme-left),transparent 42%),radial-gradient(circle at 95% 10%,var(--theme-right),transparent 38%),linear-gradient(160deg,var(--theme-base) 0%,var(--theme-deep) 55%,var(--theme-base) 100%)';
    card.dataset.iconStyle = cfg.estiloIcono;
  }
  const rightPosition = p => p === 'esquinas' ? 'superior-derecha' : p.replace('izquierda', 'derecha');
  const FONT_OPTIONS = [["halloween", "Creepster · Halloween"], ["moderna", "Rajdhani · moderna"], ["system", "Sistema"], ["arial", "Arial"], ["verdana", "Verdana"], ["trebuchet", "Trebuchet MS"], ["georgia", "Georgia"], ["times", "Times New Roman"], ["courier", "Courier New"], ["inter", "Texto · Inter"], ["montserrat", "Texto · Montserrat"], ["poppins", "Texto · Poppins"], ["roboto", "Texto · Roboto"], ["roboto-condensed", "Compacta · Roboto Condensed"], ["barlow", "Texto · Barlow"], ["barlow-condensed", "Compacta · Barlow Condensed"], ["rubik", "Texto · Rubik"], ["sora", "Texto · Sora"], ["outfit", "Texto · Outfit"], ["dm-sans", "Texto · DM Sans"], ["space-grotesk", "Texto · Space Grotesk"], ["oswald", "Títulos · Oswald"], ["bebas", "Títulos · Bebas Neue"], ["anton", "Títulos · Anton"], ["teko", "Títulos · Teko"], ["russo", "Gaming · Russo One"], ["orbitron", "Gaming · Orbitron"], ["exo", "Gaming · Exo 2"], ["chakra", "Gaming · Chakra Petch"], ["oxanium", "Gaming · Oxanium"], ["unbounded", "Gaming · Unbounded"], ["black-ops", "Gaming · Black Ops One"], ["bangers", "Display · Bangers"], ["fredoka", "Display · Fredoka"], ["cinzel", "Display · Cinzel"], ["pirata", "Temática · Pirata One"], ["nosifer", "Temática · Nosifer"]];
  const FONT_FAMILIES = {
    "halloween": "'Creepster','Rajdhani',sans-serif",
    "moderna": "'Rajdhani',sans-serif",
    "system": "system-ui,sans-serif",
    "arial": "Arial,sans-serif",
    "verdana": "Verdana,sans-serif",
    "trebuchet": "'Trebuchet MS',sans-serif",
    "georgia": "Georgia,serif",
    "times": "'Times New Roman',serif",
    "courier": "'Courier New',monospace",
    "inter": "'Inter','Rajdhani',sans-serif",
    "montserrat": "'Montserrat','Rajdhani',sans-serif",
    "poppins": "'Poppins','Rajdhani',sans-serif",
    "roboto": "'Roboto','Rajdhani',sans-serif",
    "roboto-condensed": "'Roboto Condensed','Rajdhani',sans-serif",
    "barlow": "'Barlow','Rajdhani',sans-serif",
    "barlow-condensed": "'Barlow Condensed','Rajdhani',sans-serif",
    "rubik": "'Rubik','Rajdhani',sans-serif",
    "sora": "'Sora','Rajdhani',sans-serif",
    "outfit": "'Outfit','Rajdhani',sans-serif",
    "dm-sans": "'DM Sans','Rajdhani',sans-serif",
    "space-grotesk": "'Space Grotesk','Rajdhani',sans-serif",
    "oswald": "'Oswald','Rajdhani',sans-serif",
    "bebas": "'Bebas Neue','Rajdhani',sans-serif",
    "anton": "'Anton','Rajdhani',sans-serif",
    "teko": "'Teko','Rajdhani',sans-serif",
    "russo": "'Russo One','Rajdhani',sans-serif",
    "orbitron": "'Orbitron','Rajdhani',sans-serif",
    "exo": "'Exo 2','Rajdhani',sans-serif",
    "chakra": "'Chakra Petch','Rajdhani',sans-serif",
    "oxanium": "'Oxanium','Rajdhani',sans-serif",
    "unbounded": "'Unbounded','Rajdhani',sans-serif",
    "black-ops": "'Black Ops One','Rajdhani',sans-serif",
    "bangers": "'Bangers','Rajdhani',sans-serif",
    "fredoka": "'Fredoka','Rajdhani',sans-serif",
    "cinzel": "'Cinzel','Rajdhani',sans-serif",
    "pirata": "'Pirata One','Rajdhani',sans-serif",
    "nosifer": "'Nosifer','Rajdhani',sans-serif"
  };
  const GRADIENT_PRESETS = {
    halloween: {
      degradado1: '#1c1026',
      degradado2: '#0d0a12',
      degradado3: '#1f0d05',
      luz1: '#ff6a00',
      luz2: '#7b2cff',
      intensidad1: 30,
      intensidad2: 26
    },
    navidad: {
      degradado1: '#17382b',
      degradado2: '#0c1915',
      degradado3: '#33151b',
      luz1: '#d7ad61',
      luz2: '#b73b43',
      intensidad1: 22,
      intensidad2: 22
    },
    muertos: {
      degradado1: '#291232',
      degradado2: '#120b1b',
      degradado3: '#3a142b',
      luz1: '#ff9500',
      luz2: '#e52d86',
      intensidad1: 25,
      intensidad2: 22
    },
    streamnest: {
      degradado1: '#211934',
      degradado2: '#0c0b16',
      degradado3: '#171126',
      luz1: '#60519b',
      luz2: '#c5bfde',
      intensidad1: 24,
      intensidad2: 14
    },
    minimal: {
      degradado1: '#202020',
      degradado2: '#080808',
      degradado3: '#151515',
      luz1: '#ffffff',
      luz2: '#888888',
      intensidad1: 6,
      intensidad2: 6
    }
  };
  function migrateEditorOptions(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return data;
    const copy = {
      ...data
    };
    for (const key in copy) if (key.startsWith('pos_') && typeof copy[key] === 'string') copy[key] = rightPosition(copy[key]);
    if (copy.versionArte === 1 && copy.opacidad === 80) copy.opacidad = 42;
    if (copy.fuenteTitulo === undefined && copy.fuente) copy.fuenteTitulo = copy.fuente;
    if (copy.degradado1 === undefined && copy.fondo) {
      const preset = GRADIENT_PRESETS[copy.tema];
      if (preset && copy.fondo === THEMES[copy.tema].fondo) Object.assign(copy, preset); else Object.assign(copy, {
        degradado1: copy.fondo,
        degradado2: mixColor(copy.fondo, '#000000', .58),
        degradado3: mixColor(copy.fondo, copy.borde || '#60519b', .12),
        luz1: copy.borde || '#60519b',
        luz2: copy.detalle || '#cbd0f5',
        intensidad1: 20,
        intensidad2: 16
      });
    }
    return copy;
  }
  function gradientBackground() {
    const alpha = n => Math.round(Math.max(0, Math.min(100, n)) * 2.55).toString(16).padStart(2, '0');
    const opacity = cfg.opacidadFondo / 100;
    return 'radial-gradient(circle at 12% 70%,' + cfg.luz1 + alpha(cfg.intensidad1 * opacity) + ',transparent 42%),radial-gradient(circle at 95% 10%,' + cfg.luz2 + alpha(cfg.intensidad2 * opacity) + ',transparent 38%),linear-gradient(' + cfg.angulo + 'deg,' + cfg.degradado1 + alpha(cfg.opacidadFondo) + ' 0%,' + cfg.degradado2 + alpha(cfg.opacidadFondo) + ' ' + cfg.paradaMedia + '%,' + cfg.degradado3 + alpha(cfg.opacidadFondo) + ' 100%)';
  }
  function applyEditorOptions() {
    card.style.background = gradientBackground();
    const root = document.documentElement.style;
    root.setProperty('--fuente-editor-titulo', FONT_FAMILIES[cfg.fuenteTitulo]);
    root.setProperty('--fuente-editor-texto', FONT_FAMILIES[cfg.fuenteTexto]);
    root.setProperty('--peso-titulo', cfg.pesoTitulo);
    root.setProperty('--peso-texto', cfg.pesoTexto);
    root.setProperty('--tamano-texto', cfg.tamanoTexto + 'px');
    if (document.getElementById('fGradientSwatch')) document.getElementById('fGradientSwatch').style.background = gradientBackground();
  }
  function addDesignControls() {
    const section = document.createElement('section');
    section.className = 'f-section';
    section.id = 'fGradient';
    section.innerHTML = '<h2>03 / DEGRADADO DEL FONDO</h2><div id="fGradientSwatch" aria-label="Muestra del degradado"></div><div class="f-grid" id="fGradientFields"></div><h3 class="f-subtitle">Luces del fondo</h3><div class="f-grid" id="fGlowFields"></div><p class="f-deco-note">La opacidad afecta al fondo, sin desvanecer el texto ni los adornos. Intensidad 0 elimina cada luz.</p>';
    editor.insertBefore(section, document.getElementById('fSize').closest('.f-section'));
    for (const [k, l, t] of [['degradado1', 'Color inicial', 'color'], ['degradado2', 'Color central', 'color'], ['degradado3', 'Color final', 'color'], ['angulo', 'Dirección · grados', 'number'], ['paradaMedia', 'Posición del color central · %', 'number'], ['opacidadFondo', 'Opacidad del fondo · %', 'number']]) field('fGradientFields', k, l, t);
    for (const [k, l, t] of [['luz1', 'Luz izquierda', 'color'], ['intensidad1', 'Intensidad izquierda · %', 'number'], ['luz2', 'Luz derecha', 'color'], ['intensidad2', 'Intensidad derecha · %', 'number']]) field('fGlowFields', k, l, t);
    const typography = document.createElement('section');
    typography.className = 'f-section';
    typography.id = 'fTypography';
    typography.innerHTML = '<h2>04 / TIPOGRAFÍA</h2><div class="f-grid" id="fFontFields"></div><p class="f-deco-note">Creepster y Rajdhani son las fuentes originales. Las demás usan las fuentes instaladas en el equipo.</p>';
    editor.insertBefore(typography, document.getElementById('fSize').closest('.f-section'));
    field('fFontFields', 'fuenteTitulo', 'Fuente del título', 'select', FONT_OPTIONS);
    field('fFontFields', 'fuenteTexto', 'Fuente del mensaje', 'select', FONT_OPTIONS);
    field('fFontFields', 'pesoTitulo', 'Grosor del título', 'select', [['400', 'Regular'], ['600', 'Seminegrita'], ['700', 'Negrita']]);
    field('fFontFields', 'pesoTexto', 'Grosor del mensaje', 'select', [['400', 'Regular'], ['500', 'Medio'], ['600', 'Seminegrita']]);
    field('fFontFields', 'tamano', 'Tamaño del título · px', 'number');
    field('fFontFields', 'tamanoTexto', 'Tamaño del mensaje · px', 'number');
    const sections = editor.querySelectorAll('.f-section');
    sections.forEach((s, i) => {
      const h = s.querySelector('h2');
      h.textContent = String(i + 1).padStart(2, '0') + ' / ' + h.textContent.split(' / ').slice(1).join(' / ');
    });
  }
  const SCENE_MAP = {
    fantasma: [94, 64, 80, .22, -8, 'background'],
    luna: [90, 18, 84, .23, 0, 'background'],
    esqueleto: [94, 66, 90, .22, -10, 'background'],
    gato: [96, 81, 58, .38, -3, 'background'],
    reno: [88, 59, 96, .24, -5, 'background'],
    muneco: [94, 72, 79, .3, 4, 'background'],
    arbol: [85, 62, 110, .25, -3, 'background'],
    gorro: [95, 16, 44, .7, 14, 'edge'],
    baston: [97, 53, 58, .55, 14, 'edge'],
    regalos: [87, 100, 66, .56, -5, 'edge'],
    pino: [86, 4, 115, .75, -9, 'hanging'],
    muerdago: [93, 3, 71, .62, 8, 'hanging'],
    catrina: [93, 60, 88, .23, 8, 'background'],
    cempasuchil: [86, 105, 73, .48, -18, 'edge'],
    papel: [80, 4, 105, .55, -5, 'hanging'],
    velas: [94, 100, 63, .55, 0, 'edge'],
    vela: [98, 83, 44, .5, -4, 'edge'],
    sombrero: [91, 65, 99, .23, -8, 'background'],
    monarcas: [81, 25, 31, .5, -19, 'atmosphere'],
    pan: [92, 103, 77, .48, -8, 'edge']
  };
  function migrateComposition(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return data;
    const out = {
      ...data
    };
    if (data.versionComposicion !== 2) for (const key in SCENE_MAP) out['pos_' + key] = 'composicion';
    return out;
  }
  function arrangeSeasonSceneOriginal(target) {
    target.style.removeProperty('--decor-clip');
    for (const w of target.querySelectorAll('[data-decoration]')) {
      const key = w.dataset.decoration, scene = SCENE_MAP[key];
      if (!scene) continue;
      delete w.dataset.alignRight;
      let [x, y, size, opacity, rotation, role] = scene;
      const position = w.dataset.decoPosition;
      if (position !== 'composicion') {
        if (position.startsWith('fondo')) {
          x = 91;
          y = 65;
          size = Math.max(size, 85);
          opacity = .24;
          role = 'background';
        } else if (position.startsWith('superior')) {
          x = 94;
          y = 14;
          size = Math.min(size, 44);
          opacity = .6;
          role = 'edge';
        } else if (position.startsWith('inferior')) {
          x = 93;
          y = 94;
          size = Math.min(size, 58);
          opacity = .55;
          role = 'edge';
        } else if (position === 'colgando') {
          x = 89;
          y = 6;
          size = Math.min(size, 80);
          role = 'hanging';
        }
      }
      w.dataset.sceneRole = role;
      for (const [k, v] of Object.entries({
        x,
        y,
        size: size + 'px',
        opacity,
        rotation: rotation + 'deg'
      })) w.style.setProperty('--scene-' + k, v);
    }
    target.style.setProperty('--snow-distance', target.offsetHeight + 22 + 'px');
  }
  function artThumbnails() {
    for (const [, key] of CATALOG) {
      const row = document.getElementById('fDecorRow-' + key);
      if (!row) continue;
      const source = card.querySelector('[data-decoration="' + key + '"] svg');
      const thumb = document.createElement('span');
      thumb.className = 'f-art-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      let markup = source ? source.outerHTML : '<svg viewBox="0 0 64 64"><path d="M2 18q30 13 60 0" fill="none" stroke="#78947a"/>' + ['#e5bc78', '#c7637d', '#8cbcb0', '#b5a0c9'].map((color, i) => '<path d="M' + (10 + i * 14) + ' 23v8" stroke="#b5b9a0"/><path d="M' + (7 + i * 14) + ' 30h6v5c0 9-6 9-6 0Z" fill="' + color + '"/>').join('') + '</svg>';
      const ids = Array.from(markup.matchAll(/id="([^"]+)"/g), m => m[1]);
      for (const id of ids) markup = markup.split(id).join('thumb-' + key + '-' + id);
      thumb.innerHTML = markup;
      row.prepend(thumb);
    }
    const note = document.querySelector('#fTypography .f-deco-note');
    note.textContent = '37 familias: texto, títulos, gaming y temáticas. Las nuevas fuentes web se cargan desde Google Fonts; las del sistema sirven de respaldo.';
    const sample = document.createElement('div');
    sample.id = 'fTypeSample';
    sample.innerHTML = '<strong>¡Tu próximo nivel!</strong><span>StreamNest_Test tiene 5,000 puntos</span>';
    document.getElementById('fTypography').append(sample);
    const noteDecor = document.querySelector('#fDecorations>.f-deco-note');
    noteDecor.textContent = 'Cada ilustración tiene su lugar en la composición: fondo, borde o elemento colgante. Puedes mezclarlas y ajustar su posición.';
  }
  function updateTypeSample() {
    const sample = document.getElementById('fTypeSample');
    if (!sample) return;
    Object.assign(sample.querySelector('strong').style, {
      fontFamily: FONT_FAMILIES[cfg.fuenteTitulo],
      fontWeight: cfg.pesoTitulo
    });
    Object.assign(sample.querySelector('span').style, {
      fontFamily: FONT_FAMILIES[cfg.fuenteTexto],
      fontWeight: cfg.pesoTexto
    });
  }
  const ICON_EVENTS = {
    puntos: ['Puntos', 'puntos'],
    cooldown: ['Espera antes de repetir', 'cooldown'],
    aviso: ['Aviso', 'aviso'],
    error: ['Error', 'saldo'],
    info: ['Información', 'info'],
    ayuda: ['Ayuda / comandos', 'ayuda']
  };
  const iconKey = event => 'icono' + event[0].toUpperCase() + event.slice(1), svgKey = event => 'svg' + event[0].toUpperCase() + event.slice(1);
  function sanitizeIconSvg(text) {
    if (typeof text !== 'string' || !text.trim()) return '';
    if (text.length > 120000) throw Error('El SVG supera 120 KB.');
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml'), root = doc.documentElement;
    if (root.localName !== 'svg' || doc.querySelector('parsererror')) throw Error('El archivo SVG no es válido.');
    const tags = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'title', 'desc']);
    const attrs = new Set(['viewBox', 'd', 'points', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'clip-rule', 'transform', 'id', 'offset', 'stop-color', 'stop-opacity', 'gradientUnits', 'gradientTransform', 'clip-path', 'clipPathUnits', 'preserveAspectRatio']);
    for (const el of Array.from(root.querySelectorAll('*'))) if (!tags.has(el.localName)) el.remove();
    for (const el of [root, ...root.querySelectorAll('*')]) for (const attr of Array.from(el.attributes)) {
      const name = attr.name, value = attr.value;
      if (!attrs.has(name)) {
        el.removeAttribute(name);
        continue;
      }
      if ((/(?:https?:|data:|javascript:|\/\/|@import|expression|var\()/i).test(value) || (/url\(/i).test(value) && !(/^url\(#[\w.-]+\)$/).test(value)) el.removeAttribute(name);
    }
    const ids = new Map();
    for (const el of root.querySelectorAll('[id]')) {
      const old = el.id;
      const replacement = 'fUserSymbol' + ids.size;
      ids.set(old, replacement);
      el.setAttribute('id', replacement);
    }
    for (const el of [root, ...root.querySelectorAll('*')]) for (const attr of Array.from(el.attributes)) if ((/^url\(#/).test(attr.value)) {
      const id = attr.value.slice(5, -1);
      ids.has(id) ? el.setAttribute(attr.name, 'url(#' + ids.get(id) + ')') : el.removeAttribute(attr.name);
    }
    root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    root.setAttribute('viewBox', root.getAttribute('viewBox') || '0 0 24 24');
    root.removeAttribute('width');
    root.removeAttribute('height');
    return new XMLSerializer().serializeToString(root);
  }
  function fineEvent(target) {
    const name = target.dataset.icono;
    return name === 'reloj' ? 'cooldown' : name === 'alerta' ? target.classList.contains('t-error') ? 'error' : 'aviso' : name === 'info' ? 'info' : name === 'ayuda' ? 'ayuda' : 'puntos';
  }
  let selectedIconEvent = 'puntos';
  let latestOwnImage = '';
  function eventForPreviewSample(sample) {
    const item = PRUEBAS[sample]?.()[0];
    return item?.evento === 'MostrarPuntos' ? 'puntos' : (item?.tipo in ICON_EVENTS) ? item.tipo : 'info';
  }
  const imageKey = event => 'imagen' + event[0].toUpperCase() + event.slice(1);
  function validOwnImage(value) {
    if (value === '') return '';
    if (typeof value !== 'string' || value.length > 400000 || !(/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/).test(value)) throw Error('La imagen del aviso no es válida.');
    return value;
  }
  async function readOwnImage(file) {
    if (!['image/png', 'image/webp', 'image/jpeg'].includes(file.type)) throw Error('Elige una imagen PNG, WebP o JPG.');
    if (file.size > 8 * 1024 * 1024) throw Error('La imagen supera 8 MB.');
    const url = URL.createObjectURL(file), img = new Image();
    try {
      img.src = url;
      await img.decode();
      if (img.naturalWidth > 8192 || img.naturalHeight > 8192) throw Error('La imagen es demasiado grande.');
      const factor = Math.min(1, 256 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * factor));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * factor));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      return validOwnImage(canvas.toDataURL('image/png'));
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function renderFineIcon(target) {
    const event = fineEvent(target), source = cfg[imageKey(event)], box = target.querySelector('.icono');
    let holder = box.querySelector('.f-fine-holder');
    if (!holder) {
      holder = document.createElement('span');
      holder.className = 'f-fine-holder';
      holder.setAttribute('aria-hidden', 'true');
      box.append(holder);
    }
    if (source) {
      let img = holder.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.className = 'f-raster';
        img.alt = '';
        img.draggable = false;
        holder.replaceChildren(img);
      }
      if (img.getAttribute('src') !== source) img.src = source;
    } else if (holder.childNodes.length) holder.replaceChildren();
    box.classList.toggle('f-no-event-icon', !source);
    box.dataset.fineFrame = cfg.marcoSimbolo;
    box.dataset.fineAnimation = cfg.animacionSimbolo;
    setStyleValue(box.style, '--fine-size', cfg.tamanoSimbolo + 'px');
  }
  function updateFineGallery() {
    const thumb = document.getElementById('fOwnIconThumb');
    if (!thumb) return;
    const applied = cfg[imageKey(selectedIconEvent)], src = applied || latestOwnImage;
    thumb.dataset.moving = cfg.movimiento ? 'on' : 'off';
    thumb.dataset.animation = cfg.animacionSimbolo;
    if (src) {
      let img = thumb.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.alt = 'Tu imagen para ' + ICON_EVENTS[selectedIconEvent][0];
        thumb.replaceChildren(img);
      }
      if (img.getAttribute('src') !== src) img.src = src;
    } else if (thumb.textContent !== 'Sin imagen') thumb.replaceChildren(document.createTextNode('Sin imagen'));
    document.getElementById('fOwnIconStatus').textContent = ICON_EVENTS[selectedIconEvent][0] + (applied ? ': imagen aplicada.' : src ? ': imagen lista; pulsa Usar esta imagen.' : ': sin imagen. Sube tu PNG para este aviso.') + (cfg.movimiento && matchMedia('(prefers-reduced-motion: reduce)').matches ? ' El movimiento reducido del sistema está activo.' : '');
    document.getElementById('fOwnIconRemove').disabled = !applied;
    document.getElementById('fOwnIconUse').disabled = !src;
    document.getElementById('fOwnIconAll').disabled = !src;
    updateMotionStatus();
  }
  function setupFineIconEditor() {
    const section = document.createElement('section');
    section.className = 'f-section';
    section.id = 'fIconStudio';
    section.innerHTML = '<h2>TU IMAGEN PARA CADA AVISO</h2><p class="f-deco-note">Sube tu propio PNG transparente para cada tipo de aviso. También puedes usar la misma imagen en todos. El archivo queda integrado en tu diseño.</p><label class="f-field">Aviso que quieres editar<select id="fIconEvent"></select></label><div id="fOwnIconThumb" aria-label="Vista previa de tu imagen">Sin imagen</div><div class="f-svg-actions"><button type="button" id="fOwnIconUpload">Subir mi PNG</button><button type="button" id="fOwnIconUse">Usar esta imagen</button><button type="button" id="fOwnIconRemove">Quitar imagen</button><button type="button" id="fOwnIconAll">Usar esta imagen en todos</button></div><input type="file" id="fOwnIconFile" accept="image/png,image/webp,image/jpeg" hidden><p id="fOwnIconStatus" role="status" aria-live="polite"></p><div class="f-grid" id="fSymbolSettings"></div>';
    editor.insertBefore(section, document.getElementById('fDecorations'));
    const select = document.getElementById('fIconEvent');
    for (const event in ICON_EVENTS) {
      const option = document.createElement('option');
      option.value = event;
      option.textContent = ICON_EVENTS[event][0];
      select.append(option);
    }
    select.onchange = () => {
      selectedIconEvent = select.value;
      document.getElementById('fSample').value = ICON_EVENTS[selectedIconEvent][1];
      updateFineGallery();
      preview();
    };
    field('fSymbolSettings', 'tamanoSimbolo', 'Tamaño de tu imagen · px', 'number');
    field('fSymbolSettings', 'marcoSimbolo', 'Marco', 'select', [['ninguno', 'Sin marco'], ['suave', 'Fondo suave'], ['contorno', 'Contorno'], ['redondo', 'Redondo']]);
    field('fSymbolSettings', 'animacionSimbolo', 'Movimiento', 'select', [['ninguna', 'Quieto'], ['respirar', 'Respiración sutil'], ['flotar', 'Flotación suave']]);
    const commit = () => {
      apply();
      sync();
      save();
      preview();
    };
    const focusEvent = event => {
      selectedIconEvent = event;
      select.value = event;
      document.getElementById('fSample').value = ICON_EVENTS[event][1];
    };
    document.getElementById('fOwnIconUse').onclick = () => {
      const image = cfg[imageKey(selectedIconEvent)] || latestOwnImage;
      if (!image) return;
      cfg[imageKey(selectedIconEvent)] = image;
      cfg.mostrarIcono = true;
      focusEvent(selectedIconEvent);
      commit();
      status('Imagen aplicada a ' + ICON_EVENTS[selectedIconEvent][0] + '.');
    };
    document.getElementById('fSample').addEventListener('change', () => {
      const sample = document.getElementById('fSample').value, event = eventForPreviewSample(sample);
      if (event) {
        selectedIconEvent = event;
        select.value = event;
        updateFineGallery();
      }
    });
    document.getElementById('fOwnIconUpload').onclick = () => document.getElementById('fOwnIconFile').click();
    document.getElementById('fOwnIconFile').onchange = async e => {
      const input = e.target, file = input.files[0], event = selectedIconEvent;
      if (!file) return;
      try {
        const image = await readOwnImage(file);
        latestOwnImage = image;
        cfg[imageKey(event)] = image;
        cfg.mostrarIcono = true;
        focusEvent(event);
        commit();
        status('Imagen aplicada a ' + ICON_EVENTS[event][0] + '.');
      } catch (error) {
        status(error.message);
      } finally {
        input.value = '';
      }
    };
    document.getElementById('fOwnIconRemove').onclick = () => {
      cfg[imageKey(selectedIconEvent)] = '';
      commit();
    };
    document.getElementById('fOwnIconAll').onclick = () => {
      const src = cfg[imageKey(selectedIconEvent)] || latestOwnImage;
      if (!src) return;
      for (const event in ICON_EVENTS) cfg[imageKey(event)] = src;
      cfg.mostrarIcono = true;
      focusEvent(selectedIconEvent);
      commit();
      status('Tu imagen se usará en todos los avisos.');
    };
    const observer = new MutationObserver(() => renderFineIcon(card));
    observer.observe(card, {
      attributes: true,
      attributeFilter: ['class', 'data-icono']
    });
    renderFineIcon(card);
    updateFineGallery();
  }
  function installRasterArt() {
    for (const [, key] of CATALOG) {
      const wrap = card.querySelector('[data-decoration="' + key + '"]');
      if (key === 'calabaza') wrap.querySelector('.calabaza-fondo').innerHTML = rasterImage(key); else if (key === 'arana') wrap.querySelector('.arana').innerHTML = rasterImage(key); else if (key === 'murcielagos') {
        wrap.querySelectorAll('.murcielago').forEach((e, i) => {
          e.innerHTML = i === 0 ? rasterImage(key) : '';
          e.classList.toggle('f-raster-flock', i === 0);
          if (i > 0) e.style.display = 'none';
        });
      } else if (key === 'nevada') wrap.innerHTML = Array.from({
        length: 10
      }, (_, i) => '<span class="f-snowflake" style="--i:' + i + '">' + rasterImage(key) + '</span>').join(''); else if (key === 'luces') wrap.innerHTML = '<div class="f-raster-lights">' + rasterImage(key) + '</div>'; else wrap.innerHTML = '<div class="f-deco-art">' + rasterImage(key) + '</div>';
    }
  }
  function applyRasterOptions() {
    for (const {key, wrap} of manualRefs(card)) {
      setStyleValue(wrap.style, '--art-scale', cfg['tamDecor_' + key] / 100);
      const opacity = String(cfg['alphaDecor_' + key] / 100);
      if (wrap.style.opacity !== opacity) wrap.style.opacity = opacity;
    }
  }
  function setupRasterEditor() {
    for (const [, key, label] of CATALOG) {
      const row = document.getElementById('fDecorRow-' + key);
      row.querySelector('.f-art-thumb').innerHTML = rasterImage(key);
      const adjustments = document.createElement('details');
      adjustments.className = 'f-art-adjust';
      adjustments.innerHTML = '<summary>Tamaño y transparencia</summary><div id="fArtAdjust-' + key + '" class="f-grid"></div>';
      row.append(adjustments);
      field('fArtAdjust-' + key, 'tamDecor_' + key, 'Tamaño · %', 'number');
      field('fArtAdjust-' + key, 'alphaDecor_' + key, 'Opacidad · %', 'number');
    }
    const noteDecor = document.querySelector('#fDecorations>.f-deco-note');
    noteDecor.textContent = 'Ilustraciones transparentes independientes. Conserva la posición de cada pieza y ajusta su tamaño y opacidad. Todas las imágenes están integradas en el archivo.';
  }
  let manualSelected = '';
  function manualCarrier(wrap) {
    let carrier = wrap.querySelector(':scope > [data-manual-carrier]');
    if (!carrier) {
      carrier = document.createElement('div');
      carrier.dataset.manualCarrier = '';
      while (wrap.firstChild) carrier.append(wrap.firstChild);
      wrap.append(carrier);
    }
    return carrier;
  }
  function paintManualPiece(wrap, key) {
    manualCarrier(wrap).style.transform = 'translate(' + cfg['moverX_' + key] * wrap.parentElement.offsetWidth / 100 + 'px,' + cfg['moverY_' + key] * wrap.parentElement.offsetHeight / 100 + 'px)';
    wrap.dataset.manualFree = String(cfg['moverX_' + key] !== 0 || cfg['moverY_' + key] !== 0);
    wrap.style.setProperty('--flip-x', cfg['espejoH_' + key] ? -1 : 1);
    wrap.style.setProperty('--flip-y', cfg['espejoV_' + key] ? -1 : 1);
  }
  function updateManualToolbar() {
    const label = document.getElementById('fManualChosen');
    if (!label) return;
    const entry = CATALOG.find(([, key]) => key === manualSelected);
    label.textContent = entry && cfg[manualSelected] ? entry[2] : 'Clic y arrastra una decoración · cambia el tamaño desde sus controles';
    document.getElementById('fManualCoords').textContent = entry && cfg[manualSelected] ? 'X ' + cfg['moverX_' + manualSelected] + '% · Y ' + cfg['moverY_' + manualSelected] + '%' : '';
    document.getElementById('fManualReset').disabled = !entry || !cfg[manualSelected];
  }
  function setupManualEditor() {
    const toolbar = document.createElement('div');
    toolbar.id = 'fManualToolbar';
    toolbar.innerHTML = '<strong id="fManualChosen"></strong><output id="fManualCoords" aria-live="polite"></output><button type="button" id="fManualReset">Restablecer posición</button>';
    stage.append(toolbar);
    document.getElementById('fManualReset').onclick = () => {
      if (!manualSelected) return;
      cfg['moverX_' + manualSelected] = 0;
      cfg['moverY_' + manualSelected] = 0;
      apply();
      sync();
      save();
      preview();
    };
    for (const [, key] of CATALOG) {
      const row = document.getElementById('fDecorRow-' + key);
      row.querySelector('summary').textContent = 'Posición, tamaño, rotación, espejo y transparencia';
      field('fArtAdjust-' + key, 'moverX_' + key, 'Desplazamiento horizontal · %', 'number');
      field('fArtAdjust-' + key, 'moverY_' + key, 'Desplazamiento vertical · %', 'number');
      field('fArtAdjust-' + key, 'rotacion_' + key, 'Rotación · grados', 'number');
      row.querySelector('[data-setting="rotacion_' + key + '"]').step = '1';
      field('fArtAdjust-' + key, 'espejoH_' + key, 'Espejo horizontal', 'checkbox');
      field('fArtAdjust-' + key, 'espejoV_' + key, 'Espejo vertical', 'checkbox');
      for (const axis of ['X', 'Y']) row.querySelector('[data-setting="mover' + axis + '_' + key + '"]').step = '.1';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'f-move-this';
      button.textContent = 'Seleccionar';
      button.onclick = () => {
        if (!cfg[key]) cfg[key] = true;
        manualSelected = key;
        apply();
        sync();
        save();
        preview();
      };
      row.append(button);
    }
    document.querySelector('#fDecorations>.f-deco-note').textContent = 'Clic y arrastra para mover. La pieza seleccionada tiene tamaño, rotación y espejo junto a la tarjeta. Arrastra la esquina de la tarjeta para cambiar su tamaño. Se conserva también este menú completo. Las imágenes se recortan únicamente en el borde de la notificación.';
    updateManualToolbar();
  }
  function setupManualPreview(target) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    style.textContent = '#notificacion[data-editing="true"] .f-decoration *{animation-play-state:paused!important}#notificacion .murcielago.f-raster-flock{display:block}html,body{touch-action:none}.f-canvas-controls[hidden],.f-canvas-handle[hidden]{display:none}.f-canvas-controls{position:fixed;z-index:40;display:flex;gap:5px;align-items:center;flex-wrap:wrap;color:#eadff2;font:12px Arial,sans-serif}.f-canvas-controls button{padding:6px 8px;color:#eadff2;background:#251e30;border:1px solid #675476;border-radius:6px;cursor:pointer}.f-canvas-controls button[aria-pressed=true]{background:#654576}.f-canvas-controls input{width:90px;accent-color:#c69fe6}.f-canvas-handle{position:fixed;z-index:50;width:17px;height:17px;border-radius:5px;border:2px solid #eee0ff;background:#71518a;color:white;cursor:nwse-resize;padding:0;touch-action:none}.f-canvas-handle[data-resize=card]{background:#292231}';
    doc.head.append(style);
    const ui = doc.createElement('div');
    ui.className = 'f-canvas-controls';
    ui.dataset.canvasUi = '';
    ui.innerHTML = '<button type="button" data-flip="H" aria-label="Espejo horizontal">↔ Espejo</button><button type="button" data-flip="V" aria-label="Espejo vertical">↕ Espejo</button><label>Tamaño <input type="range" min="30" max="200" step="1" aria-label="Tamaño de la decoración"></label><output></output><label>Giro <input type="range" min="-180" max="180" step="1" aria-label="Rotación de la decoración"></label><output data-angle></output><button type="button" data-reset-angle aria-label="Restablecer rotación">0°</button>';
    doc.body.append(ui);
    const imageHandle = doc.createElement('button');
    imageHandle.className = 'f-canvas-handle';
    imageHandle.dataset.resize = 'image';
    imageHandle.setAttribute('aria-label', 'Cambiar tamaño de la decoración');
    imageHandle.title = 'Arrastra para cambiar el tamaño de la imagen';
    doc.body.append(imageHandle);
    const cardHandle = doc.createElement('button');
    cardHandle.className = 'f-canvas-handle';
    cardHandle.dataset.resize = 'card';
    cardHandle.setAttribute('aria-label', 'Cambiar tamaño de la notificación');
    cardHandle.title = 'Arrastra para cambiar ancho y alto de la notificación';
    doc.body.append(cardHandle);
    const refs = new Map(CATALOG.map(([, key]) => [key, {
      wrap: target.querySelector('[data-decoration="' + key + '"]'),
      live: card.querySelector('[data-decoration="' + key + '"]')
    }]));
    for (const r of refs.values()) {
      r.carrier = manualCarrier(r.wrap);
      r.liveCarrier = manualCarrier(r.live);
    }
    const alphaCache = new WeakMap();
    let geometries = null, drag = null, pending = null, raf = 0, hoverEvent = null;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v)), round = n => Math.round(n * 10) / 10;
    function cacheGeometry() {
      const cr = target.getBoundingClientRect();
      const pieces = [];
      for (const [, key] of CATALOG) {
        if (!cfg[key] || cfg['alphaDecor_' + key] === 0 || key === 'calabaza' && cfg.opacidad === 0) continue;
        for (const img of refs.get(key).wrap.querySelectorAll('img')) {
          if (!img.complete || !img.naturalWidth || !img.getClientRects().length) continue;
          let a = alphaCache.get(img);
          if (!a) {
            const c = doc.createElement('canvas');
            c.width = c.height = 96;
            const ctx = c.getContext('2d', {
              willReadFrequently: true
            });
            ctx.drawImage(img, 0, 0, 96, 96);
            a = ctx.getImageData(0, 0, 96, 96).data;
            alphaCache.set(img, a);
          }
          const r = img.getBoundingClientRect(), cs = getComputedStyle(img), s = cs.scale.split(' ').map(Number);
          let angle = parseFloat(cs.rotate) || 0;
          for (let parent = img.parentElement; parent && parent !== target; parent = parent.parentElement) {
            const tr = getComputedStyle(parent).transform;
            if (tr !== 'none') {
              const m = new DOMMatrixReadOnly(tr);
              angle += Math.atan2(m.b, m.a) * 180 / Math.PI;
            }
          }
          pieces.push({
            key,
            img,
            r,
            alpha: a,
            w: img.offsetWidth * Math.abs(s[0] || 1),
            h: img.offsetHeight * Math.abs(s[1] || s[0] || 1),
            cos: Math.cos(angle * Math.PI / 180),
            sin: Math.sin(angle * Math.PI / 180)
          });
        }
      }
      pieces.sort((a, b) => a.r.width * a.r.height - b.r.width * b.r.height);
      geometries = {
        card: cr,
        pieces
      };
      return geometries;
    }
    function pick(x, y) {
      const {card: r, pieces} = geometries || cacheGeometry();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) return '';
      for (const p of pieces) {
        const b = p.r;
        if (x < b.left || x > b.right || y < b.top || y > b.bottom) continue;
        const dx = x - (b.left + b.width / 2), dy = y - (b.top + b.height / 2), lx = dx * p.cos + dy * p.sin, ly = -dx * p.sin + dy * p.cos;
        const fit = Math.min(p.w / p.img.naturalWidth, p.h / p.img.naturalHeight), w = p.img.naturalWidth * fit, h = p.img.naturalHeight * fit;
        let u = lx / w + .5, v = ly / h + .5;
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        if (cfg['espejoH_' + p.key]) u = 1 - u;
        if (cfg['espejoV_' + p.key]) v = 1 - v;
        if (p.alpha[(clamp(Math.floor(v * 96), 0, 95) * 96 + clamp(Math.floor(u * 96), 0, 95)) * 4 + 3] > 24) return p.key;
      }
      return '';
    }
    function positionUI() {
      const r = target.getBoundingClientRect(), selected = manualSelected && cfg[manualSelected];
      ui.hidden = !selected;
      imageHandle.hidden = !selected;
      ui.style.left = Math.max(8, r.left) + 'px';
      ui.style.top = Math.max(8, r.top - 86) + 'px';
      ui.style.maxWidth = r.width + 'px';
      cardHandle.style.left = r.right - 6 + 'px';
      cardHandle.style.top = r.bottom - 6 + 'px';
      if (selected) {
        ui.querySelector('[aria-label="Rotación de la decoración"]').value = cfg['rotacion_' + manualSelected];
        ui.querySelector('[data-angle]').textContent = cfg['rotacion_' + manualSelected] + '°';
        ui.querySelector('input').value = cfg['tamDecor_' + manualSelected];
        ui.querySelector('output').textContent = cfg['tamDecor_' + manualSelected] + '%';
        ui.querySelectorAll('[data-flip]').forEach(b => b.setAttribute('aria-pressed', String(cfg['espejo' + b.dataset.flip + '_' + manualSelected])));
        const img = refs.get(manualSelected).wrap.querySelector('img');
        if (img) {
          const b = img.getBoundingClientRect();
          imageHandle.style.left = clamp(b.right - 9, r.left + 4, r.right - 24) + 'px';
          imageHandle.style.top = clamp(b.bottom - 9, r.top + 4, r.bottom - 24) + 'px';
        }
      }
    }
    function commit() {
      apply();
      sync();
      save();
      geometries = null;
      positionUI();
    }
    let angleFrame = 0;
    const angleInput = ui.querySelector('[aria-label="Rotación de la decoración"]');
    function paintAngle() {
      angleFrame = 0;
      if (!manualSelected) return;
      const angle = cfg['rotacion_' + manualSelected] + 'deg';
      for (const wrap of [refs.get(manualSelected).wrap, refs.get(manualSelected).live]) setStyleValue(wrap.style, '--rotacion-deco', angle);
      ui.querySelector('[data-angle]').textContent = cfg['rotacion_' + manualSelected] + '°';
      geometries = null;
      positionUI();
    }
    angleInput.oninput = () => {
      if (!manualSelected) return;
      cfg['rotacion_' + manualSelected] = Number(angleInput.value);
      if (!angleFrame) angleFrame = window.requestAnimationFrame(paintAngle);
    };
    angleInput.onchange = () => {
      if (angleFrame) {
        window.cancelAnimationFrame(angleFrame);
        angleFrame = 0;
      }
      paintAngle();
      commit();
    };
    ui.querySelector('[data-reset-angle]').onclick = () => {
      if (!manualSelected) return;
      cfg['rotacion_' + manualSelected] = 0;
      paintAngle();
      commit();
    };
    ui.querySelectorAll('[data-flip]').forEach(b => b.onclick = () => {
      if (!manualSelected) return;
      const key = 'espejo' + b.dataset.flip + '_' + manualSelected;
      cfg[key] = !cfg[key];
      for (const wrap of [refs.get(manualSelected).wrap, refs.get(manualSelected).live]) wrap.style.setProperty(b.dataset.flip === 'H' ? '--flip-x' : '--flip-y', cfg[key] ? -1 : 1);
      commit();
    });
    ui.querySelector('input').oninput = e => {
      if (!manualSelected) return;
      cfg['tamDecor_' + manualSelected] = Number(e.target.value);
      for (const wrap of [refs.get(manualSelected).wrap, refs.get(manualSelected).live]) wrap.style.setProperty('--art-scale', cfg['tamDecor_' + manualSelected] / 100);
      ui.querySelector('output').textContent = cfg['tamDecor_' + manualSelected] + '%';
      geometries = null;
      positionUI();
    };
    ui.querySelector('input').onchange = commit;
    function flush() {
      raf = 0;
      if (!drag || !pending) return;
      const e = pending;
      pending = null;
      const dx = e.x - drag.x, dy = e.y - drag.y;
      if (drag.mode === 'card') {
        cfg.ancho = Math.round(clamp(drag.width + dx * 2, ranges.ancho[0], ranges.ancho[1]));
        cfg.alto = Math.round(clamp(drag.height + dy * 2, ranges.alto[0], ranges.alto[1]));
        target.style.width = cfg.ancho + 'px';
        target.style.minHeight = cfg.alto + 'px';
        cardHandle.style.left = drag.cx + cfg.ancho / 2 - 6 + 'px';
        cardHandle.style.top = drag.cy + cfg.alto / 2 - 6 + 'px';
      } else if (drag.mode === 'image') {
        cfg['tamDecor_' + drag.key] = Math.round(clamp(drag.size + (dx + dy) * 100 / drag.basis, 30, 200));
        for (const wrap of [drag.ref.wrap, drag.ref.live]) wrap.style.setProperty('--art-scale', cfg['tamDecor_' + drag.key] / 100);
        ui.querySelector('input').value = cfg['tamDecor_' + drag.key];
        ui.querySelector('output').textContent = cfg['tamDecor_' + drag.key] + '%';
      } else {
        cfg['moverX_' + drag.key] = round(clamp(drag.startX + dx / drag.width * 100, -100, 100));
        cfg['moverY_' + drag.key] = round(clamp(drag.startY + dy / drag.height * 100, -100, 100));
        const t = 'translate(' + cfg['moverX_' + drag.key] * drag.width / 100 + 'px,' + cfg['moverY_' + drag.key] * drag.height / 100 + 'px)';
        drag.ref.carrier.style.transform = t;
        drag.ref.liveCarrier.style.transform = t;
        drag.ref.wrap.dataset.manualFree = 'true';
        drag.ref.live.dataset.manualFree = 'true';
        imageHandle.style.left = clamp(drag.handleX + dx, drag.left + 4, drag.left + drag.width - 24) + 'px';
        imageHandle.style.top = clamp(drag.handleY + dy, drag.top + 4, drag.top + drag.height - 24) + 'px';
      }
    }
    doc.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const mode = e.target.dataset?.resize;
      if (e.target.closest('.f-canvas-controls')) return;
      geometries = null;
      const key = mode === 'card' ? '' : mode === 'image' ? manualSelected : pick(e.clientX, e.clientY);
      if (!mode && !key) return;
      e.preventDefault();
      target.dataset.editing = 'true';
      if (key) manualSelected = key;
      updateManualToolbar();
      positionUI();
      const r = target.getBoundingClientRect(), ref = key ? refs.get(key) : null;
      drag = {
        mode: mode || 'move',
        key,
        ref,
        x: e.clientX,
        y: e.clientY,
        startX: cfg['moverX_' + key],
        startY: cfg['moverY_' + key],
        width: r.width,
        height: r.height,
        left: r.left,
        top: r.top,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        size: cfg['tamDecor_' + key],
        basis: Math.max(60, ref?.wrap.querySelector('img')?.getBoundingClientRect().width || 100),
        handleX: parseFloat(imageHandle.style.left) || 0,
        handleY: parseFloat(imageHandle.style.top) || 0
      };
      doc.documentElement.style.cursor = mode ? 'nwse-resize' : 'grabbing';
      doc.documentElement.setPointerCapture(e.pointerId);
    }, true);
    doc.addEventListener('pointermove', e => {
      if (drag) {
        e.preventDefault();
        pending = {
          x: e.clientX,
          y: e.clientY
        };
        if (!raf) raf = window.requestAnimationFrame(flush);
      } else {
        hoverEvent = {
          x: e.clientX,
          y: e.clientY
        };
        if (!raf) raf = window.requestAnimationFrame(() => {
          raf = 0;
          if (!drag && hoverEvent) doc.documentElement.style.cursor = pick(hoverEvent.x, hoverEvent.y) ? 'grab' : '';
        });
      }
    }, true);
    const finish = () => {
      if (!drag) return;
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
      flush();
      drag = null;
      delete target.dataset.editing;
      doc.documentElement.style.cursor = '';
      commit();
      status('Cambios guardados.');
    };
    doc.addEventListener('pointerup', finish, true);
    doc.addEventListener('pointercancel', finish, true);
    doc.documentElement.addEventListener('lostpointercapture', finish);
    doc.defaultView.addEventListener('resize', () => {
      geometries = null;
      positionUI();
    });
    for (const img of target.querySelectorAll('img')) img.addEventListener('load', () => {
      geometries = null;
      positionUI();
    }, {
      once: true
    });
    target._streamnestRefresh = () => {
      geometries = null;
      positionUI();
    };
    doc.defaultView.addEventListener('unload', () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (angleFrame) window.cancelAnimationFrame(angleFrame);
    }, {
      once: true
    });
    positionUI();
    target.dataset.manualReady = 'true';
  }
  let previewFrameRequest = 0, previewMustReplay = false, editorFrameRequest = 0, editorSaveTimer = 0;
  const manualRefsCache = new WeakMap();
  const sceneLayoutCache = new WeakMap();
  let cardLayoutRequest = 0;
  function scheduleCardLayout() {
    if (!cardLayoutRequest) cardLayoutRequest = window.requestAnimationFrame(() => {
      cardLayoutRequest = 0;
      fitPosition();
      protectContent(card);
    });
  }
  function arrangeSeasonScene(target) {
    const signature = target.offsetHeight + '|' + CATALOG.map(([, key]) => target.querySelector('[data-decoration="' + key + '"]')?.dataset.decoPosition).join('|');
    if (sceneLayoutCache.get(target) === signature) return;
    sceneLayoutCache.set(target, signature);
    arrangeSeasonSceneOriginal(target);
  }
  function manualRefs(target) {
    let refs = manualRefsCache.get(target);
    if (!refs) {
      refs = CATALOG.map(([, key]) => {
        const wrap = target.querySelector('[data-decoration="' + key + '"]');
        return {
          key,
          wrap,
          carrier: manualCarrier(wrap)
        };
      });
      manualRefsCache.set(target, refs);
    }
    return refs;
  }
  function setStyleValue(style, key, value) {
    value = String(value);
    if (style.getPropertyValue(key) !== value) style.setProperty(key, value);
  }
  function applyManualPositions(target) {
    const width = target.offsetWidth, height = target.offsetHeight;
    for (const {key, wrap, carrier} of manualRefs(target)) {
      const transform = 'translate(' + cfg['moverX_' + key] * width / 100 + 'px,' + cfg['moverY_' + key] * height / 100 + 'px)';
      if (carrier.style.transform !== transform) carrier.style.transform = transform;
      const moved = String(cfg['moverX_' + key] !== 0 || cfg['moverY_' + key] !== 0);
      if (wrap.dataset.manualFree !== moved) wrap.dataset.manualFree = moved;
      setStyleValue(wrap.style, '--flip-x', cfg['espejoH_' + key] ? -1 : 1);
      setStyleValue(wrap.style, '--flip-y', cfg['espejoV_' + key] ? -1 : 1);
      setStyleValue(wrap.style, '--rotacion-deco', cfg['rotacion_' + key] + 'deg');
    }
    updateManualToolbar();
  }
  const previewMotionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  previewMotionPreference.addEventListener('change', e => {
    if (e.matches) $('fPreview')?.contentDocument?.getElementById('notificacion')?._entryAnimation?.cancel();
    updateFineGallery();
  });
  function playPreviewEntry(target) {
    target._entryAnimation?.cancel();
    target._entryMode = cfg.animacion;
    target._entryMotion = cfg.movimiento;
    if (!cfg.movimiento || cfg.animacion === 'ninguna' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const end = {
      opacity: 1,
      transform: 'translate(-50%,-50%) scale(1)'
    }, start = cfg.animacion === 'fundido' ? {
      opacity: 0,
      transform: end.transform
    } : cfg.animacion === 'zoom' ? {
      opacity: 0,
      transform: 'translate(-50%,-50%) scale(.8)'
    } : {
      opacity: 0,
      transform: 'translate(-50%,calc(-50% + 25px)) scale(.96)'
    };
    target._entryAnimation = target.animate([start, end], {
      duration: 450,
      easing: 'cubic-bezier(.18,.88,.3,1)',
      fill: 'none'
    });
  }
  function preview(force = false) {
    previewMustReplay = previewMustReplay || force === true;
    if (!previewFrameRequest) previewFrameRequest = window.requestAnimationFrame(() => {
      previewFrameRequest = 0;
      if (!document.body.classList.contains('f-editor-open')) return;
      const frame = $('fPreview').contentDocument, target = frame?.getElementById('notificacion');
      if (!target?.dataset.manualReady || previewMustReplay) {
        previewMustReplay = false;
        rebuildPreview();
        return;
      }
      syncPreview(frame, target);
    });
  }
  function syncPreview(frame, target) {
    syncLocalFonts(frame);
    ensureActiveAssets(target);
    if (frame.documentElement.style.cssText !== document.documentElement.style.cssText) frame.documentElement.style.cssText = document.documentElement.style.cssText;
    const sourceLink = document.querySelector('[data-streamnest-webfonts]');
    if (sourceLink) {
      let link = frame.querySelector('[data-streamnest-webfonts]');
      if (!link) {
        link = sourceLink.cloneNode(true);
        frame.head.append(link);
      } else if (link.href !== sourceLink.href) link.href = sourceLink.href;
    }
    for (const {key, wrap} of manualRefs(target)) {
      const source = card.querySelector('[data-decoration="' + key + '"]');
      if (wrap.style.cssText !== source.style.cssText) wrap.style.cssText = source.style.cssText;
      if (wrap.dataset.decoPosition !== source.dataset.decoPosition) wrap.dataset.decoPosition = source.dataset.decoPosition;
      if (source.dataset.sceneRole) wrap.dataset.sceneRole = source.dataset.sceneRole;
    }
    target.style.cssText = card.style.cssText;
    Object.assign(target.style, {
      left: '50%',
      top: '50%',
      bottom: 'auto',
      zoom: '1',
      transform: 'translate(-50%,-50%)',
      maxWidth: 'calc(100vw - 35px)'
    });
    target.className = card.className;
    target.classList.remove('t-error', 't-info', 't-cooldown');
    target.classList.add('visible');
    for (const name of ['tema', 'animacion', 'movimiento', 'iconoPersonal']) target.dataset[name] = card.dataset[name];
    const p = PRUEBAS[$('fSample').value]()[0], points = p.evento === 'MostrarPuntos', info = TIPOS[points ? 'puntos' : p.tipo] || TIPOS.info;
    if (info.tema) target.classList.add(info.tema);
    target.dataset.icono = info.icono;
    const find = id => target.querySelector('#' + id), text = (id, value) => {
      const e = find(id);
      value = String(value);
      if (e.textContent !== value) e.textContent = value;
    };
    text('titulo', points ? '¡Tus puntos!' : p.titulo || '');
    find('titulo').style.display = '';
    text('usuario', p.usuario || '');
    text('puntos', Number(p.puntos || 0).toLocaleString('en-US'));
    find('bloquePuntos').style.display = points ? '' : 'none';
    find('bloqueAviso').style.display = points ? 'none' : '';
    text('avisoUsuario', p.usuario || '');
    text('avisoTexto', p.mensaje || '');
    const list = find('avisoLineas'), lines = p.lineas || [];
    if (JSON.stringify([...list.children].map(e => e.textContent)) !== JSON.stringify(lines)) {
      list.replaceChildren(...lines.map(s => {
        const li = frame.createElement('li');
        li.textContent = s;
        return li;
      }));
    }
    list.style.display = p.lineas ? '' : 'none';
    protectContent(target);
    applyManualPositions(target);
    renderFineIcon(target);
    target._streamnestRefresh?.();
    if (target._entryMode !== cfg.animacion || target._entryMotion !== cfg.movimiento) playPreviewEntry(target);
  }
  function queueEditorUpdate() {
    if (!editorFrameRequest) editorFrameRequest = window.requestAnimationFrame(() => {
      editorFrameRequest = 0;
      apply();
      sync(false);
      preview();
    });
    clearTimeout(editorSaveTimer);
    editorSaveTimer = setTimeout(() => {
      editorSaveTimer = 0;
      save();
    }, 180);
  }
  window.addEventListener('pagehide', () => {
    if (editorSaveTimer) {
      clearTimeout(editorSaveTimer);
      editorSaveTimer = 0;
      save();
    }
  });
  function updateMotionStatus() {
    const label = document.getElementById('fMotionStatus'), button = document.getElementById('fMotionDemo');
    if (!label || !button) return;
    const hasImage = !!cfg[imageKey(selectedIconEvent)], reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    button.disabled = !hasImage;
    button.textContent = reduced ? 'Probar aquí una vez' : 'Probar animación';
    label.textContent = !hasImage ? 'Primero sube y aplica tu imagen para este aviso.' : reduced ? 'El sistema reduce el movimiento automático. Puedes hacer una prueba manual aquí.' : !cfg.movimiento ? 'Movimiento desactivado. Probar animación lo activa.' : cfg.animacionSimbolo === 'ninguna' ? 'Tu imagen está en Quieto. Elige un movimiento o pulsa Probar animación.' : 'Movimiento activo: ' + (cfg.animacionSimbolo === 'flotar' ? 'flotación' : 'respiración') + '. Se muestra en la miniatura y en la tarjeta.';
  }
  function setupMotionDemo() {
    const panel = document.createElement('div');
    panel.className = 'f-motion-demo';
    panel.innerHTML = '<button type="button" id="fMotionDemo">Probar animación</button><p id="fMotionStatus" role="status" aria-live="polite"></p>';
    document.getElementById('fIconStudio').append(panel);
    document.getElementById('fMotionDemo').onclick = () => {
      if (!cfg[imageKey(selectedIconEvent)]) return;
      cfg.movimiento = true;
      if (cfg.animacionSimbolo === 'ninguna') cfg.animacionSimbolo = 'flotar';
      document.getElementById('fSample').value = ICON_EVENTS[selectedIconEvent][1];
      apply();
      sync();
      save();
      preview();
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        const target = document.getElementById('fPreview').contentDocument?.getElementById('notificacion'), holder = target?.querySelector('.f-fine-holder');
        if (!holder?.querySelector('img')) return;
        holder._manualMotion?.cancel();
        const frames = cfg.animacionSimbolo === 'respirar' ? [{
          opacity: 1,
          transform: 'scale(1)'
        }, {
          opacity: .45,
          transform: 'scale(.92)'
        }, {
          opacity: 1,
          transform: 'scale(1)'
        }] : [{
          transform: 'translateY(0)'
        }, {
          transform: 'translateY(-8px)'
        }, {
          transform: 'translateY(0)'
        }];
        holder._manualMotion = holder.animate(frames, {
          duration: 1400,
          easing: 'ease-in-out',
          iterations: 1
        });
        document.getElementById('fMotionStatus').textContent = 'Reproduciendo la prueba en la tarjeta…';
        holder._manualMotion.finished.then(updateMotionStatus).catch(() => {});
      }));
    };
    updateMotionStatus();
  }
  const FONT_ASSETS = {
    "halloween": {
      "name": "Creepster",
      "variants": [{
        "weight": 400,
        "asset": "font-halloween-400"
      }]
    },
    "moderna": {
      "name": "Rajdhani",
      "variants": [{
        "weight": 400,
        "asset": "font-moderna-400"
      }, {
        "weight": 500,
        "asset": "font-moderna-500"
      }, {
        "weight": 600,
        "asset": "font-moderna-600"
      }, {
        "weight": 700,
        "asset": "font-moderna-700"
      }]
    },
    "inter": {
      "name": "Inter",
      "variants": [{
        "weight": 400,
        "asset": "font-inter-400"
      }, {
        "weight": 500,
        "asset": "font-inter-500"
      }, {
        "weight": 600,
        "asset": "font-inter-600"
      }, {
        "weight": 700,
        "asset": "font-inter-700"
      }]
    },
    "poppins": {
      "name": "Poppins",
      "variants": [{
        "weight": 400,
        "asset": "font-poppins-400"
      }, {
        "weight": 500,
        "asset": "font-poppins-500"
      }, {
        "weight": 600,
        "asset": "font-poppins-600"
      }, {
        "weight": 700,
        "asset": "font-poppins-700"
      }]
    },
    "montserrat": {
      "name": "Montserrat",
      "variants": [{
        "weight": 400,
        "asset": "font-montserrat-400"
      }, {
        "weight": 500,
        "asset": "font-montserrat-500"
      }, {
        "weight": 600,
        "asset": "font-montserrat-600"
      }, {
        "weight": 700,
        "asset": "font-montserrat-700"
      }]
    },
    "roboto": {
      "name": "Roboto",
      "variants": [{
        "weight": 400,
        "asset": "font-roboto-400"
      }, {
        "weight": 500,
        "asset": "font-roboto-500"
      }, {
        "weight": 600,
        "asset": "font-roboto-600"
      }, {
        "weight": 700,
        "asset": "font-roboto-700"
      }]
    },
    "barlow": {
      "name": "Barlow",
      "variants": [{
        "weight": 400,
        "asset": "font-barlow-400"
      }, {
        "weight": 500,
        "asset": "font-barlow-500"
      }, {
        "weight": 600,
        "asset": "font-barlow-600"
      }, {
        "weight": 700,
        "asset": "font-barlow-700"
      }]
    },
    "roboto-condensed": {
      "name": "Roboto Condensed",
      "variants": [{
        "weight": 400,
        "asset": "font-roboto-condensed-400"
      }, {
        "weight": 500,
        "asset": "font-roboto-condensed-500"
      }, {
        "weight": 600,
        "asset": "font-roboto-condensed-600"
      }, {
        "weight": 700,
        "asset": "font-roboto-condensed-700"
      }]
    },
    "barlow-condensed": {
      "name": "Barlow Condensed",
      "variants": [{
        "weight": 400,
        "asset": "font-barlow-condensed-400"
      }, {
        "weight": 500,
        "asset": "font-barlow-condensed-500"
      }, {
        "weight": 600,
        "asset": "font-barlow-condensed-600"
      }, {
        "weight": 700,
        "asset": "font-barlow-condensed-700"
      }]
    },
    "rubik": {
      "name": "Rubik",
      "variants": [{
        "weight": 400,
        "asset": "font-rubik-400"
      }, {
        "weight": 500,
        "asset": "font-rubik-500"
      }, {
        "weight": 600,
        "asset": "font-rubik-600"
      }, {
        "weight": 700,
        "asset": "font-rubik-700"
      }]
    },
    "sora": {
      "name": "Sora",
      "variants": [{
        "weight": 400,
        "asset": "font-sora-400"
      }, {
        "weight": 500,
        "asset": "font-sora-500"
      }, {
        "weight": 600,
        "asset": "font-sora-600"
      }, {
        "weight": 700,
        "asset": "font-sora-700"
      }]
    },
    "dm-sans": {
      "name": "DM Sans",
      "variants": [{
        "weight": 400,
        "asset": "font-dm-sans-400"
      }, {
        "weight": 500,
        "asset": "font-dm-sans-500"
      }, {
        "weight": 600,
        "asset": "font-dm-sans-600"
      }, {
        "weight": 700,
        "asset": "font-dm-sans-700"
      }]
    },
    "outfit": {
      "name": "Outfit",
      "variants": [{
        "weight": 400,
        "asset": "font-outfit-400"
      }, {
        "weight": 500,
        "asset": "font-outfit-500"
      }, {
        "weight": 600,
        "asset": "font-outfit-600"
      }, {
        "weight": 700,
        "asset": "font-outfit-700"
      }]
    },
    "bebas": {
      "name": "Bebas Neue",
      "variants": [{
        "weight": 400,
        "asset": "font-bebas-400"
      }]
    },
    "anton": {
      "name": "Anton",
      "variants": [{
        "weight": 400,
        "asset": "font-anton-400"
      }]
    },
    "space-grotesk": {
      "name": "Space Grotesk",
      "variants": [{
        "weight": 400,
        "asset": "font-space-grotesk-400"
      }, {
        "weight": 500,
        "asset": "font-space-grotesk-500"
      }, {
        "weight": 600,
        "asset": "font-space-grotesk-600"
      }, {
        "weight": 700,
        "asset": "font-space-grotesk-700"
      }]
    },
    "oswald": {
      "name": "Oswald",
      "variants": [{
        "weight": 400,
        "asset": "font-oswald-400"
      }, {
        "weight": 500,
        "asset": "font-oswald-500"
      }, {
        "weight": 600,
        "asset": "font-oswald-600"
      }, {
        "weight": 700,
        "asset": "font-oswald-700"
      }]
    },
    "russo": {
      "name": "Russo One",
      "variants": [{
        "weight": 400,
        "asset": "font-russo-400"
      }]
    },
    "orbitron": {
      "name": "Orbitron",
      "variants": [{
        "weight": 400,
        "asset": "font-orbitron-400"
      }, {
        "weight": 500,
        "asset": "font-orbitron-500"
      }, {
        "weight": 600,
        "asset": "font-orbitron-600"
      }, {
        "weight": 700,
        "asset": "font-orbitron-700"
      }]
    },
    "teko": {
      "name": "Teko",
      "variants": [{
        "weight": 400,
        "asset": "font-teko-400"
      }, {
        "weight": 500,
        "asset": "font-teko-500"
      }, {
        "weight": 600,
        "asset": "font-teko-600"
      }, {
        "weight": 700,
        "asset": "font-teko-700"
      }]
    },
    "exo": {
      "name": "Exo 2",
      "variants": [{
        "weight": 400,
        "asset": "font-exo-400"
      }, {
        "weight": 500,
        "asset": "font-exo-500"
      }, {
        "weight": 600,
        "asset": "font-exo-600"
      }, {
        "weight": 700,
        "asset": "font-exo-700"
      }]
    },
    "oxanium": {
      "name": "Oxanium",
      "variants": [{
        "weight": 400,
        "asset": "font-oxanium-400"
      }, {
        "weight": 500,
        "asset": "font-oxanium-500"
      }, {
        "weight": 600,
        "asset": "font-oxanium-600"
      }, {
        "weight": 700,
        "asset": "font-oxanium-700"
      }]
    },
    "chakra": {
      "name": "Chakra Petch",
      "variants": [{
        "weight": 400,
        "asset": "font-chakra-400"
      }, {
        "weight": 500,
        "asset": "font-chakra-500"
      }, {
        "weight": 600,
        "asset": "font-chakra-600"
      }, {
        "weight": 700,
        "asset": "font-chakra-700"
      }]
    },
    "black-ops": {
      "name": "Black Ops One",
      "variants": [{
        "weight": 400,
        "asset": "font-black-ops-400"
      }]
    },
    "bangers": {
      "name": "Bangers",
      "variants": [{
        "weight": 400,
        "asset": "font-bangers-400"
      }]
    },
    "pirata": {
      "name": "Pirata One",
      "variants": [{
        "weight": 400,
        "asset": "font-pirata-400"
      }]
    },
    "fredoka": {
      "name": "Fredoka",
      "variants": [{
        "weight": 400,
        "asset": "font-fredoka-400"
      }, {
        "weight": 500,
        "asset": "font-fredoka-500"
      }, {
        "weight": 600,
        "asset": "font-fredoka-600"
      }, {
        "weight": 700,
        "asset": "font-fredoka-700"
      }]
    },
    "cinzel": {
      "name": "Cinzel",
      "variants": [{
        "weight": 400,
        "asset": "font-cinzel-400"
      }, {
        "weight": 500,
        "asset": "font-cinzel-500"
      }, {
        "weight": 600,
        "asset": "font-cinzel-600"
      }, {
        "weight": 700,
        "asset": "font-cinzel-700"
      }]
    },
    "nosifer": {
      "name": "Nosifer",
      "variants": [{
        "weight": 400,
        "asset": "font-nosifer-400"
      }]
    },
    "unbounded": {
      "name": "Unbounded",
      "variants": [{
        "weight": 400,
        "asset": "font-unbounded-400"
      }, {
        "weight": 500,
        "asset": "font-unbounded-500"
      }, {
        "weight": 600,
        "asset": "font-unbounded-600"
      }, {
        "weight": 700,
        "asset": "font-unbounded-700"
      }]
    }
  };
  let publishing = false, catalogObserver = null, assetRefreshFrame = 0, calendarSeason = null, calendarTimer = 0;
  let soundPanelRefresh = () => {}, publicationHintsRefresh = () => {};
  const fontPromises = new Map();
  function fontNeeds(config) {
    const needs = [];
    const add = (id, weight) => {
      const family = FONT_ASSETS[id];
      if (!family) return;
      const variant = [...family.variants].sort((a, b) => Math.abs(a.weight - Number(weight)) - Math.abs(b.weight - Number(weight)))[0];
      if (!needs.some(x => x.asset === variant.asset)) needs.push({
        ...variant,
        name: family.name
      });
    };
    add('halloween', 400);
    for (const weight of [400, 500, 600, 700]) add('moderna', weight);
    add(config.fuenteTitulo, config.pesoTitulo);
    add(config.fuenteTexto, config.pesoTexto);
    add(config.fuenteTexto, 700);
    return needs;
  }
  function fontFace(item, source) {
    return "@font-face{font-family:'" + item.name + "';font-style:normal;font-weight:" + item.weight + ";font-display:block;src:url(" + source + ") format('woff2')}";
  }
  function syncLocalFonts(frame) {
    for (const source of document.querySelectorAll('style[data-local-font]')) if (!frame.querySelector('style[data-local-font="' + source.dataset.localFont + '"]')) frame.head.append(source.cloneNode(true));
  }
  function installWebFonts() {
    for (const item of fontNeeds(cfg)) {
      if (fontPromises.has(item.asset)) continue;
      const promise = StreamNestAssets.ensure(item.asset).then(source => {
        let style = document.querySelector('style[data-local-font="' + item.asset + '"]');
        if (!style) {
          style = document.createElement('style');
          style.dataset.localFont = item.asset;
          style.textContent = fontFace(item, source);
          document.head.append(style);
        }
        const frame = document.getElementById('fPreview')?.contentDocument;
        if (frame) syncLocalFonts(frame);
        document.fonts.ready.then(() => {
          scheduleCardLayout();
          if (document.body.classList.contains('f-editor-open')) preview();
        });
        return source;
      }).catch(e => {
        status(e.message);
        throw e;
      });
      fontPromises.set(item.asset, promise);
      promise.catch(() => {});
    }
  }
  function rasterImage(key) {
    return '<img class="f-raster" data-asset="' + key + '" alt="" draggable="false" decoding="async">';
  }
  function queueAssetRefresh() {
    if (!assetRefreshFrame) assetRefreshFrame = requestAnimationFrame(() => {
      assetRefreshFrame = 0;
      if (document.body.classList.contains('f-editor-open')) {
        const target = document.getElementById('fPreview').contentDocument?.getElementById('notificacion');
        if (target) {
          ensureActiveAssets(target);
          target._streamnestRefresh?.();
        }
      }
    });
  }
  function loadRaster(img) {
    const key = img.dataset.asset;
    if (!key) return;
    const cached = StreamNestAssets.get(key);
    if (cached) {
      if (img.getAttribute('src') !== cached) img.src = cached;
      return;
    }
    if (img.dataset.loading) return;
    img.dataset.loading = 'true';
    StreamNestAssets.ensure(key).then(source => {
      if (img.isConnected) img.src = source;
      delete img.dataset.loading;
      queueAssetRefresh();
    }).catch(e => {
      delete img.dataset.loading;
      status(e.message);
    });
  }
  function ensureActiveAssets(target) {
    for (const [, key] of CATALOG) if (cfg[key]) target.querySelectorAll('[data-decoration="' + key + '"] img[data-asset]').forEach(loadRaster);
  }
  function calendarTheme(date = new Date(), fallback = cfg.temaFueraTemporada) {
    const month = date.getMonth() + 1, day = date.getDate();
    return month === 11 && day <= 2 ? 'muertos' : month === 10 ? 'halloween' : month === 12 ? 'navidad' : fallback;
  }
  function seasonConfig(config, season) {
    const sizeKeys = ['ancho', 'alto', 'radio', 'tamano', 'escala', 'duracion', 'posicion', 'animacion'], sizes = Object.fromEntries(sizeKeys.map(key => [key, config[key]]));
    return {
      ...config,
      ...THEMES[season],
      ...sizes
    };
  }
  function updateCalendar() {
    if (publishing) return;
    if (!cfg.temaAutomatico) {
      calendarSeason = null;
      return;
    }
    const season = calendarTheme();
    if (calendarSeason === season) return;
    calendarSeason = season;
    if (THEMES[season]) {
      cfg = seasonConfig(cfg, season);
      apply();
      sync();
      save();
      preview();
    }
  }
  function setupOptimizedEditor() {
    document.querySelectorAll('.f-art-thumb img[data-asset]').forEach(img => {
      if (!catalogObserver) catalogObserver = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          loadRaster(entry.target);
          catalogObserver.unobserve(entry.target);
        }
      }, {
        root: editor,
        rootMargin: '80px'
      });
      catalogObserver.observe(img);
    });
    const section = document.createElement('section');
    section.className = 'f-section';
    section.id = 'fProduction';
    section.innerHTML = '<h2>Uso y guardado en esta PC</h2><div id="fBotSettings" class="f-grid"></div><p class="f-deco-note">Conectado directamente a StreamNest. El guardado actualiza tu fuente local; no necesitas otra aplicación.</p><div id="fRuntimeSettings" class="f-grid"></div><div id="fOptionalSettings" class="f-checks"></div><p class="f-deco-note">El modo automático usa Halloween en octubre, Día de Muertos el 1 y 2 de noviembre y Navidad en diciembre. Estos diseños están incluidos para cambiar de tema sin Internet. Las demás fechas usan el tema elegido abajo.</p><div id="fCalendarSettings" class="f-grid"></div><output id="fPublishStatus" role="status"></output>';
    editor.insertBefore(section, document.getElementById('fExportHtml').closest('.f-section'));

    field('fRuntimeSettings', 'scoreIntervalo', 'Intervalo de !score por usuario · ms', 'number');
    field('fRuntimeSettings', 'maxCola', 'Avisos en espera', 'number');
    field('fRuntimeSettings', 'duracionMinima', 'Duración mínima · ms', 'number');
    field('fRuntimeSettings', 'duracionMaxima', 'Duración máxima · ms', 'number');
    field('fOptionalSettings', 'duracionAdaptativa', 'Ajustar la duración a la longitud del texto', 'checkbox');
    field('fOptionalSettings', 'temaAutomatico', 'Cambiar tema automáticamente por fecha', 'checkbox');
    field('fCalendarSettings', 'temaFueraTemporada', 'Tema fuera de temporada', 'select', Object.entries(THEMES).filter(([key]) => key !== 'custom').map(([key]) => [key, SEASON_LABELS[key] || key]));
    const audio = document.createElement('section');
    audio.className = 'f-section';
    audio.id = 'fSoundStudio';
    audio.innerHTML = '<h2>SONIDO POR AVISO · OPCIONAL</h2><label class="f-field">Aviso<select id="fSoundEvent"></select></label><div class="f-svg-actions"><button type="button" id="fSoundUpload">Subir sonido</button><button type="button" id="fSoundPlay">Probar sonido</button><button type="button" id="fSoundRemove">Quitar sonido</button></div><input id="fSoundFile" type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm" hidden><div id="fSoundVolumes" class="f-grid"></div><output id="fSoundStatus"></output>';
    editor.insertBefore(audio, section);
    const audioSelect = document.getElementById('fSoundEvent');
    for (const event in ICON_EVENTS) {
      const option = document.createElement('option');
      option.value = event;
      option.textContent = ICON_EVENTS[event][0];
      audioSelect.append(option);
      field('fSoundVolumes', 'volumen' + event[0].toUpperCase() + event.slice(1), 'Volumen · ' + ICON_EVENTS[event][0] + ' · %', 'number');
    }
    const soundKey = () => {
      const event = audioSelect.value;
      return 'sonido' + event[0].toUpperCase() + event.slice(1);
    }, soundStatus = () => {
      document.getElementById('fSoundStatus').textContent = cfg[soundKey()] ? 'Sonido cargado para ' + ICON_EVENTS[audioSelect.value][0] + '.' : 'Sin sonido para este aviso.';
      document.querySelectorAll('#fSoundVolumes [data-setting]').forEach(input => input.closest('label').hidden = input.dataset.setting !== 'volumen' + audioSelect.value[0].toUpperCase() + audioSelect.value.slice(1));
    };
    audioSelect.onchange = soundStatus;
    soundPanelRefresh = soundStatus;
    soundStatus();
    document.getElementById('fSoundUpload').onclick = () => document.getElementById('fSoundFile').click();
    document.getElementById('fSoundFile').onchange = async e => {
      const file = e.target.files[0], key = soundKey();
      if (!file) return;
      try {
        if (file.size > 256 * 1024 || !(/^audio\/(mpeg|wav|x-wav|ogg|mp4|webm)$/).test(file.type)) throw Error('Usa un sonido breve MP3, WAV, OGG o M4A de hasta 256 KB.');
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        cfg = {
          ...cfg,
          ...valid({
            [key]: data
          }, true)
        };
        StreamNestRuntime.configure(cfg);
        save();
        soundStatus();
      } catch (e) {
        status(e.message);
      }
      e.target.value = '';
    };
    document.getElementById('fSoundPlay').onclick = () => {
      StreamNestRuntime.configure(cfg);
      StreamNestRuntime.playSound(audioSelect.value);
    };
    document.getElementById('fSoundRemove').onclick = () => {
      cfg[soundKey()] = '';
      StreamNestRuntime.configure(cfg);
      save();
      soundStatus();
    };
    document.getElementById('fExportHtml').textContent = 'Exportar overlay liviano · HTML';
    document.getElementById('fExportTxt').textContent = 'Exportar overlay liviano · TXT';
    document.getElementById('fTypography').querySelector('.f-deco-note').textContent = '37 familias conservadas. Las fuentes web del paquete se cargan solo cuando se eligen y quedan incrustadas en el overlay exportado.';
    setupPublicationHints();
    calendarTimer = setInterval(updateCalendar, 60000);
    ensureActiveAssets(card);
    updateCalendar();
    StreamNestRuntime.configure(cfg);
    StreamNestRuntime.start();
  }
  async function exportDesign(ext) {
    const output = document.getElementById('fPublishStatus'), savedConfig = {
      ...cfg
    };
    publishing = true;
    try {
      output.textContent = 'Preparando el overlay…';
      const snapshots = {}, fontCss = new Map(), variants = ['base', ...cfg.temaAutomatico ? ['halloween', 'muertos', 'navidad', cfg.temaFueraTemporada] : []];
      for (const name of new Set(variants)) {
        cfg = name === 'base' ? {
          ...savedConfig
        } : seasonConfig(savedConfig, name);
        apply();
        const needs = fontNeeds(cfg);
        await Promise.all(needs.map(async item => {
          const uri = await StreamNestAssets.ensure(item.asset);
          fontCss.set(item.asset, fontFace(item, uri));
        }));
        await document.fonts.ready;
        const active = CATALOG.filter(([, key]) => cfg[key]).map(([, key]) => key);
        await Promise.all(active.map(key => StreamNestAssets.ensure(key)));
        snapshots[name] = {
          config: {
            ...cfg
          },
          rootStyle: document.documentElement.style.cssText,
          cardStyle: card.style.cssText,
          attrs: {
            ...card.dataset
          },
          decor: Object.fromEntries(CATALOG.map(([, key]) => {
            const wrap = card.querySelector('[data-decoration="' + key + '"]');
            return [key, {
              style: wrap.style.cssText,
              dataset: {
                ...wrap.dataset
              },
              carrier: wrap.querySelector('[data-manual-carrier]')?.style.cssText || ''
            }];
          }))
        };
        delete snapshots[name].config.botPassword;
      }
      if (savedConfig.temaAutomatico) {
        const required = ['halloween', 'muertos', 'navidad', savedConfig.temaFueraTemporada];
        if (required.some(key => !snapshots[key])) throw Error('Faltan diseños para el calendario. Exporta de nuevo con el modo automático activado.');
      }
      cfg = savedConfig;
      apply();
      sync();
      preview();
      const keys = new Set(Object.values(snapshots).flatMap(snapshot => CATALOG.filter(([, key]) => snapshot.config[key]).map(([, key]) => key))), assets = Object.fromEntries([...keys].map(key => [key, StreamNestAssets.get(key)])), markup = card.cloneNode(true);
      markup.classList.remove('visible');
      markup.querySelectorAll('[data-decoration]').forEach(w => {
        if (!keys.has(w.dataset.decoration)) w.remove(); else w.querySelectorAll('img').forEach(img => {
          img.removeAttribute('src');
          delete img.dataset.loading;
        });
      });
      markup.querySelectorAll('.icono>svg,.icono-personal,.f-season-mark,.f-fine-holder').forEach(e => e.remove());
      markup.removeAttribute('data-editing');
      const baseConfig = publicSettings(savedConfig);
      for (const snapshot of Object.values(snapshots)) {
        snapshot.patch = Object.fromEntries(Object.entries(snapshot.config).filter(([key, value]) => JSON.stringify(baseConfig[key]) !== JSON.stringify(value)));
        delete snapshot.config;
      }
      const config = {
        base: baseConfig,
        snapshots,
        assets,
        catalog: CATALOG.map(([, key]) => key),
        automatico: savedConfig.temaAutomatico,
        fuera: savedConfig.temaFueraTemporada
      }, html = StreamNestPublisher.render({
        config,
        markup: markup.outerHTML,
        fontCss: [...fontCss.values()].join('\n')
      });
      if (ext === '__cloud__') return {html, config};
    download('overlay.' + ext, html, ext === 'txt' ? 'text/plain;charset=utf-8' : 'text/html;charset=utf-8');
      output.textContent = 'Publicado: ' + keys.size + ' ilustraciones · ' + (new Blob([html]).size / 1024).toFixed(0) + ' KB · editor separado.';
    } catch (e) {
      output.textContent = 'No se pudo exportar: ' + e.message;
      status(output.textContent);
      if (ext === '__cloud__') throw e;
    } finally {
      cfg = savedConfig;
      publishing = false;
      apply();
      sync();
      preview();
    }
  }
  function setupPublicationHints() {
    const make = (id, parent) => {
      const note = document.createElement('p');
      note.id = id;
      note.className = 'f-deco-note';
      document.getElementById(parent).append(note);
      return note;
    };
    const durationNote = make('fDurationHint', 'fSize'), durationAction = document.createElement('button');
    durationAction.type = 'button';
    durationAction.id = 'fUseDurationMinimum';
    durationAction.textContent = 'Permitir esta duración como mínimo';
    document.getElementById('fSize').append(durationAction);
    durationAction.onclick = () => {
      cfg.duracionMinima = cfg.duracion;
      apply();
      sync();
      save();
      preview();
    };
    const calendarNote = make('fCalendarHint', 'fCalendarSettings'), iconNote = make('fPublishedIconHint', 'fIconStudio');
    const audioNote = document.createElement('output');
    audioNote.id = 'fAudioDiagnostic';
    audioNote.setAttribute('role', 'status');
    document.getElementById('fSoundStudio').append(audioNote);
    window.addEventListener('streamnest:audio', event => {
      const result = event.detail;
      audioNote.textContent = result.state === 'playing' ? 'El navegador aceptó la reproducción. Comprueba la salida de audio de tu fuente.' : result.state === 'empty' ? '' : result.detail;
    });
    publicationHintsRefresh = () => {
      const min = Number(cfg.duracionMinima) || 5000, max = Math.max(min, Number(cfg.duracionMaxima) || 20000), base = Number(cfg.duracion) || 5000;
      durationNote.textContent = cfg.duracionAdaptativa ? 'Duración base: ' + base + ' ms. Con ajuste adaptativo el mínimo es ' + min + ' ms y el máximo ' + max + ' ms; los textos largos pueden durar más que la base. Un valor enviado por StreamNest sustituye a la base dentro de esos límites.' : 'Duración fija: ' + base + ' ms. StreamNest puede enviar otra duración, entre 2000 y 20000 ms.';
      durationAction.hidden = !cfg.duracionAdaptativa || base >= min;
      calendarNote.textContent = cfg.temaAutomatico ? 'Al exportar se incluirán Halloween, Día de Muertos, Navidad y el tema fuera de temporada.' : 'Calendario apagado: se publicará únicamente tu diseño actual.';
      const configured = Object.entries(ICON_EVENTS).filter(([type]) => cfg['imagen' + type[0].toUpperCase() + type.slice(1)]).map(([, value]) => value[0]);
      iconNote.textContent = configured.length ? 'PNG configurado para: ' + configured.join(', ') + '. Los demás tipos no mostrarán icono.' : 'No has subido PNG de avisos: la tarjeta se publicará sin icono a la izquierda.';
    };
    publicationHintsRefresh();
  }
  function valid(data, partial = false) {
    data = migrateEditorOptions(partial ? data : migrateComposition(data));
    const out = {};
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Formato inválido');
    for (const k in DEFAULTS) {
      const v = data[k];
      if (v === undefined) continue;
      if (ranges[k]) {
        const n = Number(v);
        if (!Number.isFinite(n)) throw Error('Número inválido: ' + k);
        out[k] = Math.max(ranges[k][0], Math.min(ranges[k][1], n));
      } else if (choices[k]) {
        if (choices[k].includes(v)) out[k] = v;
      } else if (typeof DEFAULTS[k] === 'boolean') {
        if (typeof v === 'boolean') out[k] = v;
      } else if (k === 'botHost' || k === 'botPassword') {
        if (typeof v === 'string' && v.length <= 512) out[k] = v;
      } else if (k.startsWith('sonido')) {
        if (typeof v === 'string' && (v === '' || v.length < 400000 && (/^data:audio\/(?:mpeg|wav|x-wav|ogg|mp4|webm);base64,[A-Za-z0-9+/]+={0,2}$/).test(v))) out[k] = v; else throw Error('Sonido inválido');
      } else if (k.startsWith('imagen')) {
        out[k] = validOwnImage(v);
      } else if (k.startsWith('svg')) {
        if (typeof v === 'string') out[k] = sanitizeIconSvg(v);
      } else if (k === 'icono') {
        if (typeof v === 'string') out[k] = v.slice(0, 12);
      } else if ((/^#[0-9a-f]{6}$/i).test(v)) out[k] = v;
    }
    if (!data.estiloIcono && choices.estiloIcono.includes(data.tema)) out.estiloIcono = data.tema; else if (!data.estiloIcono && data.tema === 'custom') out.estiloIcono = 'minimal';
    return out;
  }
  let saved = {};
  try {
    saved = valid(JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {}
  let cfg = {
    ...DEFAULTS,
    ...CONFIG_PUBLICADA ? valid(CONFIG_PUBLICADA) : {},
    ...saved
  };
  const queryScale = Number(new URLSearchParams(location.search).get('escala'));
  if (queryScale > 0) cfg.escala = Math.max(.5, Math.min(4, queryScale));
  const card = document.getElementById('notificacion');
  const symbol = document.createElement('span');
  symbol.className = 'icono-personal';
  card.querySelector('.icono').append(symbol);
  initDecorations();
  installRasterArt();
  installWebFonts();
  const stage = document.createElement('section');
  stage.id = 'streamnestStage';
  stage.setAttribute('aria-label', 'Vista previa de la notificación');
  stage.innerHTML = '<div class="f-stage-head"><strong>STREAMNEST / NOTIFICACIONES</strong><small>Vista previa local · fondo transparente al cerrar el editor</small></div><iframe id="fPreview" title="Vista previa de Notificaciones" sandbox="allow-same-origin allow-scripts"></iframe><div class="f-preview-controls"><select id="fSample" aria-label="Tipo de vista previa"><option value="puntos">Puntos / !score</option><option value="cooldown">Espera antes de repetir</option><option value="saldo">Sin saldo</option><option value="aviso">Aviso de juego</option><option value="info">Información</option><option value="ayuda">Comandos / !ayuda</option><option value="nombre">Nombre largo</option></select><button class="f-preview-button" id="fReplay">↻ Repetir animación</button></div><div class="f-stage-foot"><span>Vista previa de Notificaciones<br>Borrador en este navegador · Guardar notificaciones aplica el diseño en tu PC.</span><kbd>Ctrl + Shift + E</kbd></div>';
  document.body.append(stage);
  const editor = document.createElement('aside');
  editor.id = 'streamnestEditor';
  editor.setAttribute('aria-label', 'Personalización de notificaciones');
  editor.innerHTML = '<header class="f-head"><span class="f-brand">STREAMNEST · ESTUDIO</span><button class="f-close" id="fClose" aria-label="Cerrar editor">×</button><h1>Tus notificaciones. Tu estilo.</h1><p>Ajusta el diseño y míralo al instante.</p><p id="fConnection"></p></header><section class="f-section"><h2>01 / ESTILO</h2><div class="f-themes"><button class="f-theme" data-theme="halloween" style="--a:#ff6a00;--b:#7b2cff;--c:#b7ff3c"><i></i>Halloween original</button><button class="f-theme" data-theme="streamnest" style="--a:#60519b;--b:#c5bfde;--c:#cbd0f5"><i></i>STREAMNEST morado</button><button class="f-theme" data-theme="navidad" style="--a:#b73b43;--b:#d7ad61;--c:#9fe2bb"><i></i>Navidad</button><button class="f-theme" data-theme="muertos" style="--a:#ff9500;--b:#e52d86;--c:#91cd47"><i></i>Día de Muertos</button><button class="f-theme" data-theme="minimal" style="--a:#111;--b:#777;--c:#fff"><i></i>Minimal</button></div></section><section class="f-section"><h2>02 / PALETA</h2><div class="f-grid" id="fColors"></div></section><section class="f-section"><h2>03 / TAMAÑO Y POSICIÓN</h2><div class="f-grid" id="fSize"></div><div class="f-grid" id="fSelects"></div></section><section class="f-section"><h2>04 / DETALLES Y MOVIMIENTO</h2><div class="f-checks" id="fChecks"></div><div style="height:14px"></div><div class="f-grid" id="fExtras"></div></section><section class="f-section"><h2>05 / GUARDAR Y LLEVAR</h2><div class="f-actions"><button class="f-primary" id="fExportTxt">Descargar TXT con mi diseño</button><button id="fExportHtml">Descargar HTML</button><button id="fSave">Guardar ajustes</button><button id="fExportJson">Exportar ajustes</button><button id="fImport">Importar ajustes</button><button id="fReset">Restaurar Halloween</button><button id="fClose2">Cerrar editor</button></div><input type="file" id="fFile" accept=".json,application/json" hidden><output id="fStatus" role="status" aria-live="polite"></output><p style="color:#9792a6;margin-bottom:0">Ctrl+Shift+E abre y cierra este panel. También puedes usar ?editor. Las pruebas son locales y no modifican puntos. El panel de pruebas original sigue disponible con ?test.</p></section>';
  document.body.append(editor);
  const $ = id => document.getElementById(id);
  let refreshLocalSaving=()=>{};
  function field(parent, key, label, type, opts) {
    const wrap = document.createElement('label');
    wrap.className = type === 'checkbox' ? '' : 'f-field';
    const input = document.createElement(type === 'select' ? 'select' : 'input');
    input.dataset.setting = key;
    if (type === 'select') {
      opts.forEach(([v, t]) => {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = t;
        input.append(o);
      });
    } else {
      input.type = type;
      if (ranges[key]) {
        input.min = ranges[key][0];
        input.max = ranges[key][1];
        input.step = key === 'escala' ? '.05' : '1';
      }
      if (key === 'icono') {
        input.maxLength = 12;
        input.placeholder = 'Vacío = iconos originales';
      }
    }
    if (type === 'checkbox') {
      wrap.append(input, document.createTextNode(label));
    } else {
      wrap.append(document.createTextNode(label), input);
    }
    $(parent).append(wrap);
    input.addEventListener(type === 'select' || type === 'checkbox' ? 'change' : 'input', () => {
      const v = type === 'checkbox' ? input.checked : type === 'number' ? Number(input.value) : input.value;
      if (type === 'number' && input.value === '') return;
      cfg = {
        ...cfg,
        ...valid({
          [key]: v
        }, true)
      };
      if (key === 'animacionSimbolo' && v !== 'ninguna' || key === 'animacion' && v !== 'ninguna') {
        cfg.movimiento = true;
        const motionInput = document.querySelector('[data-setting="movimiento"]');
        if (motionInput) motionInput.checked = true;
      }
      if (type === 'color') cfg.tema = 'custom';
      queueEditorUpdate();
      if (key === 'temaAutomatico' || key === 'temaFueraTemporada') {
        calendarSeason = null;
        queueMicrotask(updateCalendar);
      }
    });
  }
  [['borde', 'Borde'], ['acento', 'Título'], ['texto', 'Texto'], ['detalle', 'Puntos y comandos'], ['brillo', 'Resplandor']].forEach(([k, l]) => field('fColors', k, l, 'color'));
  [['ancho', 'Ancho · px'], ['alto', 'Alto mínimo · px'], ['radio', 'Esquinas · px'], ['escala', 'Escala en el LIVE'], ['duracion', 'Duración · ms']].forEach(([k, l]) => field('fSize', k, l, 'number'));
  field('fSelects', 'posicion', 'Posición', 'select', [['inferior', 'Abajo centro'], ['superior', 'Arriba centro'], ['izquierda', 'Centro izquierda'], ['derecha', 'Centro derecha'], ['centro', 'Centro']]);
  field('fSelects', 'animacion', 'Entrada', 'select', [['deslizar', 'Deslizar original'], ['fundido', 'Fundido'], ['zoom', 'Zoom'], ['ninguna', 'Sin transición']]);
  [['mostrarIcono', 'Iconos'], ['movimiento', 'Animar detalles']].forEach(([k, l]) => field('fChecks', k, l, 'checkbox'));
  field('fExtras', 'opacidad', 'Calabaza · opacidad %', 'number');
  catalogUI();
  addDesignControls();
  artThumbnails();
  setupFineIconEditor();
  setupRasterEditor();
  setupManualEditor();
  setupMotionDemo();
  setupOptimizedEditor();
  function publicSettings(config) {
    const copy = {
      ...config
    };
    for(const key of ['botHost','botPort','botPassword','botSecure'])delete copy[key];
    return copy;
  }
  function status(s) {
    $('fStatus').textContent = s;
    $('fStatus').hidden = $('fLocalStatus')?.textContent === s;
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(publicSettings(cfg)));
      refreshLocalSaving();
      return true;
    } catch (e) {
      status('El navegador no permitió guardar. Descarga tu diseño para conservarlo.');
      return false;
    }
  }
  function sync(values = true) {
    if (values) editor.querySelectorAll('[data-setting]').forEach(e => {
      e.type === 'checkbox' ? e.checked = cfg[e.dataset.setting] : e.value = cfg[e.dataset.setting];
    });
    editor.querySelectorAll('[data-theme]').forEach(e => e.setAttribute('aria-pressed', String(e.dataset.theme === cfg.tema)));
    if (document.getElementById('fIconStudio')) updateFineGallery();
    soundPanelRefresh();
    publicationHintsRefresh();
  }
  function apply() {
    const root = document.documentElement.style;
    const vars = {
      calabaza: cfg.borde,
      'calabaza-claro': cfg.acento,
      slime: cfg.detalle,
      borde: cfg.borde + 'd9',
      brillo: cfg.brillo + '47',
      ancho: cfg.ancho + 'px',
      alto: cfg.alto + 'px',
      radio: cfg.radio + 'px',
      tamano: cfg.tamano + 'px',
      escala: cfg.escala,
      'color-texto': cfg.texto,
      'color-usuario': cfg.texto,
      'ver-icono': cfg.mostrarIcono ? 'flex' : 'none',
      'ver-calabaza': cfg.calabaza ? 'block' : 'none',
      'ver-arana': cfg.arana ? 'block' : 'none',
      'ver-murcielagos': cfg.murcielagos ? 'block' : 'none',
      'opacidad-calabaza': cfg.opacidad / 100,
      'fuente-titulo': cfg.fuente === 'halloween' ? "'Creepster'" : "'Rajdhani'",
      reserva: cfg.arana ? '26px' : '0px'
    };
    for (const k in vars) setStyleValue(root, '--' + k, vars[k]);
    card.style.background = 'radial-gradient(circle at 12% 70%,' + cfg.borde + '4d,transparent 42%),radial-gradient(circle at 95% 10%,#7b2cff42,transparent 38%),linear-gradient(160deg,' + cfg.fondo + ' 0%,#0d0a12 55%,#1f0d05 100%)';
    card.dataset.tema = cfg.tema;
    card.dataset.animacion = cfg.animacion;
    card.dataset.movimiento = cfg.movimiento ? 'on' : 'off';
    card.dataset.iconoPersonal = cfg.icono ? 'si' : 'no';
    symbol.textContent = cfg.icono;
    card.style.left = cfg.posicion === 'izquierda' ? '18%' : cfg.posicion === 'derecha' ? '82%' : '50%';
    card.style.top = cfg.posicion === 'superior' ? '45px' : ['izquierda', 'derecha', 'centro'].includes(cfg.posicion) ? '45%' : 'auto';
    card.style.bottom = cfg.posicion === 'inferior' ? '55px' : 'auto';
    DURACION_PUNTOS = cfg.duracion;
    DURACION_AVISO = cfg.duracion;
    applyThemeColors();
    applyEditorOptions();
    installWebFonts();
    updateTypeSample();
    fitPosition();
    applyDecorations();
    applyRasterOptions();
    applyManualPositions(card);
    renderFineIcon(card);
    ensureActiveAssets(card);
    StreamNestRuntime.configure(cfg);
  }
  let previousFocus = null;
  function toggle(open) {
    const next = open ?? !document.body.classList.contains('f-editor-open');
    document.body.classList.toggle('f-editor-open', next);
    if(window.parent!==window)window.parent.postMessage({type:'streamnest-notification-editor-state',open:next},location.origin);
    if (next) {
      previousFocus = document.activeElement;
      sync();
      preview();
      $('fClose').focus({preventScroll:true});
    } else if (new URLSearchParams(location.search).has('overlayEditor') && window.parent !== window) {
      window.parent.postMessage({type:'streamnest-close-editor'}, location.protocol==='file:'?'*':location.origin);
    } else if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus({preventScroll:true});
  }
  function editorShortcut(e) {
    if (e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey && (e.code === 'KeyE' || e.key.toLowerCase() === 'e')) {
      e.preventDefault();
      if (!e.repeat) toggle();
    } else if (e.key === 'Escape' && document.body.classList.contains('f-editor-open')) {
      e.preventDefault();
      toggle(false);
    }
  }
  window.addEventListener('keydown', editorShortcut, true);
  $('fClose').onclick = $('fClose2').onclick = () => toggle(false);
  editor.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => {
    const t = THEMES[b.dataset.theme];
    const sizes = Object.fromEntries(['ancho', 'alto', 'radio', 'tamano', 'escala', 'duracion', 'posicion', 'animacion'].map(k => [k, cfg[k]]));
    cfg = {
      ...cfg,
      ...t,
      ...sizes
    };
    if (SEASON_LABELS[b.dataset.theme]) selectSeason(b.dataset.theme);
    apply();
    sync();
    save();
    preview();
    status(SEASON_LABELS[b.dataset.theme] ? 'Preset de ' + SEASON_LABELS[b.dataset.theme] + ' sugerido y aplicado. Puedes mezclar o quitar cualquier decoración.' : 'Tema aplicado. El catálogo sigue disponible. Empezamos sin decoraciones.');
  });
  function rebuildPreview() {
    if (!document.body.classList.contains('f-editor-open')) return;
    const clone = card.cloneNode(true);
    clone.classList.remove('t-error', 't-info', 't-cooldown', 'visible');
    const p = PRUEBAS[$('fSample').value]()[0];
    const points = p.evento === 'MostrarPuntos';
    const info = TIPOS[points ? 'puntos' : p.tipo] || TIPOS.info;
    if (info.tema) clone.classList.add(info.tema);
    clone.dataset.icono = info.icono;
    const find = id => clone.querySelector('#' + id);
    find('titulo').textContent = points ? '¡Tus puntos!' : p.titulo || '';
    find('titulo').style.display = '';
    find('usuario').textContent = p.usuario || '';
    find('puntos').textContent = Number(p.puntos || 0).toLocaleString('en-US');
    find('bloquePuntos').style.display = points ? '' : 'none';
    find('bloqueAviso').style.display = points ? 'none' : '';
    find('avisoUsuario').textContent = p.usuario || '';
    find('avisoTexto').textContent = p.mensaje || '';
    const list = find('avisoLineas');
    list.replaceChildren();
    (p.lineas || []).forEach(s => {
      const li = document.createElement('li');
      li.textContent = s;
      list.append(li);
    });
    list.style.display = p.lineas ? '' : 'none';
    clone.style.left = '50%';
    clone.style.top = '50%';
    clone.style.bottom = 'auto';
    clone.style.zoom = '1';
    clone.style.transform = 'translate(-50%,-50%)';
    clone.style.maxWidth = 'calc(100vw - 35px)';
    clone.classList.add('visible');
    renderFineIcon(clone);
    const styles = Array.from(document.querySelectorAll('style')).map(s => s.outerHTML).join('');
    const doc = document.implementation.createHTMLDocument('Vista previa');
    doc.documentElement.style.cssText = document.documentElement.style.cssText;
    doc.head.innerHTML = '<meta charset="UTF-8">' + Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(e => e.outerHTML).join('') + styles;
    doc.body.append(clone);
    $('fPreview').onload = () => {
      const frame = $('fPreview').contentDocument;
      frame?.defaultView.addEventListener('keydown', editorShortcut, true);
      const target = frame?.getElementById('notificacion');
      if (target) {
        protectContent(target);
        applyManualPositions(target);
        setupManualPreview(target);
        playPreviewEntry(target);
        frame.fonts.ready.then(() => {
          protectContent(target);
          applyManualPositions(target);
          target._streamnestRefresh?.();
        });
      }
    };
    $('fPreview').srcdoc = '<!DOCTYPE html>' + doc.documentElement.outerHTML;
  }
  $('fReplay').onclick = () => preview(true);
  $('fSample').onchange = preview;
  $('fSave').onclick = () => {
    if (save()) status('Ajustes guardados en este navegador.');
  };
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], {
      type
    }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $('fExportJson').onclick = () => {
    download('STREAMNEST_Notificaciones_Ajustes.json', JSON.stringify(publicSettings(cfg), null, 2), 'application/json');
    status('Ajustes exportados. Puedes importarlos en otra copia.');
  };
  $('fImport').onclick = () => $('fFile').click();
  $('fFile').onchange = async () => {
    try {
      const file = $('fFile').files[0];
      if (!file) return;
      if (file.size > 16 * 1024 * 1024) throw Error('Archivo demasiado grande');
      cfg = {
        ...cfg,
        ...valid(JSON.parse(await file.text()))
      };
      apply();
      sync();
      save();
      preview();
      status('Ajustes importados.');
    } catch (e) {
      status('No se pudo importar: ' + e.message);
    }
    $('fFile').value = '';
  };
  $('fReset').onclick = () => {
    cfg = {
      ...DEFAULTS
    };
    apply();
    sync();
    save();
    preview();
    status('Diseño de Halloween restaurado.');
  };
  $('fExportTxt').onclick = () => exportDesign('txt');
  $('fExportHtml').onclick = () => exportDesign('html');
  const statusNode=document.getElementById('panelEstado');
  const observer = new MutationObserver(() => {if(statusNode&&$('fConnection'))$('fConnection').textContent=statusNode.textContent;});
  if(statusNode)observer.observe(statusNode, {
    childList: true,
    subtree: true
  });
  $('fConnection').textContent = statusNode?.textContent||'Conectado a StreamNest';
  const decorResize = new ResizeObserver(scheduleCardLayout);
  decorResize.observe(card);
  const decorText = new MutationObserver(scheduleCardLayout);
  const contentNode=card.querySelector('.contenido');
  if(contentNode)decorText.observe(contentNode, {
    childList: true,
    subtree: true,
    characterData: true
  });
  document.fonts.ready.then(scheduleCardLayout);
  window.addEventListener('resize', scheduleCardLayout);
  apply();
  sync();
  toggle(true);

  if (new URLSearchParams(location.search).has('overlayEditor') && window.parent !== window) {
    window.addEventListener('message', e => {
      if(e.source !== window.parent || e.origin !== (location.protocol==='file:'?'null':location.origin)) return;
      if(e.data?.type === 'streamnest-open-design') {
        if (!preferSavedEditorState) cfg = valid({...DEFAULTS, ...e.data.config});
        calendarSeason = null;apply();sync();preview();toggle(true);
      } else if(e.data?.type === 'streamnest-open-editor') toggle(true);
    });
  }
window.addEventListener('message',event=>{if(event.source===window.parent&&event.origin===location.origin&&event.data?.type==='streamnest-open-editor')toggle(true);});
let preferSavedEditorState=false;
function setupLocalSaving(){
 let revision=0,ready=false,busy=false,token='',savedText='';
 refreshLocalSaving=()=>{if(!ready||busy)return;const dirty=JSON.stringify(publicSettings(cfg))!==savedText;message(dirty?'Cambios sin guardar · La fuente conserva el diseño guardado.':'Sin cambios pendientes · Diseño guardado en tu PC.');$('fLoadLocal').disabled=!dirty;};
 const section=document.createElement('section');section.className='f-section';section.innerHTML='<h2>GUARDADO EN StreamNest</h2><p class="f-deco-note">Guardar notificaciones actualiza tu fuente local de Notificaciones. Las alertas de regalos tienen otro editor y otro enlace.</p><output id="fLocalStatus" role="status">Cargando diseño guardado…</output><div class="f-actions"><button id="fLoadLocal" type="button" disabled>Cargar diseño guardado</button><a href="/overlay/notifications" target="_blank" rel="noopener">Abrir fuente de Notificaciones</a></div>';
 editor.insertBefore(section,$('fSave').closest('.f-section'));const message=text=>{$('fLocalStatus').textContent=text;status(text);};
 async function readDesign(){const response=await fetch('/api/notifications/design',{cache:'no-store'});if(!response.ok)throw Error('No se pudo leer el diseño guardado.');return response.json();}
 function install(state){cfg=valid({...DEFAULTS,...state.config});calendarSeason=null;apply();sync();preview();save();savedText=JSON.stringify(publicSettings(cfg));try{localStorage.setItem(KEY+'-saved',JSON.stringify({revision:state.revision,text:savedText}));}catch{}preferSavedEditorState=true;$('fLoadLocal').disabled=true;message('Sin cambios pendientes · Diseño guardado en tu PC.');}
 readDesign().then(state=>{revision=state.revision;ready=true;savedText=JSON.stringify(publicSettings(valid({...DEFAULTS,...state.config})));const draft=localStorage.getItem(KEY),meta=JSON.parse(localStorage.getItem(KEY+'-saved')||'null');if(!draft||draft===meta?.text)install(state);else{$('fLoadLocal').disabled=false;message('Se conserva tu borrador de este navegador. Puedes guardarlo o cargar el diseño de la fuente.');}}).catch(error=>message(error.message));
 $('fLoadLocal').onclick=async()=>{try{const state=await readDesign();revision=state.revision;ready=true;install(state);}catch(error){message(error.message);}};
 $('fSave').onclick=async()=>{if(busy)return;busy=true;const button=$('fSave');button.disabled=true;editor.inert=true;try{if(!ready)throw Error('Espera a que termine la lectura del diseño.');message('Preparando y guardando en tu PC…');const prepared=await exportDesign('__cloud__');if(!prepared?.html)throw Error('No se pudo preparar el diseño.');if(!token)token=(await(await fetch('/api/session')).json()).token;const response=await fetch('/api/notifications/save',{method:'POST',headers:{'Content-Type':'application/json','X-StreamNest-Token':token},body:JSON.stringify({expectedRevision:revision,html:prepared.html})}),state=await response.json();if(!response.ok){if(response.status===409)$('fLoadLocal').disabled=false;throw Error(state.error||'No se confirmó el guardado.');}revision=state.revision;save();savedText=JSON.stringify(publicSettings(cfg));$('fLoadLocal').disabled=true;try{localStorage.setItem(KEY+'-saved',JSON.stringify({revision,text:savedText}));}catch{}message('Guardado en tu PC. Tus fuentes de Notificaciones reciben el diseño actualizado.');}catch(error){message(error.message+' Tu borrador se conserva.');}finally{editor.inert=false;button.disabled=false;busy=false;}};
}
setupLocalSaving();
window.mountNotificationEditorLayout?.(editor);

window.addEventListener('message',event=>{
 if(event.source!==window.parent||event.origin!==location.origin)return;
 if(event.data?.type==='streamnest-toggle-notification-editor')toggle();
 else if(event.data?.type==='streamnest-notification-editor-status')window.parent.postMessage({type:'streamnest-notification-editor-state',open:document.body.classList.contains('f-editor-open')},location.origin);
});

})();
