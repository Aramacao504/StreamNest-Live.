import {test} from 'node:test';
import assert from 'node:assert/strict';
import {commandErrors,actionErrors} from '../public/form-rules.js';
const valid={name:'Saludo',trigger:'!hola',actionId:'greeting',cost:0,cooldown:5};
test('command feedback accepts supported input and normalizes matching',()=>{
 assert.deepEqual(commandErrors(valid),{});
 assert.ok(commandErrors({...valid,trigger:' !HOLA '},[{id:'other',trigger:'!hola'}]).commandTrigger);
 assert.deepEqual(commandErrors(valid,[{id:'self',trigger:'!hola'}],'self'),{});
});
test('command feedback identifies every field without changing data',()=>{
 const value={name:' ',trigger:'hola',actionId:'',cost:NaN,cooldown:1.5};
 assert.deepEqual(Object.keys(commandErrors(value)),['commandName','commandTrigger','commandAction','commandCost','commandCooldown']);
 assert.equal(value.trigger,'hola');
 assert.deepEqual(commandErrors({...valid,cost:1000000,cooldown:3600}),{});
 assert.ok(commandErrors({...valid,cost:1000001,cooldown:-1}).commandCost);
});
test('message validation respects response and help semantics and serialized tokens',()=>{
 assert.ok(actionErrors({name:'Hola',kind:'response',response:'  '}).actionMessage);
 assert.deepEqual(actionErrors({name:'Ayuda',kind:'help',response:''}),{});
 assert.deepEqual(actionErrors({name:'Saludo',kind:'response',response:'Hola {usuario}'}),{});
 assert.ok(actionErrors({name:'Saludo',kind:'response',response:'x'.repeat(501)}).actionMessage.includes('1 caracteres'));
 assert.deepEqual(actionErrors({name:'Saludo',kind:'response',response:'x'.repeat(500)}),{});
});
