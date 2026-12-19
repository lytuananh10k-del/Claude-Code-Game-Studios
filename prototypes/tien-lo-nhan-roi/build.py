# PROTOTYPE - NOT FOR PRODUCTION
# Builds Tien-Lo-Tran-Ai.html (one file, scripts and images inlined) and the Mobile and Source zips.
from pathlib import Path
import re,base64,zipfile
s=Path('index.html').read_text()
s=re.sub(r'<script src="(.*?\.js)"></script>',lambda m:'<script>\n'+Path(m[1]).read_text()+'\n</script>',s)
for a in Path('assets').glob('*.png'):
 s=s.replace(str(a),'data:image/png;base64,'+base64.b64encode(a.read_bytes()).decode())
Path('Tien-Lo-Tran-Ai.html').write_text(s.replace('<link rel="stylesheet" href="theme.css">','<style>'+Path('theme.css').read_text()+'</style>'))
for name,files in [('Mobile',['Tien-Lo-Tran-Ai.html']),('Source',['index.html','theme.css','build.py',*Path('.').glob('*.js'),*Path('assets').glob('*')])]:
 with zipfile.ZipFile('Tran-Ai-'+name+'.zip','w',8) as z:
  for f in files:z.write(f)
