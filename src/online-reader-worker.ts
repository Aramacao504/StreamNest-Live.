// Separate, short-lived process. Never receives shell commands, paths or credentials.
import {EdgeTTS} from '@andresaya/edge-tts';
let raw='';process.stdin.setEncoding('utf8');
try {
 for await(const part of process.stdin){raw+=part;if(Buffer.byteLength(raw)>8192)throw Error('input');}
 const value=JSON.parse(raw);
 if(value.voice!=='edge:es-HN-CarlosNeural'||typeof value.text!=='string'||!value.text.trim()||value.text.length>320||typeof value.rate!=='number'||!Number.isFinite(value.rate)||value.rate<.5||value.rate>2)throw Error('input');
 const tts=new EdgeTTS({timeout:10000});let size=0;
 for await(const chunk of tts.synthesizeStream(value.text,'es-HN-CarlosNeural',{rate:Math.round((value.rate-1)*100),volume:0,timeout:10000,outputFormat:'audio-24khz-48kbitrate-mono-mp3'})){
  size+=chunk.byteLength;if(size>524288)throw Error('limit');
  if(!process.stdout.write(chunk))await new Promise<void>(resolve=>process.stdout.once('drain',resolve));
 }
 if(size<1000)throw Error('empty');
}catch{process.exitCode=1;process.stderr.write('VOICE_UNAVAILABLE');}
