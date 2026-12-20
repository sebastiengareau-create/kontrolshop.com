// Calculateur de hausse de loyer selon la méthode du TAL en vigueur depuis
// 2026 — commun à /calcul-hausse-loyer/ et /en/rent-increase-calculator/.
// Même calcul que l'appli (calculHausseTal, lib/immobilierCalculs.js du dépôt
// sgwebsite) :
//   1. pourcentage de base appliqué au loyer actuel ;
//   2. taxes municipales et scolaires de l'immeuble : seule la part de leur
//      hausse qui dépasse le pourcentage de base, au prorata du logement, ÷ 12 ;
//   3. assurances de l'immeuble : de même ;
//   4. travaux majeurs (aides déduites) : taux des immobilisations (5 %) de la
//      dépense, ÷ 12 — au prorata pour ceux de l'immeuble, en entier pour ceux
//      du logement.
// Rien n'est envoyé : tout se calcule dans le navigateur.
//
// POURCENTAGES : ajouter chaque année le taux publié par le TAL vers la
// mi-janvier (et le mettre aussi dans POURCENTAGES_BASE_TAL de l'appli).
(function () {
  "use strict";
  var POURCENTAGES = { 2026: 3.1 };
  var DERNIER = 2026; // dernière année publiée

  var en = document.documentElement.lang.indexOf("en") === 0;
  var T = en ? {
    officiel: function (a, t) { return "Official TAL base percentage for " + a + ": " + nb(t) + PC + "."; },
    provisoire: function (a, d, t) { return "The " + a + " percentage is not published yet (the TAL publishes it in mid-January). The calculator uses " + d + "'s, " + nb(t) + PC + ", as an estimate: replace it as soon as it's out."; },
    base: "Base percentage", taxes: "Municipal and school taxes", assurances: "Insurance", travaux: "Major work",
    hausse: "Monthly increase", nouveau: "New rent", pct: "Increase",
    parMois: "/ month",
    partTxt: function (p) { return "Share of this unit in the building's rents: " + nb(p * 100, 1) + PC + "."; },
    partTrop: "The building's total rents are lower than this unit's rent: the unit is counted as the whole building.",
    exTaxes: function (e) { return "Tax increase above the base percentage: " + argent(e) + " per year for the building."; },
    exAss: function (e) { return "Insurance increase above the base percentage: " + argent(e) + " per year for the building."; },
    sansExTaxes: "Taxes didn't rise faster than the base percentage: nothing to add.",
    sansExAss: "Insurance didn't rise faster than the base percentage: nothing to add.",
    admissible: function (a) { return "Major work counted for this unit (grants deducted): " + argent(a) + "."; },
    avis12: "Lease of 12 months or more: send the notice of modification",
    avisMoins: "Lease of less than 12 months: send the notice of modification",
    avisIndet: "Lease with no fixed term: send the notice of modification",
    entre: function (a, b) { return "between " + date(a) + " and " + date(b) + "."; },
    reponse: "The tenant has one month after receiving it to answer. With no answer, they are deemed to accept. If they refuse, you have one month after the refusal to apply to the TAL.",
    copie: "Summary copied.",
    resume: function (r, loyer, taux) {
      return "Rent increase estimate (TAL method since 2026)\nCurrent rent: " + argent(loyer) + "\nBase percentage: " + nb(taux) + PC + "\n" +
        "Base: " + argent(r.base) + "\nTaxes: " + argent(r.taxes) + "\nInsurance: " + argent(r.assurances) + "\nMajor work: " + argent(r.travaux) +
        "\nIncrease: " + argent(r.hausse) + " / month (" + nb(r.pourcentage) + PC + ")\nNew rent: " + argent(r.nouveauLoyer) +
        "\nEstimate only: the TAL sets the rent if the tenant refuses.\nhttps://www.kontrolshop.com/en/rent-increase-calculator/";
    },
  } : {
    officiel: function (a, t) { return "Pourcentage de base officiel du TAL pour " + a + " : " + nb(t) + PC + "."; },
    provisoire: function (a, d, t) { return "Le pourcentage de " + a + " n'est pas encore publié (le TAL le publie vers la mi-janvier). Le calculateur prend celui de " + d + ", " + nb(t) + PC + ", à titre indicatif : remplacez-le dès sa publication."; },
    base: "Pourcentage de base", taxes: "Taxes municipales et scolaires", assurances: "Assurances", travaux: "Travaux majeurs",
    hausse: "Hausse par mois", nouveau: "Nouveau loyer", pct: "Hausse",
    parMois: "/ mois",
    partTxt: function (p) { return "Part de ce logement dans les loyers de l'immeuble : " + nb(p * 100, 1) + PC + "."; },
    partTrop: "Le total des loyers de l'immeuble est plus bas que le loyer de ce logement : le logement compte pour tout l'immeuble.",
    exTaxes: function (e) { return "Hausse des taxes au-delà du pourcentage de base : " + argent(e) + " par année pour l'immeuble."; },
    exAss: function (e) { return "Hausse des assurances au-delà du pourcentage de base : " + argent(e) + " par année pour l'immeuble."; },
    sansExTaxes: "Les taxes n'ont pas monté plus vite que le pourcentage de base : rien à ajouter.",
    sansExAss: "Les assurances n'ont pas monté plus vite que le pourcentage de base : rien à ajouter.",
    admissible: function (a) { return "Travaux majeurs comptés pour ce logement (aides déduites) : " + argent(a) + "."; },
    avis12: "Bail de 12 mois ou plus : envoyez l'avis de modification",
    avisMoins: "Bail de moins de 12 mois : envoyez l'avis de modification",
    avisIndet: "Bail à durée indéterminée : envoyez l'avis de modification",
    entre: function (a, b) { return "entre le " + date(a) + " et le " + date(b) + "."; },
    reponse: "Le locataire a un mois après l'avoir reçu pour répondre ; sans réponse, il est réputé accepter. S'il refuse, vous avez un mois après le refus pour vous adresser au TAL.",
    copie: "Résumé copié.",
    resume: function (r, loyer, taux) {
      return "Estimation de la hausse de loyer (méthode du TAL depuis 2026)\nLoyer actuel : " + argent(loyer) + "\nPourcentage de base : " + nb(taux) + PC + "\n" +
        "Base : " + argent(r.base) + "\nTaxes : " + argent(r.taxes) + "\nAssurances : " + argent(r.assurances) + "\nTravaux majeurs : " + argent(r.travaux) +
        "\nHausse : " + argent(r.hausse) + " par mois (" + nb(r.pourcentage) + PC + ")\nNouveau loyer : " + argent(r.nouveauLoyer) +
        "\nEstimation seulement : le TAL fixe le loyer si le locataire refuse.\nhttps://www.kontrolshop.com/calcul-hausse-loyer/";
    },
  };

  var loc = en ? "en-CA" : "fr-CA";
  function nb(x, d) { return Number(x).toLocaleString(loc, { maximumFractionDigits: d == null ? 2 : d }); }
  function argent(x) { return Number(x).toLocaleString(loc, { style: "currency", currency: "CAD" }); }
  function date(d) {
    var t = d.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    return !en && d.getUTCDate() === 1 ? t.replace(/^1 /, "1er ") : t;
  }
  var PC = en ? "%" : " %"; // « 3,1 % » en français, « 3.1% » en anglais
  function arrondi(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
  function val(id) { var v = String(document.getElementById(id).value).replace(/\s/g, "").replace(",", "."); var n = parseFloat(v); return isFinite(n) ? n : 0; }

  // Part d'une hausse de charges qui dépasse le pourcentage de base, par année
  function excedent(avant, apres, taux) {
    if (!(avant > 0) || !(apres >= 0)) return 0;
    return Math.max(0, arrondi(apres - avant - (avant * taux) / 100));
  }

  function calcul(e) {
    var part = e.totalLoyers > 0 ? Math.min(1, e.loyer / e.totalLoyers) : 1;
    var exT = excedent(e.taxesAvant, e.taxesApres, e.taux);
    var exA = excedent(e.assAvant, e.assApres, e.taux);
    var admissible = arrondi(Math.max(0, e.travImm - e.aideImm) * part + Math.max(0, e.travLog - e.aideLog));
    var r = {
      base: arrondi((e.loyer * e.taux) / 100),
      taxes: arrondi((exT * part) / 12),
      assurances: arrondi((exA * part) / 12),
      travaux: arrondi((admissible * e.tauxImmo) / 100 / 12),
    };
    r.hausse = arrondi(r.base + r.taxes + r.assurances + r.travaux);
    r.nouveauLoyer = arrondi(e.loyer + r.hausse);
    r.pourcentage = e.loyer > 0 ? Math.round((r.hausse / e.loyer) * 10000) / 100 : 0;
    r.part = part; r.exT = exT; r.exA = exA; r.admissible = admissible;
    return r;
  }

  // Date décalée de n mois (jour ramené au dernier du mois au besoin), en UTC
  function moisAvant(d, n) {
    var a = d.getUTCFullYear(), m = d.getUTCMonth() - n, j = d.getUTCDate();
    var dernier = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(a, m, Math.min(j, dernier)));
  }
  function veille(d) { return new Date(d.getTime() - 86400000); }

  var f = document.getElementById("calculateur");
  if (!f) return;
  var champAnnee = document.getElementById("annee-taux");
  var champTaux = document.getElementById("taux");
  var noteTaux = document.getElementById("note-taux");
  var tauxModifie = false;

  function majTaux() {
    var a = Number(champAnnee.value);
    if (POURCENTAGES[a] != null) {
      champTaux.value = String(POURCENTAGES[a]).replace(".", en ? "." : ",");
      noteTaux.textContent = T.officiel(a, POURCENTAGES[a]);
      noteTaux.className = "note";
    } else {
      if (!tauxModifie) champTaux.value = String(POURCENTAGES[DERNIER]).replace(".", en ? "." : ",");
      noteTaux.textContent = T.provisoire(a, DERNIER, POURCENTAGES[DERNIER]);
      noteTaux.className = "note attention";
    }
  }

  var dernier = null;
  function ligne(lib, montant, fort) {
    return "<tr" + (fort ? ' class="somme"' : "") + "><th scope=\"row\">" + lib + "</th><td>" + montant + "</td></tr>";
  }

  function calculer() {
    var e = {
      loyer: val("loyer"), taux: val("taux"), totalLoyers: val("total-loyers"),
      taxesAvant: val("taxes-avant"), taxesApres: val("taxes-apres"),
      assAvant: val("ass-avant"), assApres: val("ass-apres"),
      travImm: val("trav-imm"), aideImm: val("aide-imm"), travLog: val("trav-log"), aideLog: val("aide-log"),
      tauxImmo: val("taux-immo"),
    };
    var sortie = document.getElementById("resultat");
    if (!(e.loyer > 0)) { sortie.hidden = true; return; }
    var r = calcul(e);
    dernier = { r: r, loyer: e.loyer, taux: e.taux };
    document.getElementById("nouveau-loyer").textContent = argent(r.nouveauLoyer);
    document.getElementById("hausse").textContent = "+ " + argent(r.hausse) + " " + T.parMois + " · " + nb(r.pourcentage) + PC;
    document.getElementById("detail").innerHTML =
      ligne(T.base + " (" + nb(e.taux) + PC + ")", argent(r.base)) +
      ligne(T.taxes, argent(r.taxes)) +
      ligne(T.assurances, argent(r.assurances)) +
      ligne(T.travaux, argent(r.travaux)) +
      ligne(T.hausse, argent(r.hausse), true) +
      ligne(T.nouveau, argent(r.nouveauLoyer), true);
    var notes = [];
    if (e.totalLoyers > 0 && e.totalLoyers < e.loyer) notes.push(T.partTrop);
    else if (r.part < 1) notes.push(T.partTxt(r.part));
    if (e.taxesAvant > 0) notes.push(r.exT > 0 ? T.exTaxes(r.exT) : T.sansExTaxes);
    if (e.assAvant > 0) notes.push(r.exA > 0 ? T.exAss(r.exA) : T.sansExAss);
    if (r.admissible > 0) notes.push(T.admissible(r.admissible));
    document.getElementById("notes").innerHTML = notes.map(function (n) { return "<li>" + n + "</li>"; }).join("");

    // Délais de l'avis de modification (art. 1942 C.c.Q.)
    var effet = document.getElementById("date-effet").value;
    var duree = document.getElementById("duree").value;
    var avis = document.getElementById("avis");
    if (effet) {
      var d = new Date(effet + "T00:00:00Z");
      var de, a, lib;
      if (duree === "12") { de = moisAvant(d, 6); a = veille(moisAvant(d, 3)); lib = T.avis12; }
      else if (duree === "moins") { de = moisAvant(d, 2); a = veille(moisAvant(d, 1)); lib = T.avisMoins; }
      else { de = moisAvant(d, 2); a = veille(moisAvant(d, 1)); lib = T.avisIndet; }
      avis.innerHTML = "<b>" + lib + " " + T.entre(de, a) + "</b> " + T.reponse;
      avis.hidden = false;
    } else avis.hidden = true;
    sortie.hidden = false;
  }

  champAnnee.addEventListener("change", function () { majTaux(); calculer(); });
  champTaux.addEventListener("input", function () { tauxModifie = true; });
  f.addEventListener("input", calculer);
  f.addEventListener("submit", function (ev) { ev.preventDefault(); calculer(); });
  document.getElementById("copier").addEventListener("click", function () {
    if (!dernier || !navigator.clipboard) return;
    navigator.clipboard.writeText(T.resume(dernier.r, dernier.loyer, dernier.taux)).then(function () {
      var b = document.getElementById("copier"), t = b.textContent;
      b.textContent = T.copie; setTimeout(function () { b.textContent = t; }, 2000);
    });
  });
  majTaux();
  calculer();

  // Pour les essais (node) : exposer le calcul
  window.calculHausseTal = calcul;
})();
