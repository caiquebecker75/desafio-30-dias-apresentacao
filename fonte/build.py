#!/usr/bin/env python3
# Monta index.html, assets/palco.css e assets/palco.js. Rodar da raiz: python3 fonte/build.py
import pathlib,re,time
R=pathlib.Path(__file__).resolve().parent.parent; S=R/'src'; v=time.strftime('%Y%m%d%H%M%S')
html=(S/'shell.html').read_text().replace('__CENAS__',(S/'cenas.html').read_text()).replace('__MAPA__',(S/'mapa.json').read_text()).replace('__VERSAO__',v)
css=(S/'palco.css').read_text()+(S/'cenas.css').read_text()+(S/'retrato.css').read_text()
js=''.join((S/f).read_text()+'\n' for f in('som.js','creme.js','motor.js','mapa.js','cenas.js','final.js','inicio.js'))
(R/'index.html').write_text(html); (R/'assets/palco.css').write_text(css); (R/'assets/palco.js').write_text(js); (R/'versao.txt').write_text(v+'\n')
(R/'app/cabine.js').write_text((S/'cabine.js').read_text())
for f in('index.html','painel.html'): # o endereço muda a cada versão, para o navegador nunca usar a cabine antiga
    q=R/'app'/f; q.write_text(re.sub(r'cabine\.js(\?v=\d+)?','cabine.js?v='+v,q.read_text()))
bad=[x for x in('—','–') if x in html+css+js]
print('cenas',html.count('<template data-cena'),'versão',v,'TRAVESSÃO!' if bad else 'sem travessão')
