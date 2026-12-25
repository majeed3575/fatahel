"""يجهز ملفات اللعبة داخل التطبيق: نفس ملفات الويب، والخطوط داخلها عشان تشتغل بدون نت."""
import sys, os, re, base64, shutil
game, out, fonts = sys.argv[1:4]
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for f in ('version.js', 'app.js', 'nav.js', 'art.js', 'questions.js', 'fun.js', 'pics.js', 'style.css', 'tv.css'): shutil.copy(os.path.join(game, f), out)
AR = 'U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200E,U+2010-2011,U+204F,U+FB50-FDFF,U+FE70-FEFC'
LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-200B,U+200F,U+2012-204E,U+2050-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215'
css = ''
for fam, file, w, r in (('Lalezar', 'lalezar-arabic-400-normal', '400', AR), ('Lalezar', 'lalezar-latin-400-normal', '400', LA), ('Readex Pro', 'readex-pro-arabic-wght-normal', '160 700', AR), ('Readex Pro', 'readex-pro-latin-wght-normal', '160 700', LA)):
    b = base64.b64encode(open(os.path.join(fonts, file + '.woff2'), 'rb').read()).decode()
    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{r}}}\n"
open(os.path.join(out, 'fonts.css'), 'w').write(css)
h = open(os.path.join(game, 'index.html'), encoding='utf-8').read()
h, n = re.subn(r'<link href="https://fonts\.googleapis\.com[^>]*>', '<link rel="stylesheet" href="fonts.css">', h); assert n == 1
h = re.sub(r'<link rel="(preconnect|artifact-thumbnail)"[^>]*>\n', '', h)
assert 'https://' not in h, 'رابط خارجي باقي في الصفحة'
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(h)
