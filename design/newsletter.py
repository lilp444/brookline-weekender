"""Turns email/issue-NN.json into the Thursday email. Run: python3 design/newsletter.py 01 [site-url]
  email/issue-NN.html       the whole email, for looking at (pictures load from email/img/)
  email/issue-NN.kit.html   the content to paste or send through Kit (pictures load from the live site)
  email/kit-template.html   the Kit template: masthead and footer around {{ message_content }}
A pick with a "recheck" note must be confirmed before sending; this script prints those."""
import json, pathlib, sys
from html import escape
R = pathlib.Path(__file__).resolve().parent.parent / 'email'
n = sys.argv[1] if len(sys.argv) > 1 else '01'
SITE = sys.argv[2] if len(sys.argv) > 2 else 'https://lilp444.github.io/brookline-weekender/'
I = json.loads((R / f'issue-{n}.json').read_text())
D = "font-family:'Londrina Solid','Arial Narrow',Arial,sans-serif;font-weight:900;line-height:1.05;"
B = "font-family:Figtree,'Avenir Next','Helvetica Neue',Arial,sans-serif;"
INK, MUTE, GREEN, DEEP, RED, YEL, PINK, SKY, SNOW = '#1d2420', '#56615b', '#0a7a50', '#0c3b2e', '#d42a1f', '#ffc53a', '#ffb3a6', '#bfe3ee', '#eef4fb'
def link(u): return u if u.startswith('http') else SITE + u + f'?src=email-{int(n)}'
def btn(u, t, bg=DEEP, fg='#ffffff'): return f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{bg}" style="border-radius:10px;"><a href="{link(u)}" style="{B}display:inline-block;padding:13px 20px;font-size:16px;font-weight:700;color:{fg};text-decoration:none;">{t}</a></td></tr></table>'
def sec(bg, inner, pad='36px 32px'): return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="px" bgcolor="{bg}" style="background-color:{bg};padding:{pad};">{inner}</td></tr></table>'
def h2(t, c=INK): return f'<h2 style="{D}margin:0 0 14px;font-size:38px;color:{c};">{t}</h2>'
def p(t, c=INK, s=17, m='0 0 14px'): return f'<p style="{B}margin:{m};font-size:{s}px;line-height:1.5;color:{c};">{t}</p>'
def img(src, w, alt=''): return f'<img src="IMG/{src}.png" width="{w}" alt="{escape(alt)}" style="display:block;width:100%;height:auto;border:0;">'

def content():
    o = sec('#ffffff', f'<h1 class="h1" style="{D}margin:0 0 14px;font-size:50px;color:{INK};">{I["headline"]}</h1>' + ''.join(p(x) for x in I['intro']), '32px 32px 22px')
    a, *rest = I['picks']
    o += f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td><a href="{a["url"]}">{img(a["art"], 600, a["title"])}</a></td></tr></table>'
    o += sec(GREEN, f'<p style="{D}margin:0 0 6px;font-size:23px;color:{YEL};">1. {a["when"]}</p><h2 style="{D}margin:0 0 10px;font-size:42px;color:#ffffff;">{a["title"]}</h2>' + p(a['text'], '#ffffff') + p(a['facts'], '#d8f0e4', 15, '0 0 18px') + btn(a['url'], a['cta'], YEL, INK), '28px 32px 34px')
    rows = ''
    for i, k in enumerate(rest, 2):
        rows += f'''<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="st" width="216" valign="top" style="padding:0 22px 30px 0;"><a href="{k["url"]}">{img(k["art"], 216, k["title"])}</a></td>
<td class="st" valign="top" style="padding:0 0 30px;"><p style="{D}margin:0 0 4px;font-size:20px;color:{RED};">{i}. {k["when"]}</p><h3 style="{D}margin:0 0 8px;font-size:29px;"><a href="{k["url"]}" style="color:{INK};text-decoration:none;">{k["title"]}</a></h3>{p(k["text"], INK, 16, "0 0 6px")}{p(k["facts"], MUTE, 14, "0 0 8px")}<a href="{k["url"]}" style="{B}font-size:16px;font-weight:700;color:{GREEN};">{k["cta"]}</a></td></tr></table>'''
    o += sec('#ffffff', rows, '32px 32px 6px')
    def dates(rows, c=RED): return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + ''.join(f'<tr><td class="dt" width="132" valign="top" style="{D}padding:13px 12px 13px 0;border-top:2px solid #1d242026;font-size:23px;color:{c};">{x[0]}</td><td valign="top" style="{B}padding:13px 0;border-top:2px solid #1d242026;font-size:16px;line-height:1.45;color:{INK};">{x[1]}</td></tr>' for x in rows) + '</table>'
    f = I['feature']
    o += sec(YEL, h2(f['title']) + p(f['text']) + dates(f['dates'], '#a81c12') + '<div style="height:14px;line-height:14px;">&nbsp;</div>' + btn(f['url'], f['cta']))
    o += sec(SNOW, h2('Free every week') + dates(I['free'], GREEN) + p(f'<a href="{link("free.html")}" style="color:{INK};font-weight:700;">More free and cheap things in Brookline</a>', m='14px 0 0'))
    o += sec(SKY, h2('Town deadlines') + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + ''.join(f'<tr><td class="dt" width="78" valign="top" style="padding:12px 12px 12px 0;border-top:2px solid #1d242026;"><span style="{D}font-size:42px;color:{RED};">{d}</span><br><span style="{B}font-size:14px;font-weight:700;color:{INK};">{m}</span></td><td valign="top" style="padding:14px 0;border-top:2px solid #1d242026;"><a href="{u}" style="{D}font-size:24px;color:{INK};text-decoration:none;">{t}</a>{p(x, INK, 16, "4px 0 0")}</td></tr>' for d, m, t, x, u in I['town']) + '</table>')
    s = I['sponsor']
    o += sec('#ffffff', f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border:3px solid {INK};border-radius:14px;padding:20px 24px;">{p("Sponsor", MUTE, 14, "0 0 6px")}<p style="{D}margin:0 0 6px;font-size:25px;color:{INK};">{s["title"]}</p>{p(s["text"], INK, 16, "0")}</td></tr></table>', '32px 32px 10px')
    o += sec('#ffffff', h2('One question for you') + p(I['question']) + p('If this was useful, forward it to one Brookline parent. That\'s how this grows.', m='0'), '26px 32px 36px')
    return o
def shell(body, pre, date, unsub, addr, view):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>Brookline Weekender</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Londrina+Solid:wght@900&family=Figtree:wght@400;700&display=swap');
:root{{color-scheme:light}}body{{margin:0;padding:0;background:{SNOW};-webkit-text-size-adjust:100%}}table{{border-collapse:separate}}
@media(max-width:560px){{.px{{padding-left:20px!important;padding-right:20px!important}}.h1{{font-size:42px!important}}.st{{display:block!important;width:100%!important;padding-right:0!important;box-sizing:border-box}}.st+.st{{padding-bottom:36px!important}}td.st:first-child{{padding-bottom:14px!important}}.dt{{width:82px!important}}.logo{{font-size:32px!important}}}}
</style></head>
<body style="margin:0;padding:0;background:{SNOW};">{f'<div style="display:none;max-height:0;overflow:hidden;">{pre}</div>' if pre else ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{SNOW}"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;"><tr><td>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="px" bgcolor="#ffa598" style="background-color:#ffa598;padding:26px 32px 10px;"><a class="logo" href="{SITE}" style="{D}font-size:42px;color:{INK};text-decoration:none;">Brookline Weekender</a>{p(date, INK, 16, "4px 0 0") if date else ''}</td></tr><tr><td>{img('street', 600, 'Wild turkeys crossing in front of a Green Line trolley in snowy Coolidge Corner')}</td></tr></table>
{body}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#ffd2c0" style="background-color:#ffd2c0;">{img('flock', 600, 'Five turkeys walking in a line')}</td></tr></table>
{sec(DEEP, h2('Made by a Brookline kid.', '#ffffff') + p("Devotion, then BHS, and I still live here. I work in tech, and I use Claude, an AI assistant, to do the legwork: checking dozens of venue and town sites each week, and the dates, prices and links. Claude drafts each issue to the standards I set. Spot a mistake or know something I missed? Reply and I'll fix it.", '#d8e9e0', 16) + p(f'You signed up at <a href="{SITE}" style="color:#ffffff;">Brookline Weekender</a>. <a href="{unsub}" style="color:#ffffff;">Unsubscribe</a>{view}<br>{addr}', '#a9c4b7', 14, '0'))}
</td></tr></table></td></tr></table></body></html>
'''
c = content()
(R / f'issue-{n}.html').write_text(shell(c, I['preview'], I['date'], '#', 'Mailing address goes here', '').replace('IMG/', 'img/'))
(R / f'issue-{n}.kit.html').write_text(c.replace('IMG/', SITE + 'email/img/'))
(R / 'kit-template.html').write_text(shell('{{ message_content }}', '', '', '{{ unsubscribe_url }}', '{{ address }}', '').replace('IMG/', SITE + 'email/img/'))
print('Subject:', I['subject']); [print('RECHECK', k['title'], '-', k['recheck']) for k in I['picks'] if k.get('recheck')]
print(len(c) // 1024, 'KB (Gmail clips past 102)')
