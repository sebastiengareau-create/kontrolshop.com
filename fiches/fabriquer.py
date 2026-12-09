# Fabrique les fiches PDF des déclinaisons Immobilier et Copropriété (français
# et anglais) à partir des pages du site : mêmes fonctions, avantages et marche à suivre.
#
#   python3 fiches/fabriquer.py        (depuis la racine du dépôt)
#
# Écrit fiches/<page>.html, puis les imprime en PDF avec Chromium
# (Playwright) : immobilier/kontrolshop-immobilier.pdf,
# en/real-estate/kontrolshop-real-estate.pdf, copropriete/kontrolshop-copropriete.pdf
# et en/condo/kontrolshop-condo.pdf. À relancer après chaque modification de
# ces pages.
import html, re, subprocess, os, json

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def lire(chemin):
    return open(os.path.join(RACINE, chemin), encoding="utf-8").read()

def section(s, debut, fin):
    a = s.index(debut)
    return s[a:s.index(fin, a)]

def cartes(bloc):
    return re.findall(r'<div class="fort">\s*(?:<div class="ico"[^>]*>(.*?)</div>\s*)?<h3>(.*?)</h3>\s*<p>(.*?)</p>', bloc, re.S)

def etapes(bloc):
    return re.findall(r'<li><time>(.*?)</time><p><b>(.*?)</b>\s*(.*?)</p></li>', bloc, re.S)

def texte(s, motif):
    return re.search(motif, s, re.S).group(1).strip()

LANGUES = {
    "immo-fr": dict(page="immobilier/index.html", sortie="immobilier/kontrolshop-immobilier.pdf", source="fiches/immobilier.html",
               couleurs=dict(c="#9a6fdb", fonce="#5b3aa8", ligne="#e2dcef", fond="#fbf9ff", clair="#c9b6f0", tirets="#b9a1e6", ciel="#2a2340"),
               lang="fr-CA", titre="kontrolshop Immobilier", logo="../img/metal-immobilier.webp",
               sous="Logiciel de gestion locative pour les propriétaires d'immeubles à revenus du Québec",
               t_avantages="Avantages", t_exemple="Exemple", t_fonctions="Fonctions", t_demarrer="Marche à suivre", t_annee="Votre année",
               t_contact="Voyez-le avec vos immeubles", contact="Démonstration gratuite et mise en route offerte.",
               inclus="Aussi compris dans la même installation : facturation TPS/TVQ, comptabilité intégrée, paie du Québec, rôles et accès, sauvegardes — sur téléphone, tablette et ordinateur.",
               lien="www.kontrolshop.com/immobilier", pied="kontrolshop · Tout est sous kontrol.",
               options="Paiement en ligne et lien avec la comptabilité : options du forfait."),
    "immo-en": dict(page="en/real-estate/index.html", sortie="en/real-estate/kontrolshop-real-estate.pdf", source="fiches/real-estate.html",
               couleurs=dict(c="#9a6fdb", fonce="#5b3aa8", ligne="#e2dcef", fond="#fbf9ff", clair="#c9b6f0", tirets="#b9a1e6", ciel="#2a2340"),
               lang="en-CA", titre="kontrolshop Real Estate", logo="../img/metal-immobilier-en.webp",
               sous="Rental management software for owners of income properties in Québec",
               t_avantages="Benefits", t_exemple="Example", t_fonctions="Features", t_demarrer="How to get started", t_annee="Your year",
               t_contact="See it with your own buildings", contact="Free demo and onboarding included.",
               inclus="Also included in the same installation: GST/QST invoicing, built-in accounting, Québec payroll, roles and access, backups — on phone, tablet and computer. The software itself is in French.",
               lien="www.kontrolshop.com/en/real-estate", pied="kontrolshop · Everything under kontrol.",
               options="Online payment and the accounting link are plan options."),
    "copro-fr": dict(page="copropriete/index.html", sortie="copropriete/kontrolshop-copropriete.pdf", source="fiches/copropriete.html",
               couleurs=dict(c="#3b82d6", fonce="#1f5fae", ligne="#d6e3f5", fond="#f7faff", clair="#a9c8f0", tirets="#9cbde9", ciel="#1c2a40"),
               lang="fr-CA", titre="kontrolshop Copropriété", logo="../img/metal-copropriete.webp",
               sous="Logiciel de gestion de copropriété pour les syndicats et leurs gestionnaires au Québec",
               t_avantages="Avantages", t_exemple="Exemple", t_fonctions="Fonctions", t_demarrer="Marche à suivre", t_annee="Votre exercice",
               t_contact="Voyez-le avec votre copropriété", contact="Démonstration gratuite et mise en route offerte.",
               inclus="Aussi compris dans la même installation : facturation TPS/TVQ, comptabilité intégrée, paie du Québec, rôles et accès, sauvegardes — sur téléphone, tablette et ordinateur.",
               lien="www.kontrolshop.com/copropriete", pied="kontrolshop · Tout est sous kontrol.",
               options="Paiement en ligne et lien avec la comptabilité : options du forfait. Délais de convocation : selon votre déclaration de copropriété."),
    "copro-en": dict(page="en/condo/index.html", sortie="en/condo/kontrolshop-condo.pdf", source="fiches/condo.html",
               couleurs=dict(c="#3b82d6", fonce="#1f5fae", ligne="#d6e3f5", fond="#f7faff", clair="#a9c8f0", tirets="#9cbde9", ciel="#1c2a40"),
               lang="en-CA", titre="kontrolshop Condo", logo="../img/metal-copropriete-en.webp",
               sous="Condo management software for associations and their managers in Québec",
               t_avantages="Benefits", t_exemple="Example", t_fonctions="Features", t_demarrer="How to get started", t_annee="Your fiscal year",
               t_contact="See it with your own condo", contact="Free demo and onboarding included.",
               inclus="Also included in the same installation: GST/QST invoicing, built-in accounting, Québec payroll, roles and access, backups — on phone, tablet and computer. The software itself is in French.",
               lien="www.kontrolshop.com/en/condo", pied="kontrolshop · Everything under kontrol.",
               options="Online payment and the accounting link are plan options. Notice periods for meetings: per your declaration of co-ownership."),
}

STYLE = """
@page{size:Letter;margin:0}
*{box-sizing:border-box}
body{margin:0;font:10.2pt/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1d2330;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:8.5in;height:11in;padding:.55in .6in .5in;position:relative;page-break-after:always;overflow:hidden}
.page:last-child{page-break-after:auto}
.bande{margin:-.55in -.6in .32in;padding:.42in .6in .36in;background:radial-gradient(ellipse at 80% 20%,var(--c-ciel),#0f1217 70%);color:#e9edf2;display:grid;grid-template-columns:1fr 2.6in;gap:.25in;align-items:center}
.bande img.marque{width:1.5in;margin-bottom:.22in}
.bande h1{margin:0;font-size:25pt;line-height:1.1}
.bande .sous{color:var(--c-clair);font-weight:600;margin:.06in 0 .12in;font-size:11.5pt}
.bande .intro{margin:0;color:#b9c1cc;font-size:10pt}
.bande img.metal{width:100%}
h2{font-size:14pt;margin:0 0 .12in;color:var(--c-fonce);letter-spacing:.02em;text-transform:uppercase}
h2 small{color:#77828f;text-transform:none;font-weight:500;letter-spacing:0;font-size:9.5pt;margin-left:.08in}
.grille{display:grid;grid-template-columns:1fr 1fr;gap:.12in .2in}
.grille3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:.11in .16in}
.carte{border:1px solid var(--c-ligne);border-top:3px solid var(--c);border-radius:8px;padding:.1in .13in;break-inside:avoid;background:var(--c-fond)}
.carte h3{margin:0 0 .03in;font-size:10.3pt;color:#1d2330}
.carte p{margin:0;color:#4a5260;font-size:8.9pt}
.grille3 .carte p{font-size:8.6pt}
.ico{margin-right:.04in}
ol{list-style:none;margin:0;padding:0}
ol li{display:grid;grid-template-columns:.62in 1fr;gap:.1in;padding:.055in 0;border-bottom:1px solid var(--c-ligne);break-inside:avoid}
ol li:last-child{border-bottom:none}
ol time{font-weight:800;color:#fff;background:var(--c);border-radius:999px;text-align:center;height:.24in;line-height:.24in;font-size:8.6pt}
ol p{margin:0;color:#4a5260;font-size:9.2pt}
ol b{color:#1d2330}
.deux{display:grid;grid-template-columns:1fr 1fr;gap:.32in}
.encadre{margin-top:.22in;border:1.5px dashed var(--c-tirets);border-radius:10px;padding:.13in .18in;background:var(--c-fond);color:#2f3440;font-size:9.4pt}
.appel{margin-top:.22in;border-radius:12px;padding:.22in .28in;background:radial-gradient(ellipse at 80% 20%,var(--c-ciel),#0f1217 70%);color:#e9edf2;display:flex;justify-content:space-between;align-items:center;gap:.2in}
.appel h3{margin:0 0 .04in;font-size:15pt}
.appel p{margin:0;color:#b9c1cc}
.appel .coord{text-align:right;font-weight:700;font-size:11pt;line-height:1.6}
.appel .coord span{color:var(--c-clair)}
.pied{position:absolute;left:.6in;right:.6in;bottom:.28in;display:flex;justify-content:space-between;color:#8a93a0;font-size:8pt;border-top:1px solid #eee;padding-top:.06in}
.note{color:#77828f;font-size:8.3pt;margin-top:.1in}
"""

def generer(code, L):
    s = lire(L["page"])
    intro = texte(s, r'<section class="hero">.*?<p class="intro">(.*?)</p>')
    fonctions = cartes(section(s, 'id="fonctions"', "</section>"))
    avantages = cartes(section(s, 'id="fonctions"', 'id="marche-a-suivre"').split("</section>", 1)[1])
    marche = section(s, 'id="marche-a-suivre"', "</section>")
    demarrer, annee = [etapes(b) for b in marche.split('<ol class="etapes">')[1:]]
    intro_annee = texte(marche.split('<ol class="etapes">')[1], r'<p class="intro">(.*?)</p>')
    exemple = texte(s, r'<div class="exemple"><strong>.*?</strong>(.*?)</div>')

    def carte(ico, h, p):
        return f'<div class="carte"><h3>{"<span class=ico>"+ico+"</span>" if ico else ""}{h}</h3><p>{p}</p></div>'
    def liste(items):
        return "<ol>" + "".join(f"<li><time>{t}</time><p><b>{b}</b> {p}</p></li>" for t, b, p in items) + "</ol>"
    pied = lambda n: f'<div class="pied"><span>{L["pied"]}</span><span>{L["lien"]} · {n}/3</span></div>'

    doc = f"""<!doctype html><html lang="{L['lang']}"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>{L['titre']}</title><style>:root{{{';'.join(f'--{k if k=="c" else "c-"+k}:{v}' for k,v in L['couleurs'].items())}}}{STYLE}</style></head><body>
<section class="page">
  <div class="bande"><div><img class="marque" src="../img/logo.svg" alt="kontrolshop"><h1>{L['titre']}</h1>
    <p class="sous">{L['sous']}</p><p class="intro">{intro}</p></div>
    <img class="metal" src="{L['logo']}" alt=""></div>
  <h2>{L['t_avantages']}</h2>
  <div class="grille">{''.join(carte(i, h, p) for i, h, p in avantages)}</div>
  <div class="encadre"><b>{L['t_exemple']}</b> — {exemple}</div>
  {pied(1)}
</section>
<section class="page">
  <h2>{L['t_fonctions']}</h2>
  <div class="grille3">{''.join(carte(i, h, p) for i, h, p in fonctions)}</div>
  <p class="note">{L['options']}</p>
  {pied(2)}
</section>
<section class="page">
  <div class="deux">
    <div><h2>{L['t_demarrer']}</h2>{liste(demarrer)}</div>
    <div><h2>{L['t_annee']}</h2><p class="note" style="margin:0 0 .08in">{intro_annee}</p>{liste(annee)}</div>
  </div>
  <div class="encadre">{L['inclus']}</div>
  <div class="appel"><div><h3>{L['t_contact']}</h3><p>{L['contact']}</p></div>
    <div class="coord"><span>info@kontrolshop.com</span><br>{L['lien']}</div></div>
  {pied(3)}
</section>
</body></html>"""
    open(os.path.join(RACINE, L["source"]), "w", encoding="utf-8").write(doc)

for code, L in LANGUES.items():
    generer(code, L)

script = """
const { chromium } = require("playwright");
const paires = process.argv.slice(1).filter((a) => a !== "--");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (let i = 0; i < paires.length; i += 2) {
    await p.goto("file://" + paires[i], { waitUntil: "networkidle" });
    await p.pdf({ path: paires[i + 1], format: "Letter", printBackground: true, preferCSSPageSize: true });
  }
  await b.close();
})();
"""
args = []
for L in LANGUES.values():
    args += [os.path.join(RACINE, L["source"]), os.path.join(RACINE, L["sortie"])]
subprocess.run(["node", "-e", script, "--", *args], check=True,
               env={**os.environ, "NODE_PATH": subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()})
print("Fiches PDF fabriquées.")
