"""Turns email/issue-NN.json into the Thursday email. Run: node design/pictures.js && python3 design/newsletter.py 01 [site-url]
  email/issue-NN.html       the whole email, for looking at (the picture loads from email/img/)
  email/issue-NN.kit.html   the content to paste or send through Kit (the picture loads from the live site)
  email/kit-template.html   the Kit template: masthead and footer around {{ message_content }}
One picture an issue: "cover.word" ("STAY IN|TOWN" makes two lines; most weeks, use the first pick's word). "ink" is blush, ice,
butter or moss. A pick with a "recheck" note must be confirmed before sending; this script prints those."""
import json, pathlib, sys
from html import escape
ROOT = pathlib.Path(__file__).resolve().parent.parent
R = ROOT / 'email'
n = sys.argv[1] if len(sys.argv) > 1 else '01'
SITE = sys.argv[2] if len(sys.argv) > 2 else 'https://lilp444.github.io/brookline-weekender/'
KIT_ADDRESS = '600 1st Ave, Ste 330 PMB 92768, Seattle, WA 98104'   # Kit's shared postal address for its senders
I = json.loads((R / f'issue-{n}.json').read_text())
WINE, PAPER, TEXT, QUIET, HAIR = '#5c1130', '#f7f6f3', '#241016', '#6b5560', '#d8c8cd'
INK = {'blush': '#f2a9bd', 'ice': '#a9c7e8', 'butter': '#efcb62', 'moss': '#a8c39b'}[I.get('ink', 'blush')]
F = "font-family:Archivo,'Helvetica Neue',Helvetica,Arial,sans-serif;"
D = F + "font-weight:800;font-stretch:75%;"
T = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"'

def link(u): return u if u.startswith('http') else SITE + u + f'?src=email-{int(n)}'
def btn(u, t): return f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{WINE}"><a href="{link(u)}" style="{F}display:inline-block;padding:14px 24px;font-size:17px;line-height:20px;font-weight:600;color:{PAPER};text-decoration:none;">{t}</a></td></tr></table>'
def sec(inner, bg=PAPER, pad='0 32px 48px'): return f'<table {T}><tr><td class="px" bgcolor="{bg}" style="background-color:{bg};padding:{pad};">{inner}</td></tr></table>'
def h2(t, c=WINE): return f'<h2 class="h2" style="{D}margin:0 0 16px;font-size:36px;line-height:38px;color:{c};">{t}</h2>'
def p(t, s=17, c=TEXT, m='0 0 16px', w=400): return f'<p style="{F}margin:{m};font-size:{s}px;line-height:{round(s * 1.5)}px;font-weight:{w};color:{c};">{t}</p>'
def a(u, t, c=WINE): return f'<a href="{link(u)}" style="{F}font-size:15px;line-height:24px;font-weight:600;color:{c};">{t}</a>'
def rows(items):
    """date on the left, what it is on the right"""
    return f'<table {T}>' + ''.join(f'<tr><td class="dt" width="120" valign="top" style="{F}padding:12px 16px 14px 0;border-top:{"2px solid " + WINE if i == 0 else "1px solid " + HAIR};font-size:15px;line-height:22px;font-weight:600;color:{WINE};">{d}</td><td valign="top" style="{F}padding:12px 0 14px;border-top:{"2px solid " + WINE if i == 0 else "1px solid " + HAIR};font-size:15px;line-height:22px;color:{TEXT};">{t}</td></tr>' for i, (d, t) in enumerate(items)) + '</table>'
two = lambda s: s.replace(' ', '<br>', 1) if ':' in s else s

def content():
    c = I['cover']
    o = f'<table {T}><tr><td bgcolor="{WINE}" style="background-color:{WINE};"><img src="IMG/{n}-cover.png" width="600" alt="{escape(c["alt"])}" style="display:block;width:100%;height:auto;border:0;"></td></tr></table>'
    o += sec(f'<h1 class="h1" style="{D}margin:0 0 16px;font-size:56px;line-height:56px;letter-spacing:-0.5px;color:{WINE};">{I["headline"]}</h1>' + ''.join(p(x) for x in I['intro']), pad='40px 32px 32px')
    P = ''
    for i, k in enumerate(I['picks']):
        P += (f'<table {T}><tr><td style="border-top:{"2px solid " + WINE if i == 0 else "1px solid " + HAIR};padding:20px 0 28px;">' + p(k['when'], 15, WINE, '0 0 4px', 600)
            + f'<h2 class="{"h2" if i == 0 else "h3"}" style="{D}margin:0 0 8px;font-size:{36 if i == 0 else 26}px;line-height:{38 if i == 0 else 30}px;"><a href="{k["url"]}" style="color:{TEXT};text-decoration:none;">{k["title"]}</a></h2>'
            + p(k['text'], m='0 0 8px') + p('<br>'.join(k['facts'].split(' · ')), 15, QUIET, '0 0 16px' if i == 0 else '0 0 8px') + (btn if i == 0 else a)(k['url'], k['cta']) + '</td></tr></table>')
    o += sec(P, pad='0 32px 24px')
    f = I['feature']
    o += sec(h2(f['title']) + p(f['text']) + rows(f['dates']) + '<div style="height:16px;line-height:16px;font-size:0;">&nbsp;</div>' + a(f['url'], f['cta']))
    o += sec(h2('Free every week') + rows([(two(d), t) for d, t in I['free']]) + '<div style="height:12px;line-height:12px;font-size:0;">&nbsp;</div>' + a('free.html', 'More free and cheap things in Brookline'))
    o += sec(h2('Town deadlines') + rows([(f'{m} {d}', f'<a href="{u}" style="color:{TEXT};font-weight:600;text-decoration:none;">{t}</a><br>{x}') for d, m, t, x, u in I['town']]))
    s = I['sponsor']
    o += sec(f'<table {T}><tr><td style="border:1px solid {WINE};padding:20px 24px 22px;">' + p('Sponsor', 13, QUIET, '0 0 4px') + p(s['title'], 17, TEXT, '0 0 4px', 600) + p(s['text'], 15, TEXT, '0') + '</td></tr></table>')
    o += sec(h2('One question') + p(I['question'], c=WINE, m='0'), INK, '40px 32px 44px')
    return o

def shell(body, pre, date, unsub, addr):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>Brookline Weekender</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap');
:root{{color-scheme:light}}body{{margin:0;padding:0;background:{PAPER};-webkit-text-size-adjust:100%}}table{{border-collapse:separate}}h1,h2{{text-wrap:balance}}p{{text-wrap:pretty}}
@media(max-width:560px){{.px{{padding-left:20px!important;padding-right:20px!important}}.h1{{font-size:44px!important;line-height:44px!important}}.dt{{width:92px!important}}.logo{{font-size:20px!important}}}}
@media(max-width:350px){{.date{{display:none!important}}}}
</style></head>
<body style="margin:0;padding:0;background:{PAPER};">{f'<div style="display:none;max-height:0;overflow:hidden;">{pre}</div>' if pre else ''}
<table {T} bgcolor="{PAPER}"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:{PAPER};"><tr><td>
{sec(f'<table {T}><tr><td valign="bottom"><a class="logo" href="{SITE}" style="{D}font-size:26px;line-height:28px;color:{WINE};text-decoration:none;text-transform:uppercase;white-space:nowrap;">Brookline Weekender</a></td>' + (f'<td class="date" align="right" valign="bottom" style="{F}font-size:13px;line-height:24px;color:{QUIET};white-space:nowrap;">{date}</td>' if date else '') + '</tr></table>', pad='24px 32px 18px')}
{body}
{sec(h2('Made by a Brookline kid.', PAPER) + p("Ridley (it was Devotion then), then BHS, and I still live here. I work in tech and use Claude, an AI assistant, for the legwork: checking dozens of venue and town sites each week. Claude drafts each issue to the standards I set. Spot a mistake, or know something I missed? Reply and I’ll fix it.", 15, PAPER) + p(f'If this was useful, forward it to one Brookliner. New here? <a href="{SITE}" style="color:{PAPER};">Get your own</a>.', 15, PAPER, '0 0 24px') + p(f'<a href="{unsub}" style="color:#ecd3db;">Unsubscribe</a><br>{addr}', 13, '#ecd3db', '0'), WINE, '40px 32px 40px')}
</td></tr></table></td></tr></table></body></html>
'''

c = content()
short = I['date'].split(', ', 1)[1]
(R / f'issue-{n}.html').write_text(shell(c, I['preview'], short, '#', KIT_ADDRESS).replace('IMG/', 'img/'))
(R / f'issue-{n}.kit.html').write_text(c.replace('IMG/', SITE + 'email/img/'))
(R / 'kit-template.html').write_text(shell('{{ message_content }}', '', '', '{{ unsubscribe_url }}', '{{ address }}').replace('IMG/', SITE + 'email/img/'))
print('Subject:', I['subject'])
for k in I['picks']:
    if k.get('recheck'): print('RECHECK', k['title'], '-', k['recheck'])
print(len(c) // 1024, 'KB (Gmail clips past 102)')
