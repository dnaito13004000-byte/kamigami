# ストーリーの文字の形を作り直す： python3 tools/story/font.py <ShipporiMinchoB1-800 の全部入りフォント>
# b3/eps.js と b3/tale.js に出てくる字だけを取り出し、縦書きの形（vert）も残して fonts/story.woff2 に書く
import sys,os,subprocess
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
t=''.join(open(os.path.join(R,p),encoding='utf8').read() for p in('b3/eps.js','b3/tale.js'))
t+=''.join(chr(c) for c in range(0x3041,0x3100))+'0123456789、。！？…「」『』・ー〜　'
u=','.join('U+%04X'%c for c in sorted({ord(x) for x in t if ord(x)>=0x20}))
subprocess.check_call([sys.executable,'-m','fontTools.subset',sys.argv[1],'--unicodes='+u,'--layout-features=vert,vrt2,palt','--flavor=woff2','--output-file='+os.path.join(R,'fonts/story.woff2')])
print(len(u.split(',')),'字',os.path.getsize(os.path.join(R,'fonts/story.woff2')),'byte')
