# makes index.html: embeds the font subsets and lists the scripts. code files stay separate and readable
# needs: pip install fonttools brotli
import re,base64,io,glob,sys
from fontTools import subset
from fontTools.ttLib import TTFont
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
order=['core','geom','art_tiles','art_props','art_chars','folk','mesh','shaders','gfx','level','level_content','sim','objs','foes','boss','view','memory','input','icons','ui','audio','main']
src=''.join(open(R+f'js/{n}.js',encoding='utf8').read() for n in order if glob.glob(R+f'js/{n}.js'))
strs=''.join(re.findall(r"'((?:[^'\\\n]|\\.)*)'",src))+''.join(re.findall(r'"((?:[^"\\\n]|\\.)*)"',src))+''.join(re.findall(r'`((?:[^`\\]|\\.)*)`',src))
tpl=open(R+'index.src.html',encoding='utf8').read(); jp=set(c for c in strs+tpl if ord(c)>0x2000); dot=jp|set(chr(i) for i in range(32,127))|set('→')
mn=set('残灯火の粉火喰鳥塔下の広場石段の町水道橋水車の断崖骨の谷町の底貯水の間大灯の塔塔の頂灯が消えた火を取り戻した灯籠一時停止操作設定持ち物')|set(''.join(re.findall(r"[a-z]+: \['([^']+)'",re.search(r'const ITEM = [\s\S]*?\n};',src).group(0))))|set(c for t in re.findall(r"id: 'm\d+', s: '([^']+)'",src) for c in t.replace('\\n',''))|set('おかえりなさい')
def sub(f,chars):
    o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.hinting=False; o.notdef_outline=True; o.name_IDs=[]; o.desubroutinize=True
    t=TTFont(R+'fonts/'+f,recalcTimestamp=False); s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(t); b=io.BytesIO(); t.flavor='woff2'; t.save(b); return base64.b64encode(b.getvalue()).decode()
a,b=sub('DotGothic16-Regular.ttf',dot),sub('ShipporiMinchoB1-ExtraBold.ttf',mn)
css=f"@font-face{{font-family:ZantoDot;src:url(data:font/woff2;base64,{a}) format('woff2')}}\n@font-face{{font-family:ZantoMin;src:url(data:font/woff2;base64,{b}) format('woff2')}}"
h=open(R+'index.src.html',encoding='utf8').read().replace('/*FONTS*/',css)
h=h.replace('<!--SCRIPTS-->','\n'.join(f'<script src="js/{n}.js"></script>' for n in order if glob.glob(R+f'js/{n}.js')))
open(R+'index.html','w',encoding='utf8').write(h); print('glyphs',len(dot),len(mn),'html KB',len(h)//1024,'js KB',len(src)//1024)
