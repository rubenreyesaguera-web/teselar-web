# Genera el blueprint nuevo del escenario de leads: los correos de «Cuando algo falla» (Rubén, 3/12, C).
import json, re, copy, sys
B = sys.argv[1]
raw = json.load(open(f'{B}/make-bp-ANTES-3dic.json'))['response']['blueprint']
bp = copy.deepcopy(raw)
firma = open('/home/ruben/Antigravity/TESELAR/firma-email.html').read()
firma = firma[firma.index('<table'):].strip()
LEMA = {'es': 'Soluciones de desarrollo a medida', 'ca': 'Solucions de desenvolupament a mida', 'en': 'Custom software development'}
RESERVA = 'https://reservas.teselarsoftware.com/teselarsoftware?o=web'
T = {
 'es': dict(asunto='Cuando algo falla: tus pasos para arreglar cada «no»', hola='Hola:',
   intro='Aquí tienes el PDF con los pasos para arreglar cada «no» de la comprobación:', boton='Descargar el PDF',
   res='Tu resultado:', charla='Si prefieres no hacerlo solo, lo miramos juntos por videollamada: una charla gratuita de 30 minutos.',
   charlaBoton='Reservar la charla gratuita', contesta='Si te atascas en algún paso, contesta a este correo.',
   saludo='Un saludo,', pie='Te llega porque pediste este recurso en teselarsoftware.com.'),
 'ca': dict(asunto='Quan alguna cosa falla: els teus passos per arreglar cada «no»', hola='Hola:',
   intro='Aquí tens el PDF amb els passos per arreglar cada «no» de la comprovació:', boton='Descarregar el PDF',
   res='El teu resultat:', charla='Si prefereixes no fer-ho sol, ho mirem junts per videotrucada: una xerrada gratuïta de 30 minuts.',
   charlaBoton='Reservar la xerrada gratuïta', contesta='Si t’encalles en algun pas, respon a aquest correu.',
   saludo='Una salutació,', pie='T’arriba perquè vas demanar aquest recurs a teselarsoftware.com.'),
 'en': dict(asunto='When something breaks: your steps to fix each “no”', hola='Hi,',
   intro='Here’s the PDF with the steps to fix each “no” from the check:', boton='Download the PDF',
   res='Your result:', charla='If you’d rather not do it alone, we can go through it together over video: a free 30-minute intro call.',
   charlaBoton='Book a free intro call', contesta='If you get stuck on any step, just reply to this email.',
   saludo='Best regards,', pie='You’re getting this because you asked for this resource on teselarsoftware.com.'),
}
P = 'style="margin:0 0 16px 0;"'
def html(l, muchos):
    t = T[l]
    cierre = (f'<p {P}>{t["charla"]}</p>\n<p style="margin:0 0 24px 0;"><a href="{RESERVA}" style="color:#083C58;font-weight:bold;text-decoration:underline;">{t["charlaBoton"]} &rarr;</a></p>'
              if muchos else f'<p style="margin:0 0 24px 0;">{t["contesta"]}</p>')
    return f'''<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;max-width:560px;color:#083C58;">
<p {P}>{t["hola"]}</p>
<p {P}>{t["intro"]}</p>
<p style="margin:20px 0 24px 0;"><a href="https://www.teselarsoftware.com/pdfs/cuando-algo-falla-{l}.pdf" style="background-color:#00BFA5;color:#083C58;font-weight:bold;padding:12px 24px;text-decoration:none;border-radius:24px;display:inline-block;">{t["boton"]}</a></p>
<p {P}><strong>{t["res"]}</strong> {{{{2.resultado}}}}</p>
{cierre}
<p style="margin:0 0 20px 0;">{t["saludo"]}</p>
{firma.replace(LEMA["es"], LEMA[l])}
<p style="font-size:12px;color:#888;margin-top:24px;">{t["pie"]}</p>
</div>'''
base = [{"a": "{{2.slug}}", "b": "cuando-algo-falla", "o": "text:equal"},
        {"a": "{{2.email}}", "b": "", "o": "text:notequal"},
        {"a": "{{2.consentimiento}}", "b": "", "o": "text:notequal"}]
lang = {'es': [{"a": "{{2.idioma}}", "b": "ca", "o": "text:notequal"}, {"a": "{{2.idioma}}", "b": "en", "o": "text:notequal"}],
        'ca': [{"a": "{{2.idioma}}", "b": "ca", "o": "text:equal"}], 'en': [{"a": "{{2.idioma}}", "b": "en", "o": "text:equal"}]}
ruta_lead = bp['flow'][1]['routes'][1]['flow']
viejo = ruta_lead[1]
assert viejo['module'] == 'email:ActionSendEmail' and viejo['id'] == 6
# El correo de julio sigue para los recursos de julio hasta publicar el 10/12; nunca para «Cuando algo falla».
viejo['filter']['name'] = 'Recursos de julio (hasta publicar «Cuando algo falla» el 10/12)'
viejo['filter']['conditions'][0].append({"a": "{{2.slug}}", "b": "cuando-algo-falla", "o": "text:notequal"})
rutas = [{'flow': [viejo]}]
nid = 8
for l in ('es', 'ca', 'en'):
    for muchos in (True, False):
        m = copy.deepcopy(viejo)
        m['id'] = nid; nid += 1
        m['filter'] = {'name': f'Cuando algo falla · {l} · ' + ('3 o más «no» (con la charla)' if muchos else 'menos de 3 «no»'),
                       'conditions': [base + lang[l] + [{"a": "{{2.nivel}}", "b": "muchos", "o": "text:equal" if muchos else "text:notequal"}]]}
        m['mapper'] = {'to': '{{2.email}}', 'subject': T[l]['asunto'], 'contentType': 'html', 'html': html(l, muchos)}
        m['metadata'] = {'designer': {'x': 900 + 300 * (nid - 9), 'y': 450}}
        rutas.append({'flow': [m]})
ruta_lead[1] = {'id': 7, 'module': 'builtin:BasicRouter', 'version': 1, 'mapper': None, 'metadata': {'designer': {'x': 600, 'y': 300}}, 'routes': rutas}
json.dump(bp, open(f'{B}/make-bp-NUEVO.json', 'w'), ensure_ascii=False, indent=1)
for l in ('es', 'ca', 'en'):
    for muchos in (True, False):
        open(f'{B}/correo-{l}-{"muchos" if muchos else "pocos"}.html', 'w').write(html(l, muchos).replace('{{2.resultado}}', 'En tens 2 per arreglar: la còpia i l’avís de la web. Comença per la còpia.' if l=='ca' else ('Tienes 2 por arreglar: la copia y el aviso de la web. Empieza por la copia.' if l=='es' else 'You have 2 to fix: the backup and the website alert. Start with the backup.')))
print('ok', len(rutas), 'rutas')
