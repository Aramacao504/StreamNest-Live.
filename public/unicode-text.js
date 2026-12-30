const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('und',{granularity:'grapheme'}):null;
/** Keep complete graphemes within a UTF-16 field budget. Older browsers that
 * cannot segment keep the original text rather than damage a person's name. */
export function fitText(value,maxUnits){
 if(typeof value!=='string'||!Number.isSafeInteger(maxUnits)||maxUnits<0)throw Error('Límite de texto inválido');
 if(value.length<=maxUnits)return value;if(!segmenter)return value;
 let result='';for(const {segment}of segmenter.segment(value)){if(result.length+segment.length>maxUnits)break;result+=segment;}return result;
}
