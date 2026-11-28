# Générateur des trois schémas de docs/ (skill Diagram Design, skin sombre, tokens de DESIGN.md).
# Lancement depuis project-hg/ : python3 outils/schemas/generer.py
import html
PAPER="#0b0c0e"; PAPER2="#15171b"; INK="#f5f5f2"; MUTED="#b4b8bf"; SOFT="#9a9fa8"
RULE="rgba(245,245,242,0.12)"; RULES="#2a2e36"; ACC="#ff5a1f"; ACCT="rgba(255,90,31,0.10)"; ACCINK="#0b0c0e"
SANS="'Helvetica Neue', Arial, system-ui, sans-serif"
MONO="ui-monospace, Menlo, Consolas, monospace"
def e(s): return html.escape(s, quote=False)

KINDS={ # fill, stroke, dash
 'focal':(ACCT,ACC,None),
 'backend':(PAPER2,INK,None),
 'store':("rgba(245,245,242,0.05)",MUTED,None),
 'external':("rgba(245,245,242,0.03)","rgba(245,245,242,0.30)",None),
 'optional':("rgba(245,245,242,0.02)","rgba(245,245,242,0.34)","4,3"),
}
def node(x,y,w,h,kind,name,subs=(),nsize=13):
    f,s,d=KINDS[kind]
    da=f' stroke-dasharray="{d}"' if d else ''
    out=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{PAPER}"/>\n'
    out+=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{f}" stroke="{s}" stroke-width="1"{da}/>\n'
    content=11+15*len(subs)+3
    pad=(h-content)/2
    by=y+pad+11
    cx=x+w/2
    out+=f'<text x="{cx}" y="{by:.1f}" fill="{INK}" font-size="{nsize}" font-weight="700" font-family="{SANS}" text-anchor="middle">{e(name)}</text>\n'
    for i,t in enumerate(subs):
        out+=f'<text x="{cx}" y="{by+15*(i+1)-1:.1f}" fill="{MUTED}" font-size="9" font-family="{MONO}" text-anchor="middle">{e(t)}</text>\n'
    return out
def zone(x,y,w,h,label,dashed=False):
    da=' stroke-dasharray="5,4"' if dashed else ''
    lw=len(label)*6.6+16
    out=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="rgba(245,245,242,0.025)" stroke="rgba(245,245,242,0.20)" stroke-width="0.8"{da}/>\n'
    out+=f'<rect x="{x+12}" y="{y-7}" width="{lw:.0f}" height="14" rx="2" fill="{PAPER}"/>\n'
    out+=f'<text x="{x+20}" y="{y+3.5}" fill="{SOFT}" font-size="9" font-family="{MONO}" letter-spacing="0.12em">{e(label)}</text>\n'
    return out
def arrow(d,kind='n',dash=False):
    col={'n':MUTED,'a':ACC}[kind]; mk={'n':'arrow','a':'arrow-accent'}[kind]
    da=' stroke-dasharray="5,4"' if dash else ''
    sw=1.5 if kind=='a' else 1.2
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}"{da} marker-end="url(#{mk})"/>\n'
def label(cx,cy,t,kind='n'):
    # masque opaque puis texte, centré sur (cx, cy)
    col={'n':MUTED,'a':ACC}[kind]
    w=len(t)*6.2+12
    return (f'<rect x="{cx-w/2:.0f}" y="{cy-7}" width="{w:.0f}" height="14" rx="2" fill="{PAPER}"/>\n'
            f'<text x="{cx}" y="{cy+3.2}" fill="{col}" font-size="9" font-family="{MONO}" text-anchor="middle" letter-spacing="0.08em">{e(t)}</text>\n')
def text(x,y,t,size=10,fill=None,mono=True,anchor='start',weight=None,style=None,ls=None):
    fam=MONO if mono else SANS
    extra=''
    if weight: extra+=f' font-weight="{weight}"'
    if style: extra+=f' font-style="{style}"'
    if ls: extra+=f' letter-spacing="{ls}"'
    return f'<text x="{x}" y="{y}" fill="{fill or MUTED}" font-size="{size}" font-family="{fam}" text-anchor="{anchor}"{extra}>{e(t)}</text>\n'

def legend(items,y=388):
    out=f'<line x1="20" y1="{y}" x2="980" y2="{y}" stroke="{RULE}" stroke-width="0.8"/>\n'
    out+=text(20,y+17,"LÉGENDE",8.5,MUTED,ls="0.18em")
    for x,kind,lab in items:
        cy=y+24
        if kind in KINDS:
            f,s,d=KINDS[kind]; da=f' stroke-dasharray="{d}"' if d else ''
            out+=f'<rect x="{x}" y="{cy-5}" width="16" height="10" rx="2" fill="{f}" stroke="{s}" stroke-width="1"{da}/>\n'
            out+=text(x+22,cy+3.5,lab,10,MUTED,mono=False)
        elif kind in ('la','ln','ld'):
            col=ACC if kind=='la' else MUTED; da=' stroke-dasharray="5,4"' if kind=='ld' else ''
            mk='arrow-accent' if kind=='la' else 'arrow'
            out+=f'<line x1="{x}" y1="{cy}" x2="{x+28}" y2="{cy}" stroke="{col}" stroke-width="1.2"{da} marker-end="url(#{mk})"/>\n'
            out+=text(x+36,cy+3.5,lab,10,MUTED,mono=False)
        elif kind=='zone':
            out+=f'<rect x="{x}" y="{cy-5}" width="16" height="10" rx="2" fill="rgba(245,245,242,0.025)" stroke="rgba(245,245,242,0.20)" stroke-width="0.8" stroke-dasharray="4,3"/>\n'
            out+=text(x+22,cy+3.5,lab,10,MUTED,mono=False)
    return out

def page(slug,title,desc,h1,body,vb=(1000,420)):
    return f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<style>
:root{{--paper:{PAPER};--paper-2:{PAPER2};--ink:{INK};--muted:{MUTED};--soft:{SOFT};--rule:{RULE};--rule-solid:{RULES};--accent:{ACC};--accent-tint:{ACCT};--ink-strong:{ACCINK};
--sans:{SANS};--mono:{MONO}}}
*,*::before,*::after{{box-sizing:border-box;margin:0;padding:0}}
html,body{{background:var(--paper);color:var(--ink);font-family:var(--sans)}}
.sr-only{{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}
.scroll{{overflow-x:auto}}
svg{{display:block;width:100%;min-width:{vb[0]}px;height:auto}}
</style>
</head>
<body>
<h1 class="sr-only">{e(h1)}</h1>
<div class="scroll">
<svg viewBox="0 0 {vb[0]} {vb[1]}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="{slug}-title {slug}-desc">
<title id="{slug}-title">{e(title)}</title>
<desc id="{slug}-desc">{e(desc)}</desc>
<defs>
<marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{MUTED}"/></marker>
<marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{ACC}"/></marker>
</defs>
<rect width="100%" height="100%" fill="{PAPER}"/>
{body}
</svg>
</div>
</body>
</html>
'''

# ---------------- 1. ARCHITECTURE ----------------
def architecture():
    b=''
    b+=zone(20,24,180,344,"PAGES HTML")
    rows=[(56,"pages/quiz.html"),(104,"pages/morpho.html"),(152,"index.html"),(200,"pages/guides.html"),(248,"pages/explosivite.html"),(296,"pages/sports.html"),(344,"pages/contact.html")]
    zone_rows=''
    for y,t in rows: zone_rows+=text(36,y+3.5,t,10,INK)
    b+=zone(250,124,220,152,"PARTAGÉ PAR LES 7 PAGES")
    b+=zone(800,124,180,244,"OUTILS INTERNES",dashed=True)
    # flèches (avant les boîtes)
    b+=arrow("M200,200 H250")
    b+=arrow("M200,56 H540",'a')
    b+=arrow("M200,104 H540")
    b+=arrow("M200,296 H540")
    b+=arrow("M200,344 H540")
    b+=arrow("M760,56 H830",'a')
    b+=label(795,40,"RÉSULTAT",'a')
    b+=arrow("M890,188 V228")
    b+=zone_rows
    # nœuds
    b+=node(260,132,200,40,'backend',"css/style.css",["styles et thème partagés"])
    b+=node(260,180,200,40,'backend',"js/main.js",["navigation, bandeau, animations"])
    b+=node(260,228,200,40,'store',"assets/img/",["visuels, couvertures, OG"])
    b+=node(540,36,220,40,'focal',"Quiz (QCM)",["quiz.js + data/quiz-data.js"])
    b+=node(540,84,220,40,'backend',"Morpho-anatomie",["morpho.js + data/morpho-data.js"])
    b+=node(540,276,220,40,'backend',"Adaptation au sport",["sports.js + data/sports-data.js"])
    b+=node(540,324,220,40,'backend',"Contact",["contact.js : validation du formulaire"])
    b+=node(830,36,150,40,'store',"localStorage",["résultat du QCM"])
    b+=node(816,148,148,40,'external',"Hooks Claude Code",["hook.py"])
    b+=node(816,228,148,40,'external',"outils/dashboard",["activity.json"])
    b+=node(816,308,148,40,'external',"statusline.js",[".claude/ : jauge de tokens"])
    # callout
    b+=f'<line x1="520" y1="178" x2="520" y2="226" stroke="{RULES}" stroke-width="1.5"/>\n'
    b+=text(536,198,"Site 100 % statique :",12,MUTED,mono=False,style="italic")
    b+=text(536,216,"aucun framework, aucun CDN.",12,MUTED,mono=False,style="italic")
    b+=legend([(20,'focal',"Fonctionnalité centrale"),(190,'backend',"Fichier du site"),(300,'store',"Stockage"),(380,'external',"Outil interne"),(480,'zone',"Dossier"),(560,'la',"Résultat enregistré"),(720,'ln',"Chargement")])
    return page("architecture","Architecture du site Projet HG","Les sept pages du site partagent css/style.css et js/main.js, chaque fonctionnalité a son script et ses données, le QCM enregistre son résultat dans localStorage, et les outils internes restent séparés du site.","Architecture du site",b)

# ---------------- 2. PARCOURS ----------------
def parcours():
    b=''
    # flèches d'abord
    b+=arrow("M160,196 H200",'a')
    b+=arrow("M380,196 H420",'a')
    b+=arrow("M600,184 H632 Q640,184 640,176 V88 Q640,80 648,80 H680",'a')
    b+=arrow("M600,208 H632 Q640,208 640,216 V304 Q640,312 648,312 H680",'a')
    b+=arrow("M840,80 H880",'a')
    b+=arrow("M840,312 H880",'a')
    b+=arrow("M90,164 V112",dash=True)
    b+=arrow("M90,228 V280",dash=True)
    b+=arrow("M260,312 H320",dash=True)
    b+=label(603,121,"CTA GUIDE",'a')
    b+=label(592,263,"CTA COACHING",'a')
    b+=f'<rect x="98" y="132" width="34" height="14" rx="2" fill="{PAPER}"/>\n'
    b+=text(115,142.2,"MENU",9,MUTED,anchor="middle",ls="0.08em")
    # nœuds
    b+=node(20,164,140,64,'backend',"Accueil",["hero + bouton CTA","« Trouve ton profil »"])
    b+=node(200,164,180,64,'backend',"QCM",["10 questions","progression · retour"])
    b+=node(420,164,180,64,'focal',"Résultat du QCM",["Hybride · Mobilité","Force · Endurance"])
    b+=node(680,48,160,64,'backend',"Guides",["guides.html","Sèche · Prise de masse"])
    b+=node(880,48,100,64,'external',"Achat",["lien d'achat"])
    b+=node(680,280,160,64,'backend',"Explosivité",["explosivite.html","salle et hors salle"])
    b+=node(880,280,100,64,'external',"Contact",["réservation"])
    b+=node(20,48,180,64,'optional',"Morpho-anatomie",["morpho.html","variantes selon morphologie"])
    b+=node(20,280,240,64,'optional',"Bandeau sport",["sur toutes les pages","« Adapte ton entraînement à ton sport »"])
    b+=node(320,280,180,64,'optional',"Page Sports",["sports.html","semaine type par sport"])
    b+=legend([(20,'focal',"Résultat du QCM"),(170,'backend',"Étape"),(240,'external',"Fin de parcours"),(370,'optional',"Branche secondaire"),(520,'la',"Parcours principal"),(690,'ld',"Parcours secondaire")])
    return page("parcours-utilisateur","Parcours utilisateur du site","Le visiteur passe de l'accueil au QCM de dix questions, obtient un profil parmi quatre, puis achète un guide ou réserve un coaching Explosivité par le contact, avec deux branches secondaires vers la page Sports et la Morpho-anatomie.","Parcours utilisateur",b)

# ---------------- 3. ÉQUIPE ----------------
def equipe():
    b=''
    ys=128; H=136; B=ys+H
    cols=[20,216,412,608,804]; W=176
    cen=[c+W/2 for c in cols]  # 108,304,500,696,892
    # chef
    # callout grille
    b+=f'<rect x="20" y="16" width="340" height="72" rx="6" fill="{PAPER}"/>\n<rect x="20" y="16" width="340" height="72" rx="6" fill="none" stroke="{RULES}" stroke-width="1"/>\n'
    gl=[("S","haiku · low","petite correction"),("M","sonnet · medium","une page, un composant"),("L","opus · high","architecture, logique du QCM")]
    for i,(a,m,t) in enumerate(gl):
        yy=36+i*16
        b+=text(36,yy,a,10,INK,weight=700)
        b+=text(56,yy,m,10,INK)
        b+=text(160,yy,t,10,MUTED)
    b+=text(36,82,"Deux échecs sur une tâche : niveau supérieur",9,SOFT)
    # flèches
    b+=arrow("M620,52 H684",dash=True)
    b+=arrow("M840,52 H880")
    b+=arrow("M500,88 V128")
    b+=arrow(f"M500,104 H116 Q108,104 108,112 V128")
    b+=arrow(f"M500,104 H884 Q892,104 892,112 V128")
    b+=arrow(f"M304,104 V128")
    b+=arrow(f"M696,104 V128")
    # boucle qa -> dev (intérieure) et dev -> qa (extérieure)
    b+=arrow(f"M864,{B} V{B+18} Q864,{B+26} 856,{B+26} H564 Q556,{B+26} 556,{B+18} V{B}",'a')
    b+=arrow(f"M520,{B} V{B+58} Q520,{B+66} 528,{B+66} H892 Q900,{B+66} 900,{B+58} V{B}",'a')
    b+=label(710,B+42,"BLOQUANTS",'a')
    b+=label(710,B+82,"CORRECTIONS",'a')
    # nœuds
    b+=node(380,16,240,72,'focal',"chef-de-projet",["classe chaque tâche S, M ou L","diagram-design · find-skills"])
    b+=node(684,32,156,40,'external',"Hooks Claude Code",["lit le préfixe [S/M/L]"])
    b+=node(880,32,100,40,'external',"Dashboard",["outils/dashboard"],nsize=12)
    agents=[
     ("coach-expert","contenu sportif",["antislop-copywriting","caveman (interne)"]),
     ("designer-ui","charte, CSS, visuels",["ui-ux-pro-max","design-taste-frontend","canvas-design","antislop-ui"]),
     ("dev-frontend","HTML, CSS, JS",["design-taste-frontend","antislop-code","playwright-cli","Image-to-Code (à installer)"]),
     ("seo-marketing","textes, SEO, AI SEO",["seo-audit","ai-seo","antislop-copywriting"]),
     ("qa-testeur","audit, tests, zéro bloquant",["web-design-guidelines","playwright-cli","antislop-human"]),
    ]
    for c,(n,r,sk) in zip(cols,agents):
        b+=f'<rect x="{c}" y="{ys}" width="{W}" height="{H}" rx="6" fill="{PAPER}"/>\n'
        b+=f'<rect x="{c}" y="{ys}" width="{W}" height="{H}" rx="6" fill="{PAPER2}" stroke="{INK}" stroke-width="1"/>\n'
        b+=text(c+W/2,ys+24,n,13,INK,mono=False,anchor="middle",weight=700)
        b+=text(c+W/2,ys+40,r,9,MUTED,anchor="middle")
        b+=f'<line x1="{c+12}" y1="{ys+52}" x2="{c+W-12}" y2="{ys+52}" stroke="{RULES}" stroke-width="1"/>\n'
        b+=text(c+12,ys+66,"SKILLS",7.5,SOFT,ls="0.16em")
        for i,s in enumerate(sk):
            b+=text(c+12,ys+84+i*14,s,9,INK)
    b+=legend([(20,'focal',"Chef de projet"),(170,'backend',"Agent et ses skills"),(330,'external',"Outil interne"),(440,'ln',"Délègue"),(530,'ld',"Observe (hooks)"),(680,'la',"Boucle qa-testeur / dev-frontend")],y=388)
    return page("equipe-agents","Équipe d'agents du projet","Le chef-de-projet classe chaque tâche S, M ou L puis délègue à cinq agents ayant chacun leurs skills ; qa-testeur et dev-frontend bouclent jusqu'à zéro bloquant, et les hooks alimentent le tableau de bord.","Équipe d'agents",b)

import os
out=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs")
for n,f in [("architecture",architecture),("parcours-utilisateur",parcours),("equipe-agents",equipe)]:
    open(f"{out}/{n}.html","w",encoding="utf-8").write(f())
