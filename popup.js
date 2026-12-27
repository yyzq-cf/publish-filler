const $=id=>document.getElementById(id);
chrome.storage.local.get(['title','desc','tags'],v=>{['title','desc','tags'].forEach(k=>$(k).value=v[k]||'')});
['title','desc','tags'].forEach(k=>$(k).addEventListener('input',()=>chrome.storage.local.set({[k]:$(k).value})));
$('fill').onclick=async()=>{
  const data={title:$('title').value.trim(),desc:$('desc').value.trim(),tags:$('tags').value.split(/[,，、;；\n]/).map(s=>s.trim()).filter(Boolean)};
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  try{const r=await chrome.tabs.sendMessage(tab.id,{type:'fill',data});$('msg').textContent=r&&r.msg?r.msg:'已发送';}
  catch(e){$('msg').textContent='当前页不是支持的投稿页，或刷新页面再试';}
};
