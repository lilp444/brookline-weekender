"""Turns email/issue-NN.json into the Thursday email. Run: node design/pictures.js && python3 design/newsletter.py 01 [site-url]
  email/issue-NN.html       the whole email, for looking at (pictures load from email/img/)
  email/issue-NN.kit.html   the content to paste or send through Kit (pictures load from the live site)
  email/kit-template.html   the Kit template: masthead and footer around {{ message_content }}
"cover.word" is the word on the cover ("STAY IN|TOWN" makes two lines). Each pick's "word" and "look" choose its picture;
looks are listed in design/town-core.js. A pick with a "recheck" note must be confirmed before sending; this script prints those."""
import json, pathlib, subprocess, sys
from html import escape
ROOT = pathlib.Path(__file__).resolve().parent.parent
R = ROOT / 'email'
n = sys.argv[1] if len(sys.argv) > 1 else '01'
SITE = sys.argv[2] if len(sys.argv) > 2 else 'https://lilp444.github.io/brookline-weekender/'
I = json.loads((R / f'issue-{n}.json').read_text())
LOOK = json.loads(subprocess.run(['node', '-e', "const T=require('./town.js');console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(0)).map(T.pick)))"], input=json.dumps(I['picks']), capture_output=True, text=True, cwd=ROOT, check=True).stdout)
F = "font-family:Archivo,'Helvetica Neue',Arial,sans-serif;"
D = F + "font-weight:900;font-stretch:80%;line-height:1.02;letter-spacing:-0.01em;"
WINE, DARK, BLUE, VIOLET, BUTTER, BOARD, PINK = '#6d1230', '#33040f', '#2b3fd0', '#1b1a5e', '#ffe27a', '#fdf4d8', '#ffc3d8'
T = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"'

def link(u): return u if u.startswith('http') else SITE + u + f'?src=email-{int(n)}'
def btn(u, t, bg=DARK, fg='#ffffff'): return f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{bg}"><a href="{link(u)}" style="{F}display:inline-block;padding:14px 20px;font-size:16px;font-weight:800;color:{fg};text-decoration:none;">{t}</a></td></tr></table>'
def sec(bg, inner, pad='38px 32px'): return f'<table {T}><tr><td class="px" bgcolor="{bg}" style="background-color:{bg};padding:{pad};">{inner}</td></tr></table>'
def h2(t, c=DARK): return f'<h2 style="{D}margin:0 0 16px;font-size:38px;color:{c};">{t}</h2>'
def p(t, c=DARK, s=17, m='0 0 14px'): return f'<p style="{F}margin:{m};font-size:{s}px;line-height:1.5;color:{c};">{t}</p>'
def img(src, w, alt=''): return f'<img src="IMG/{src}.png" width="{w}" alt="{escape(alt)}" style="display:block;width:100%;height:auto;border:0;">'
def go(u, t, c): return f'<a href="{link(u)}" style="{F}font-size:16px;font-weight:800;color:{c};">{t}</a>'

def dates(rows, c=DARK):
    return f'<table {T}>' + ''.join(f'<tr><td class="dt" width="136" valign="top" style="{D}padding:13px 12px 13px 0;border-top:2px solid {c};font-size:21px;color:{c};">{a}</td><td valign="top" style="{F}padding:13px 0;border-top:2px solid {c};font-size:16px;line-height:1.45;color:{c};">{b}</td></tr>' for a, b in rows) + '</table>'

def content():
    o = f'<table {T}><tr><td bgcolor="{VIOLET}">{img(f"{n}-cover", 600, I["cover"]["alt"])}</td></tr></table>'
    o += sec(BOARD, f'<h1 class="h1" style="{D}margin:0 0 18px;font-size:54px;color:{DARK};">{I["headline"]}</h1>' + ''.join(p(x, s=18) for x in I['intro']), '36px 32px 26px')
    for i, (k, c) in enumerate(zip(I['picks'], LOOK), 1):
        x, alt = c['text'], f'{k["word"]}, in letters that fill the shape of Brookline'
        words = lambda big: (f'<p style="{F}margin:0 0 6px;font-size:{18 if big else 16}px;font-weight:800;color:{x};">{i}. {k["when"]}</p>'
            f'<h2 class="{"h1" if big else "h3"}" style="{D}margin:0 0 12px;font-size:{52 if big else 31}px;"><a href="{k["url"]}" style="color:{x};text-decoration:none;">{k["title"]}</a></h2>'
            + p(k['text'], x, 18 if big else 16, '0 0 8px') + p(k['facts'], x, 15, '0 0 14px'))
        if i == 1:
            o += f'<table {T}><tr><td bgcolor="{c["ground"]}"><a href="{k["url"]}">{img(f"{n}-1", 600, alt)}</a></td></tr></table>'
            o += sec(c['ground'], words(True) + btn(k['url'], k['cta'], c['town']), '10px 32px 38px')
        else:
            o += f'<table {T}><tr><td class="st pic" width="232" valign="middle" bgcolor="{c["ground"]}" style="background-color:{c["ground"]};"><a href="{k["url"]}">{img(f"{n}-{i}", 232, alt)}</a></td><td class="st tx" valign="middle" bgcolor="{c["ground"]}" style="background-color:{c["ground"]};padding:28px 32px 28px 12px;">{words(False)}{go(k["url"], k["cta"], x)}</td></tr></table>'
    f = I['feature']
    o += sec(BUTTER, h2(f['title']) + p(f['text']) + dates(f['dates']) + '<div style="height:16px;line-height:16px;">&nbsp;</div>' + btn(f['url'], f['cta']))
    o += sec(PINK, h2('Free every week') + dates(I['free']) + p(go('free.html', 'More free and cheap things in Brookline', DARK), m='14px 0 0'))
    o += sec(BLUE, h2('Town deadlines', '#ffffff') + f'<table {T}>' + ''.join(f'<tr><td class="dt" width="84" valign="top" style="padding:14px 12px 14px 0;border-top:2px solid #ffffff;"><span style="{D}font-size:44px;color:{BUTTER};">{d}</span><br><span style="{F}font-size:15px;font-weight:800;color:#ffffff;">{m}</span></td><td valign="top" style="padding:16px 0;border-top:2px solid #ffffff;"><a href="{u}" style="{D}font-size:24px;color:#ffffff;text-decoration:none;">{t}</a>{p(x, "#ffffff", 16, "6px 0 0")}</td></tr>' for d, m, t, x, u in I['town']) + '</table>')
    s = I['sponsor']
    o += sec('#ffffff', p('Sponsor', DARK, 14, '0 0 6px') + f'<p style="{D}margin:0 0 8px;font-size:25px;color:{DARK};">{s["title"]}</p>' + p(s['text'], DARK, 16, '0'), '30px 32px')
    o += sec(BOARD, h2('One question') + p(I['question'], s=18) + p('If this was useful, forward it to one Brookliner. That\'s how it grows.', s=18, m='0'))
    return o

def shell(body, pre, date, unsub, addr, view):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>Brookline Weekender</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap');
:root{{color-scheme:light}}body{{margin:0;padding:0;background:{BOARD};-webkit-text-size-adjust:100%}}table{{border-collapse:separate}}
@media(max-width:560px){{.px{{padding-left:20px!important;padding-right:20px!important}}.h1{{font-size:44px!important}}.h3{{font-size:34px!important}}.st{{display:block!important;width:100%!important;box-sizing:border-box}}.pic{{padding:20px 20px 0!important}}.pic img{{width:232px!important}}.tx{{padding:8px 20px 34px!important}}.dt{{width:92px!important}}.logo{{font-size:25px!important}}}}
</style></head>
<body style="margin:0;padding:0;background:{BOARD};">{f'<div style="display:none;max-height:0;overflow:hidden;">{pre}</div>' if pre else ''}
<table {T} bgcolor="{BOARD}"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;"><tr><td>
{sec(VIOLET, f'<a class="logo" href="{SITE}" style="{D}font-size:30px;color:#ffffff;text-decoration:none;text-transform:uppercase;">Brookline Weekender</a>' + (p(date, '#ffffff', 15, '6px 0 0') if date else ''), '24px 32px 22px')}
{body}
{sec(WINE, h2('Made by a Brookline kid.', '#ffffff') + p("Ridley (it was Devotion then), then BHS, and I still live here. I work in tech, and I use Claude, an AI assistant, to do the legwork: checking dozens of venue and town sites each week, and the dates, prices and links. Claude drafts each issue to the standards I set. Spot a mistake or know something I missed? Reply and I'll fix it.", '#ffffff', 16) + p(f'You signed up at <a href="{SITE}" style="color:#ffffff;">Brookline Weekender</a>. <a href="{unsub}" style="color:#ffffff;">Unsubscribe</a>{view}<br>{addr}', '#ffc3d8', 14, '0'))}
</td></tr></table></td></tr></table></body></html>
'''

c = content()
(R / f'issue-{n}.html').write_text(shell(c, I['preview'], I['date'], '#', 'Mailing address goes here', '').replace('IMG/', 'img/'))
(R / f'issue-{n}.kit.html').write_text(c.replace('IMG/', SITE + 'email/img/'))
(R / 'kit-template.html').write_text(shell('{{ message_content }}', '', '', '{{ unsubscribe_url }}', '{{ address }}', '').replace('IMG/', SITE + 'email/img/'))
print('Subject:', I['subject'])
for k in I['picks']:
    if k.get('recheck'): print('RECHECK', k['title'], '-', k['recheck'])
print(len(c) // 1024, 'KB (Gmail clips past 102)')
