const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function setVal(el,val){if(!el)return false;el.focus();
  if(el.isContentEditable){document.execCommand('selectAll',false,null);document.execCommand('insertText',false,val);}
  else{const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto,'value').set.call(el,val);
    el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
  return true;}
function findByHint(hints,tags){const els=[...document.querySelectorAll(tags)];
  return els.find(el=>{const s=(el.placeholder||'')+(el.getAttribute('aria-label')||'')+(el.className||'');
    return hints.some(h=>s.includes(h))&&el.offsetParent!==null;});}
async function fillTags(tags){let n=0;
  const input=findByHint(['标签','tag','Tag'],'input');
  if(!input)return 0;
  for(const t of tags.slice(0,10)){setVal(input,t);await sleep(120);
    input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,bubbles:true}));
    input.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter',code:'Enter',keyCode:13,bubbles:true}));
    n++;await sleep(250);}
  return n;}
chrome.runtime.onMessage.addListener((m,sender,send)=>{
  if(m.type!=='fill')return;
  (async()=>{const d=m.data;let done=[];
    if(d.title&&setVal(findByHint(['标题','title','Title'],'input,textarea,[contenteditable=true]'),d.title))done.push('标题');
    if(d.desc&&setVal(findByHint(['简介','描述','正文','description','Description'],'textarea,[contenteditable=true]'),d.desc))done.push('简介');
    if(d.tags.length){const n=await fillTags(d.tags);if(n)done.push('标签'+n+'个');}
    send({msg:done.length?'已填：'+done.join('、'):'没找到可填的输入框，确认在投稿页'});})();
  return true;});
