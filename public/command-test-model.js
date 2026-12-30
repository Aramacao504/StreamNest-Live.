export function receiptKey(receipt){return JSON.stringify([receipt.source,receipt.session,receipt.eventId]);}
export function findTestReceipt(history,before,{name,text,session}){
 const trigger=text.trim().match(/^![a-z0-9_]{1,32}(?=\s|$)/i)?.[0].toLowerCase();if(!trigger)return null;
 const known=new Set(before.map(receiptKey));const candidates=history.filter(item=>item.source==='simulator'&&item.session===session&&item.userName===name&&item.trigger===trigger&&!known.has(receiptKey(item)));return candidates.length===1?candidates[0]:null;
}
