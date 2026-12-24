#!/bin/bash
# 把圣诞树页压成一个不依赖外部文件的 HTML 模板（our-tree-standalone.html），「生成 HTML」就是往它里面填数据。
# 改了 our-tree.html / our-tree-gift.js / our-tree-ai.js / winter-street.js / winter-nav.js / card-paper.js / snow-album.js 之后都要重跑一遍。
set -e
cd "$(dirname "$0")"
ESB=${ESBUILD:-npx --yes esbuild}; export ESB
python3 - <<'PY'
import os,re,subprocess
s=open('our-tree.html',encoding='utf-8').read().replace('<script src="tree.js"></script>\n','')
i=s.index('<script type="module">');j=s.index('</script>',i);mod=s[i+len('<script type="module">'):j]
js=subprocess.run(os.environ['ESB'].split()+['--bundle','--minify','--format=iife','--charset=utf8','--loader=js','--target=es2022'],input=mod,capture_output=True,text=True,check=True).stdout
esc=lambda t:re.sub(r'</(script)',r'<\\/\1',t,flags=re.I).replace('<!--','<\\!--')
s=s[:i]+'<script>'+esc(js)+'</script>'+s[j+9:]
s=re.sub(r'<script src="([\w-]+\.js)\?v=\d+"></script>',lambda m:'<script>'+esc(open(m[1],encoding='utf-8').read())+'</script>',s)
cap='''<!--TREE-BEGIN--><!--TREE-END-->
<script id="src-cap">(()=>{const a='<!doctype html>\\n'+document.documentElement.outerHTML.replace(/<\\/body>\\s*<\\/html>\\s*$/,''),me=document.currentScript;window.__treeSource=()=>a+[...document.scripts].filter(x=>me.compareDocumentPosition(x)&4&&!x.src).map(x=>'\\n<script>'+x.textContent+'</'+'script>').join('')+'\\n</body></html>'})()</script>'''
assert s.count('<!--STANDALONE-->')==1
s=s.replace('<!--STANDALONE-->',cap)
assert not re.search(r'<script[^>]+src=|<link[^>]+href=',s),'还有外部文件'
open('our-tree-standalone.html','w',encoding='utf-8').write(s);print(len(s.encode())//1024,'KB')
PY
