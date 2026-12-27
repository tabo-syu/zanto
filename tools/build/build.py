# makes index.html: embeds the font subsets. the code is bundled into dist/zanto.js before this (npm run build does both)
# needs: pip install fonttools brotli, npm install
import base64,hashlib,io,json,subprocess
from fontTools import subset
from fontTools.ttLib import TTFont
import os
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
got=json.loads(subprocess.run(['node',R+'tools/build/glyphs.ts'],capture_output=True,text=True,check=True,encoding='utf8').stdout)
tpl=open(R+'index.src.html',encoding='utf8').read(); jp=set(c for c in got['text']+tpl if ord(c)>0x2000); dot=jp|set(chr(i) for i in range(32,127))|set('→')
mn=set('残灯火の粉火喰鳥塔下の広場石段の町水道橋水車の断崖骨の谷町の底貯水の間大灯の塔塔の頂灯が消えた火を取り戻した灯籠一時停止操作設定持ち物')|set(got['title'])|set('おかえりなさい')
def sub(f,chars):
    o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.hinting=False; o.notdef_outline=True; o.name_IDs=[]; o.desubroutinize=True
    t=TTFont(R+'fonts/'+f,recalcTimestamp=False); s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(t); b=io.BytesIO(); t.flavor='woff2'; t.save(b); return base64.b64encode(b.getvalue()).decode()
a,b=sub('DotGothic16-Regular.ttf',dot),sub('ShipporiMinchoB1-ExtraBold.ttf',mn)
css=f"@font-face{{font-family:ZantoDot;src:url(data:font/woff2;base64,{a}) format('woff2')}}\n@font-face{{font-family:ZantoMin;src:url(data:font/woff2;base64,{b}) format('woff2')}}"
# the page and the script are cached apart from each other: with a hash in its address an old script never meets a new page
script='dist/zanto.js'; v=hashlib.sha256(open(R+script,'rb').read()).hexdigest()[:8]
h=open(R+'index.src.html',encoding='utf8').read().replace('/*FONTS*/',css).replace(f'src="{script}"',f'src="{script}?v={v}"')
open(R+'index.html','w',encoding='utf8').write(h); print('glyphs',len(dot),len(mn),'html KB',len(h)//1024)
