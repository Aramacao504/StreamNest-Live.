import {saveRules,RuleConflict,ruleNotification} from './event-rules.ts';
import {saveEconomy,adjustPoints,listParticipants,listMovements,EconomyError} from './economy.ts';
import {createDatabaseBackup} from './database-backup.ts';
import {readCountdown,saveCountdown,controlCountdown,addGiftTime,CountdownConflict} from './countdown.ts';
import {readGamePolicies,saveGamePolicy,gameRequestStake,validateGameRequestRevision,GameSettingsConflict} from './game-settings.ts';
import {readGameAppearance,saveGameAppearance,GameAppearanceConflict} from './game-appearance.ts';
import type {DatabaseBackup} from './database-backup.ts';
import {OnlineReader,ReaderError,CARLOS_VOICE} from './online-reader.ts';
import {saveReaderSettings,readReaderSettings} from './reader-settings.ts';
import {saveBotSettings,readBotSettings} from './bot-settings.ts';
import {Spotify} from './spotify.ts';
import {listAlertMedia,readAlertMedia,saveAlertMedia,checkAlertMediaRefs,manageAlertMedia} from './alert-media.ts';
import {readRankingAppearance,saveRankingAppearance} from './ranking-appearance.ts';
import {readChatAppearance,saveChatAppearance} from './chat-appearance.ts';
import {listLikesPresets,readLikesPreset,saveLikesPreset} from './likes-presets.ts';
import {readLikesDesign,saveLikesDesign} from './likes-design.ts';
import { createServer } from 'node:http';
import { readFileSync,createReadStream } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import { Store } from './store.ts';
import { simulate } from './events.ts';
import type { LiveEvent } from './events.ts';
import { TikTokAdapter } from './tiktok.ts';
import { SignKeyStore, tiktokLog } from './sign-key.ts';
import {GameError,playSpin,playPlinko,playSlots777} from './games.ts';
import type {GameResult} from './games.ts';
import {saveCommand} from './commands.ts';
import {saveAction} from './actions.ts';
import {readLikesAppearance,saveLikesAppearance} from './likes-appearance.ts';
import {beginAtomic} from './atomic.ts';
import {NotificationDesign,NotificationConflict,NOTIFICATION_LIMIT,commandNotification} from './notifications.ts';
import {readAlerts,saveAlerts,validateAlerts} from './alert-settings.ts';
import type {AlertSettings} from './alert-settings.ts';
import {listCustomWidgets,saveCustomWidget} from './custom-widgets.ts';

const assets: Record<string,[string,string]>={
 '/desk-theme.js':['desk-theme.js','text/javascript; charset=utf-8'],
 '/desk-tokens.css':['desk-tokens.css','text/css; charset=utf-8'],
 '/desk-shell.css':['desk-shell.css','text/css; charset=utf-8'],
 '/desk-home.css':['desk-home.css','text/css; charset=utf-8'],
 '/studio-motion.js':['studio-motion.js','text/javascript; charset=utf-8'],
 '/studio-motion.css':['studio-motion.css','text/css; charset=utf-8'],
 '/composition-layout.js':['composition-layout.js','text/javascript; charset=utf-8'],
 '/composition-editor.js':['composition-editor.js','text/javascript; charset=utf-8'],
 '/composition-editor.css':['composition-editor.css','text/css; charset=utf-8'],
 '/composition-view.js':['composition-view.js','text/javascript; charset=utf-8'],
 '/unicode-text.js':['unicode-text.js','text/javascript; charset=utf-8'],
 '/source-guide.js':['source-guide.js','text/javascript; charset=utf-8'],
 '/source-guide-model.js':['source-guide-model.js','text/javascript; charset=utf-8'],
 '/source-guide.css':['source-guide.css','text/css; charset=utf-8'],
 '/spotify-panel.js':['spotify-panel.js','text/javascript; charset=utf-8'],
 '/spotify.css':['spotify.css','text/css; charset=utf-8'],
 '/spotify-overlay.js':['spotify-overlay.js','text/javascript; charset=utf-8'],
 '/overlay/spotify':['spotify.html','text/html; charset=utf-8'],
 '/catalog-previews.js':['catalog-previews.js','text/javascript; charset=utf-8'],
 '/community-panel.js':['community-panel.js','text/javascript; charset=utf-8'],
 '/community-panel.css':['community-panel.css','text/css; charset=utf-8'],
 '/backup-panel.js':['backup-panel.js','text/javascript; charset=utf-8'],
 '/game-settings-panel.js':['game-settings-panel.js','text/javascript; charset=utf-8'],
 '/game-settings-panel.css':['game-settings-panel.css','text/css; charset=utf-8'],
 '/countdown-panel.js':['countdown-panel.js','text/javascript; charset=utf-8'],
 '/countdown-panel.css':['countdown-panel.css','text/css; charset=utf-8'],
 '/overlay/countdown':['countdown.html','text/html; charset=utf-8'],
 '/countdown.js':['countdown.js','text/javascript; charset=utf-8'],
 '/event-rules.js':['event-rules.js','text/javascript; charset=utf-8'],
 '/event-rules.css':['event-rules.css','text/css; charset=utf-8'],
 '/chat-reader.js':['chat-reader.js','text/javascript; charset=utf-8'],
 '/reader-model.js':['reader-model.js','text/javascript; charset=utf-8'],
 '/chat-reader.css':['chat-reader.css','text/css; charset=utf-8'],
 '/bot-panel.js':['bot-panel.js','text/javascript; charset=utf-8'],
 '/studio-shell.js':['studio-shell.js','text/javascript; charset=utf-8'],
 '/interface.css':['interface.css','text/css; charset=utf-8'],
 '/studio-shell.css':['studio-shell.css','text/css; charset=utf-8'],
 '/home-dashboard.js':['home-dashboard.js','text/javascript; charset=utf-8'],
 '/home-dashboard.css':['home-dashboard.css','text/css; charset=utf-8'],
 '/studio-navigation.js':['studio-navigation.js','text/javascript; charset=utf-8'],
 '/studio-navigation.css':['studio-navigation.css','text/css; charset=utf-8'],
 '/navigation-model.js':['navigation-model.js','text/javascript; charset=utf-8'],
 '/command-testing.js':['command-testing.js','text/javascript; charset=utf-8'],
 '/command-test-model.js':['command-test-model.js','text/javascript; charset=utf-8'],
 '/action-sequence.js':['action-sequence.js','text/javascript; charset=utf-8'],
 '/sequence-editor.js':['sequence-editor.js','text/javascript; charset=utf-8'],
 '/alert-media-panel.js':['alert-media-panel.js','text/javascript; charset=utf-8'],
 '/alerts-appearance.css':['alerts-appearance.css','text/css; charset=utf-8'],
 '/frames/laurel-v1.png':['frames/laurel-v1.png','image/png'],
 '/frames/royal-v1.png':['frames/royal-v1.png','image/png'],
 '/frames/ruby-v1.png':['frames/ruby-v1.png','image/png'],
 '/frames/emerald-v1.png':['frames/emerald-v1.png','image/png'],
 '/frames/silver-v1.png':['frames/silver-v1.png','image/png'],
 '/frames/bronze-v1.png':['frames/bronze-v1.png','image/png'],
 '/ranking-frames.js':['ranking-frames.js','text/javascript; charset=utf-8'],
 '/ranking-panel.js':['ranking-panel.js','text/javascript; charset=utf-8'],
 '/ranking-style.css':['ranking-style.css','text/css; charset=utf-8'],
 '/chat-panel.js':['chat-panel.js','text/javascript; charset=utf-8'],
 '/chat-style.js':['chat-style.js','text/javascript; charset=utf-8'],
 '/chat-style.css':['chat-style.css','text/css; charset=utf-8'],
 '/editor-history.js':['editor-history.js','text/javascript; charset=utf-8'],
 '/likes-editor-model.js':['likes-editor-model.js','text/javascript; charset=utf-8'],
 '/likes-complete-menu':['likes-complete-menu.html','text/html; charset=utf-8'],
 '/likes-complete-menu.css':['likes-complete-menu.css','text/css; charset=utf-8'],
 '/likes-complete-menu.js':['likes-complete-menu.js','text/javascript; charset=utf-8'],
 '/likes-design-shared.js':['likes-design-shared.js','text/javascript; charset=utf-8'],
 '/likes-complete-renderer.js':['likes-complete-renderer.js','text/javascript; charset=utf-8'],
 '/complete-menu-bridge.js':['complete-menu-bridge.js','text/javascript; charset=utf-8'],
 '/likes-complete-client.js':['likes-complete-client.js','text/javascript; charset=utf-8'],
 '/complete-menu-bridge.css':['complete-menu-bridge.css','text/css; charset=utf-8'],
  '/streamnest-logo.png':['streamnest-logo.png','image/png'],
  '/widget-menu.js':['widget-menu.js','text/javascript; charset=utf-8'], '/widget-menu.css':['widget-menu.css','text/css; charset=utf-8'],
  '/likes-panel.js':['likes-panel.js','text/javascript; charset=utf-8'], '/likes-appearance.js':['likes-appearance.js','text/javascript; charset=utf-8'], '/likes-fonts.css':['likes-fonts.css','text/css; charset=utf-8'], '/fonts/likes-rajdhani.woff2':['fonts/likes-rajdhani.woff2','font/woff2'], '/fonts/likes-inter.woff2':['fonts/likes-inter.woff2','font/woff2'],
  '/notifications/bridge.js':['notifications/bridge.js','text/javascript; charset=utf-8'],
  '/notifications-page.js':['notifications-page.js','text/javascript; charset=utf-8'],
'/notifications/editor.html':['notifications/editor.html','text/html; charset=utf-8'],
'/notifications/editor.js':['notifications/editor.js','text/javascript; charset=utf-8'],
'/notifications/editor-layout.js':['notifications/editor-layout.js','text/javascript; charset=utf-8'],
'/notifications/editor.css':['notifications/editor.css','text/css; charset=utf-8'],
'/notifications/runtime.js':['notifications/runtime.js','text/javascript; charset=utf-8'],
'/notifications/publisher.js':['notifications/publisher.js','text/javascript; charset=utf-8'],
'/notifications/view.js':['notifications/view.js','text/javascript; charset=utf-8'],
'/notifications/local-view.js':['notifications/local-view.js','text/javascript; charset=utf-8'],
'/notifications/asset-loader.js':['notifications/asset-loader.js','text/javascript; charset=utf-8'],
'/notifications/assets/arana.js':['notifications/assets/arana.js','text/javascript; charset=utf-8'],
'/notifications/assets/arbol.js':['notifications/assets/arbol.js','text/javascript; charset=utf-8'],
'/notifications/assets/baston.js':['notifications/assets/baston.js','text/javascript; charset=utf-8'],
'/notifications/assets/calabaza.js':['notifications/assets/calabaza.js','text/javascript; charset=utf-8'],
'/notifications/assets/catrina.js':['notifications/assets/catrina.js','text/javascript; charset=utf-8'],
'/notifications/assets/cempasuchil.js':['notifications/assets/cempasuchil.js','text/javascript; charset=utf-8'],
'/notifications/assets/esqueleto.js':['notifications/assets/esqueleto.js','text/javascript; charset=utf-8'],
'/notifications/assets/fantasma.js':['notifications/assets/fantasma.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-anton-400.js':['notifications/assets/font-anton-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-bangers-400.js':['notifications/assets/font-bangers-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-400.js':['notifications/assets/font-barlow-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-500.js':['notifications/assets/font-barlow-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-600.js':['notifications/assets/font-barlow-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-700.js':['notifications/assets/font-barlow-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-condensed-400.js':['notifications/assets/font-barlow-condensed-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-condensed-500.js':['notifications/assets/font-barlow-condensed-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-condensed-600.js':['notifications/assets/font-barlow-condensed-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-barlow-condensed-700.js':['notifications/assets/font-barlow-condensed-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-bebas-400.js':['notifications/assets/font-bebas-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-black-ops-400.js':['notifications/assets/font-black-ops-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-chakra-400.js':['notifications/assets/font-chakra-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-chakra-500.js':['notifications/assets/font-chakra-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-chakra-600.js':['notifications/assets/font-chakra-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-chakra-700.js':['notifications/assets/font-chakra-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-cinzel-400.js':['notifications/assets/font-cinzel-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-cinzel-500.js':['notifications/assets/font-cinzel-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-cinzel-600.js':['notifications/assets/font-cinzel-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-cinzel-700.js':['notifications/assets/font-cinzel-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-dm-sans-400.js':['notifications/assets/font-dm-sans-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-dm-sans-500.js':['notifications/assets/font-dm-sans-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-dm-sans-600.js':['notifications/assets/font-dm-sans-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-dm-sans-700.js':['notifications/assets/font-dm-sans-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-exo-400.js':['notifications/assets/font-exo-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-exo-500.js':['notifications/assets/font-exo-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-exo-600.js':['notifications/assets/font-exo-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-exo-700.js':['notifications/assets/font-exo-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-fredoka-400.js':['notifications/assets/font-fredoka-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-fredoka-500.js':['notifications/assets/font-fredoka-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-fredoka-600.js':['notifications/assets/font-fredoka-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-fredoka-700.js':['notifications/assets/font-fredoka-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-halloween-400.js':['notifications/assets/font-halloween-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-inter-400.js':['notifications/assets/font-inter-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-inter-500.js':['notifications/assets/font-inter-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-inter-600.js':['notifications/assets/font-inter-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-inter-700.js':['notifications/assets/font-inter-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-moderna-400.js':['notifications/assets/font-moderna-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-moderna-500.js':['notifications/assets/font-moderna-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-moderna-600.js':['notifications/assets/font-moderna-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-moderna-700.js':['notifications/assets/font-moderna-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-montserrat-400.js':['notifications/assets/font-montserrat-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-montserrat-500.js':['notifications/assets/font-montserrat-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-montserrat-600.js':['notifications/assets/font-montserrat-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-montserrat-700.js':['notifications/assets/font-montserrat-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-nosifer-400.js':['notifications/assets/font-nosifer-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-orbitron-400.js':['notifications/assets/font-orbitron-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-orbitron-500.js':['notifications/assets/font-orbitron-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-orbitron-600.js':['notifications/assets/font-orbitron-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-orbitron-700.js':['notifications/assets/font-orbitron-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oswald-400.js':['notifications/assets/font-oswald-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oswald-500.js':['notifications/assets/font-oswald-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oswald-600.js':['notifications/assets/font-oswald-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oswald-700.js':['notifications/assets/font-oswald-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-outfit-400.js':['notifications/assets/font-outfit-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-outfit-500.js':['notifications/assets/font-outfit-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-outfit-600.js':['notifications/assets/font-outfit-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-outfit-700.js':['notifications/assets/font-outfit-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oxanium-400.js':['notifications/assets/font-oxanium-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oxanium-500.js':['notifications/assets/font-oxanium-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oxanium-600.js':['notifications/assets/font-oxanium-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-oxanium-700.js':['notifications/assets/font-oxanium-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-pirata-400.js':['notifications/assets/font-pirata-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-poppins-400.js':['notifications/assets/font-poppins-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-poppins-500.js':['notifications/assets/font-poppins-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-poppins-600.js':['notifications/assets/font-poppins-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-poppins-700.js':['notifications/assets/font-poppins-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-400.js':['notifications/assets/font-roboto-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-500.js':['notifications/assets/font-roboto-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-600.js':['notifications/assets/font-roboto-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-700.js':['notifications/assets/font-roboto-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-condensed-400.js':['notifications/assets/font-roboto-condensed-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-condensed-500.js':['notifications/assets/font-roboto-condensed-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-condensed-600.js':['notifications/assets/font-roboto-condensed-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-roboto-condensed-700.js':['notifications/assets/font-roboto-condensed-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-rubik-400.js':['notifications/assets/font-rubik-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-rubik-500.js':['notifications/assets/font-rubik-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-rubik-600.js':['notifications/assets/font-rubik-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-rubik-700.js':['notifications/assets/font-rubik-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-russo-400.js':['notifications/assets/font-russo-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-sora-400.js':['notifications/assets/font-sora-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-sora-500.js':['notifications/assets/font-sora-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-sora-600.js':['notifications/assets/font-sora-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-sora-700.js':['notifications/assets/font-sora-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-space-grotesk-400.js':['notifications/assets/font-space-grotesk-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-space-grotesk-500.js':['notifications/assets/font-space-grotesk-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-space-grotesk-600.js':['notifications/assets/font-space-grotesk-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-space-grotesk-700.js':['notifications/assets/font-space-grotesk-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-teko-400.js':['notifications/assets/font-teko-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-teko-500.js':['notifications/assets/font-teko-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-teko-600.js':['notifications/assets/font-teko-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-teko-700.js':['notifications/assets/font-teko-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-unbounded-400.js':['notifications/assets/font-unbounded-400.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-unbounded-500.js':['notifications/assets/font-unbounded-500.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-unbounded-600.js':['notifications/assets/font-unbounded-600.js','text/javascript; charset=utf-8'],
'/notifications/assets/font-unbounded-700.js':['notifications/assets/font-unbounded-700.js','text/javascript; charset=utf-8'],
'/notifications/assets/gato.js':['notifications/assets/gato.js','text/javascript; charset=utf-8'],
'/notifications/assets/gorro.js':['notifications/assets/gorro.js','text/javascript; charset=utf-8'],
'/notifications/assets/luces.js':['notifications/assets/luces.js','text/javascript; charset=utf-8'],
'/notifications/assets/luna.js':['notifications/assets/luna.js','text/javascript; charset=utf-8'],
'/notifications/assets/monarcas.js':['notifications/assets/monarcas.js','text/javascript; charset=utf-8'],
'/notifications/assets/muerdago.js':['notifications/assets/muerdago.js','text/javascript; charset=utf-8'],
'/notifications/assets/muneco.js':['notifications/assets/muneco.js','text/javascript; charset=utf-8'],
'/notifications/assets/murcielagos.js':['notifications/assets/murcielagos.js','text/javascript; charset=utf-8'],
'/notifications/assets/nevada.js':['notifications/assets/nevada.js','text/javascript; charset=utf-8'],
'/notifications/assets/pan.js':['notifications/assets/pan.js','text/javascript; charset=utf-8'],
'/notifications/assets/papel.js':['notifications/assets/papel.js','text/javascript; charset=utf-8'],
'/notifications/assets/pino.js':['notifications/assets/pino.js','text/javascript; charset=utf-8'],
'/notifications/assets/regalos.js':['notifications/assets/regalos.js','text/javascript; charset=utf-8'],
'/notifications/assets/reno.js':['notifications/assets/reno.js','text/javascript; charset=utf-8'],
'/notifications/assets/sombrero.js':['notifications/assets/sombrero.js','text/javascript; charset=utf-8'],
'/notifications/assets/telaranas.js':['notifications/assets/telaranas.js','text/javascript; charset=utf-8'],
'/notifications/assets/vela.js':['notifications/assets/vela.js','text/javascript; charset=utf-8'],
'/notifications/assets/velas.js':['notifications/assets/velas.js','text/javascript; charset=utf-8'],

  '/':['index.html','text/html; charset=utf-8'], '/app.js':['app.js','text/javascript; charset=utf-8'],
  '/style.css':['style.css','text/css; charset=utf-8'], '/client.js':['client.js','text/javascript; charset=utf-8'],
  '/editor-forms.js':['editor-forms.js','text/javascript; charset=utf-8'], '/form-rules.js':['form-rules.js','text/javascript; charset=utf-8'],
  '/editor-forms.css':['editor-forms.css','text/css; charset=utf-8'],
  '/widget-editor.js':['widget-editor.js','text/javascript; charset=utf-8'], '/widget-editor.css':['widget-editor.css','text/css; charset=utf-8'],
  '/widget-rules.js':['widget-rules.js','text/javascript; charset=utf-8'],
  '/alert-editor.js':['alert-editor.js','text/javascript; charset=utf-8'],
  '/widget-view.js':['widget-view.js','text/javascript; charset=utf-8'], '/widget-catalog.js':['widget-catalog.js','text/javascript; charset=utf-8'],
  '/overlay/custom':['custom-widget.html','text/html; charset=utf-8'], '/custom-widget.js':['custom-widget.js','text/javascript; charset=utf-8'],
  '/overlay/likes':['likes.html','text/html; charset=utf-8'], '/likes.js':['likes.js','text/javascript; charset=utf-8'],
  '/overlay/chat':['chat.html','text/html; charset=utf-8'], '/chat.js':['chat.js','text/javascript; charset=utf-8'],
  '/overlay/ranking':['ranking.html','text/html; charset=utf-8'], '/ranking.js':['ranking.js','text/javascript; charset=utf-8'],
  '/overlay/alerts':['alerts.html','text/html; charset=utf-8'], '/alerts.js':['alerts.js','text/javascript; charset=utf-8'],
  '/overlay/spin':['spin.html','text/html; charset=utf-8'], '/spin.js':['spin.js','text/javascript; charset=utf-8'],
  '/overlay/plinko':['plinko.html','text/html; charset=utf-8'], '/plinko.js':['plinko.js','text/javascript; charset=utf-8'],
  '/vendor/matter.min.js':['vendor/matter.min.js','text/javascript; charset=utf-8'],
  '/overlay/slots777':['slots777.html','text/html; charset=utf-8'], '/slots777.js':['slots777.js','text/javascript; charset=utf-8']
};
export function createApp(dbPath:string,options:{onlineReader?:OnlineReader;spotifyFetch?:typeof fetch;adapterFactory?:(emit:(event:LiveEvent)=>void,changed:()=>void)=>Pick<TikTokAdapter,'status'|'dropped'|'busy'|'connect'|'disconnect'>}={}) {
  const onlineReader=options.onlineReader??new OnlineReader();
  const store=new Store(dbPath),token=randomBytes(32).toString('hex');
  let likesDesignRevision=readLikesDesign(store.db).revision;
  const notifications=new NotificationDesign(store.db,readFileSync(fileURLToPath(new URL('../public/notifications/default.html',import.meta.url)),'utf8'));
  let origin='',dirty=false,closed=false;
  let backupBusy=false,lastBackupAt=0;
  const createdBackups=new Map<string,DatabaseBackup>();
  const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false});
  const mark=()=>{dirty=true;};
  const spotify=new Spotify(store.db,mark,options.spotifyFetch);
  let eventSequence=0,alertsDropped=0,gameVisualsDropped=0;
  type VisualMessage={type:'event';data:LiveEvent}|{type:'game';data:GameResult}|{type:'notification';data:{id:string;payload:ReturnType<typeof commandNotification>}}|{type:'alert-preview';data:{id:string;name:string;amount:number;settings:AlertSettings}};
  let nextPreviewAt=0;
  const pendingVisuals:{sequence:number;message:VisualMessage}[]=[],cursors=new WeakMap<WebSocket,number>();
  const enqueueVisual=(message:VisualMessage)=>{
    if(pendingVisuals.length>=100){const dropped=pendingVisuals.shift()!;if(dropped.message.type==='game')gameVisualsDropped++;else alertsDropped++;}
    pendingVisuals.push({sequence:++eventSequence,message});
  };
  const ingest=(event:LiveEvent)=>{
    const {applied,execution,rules}=store.ingest(event);if(!applied)return;
    if(event.kind==='gift')addGiftTime(store.db,event);
    if(readBotSettings(store.db).enabled)spotify.onEvent(event);
    if(execution&&!execution.replayed)enqueueVisual({type:'notification',data:{id:JSON.stringify([event.source,event.session,event.id]),payload:commandNotification(execution.receipt)}});
    if(execution?.game&&!execution.replayed)enqueueVisual({type:'game',data:execution.game});
    for(const result of rules)if(!result.replayed&&result.receipt.status==='success')enqueueVisual({type:'notification',data:{id:JSON.stringify([event.source,event.session,event.id,'rule',result.receipt.ruleId]),payload:ruleNotification(result.receipt)}});
    if(event.kind!=='like'){
      enqueueVisual({type:'event',data:event});
    }
    mark();
  };
  const signKeys=new SignKeyStore(dbPath);
  const adapter=options.adapterFactory?options.adapterFactory(ingest,mark):new TikTokAdapter(ingest,mark,{signKey:()=>signKeys.get(),log:tiktokLog(dbPath)});
  const snapshot=()=>({...store.snapshot(),countdown:readCountdown(store.db),rankingAppearance:readRankingAppearance(store.db),chatAppearance:readChatAppearance(store.db),likesAppearance:readLikesAppearance(store.db),likesDesignRevision,notificationRevision:notifications.current.revision,alertSettings:readAlerts(store.db),customWidgets:listCustomWidgets(store.db),gamePolicy:readGamePolicies(store.db),gameAppearance:readGameAppearance(store.db),connection:{status:adapter.status,dropped:adapter.dropped,detail:(adapter as {detail?:string}).detail||'',signKey:signKeys.has(),username:String(store.db.prepare('SELECT value FROM settings WHERE key=?').get('tiktok-username')?.value??'')},resources:{rssMB:Math.round(process.memoryUsage().rss/1048576),alertsDropped,gameVisualsDropped}});
  const server=createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; media-src 'self' blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'self'");
    const json=(code:number,data:unknown)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
    if(req.headers.host!==new URL(origin||'http://127.0.0.1').host){json(403,{error:'Host no autorizado'});return;}
    const path=new URL(req.url||'/',origin).pathname;
    if(req.method==='GET') {
      if(path==='/api/spotify/callback'){
        try{await spotify.callback(new URL(req.url!,origin).searchParams);res.writeHead(303,{Location:'/?v=0.54#spotify'});res.end();}
        catch(e){json(400,{error:e instanceof Error?e.message:'No se pudo vincular Spotify'});}return;
      }
      if(path==='/api/spotify/state'){json(200,spotify.snapshot());return;}
      if(path==='/api/spotify/overlay'){json(200,spotify.overlay());return;}
      if(path==='/')res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: https://i.scdn.co; media-src 'self' blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'self'");
      if(path.startsWith('/notifications/')||path==='/overlay/notifications'||path==='/api/notifications/live')res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' data: blob:; frame-src 'self' blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'self'");
      if(path==='/api/notifications/design'){json(200,{revision:notifications.current.revision,config:notifications.current.config});return;}
      if(path==='/overlay/notifications'||path==='/api/notifications/live'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(notifications.html());return;}
      if(path==='/api/likes/presets'){json(200,listLikesPresets(store.db));return;}
      if(path.startsWith('/api/likes/presets/')){const value=readLikesPreset(store.db,path.slice('/api/likes/presets/'.length));json(value?200:404,value||{error:'Diseño no encontrado'});return;}
      if(path==='/api/likes/design'){json(200,readLikesDesign(store.db));return;}
      if(path==='/api/alerts/assets'){json(200,listAlertMedia(store.db));return;}
      if(path.startsWith('/api/alerts/media/')){try{const asset=readAlertMedia(store.db,path.slice('/api/alerts/media/'.length));if(!asset){json(404,{error:'Archivo no encontrado'});return;}res.setHeader('Cache-Control','private, max-age=86400, immutable');res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");res.writeHead(200,{'Content-Type':asset.mime,'Content-Length':asset.buffer.length,'Content-Disposition':'inline'});res.end(asset.buffer);return;}catch{json(500,{error:'No se pudo leer el archivo local'});return;}}
      if(path==='/api/state'){json(200,snapshot());return;}
      if(path==='/api/session') {
        if(req.headers['sec-fetch-site']==='cross-site'){json(403,{error:'Origen no autorizado'});return;}
        json(200,{token});return;
      }
      const asset=assets[path];if(!asset){json(404,{error:'No encontrado'});return;}
      res.writeHead(200,{'Content-Type':asset[1]});res.end(readFileSync(fileURLToPath(new URL('../public/'+asset[0],import.meta.url))));return;
    }
    if(req.method!=='POST'){json(405,{error:'Método no permitido'});return;}
    if(req.headers.origin!==origin||req.headers['x-streamnest-token']!==token){json(403,{error:'Acceso local no autorizado'});return;}
    if(!req.headers['content-type']?.startsWith('application/json')){json(415,{error:'Se requiere JSON'});return;}
    try {
      req.setEncoding('utf8');
      let raw='';for await(const part of req){raw+=part.toString();if(Buffer.byteLength(raw)>(path==='/api/widgets/custom/save'?128*1024:path==='/api/rules/save'?32*1024:path==='/api/reader/save'?64*1024:path==='/api/alerts/assets/upload'?8*1024*1024:path==='/api/notifications/save'?NOTIFICATION_LIMIT+1048576:['/api/likes/design/save','/api/likes/presets/save'].includes(path)?24*1024*1024:8192)){json(413,{error:'Petición demasiado grande'});return;}}
      const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Petición inválida');
      switch(path){
        case '/api/spotify/save':json(200,spotify.save(body));return;
        case '/api/spotify/connect':json(200,spotify.authorize(origin));return;
        case '/api/spotify/disconnect':spotify.disconnect();json(200,spotify.snapshot());return;
        case '/api/spotify/refresh':await spotify.poll();json(200,spotify.snapshot());return;
        case '/api/spotify/request':{
          if(typeof body.id!=='string'||!/^[a-f0-9]{64}$/.test(body.id))throw Error('Identificador de petición inválido');
          spotify.request({id:body.id,source:'manual',userId:'owner',name:'StreamNest',link:body.link});json(200,spotify.snapshot());return;
        }
        case '/api/spotify/decide':await spotify.decide(String(body.id),String(body.action));mark();json(200,spotify.snapshot());return;
        case '/api/spotify/preview':spotify.preview();json(200,spotify.snapshot());return;
        case '/api/games/policy/save':saveGamePolicy(store.db,body);break;
        case '/api/games/appearance/save':saveGameAppearance(store.db,body);break;
        case '/api/countdown/save':saveCountdown(store.db,body);break;
        case '/api/countdown/control':controlCountdown(store.db,body);break;
        case '/api/backups/create':{
          if(Object.keys(body).length)throw Error('La copia completa no necesita opciones.');
          if(backupBusy||Date.now()-lastBackupAt<30000){json(429,{error:'Espera 30 segundos antes de crear otra copia completa.'});return;}
          backupBusy=true;
          try{
            const saved=await createDatabaseBackup(store.db,dbPath);lastBackupAt=Date.now();createdBackups.set(saved.id,saved);
            if(createdBackups.size>20)createdBackups.delete(createdBackups.keys().next().value!);
            const {path:localPath,...info}=saved;json(200,info);
          }finally{backupBusy=false;}return;
        }
        case '/api/backups/download':{
          if(Object.keys(body).some(k=>k!=='id')||typeof body.id!=='string')throw Error('Elige la copia creada en esta ventana.');
          const saved=createdBackups.get(body.id);if(!saved){json(404,{error:'La copia sigue en data/backups. Para descargar desde aquí, crea otra copia.'});return;}
          res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="'+saved.filename+'"','Content-Length':saved.bytes});
          const stream=createReadStream(saved.path);stream.on('error',()=>res.destroy());stream.pipe(res);return;
        }
        case '/api/community/list':json(200,listParticipants(store.db,body));return;
        case '/api/community/history':json(200,listMovements(store.db,body));return;
        case '/api/community/adjust':{
          const adjustment=adjustPoints(store.db,body);mark();
          try{json(200,{...snapshot(),adjustment});}catch{json(500,{error:'El ajuste se guardó, pero no se pudo cargar el resumen. Reintenta el mismo comprobante para confirmarlo.'});}return;
        }
        case '/api/economy/save':saveEconomy(store.db,body);break;
        case '/api/simulator/spin':
        case '/api/simulator/plinko':
        case '/api/simulator/slots777': {
          const game=path.endsWith('/slots777')?'slots777':path.endsWith('/plinko')?'plinko':'spin';
          if(store.mode()!=='simulator'){json(409,{error:'Los juegos están disponibles solo en el simulador',code:'SIMULATOR_ONLY'});return;}
          if(Object.keys(body).some(key=>!['id','session','userId','name','policyRevision'].includes(key)))throw new GameError('INVALID_COMMAND','El resultado y la apuesta se deciden en el servidor');
          const policyRevision=validateGameRequestRevision(store.db,game,body.id,body.policyRevision);
          const stake=gameRequestStake(store.db,game,body.id);
          const command={version:1 as const,id:body.id,source:'simulator' as const,session:body.session,userId:body.userId,name:body.name,policyRevision};
          const {replayed,...result}=game==='slots777'?playSlots777(store.db,{...command,game:'slots777',stake}):game==='spin'?playSpin(store.db,{...command,game:'spin',stake}):playPlinko(store.db,{...command,game:'plinko',stake});
          if(!replayed)enqueueVisual({type:'game',data:result});
          mark();json(200,{...snapshot(),[game]:{...result,replayed}});return;
        }
        case '/api/simulate':
          if(store.mode()!=='simulator'){json(409,{error:'Activa el simulador primero'});return;}
          ingest(simulate(body,store.session('simulator')));break;
        case '/api/config':store.configure(body);break;
        case '/api/likes/presets/save':{json(200,saveLikesPreset(store.db,body));return;}
        case '/api/likes/design/save':{if(!Number.isInteger(body.revision)||body.revision!==readLikesDesign(store.db).revision){json(409,{error:'El diseño cambió en otra ventana. Recarga antes de guardar.'});return;}const tx=beginAtomic(store.db);try{const saved=saveLikesDesign(store.db,body.design);store.configure({...store.config(),goal:saved.design.paso,scale:saved.design.zoom,accent:saved.design.principal});tx.commit();likesDesignRevision=saved.revision;mark();json(200,{revision:saved.revision});return;}catch(error){tx.rollback();throw error;}}
        case '/api/likes/save':{if(Object.keys(body).some(key=>!['config','appearance'].includes(key))||!body.config||!body.appearance)throw Error('Configuración de barra incompleta');const tx=beginAtomic(store.db);try{store.configure(body.config);saveLikesAppearance(store.db,body.appearance);tx.commit();}catch(error){tx.rollback();throw error;}break;}
        case '/api/notifications/save':{const result=notifications.save(body);mark();json(200,result);return;}
        case '/api/commands/save':{const c=spotify.config();if(c.enabled&&body.enabled===true&&String(body.trigger).trim().toLowerCase()===c.command.toLowerCase())throw Error('Ese comando está reservado para Spotify. Puedes configurarlo en Spotify.');saveCommand(store.db,body);break;}
        case '/api/reader/speak':{
          if(Object.keys(body).some(k=>!['text','source','session'].includes(k))||typeof body.text!=='string')throw new ReaderError('Comentario de voz inválido.',400);
          if(body.source!==store.mode()||body.session!==store.session(store.mode()))throw new ReaderError('Cambió la fuente o sesión. Activa el lector otra vez.',409);
          const settings=readReaderSettings(store.db);if(settings.voice!==CARLOS_VOICE)throw new ReaderError('Selecciona Carlos y guarda antes de probar.',409);
          const controller=new AbortController();const cancel=()=>{if(!res.writableEnded)controller.abort();};res.once('close',cancel);
          try{const audio=await onlineReader.speak({voice:settings.voice,rate:settings.rate,text:body.text},controller.signal);if(!res.destroyed){res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':audio.length});res.end(audio);}}finally{res.removeListener('close',cancel);}return;
        }
        case '/api/rules/save':saveRules(store.db,body);break;
        case '/api/reader/save':saveReaderSettings(store.db,body);break;
        case '/api/bot/save':saveBotSettings(store.db,body);break;
        case '/api/actions/save':{const savedAction=saveAction(store.db,body);mark();json(200,{...snapshot(),savedAction});return;}
        case '/api/chat/save':{if(Object.keys(body).some(k=>!['chat','appearance'].includes(k))||!body.chat||!body.appearance)throw Error('Configuración del chat incompleta');const tx=beginAtomic(store.db);try{store.configureWidgets({chat:body.chat,ranking:store.widgets().ranking});saveChatAppearance(store.db,body.appearance);tx.commit();}catch(error){tx.rollback();throw error;}break;}
        case '/api/ranking/save':{if(Object.keys(body).some(k=>!['ranking','appearance'].includes(k))||!body.ranking||!body.appearance)throw Error('Configuración del ranking incompleta');const tx=beginAtomic(store.db);try{store.configureWidgets({chat:store.widgets().chat,ranking:body.ranking});saveRankingAppearance(store.db,body.appearance);tx.commit();}catch(error){tx.rollback();throw error;}break;}
        case '/api/widgets':store.configureWidgets(body);break;
        case '/api/alerts/assets/upload':{json(200,saveAlertMedia(store.db,body));return;}
        case '/api/alerts/assets/manage':{json(200,manageAlertMedia(store.db,body));return;}
        case '/api/alerts/save':saveAlerts(store.db,body);break;
        case '/api/alerts/preview':{
          if(Date.now()<nextPreviewAt){json(429,{error:'Espera un segundo antes de probar otra alerta.'});return;}
          if(Object.keys(body).some(key=>!['settings','name','amount'].includes(key))||!body.settings||typeof body.settings!=='object'||Array.isArray(body.settings))throw Error('Prueba de alerta inválida');
          const settings=validateAlerts(body.settings);checkAlertMediaRefs(store.db,settings);if(typeof body.name!=='string'||!body.name.trim()||body.name.length>80||typeof body.amount!=='number'||!Number.isInteger(body.amount)||body.amount<1||body.amount>1000000)throw Error('Escribe un nombre y una cantidad válida para la prueba');
          nextPreviewAt=Date.now()+1000;enqueueVisual({type:'alert-preview',data:{id:randomBytes(16).toString('hex'),name:body.name.trim(),amount:body.amount,settings}});mark();json(200,{previewed:true});return;
        }
        case '/api/widgets/custom/save':{const savedWidget=saveCustomWidget(store.db,body);mark();json(200,{...snapshot(),savedWidget});return;}
        case '/api/mode':
          if(!['simulator','tiktok'].includes(body.mode))throw Error('Modo inválido');
          if(adapter.busy)throw Error('Espera a que termine la conexión');
          if(body.mode==='simulator')await adapter.disconnect();
          store.setMode(body.mode);break;
        case '/api/tiktok/connect':
          if(store.mode()!=='tiktok')throw Error('Activa modo TikTok primero');
          // Remember the last valid username so it does not have to be typed before every LIVE.
          if(typeof body.username==='string'&&/^@?[a-zA-Z0-9_.]{2,32}$/.test(body.username))store.db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('tiktok-username',body.username.replace(/^@/,''));
          await adapter.connect(body.username);break;
        case '/api/tiktok/disconnect':await adapter.disconnect();break;
        case '/api/tiktok/key':
          if(Object.keys(body).some(key=>key!=='key'))throw Error('Clave inválida');
          signKeys.set(body.key);break;
        default:json(404,{error:'No encontrado'});return;
      }
      mark();json(200,snapshot());
    } catch(e){json(e instanceof ReaderError?e.status:e instanceof GameError||e instanceof NotificationConflict||e instanceof RuleConflict||e instanceof EconomyError||e instanceof CountdownConflict||e instanceof GameSettingsConflict||e instanceof GameAppearanceConflict?409:400,{error:e instanceof Error?e.message:'Petición inválida',...(e instanceof GameError||e instanceof EconomyError||e instanceof CountdownConflict||e instanceof GameSettingsConflict||e instanceof GameAppearanceConflict?{code:e.code}:{})});}
  });
  server.requestTimeout=30000;server.headersTimeout=10000;
  server.on('upgrade',(req,socket,head)=>{
    if(req.headers.host!==new URL(origin).host||req.headers.origin!==origin||req.url!=='/ws'||wss.clients.size>=20){socket.destroy();return;}
    wss.handleUpgrade(req,socket,head,ws=>{wss.emit('connection',ws,req);cursors.set(ws,eventSequence);ws.on('error',()=>{});ws.send(JSON.stringify({type:'state',data:snapshot()}));});
  });
  // Bounded frequency and slow-client eviction: a burst never creates an unlimited queue.
  const timer=setInterval(()=>{
    if(!dirty)return;dirty=false;
    const message=JSON.stringify({type:'state',data:snapshot()});
    const visuals=pendingVisuals.splice(0);
    for(const ws of wss.clients){
      if(ws.bufferedAmount>262144){ws.terminate();continue;}
      if(ws.readyState!==WebSocket.OPEN)continue;
      ws.send(message);
      for(const entry of visuals){
        if(entry.sequence<=(cursors.get(ws)??eventSequence))continue;
        if(ws.bufferedAmount>262144){ws.terminate();break;}
        ws.send(JSON.stringify(entry.message));cursors.set(ws,entry.sequence);
      }
    }
  },100);
  timer.unref();
  return {server,store,snapshot,
    async listen(port=3210){await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',()=>{server.removeListener('error',reject);const address=server.address();origin=`http://127.0.0.1:${typeof address==='object'&&address?address.port:port}`;resolve();});});return origin;},
    async close(){if(closed)return;closed=true;await spotify.close();onlineReader.close();clearInterval(timer);await adapter.disconnect();for(const ws of wss.clients)ws.terminate();wss.close();await new Promise<void>(r=>server.close(()=>r()));store.close();}
  };
}
