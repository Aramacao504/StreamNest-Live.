export interface MessageStep {kind:'response'|'points'|'help';message:string;}
export function readSequence(text:string):{version:1;steps:MessageStep[]};
