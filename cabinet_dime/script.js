// =====================================================================
//  CABINET DIME — script.js
//  Le JavaScript rend la page interactive. Ce fichier contient
//  9 fonctionnalités, numérotées, à lire et écrire dans l'ordre.
// =====================================================================


// ---------------------------------------------------------------------
// 0. LES DONNÉES : un tableau d'objets (même principe que le JSON)
//    Pour ajouter un domaine, il suffit d'ajouter un objet ici.
// ---------------------------------------------------------------------
const expertises = [
    {
        titre: "Droit des affaires",
        description: "Création de sociétés (OHADA), rédaction de statuts et de contrats commerciaux, recouvrement de créances.",
        motsCles: "société entreprise commerce contrat créance ohada statuts"
    },
    {
        titre: "Droit du travail",
        description: "Contrats de travail, licenciements, conflits entre employeurs et salariés, conseil en ressources humaines.",
        motsCles: "travail emploi salarié employeur licenciement salaire"
    },
    {
        titre: "Droit foncier et immobilier",
        description: "Titres fonciers, achat et vente de terrains, baux, litiges de propriété.",
        motsCles: "terrain titre foncier maison bail loyer propriété immobilier"
    },
    {
        titre: "Droit de la famille",
        description: "Mariage, divorce, garde d'enfants, successions et héritages.",
        motsCles: "mariage divorce enfant garde succession héritage famille"
    },
    {
        titre: "Contentieux",
        description: "Représentation et défense devant les juridictions civiles, commerciales et pénales.",
        motsCles: "procès tribunal justice défense plainte litige pénal"
    },
    {
        titre: "Droit maritime",
        description: "Contrats d'engagement des marins, litiges portuaires, transport de marchandises.",
        motsCles: "marin navire port bateau transport marchandise mer"
    }
];


// ---------------------------------------------------------------------
// 1. L'ANNÉE DU PIED DE PAGE se met à jour toute seule
// ---------------------------------------------------------------------
document.getElementById("annee").textContent = new Date().getFullYear();


// ---------------------------------------------------------------------
// 2. UN MESSAGE D'ACCUEIL selon l'heure (Bonjour / Bonsoir)
// ---------------------------------------------------------------------
const heure = new Date().getHours();
const salut = (heure >= 5 && heure < 18) ? "Bonjour" : "Bonsoir";
const salutation = document.getElementById("salutation");
salutation.textContent = salut + " ! " + salutation.textContent;


// ---------------------------------------------------------------------
// 3. LE MENU « HAMBURGER » sur téléphone
// ---------------------------------------------------------------------
const boutonMenu = document.getElementById("bouton-menu");
const menu = document.getElementById("menu");

boutonMenu.addEventListener("click", function () {
    // toggle ajoute la classe "ouvert" si elle n'y est pas, l'enlève sinon
    const estOuvert = menu.classList.toggle("ouvert");
    boutonMenu.textContent = estOuvert ? "✕" : "☰";
    boutonMenu.setAttribute("aria-expanded", estOuvert);
});

// Quand on clique sur un lien du menu, on referme le menu
menu.querySelectorAll("a").forEach(function (lien) {
    lien.addEventListener("click", function () {
        menu.classList.remove("ouvert");
        boutonMenu.textContent = "☰";
        boutonMenu.setAttribute("aria-expanded", false);
    });
});


// ---------------------------------------------------------------------
// 4. LES EXPERTISES : création des cartes + recherche
// ---------------------------------------------------------------------
const zoneCartes = document.getElementById("liste-expertises");
const champRecherche = document.getElementById("recherche");
const aucunResultat = document.getElementById("aucun-resultat");

// Enlève les accents et met en minuscules : "Défense" -> "defense"
function simplifier(texte) {
    return texte.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function afficherExpertises(liste) {
    zoneCartes.innerHTML = "";                       // on vide la zone
    for (const expertise of liste) {                 // on parcourt le tableau
        const carte = document.createElement("article");
        carte.className = "carte";
        const titre = document.createElement("h3");
        titre.textContent = expertise.titre;
        const texte = document.createElement("p");
        texte.textContent = expertise.description;
        carte.append(titre, texte);
        zoneCartes.appendChild(carte);               // on ajoute la carte dans la page
    }
    aucunResultat.hidden = liste.length > 0;         // message si rien trouvé
}

champRecherche.addEventListener("input", function () {
    const mot = simplifier(champRecherche.value.trim());
    // filter garde seulement les expertises qui contiennent le mot cherché
    const resultat = expertises.filter(function (e) {
        return simplifier(e.titre + " " + e.description + " " + e.motsCles).includes(mot);
    });
    afficherExpertises(resultat);
});

afficherExpertises(expertises);                      // affichage au chargement

// On remplit aussi la liste déroulante du formulaire avec les mêmes données
const listeDomaines = document.getElementById("domaine");
for (const expertise of expertises) {
    listeDomaines.add(new Option(expertise.titre, expertise.titre));
}
listeDomaines.add(new Option("Autre", "Autre"));


// ---------------------------------------------------------------------
// 5. LES COMPTEURS qui montent quand on arrive sur la section
// ---------------------------------------------------------------------
function animerCompteur(element) {
    const cible = Number(element.dataset.cible);     // lit data-cible="500"
    const suffixe = element.dataset.suffixe || "";   // lit data-suffixe="+"
    const duree = 1500;                              // 1,5 seconde
    const debut = performance.now();

    function etape(maintenant) {
        const progression = Math.min((maintenant - debut) / duree, 1);
        element.textContent = Math.round(cible * progression) + (progression === 1 ? suffixe : "");
        if (progression < 1) {
            requestAnimationFrame(etape);            // on continue l'animation
        }
    }
    requestAnimationFrame(etape);
}

// IntersectionObserver « surveille » si un élément est visible à l'écran
const observateur = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
            animerCompteur(entree.target);
            observateur.unobserve(entree.target);    // une seule fois
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll(".compteur").forEach(function (c) {
    observateur.observe(c);
});


// ---------------------------------------------------------------------
// 6. LA FAQ en accordéon : un clic ouvre la réponse, un autre la ferme
// ---------------------------------------------------------------------
document.querySelectorAll(".titre-question").forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        const question = bouton.parentElement;
        const etaitOuverte = question.classList.contains("ouverte");

        // On ferme toutes les questions…
        document.querySelectorAll(".question").forEach(function (q) {
            q.classList.remove("ouverte");
            q.querySelector(".titre-question").setAttribute("aria-expanded", false);
        });
        // …puis on ouvre celle cliquée (si elle était fermée)
        if (!etaitOuverte) {
            question.classList.add("ouverte");
            bouton.setAttribute("aria-expanded", true);
        }
    });
});


// ---------------------------------------------------------------------
// 7. LE CABINET EST-IL OUVERT ? (selon le jour et l'heure de l'appareil)
//    Lundi–vendredi 8 h–17 h, samedi 9 h–13 h, dimanche fermé
// ---------------------------------------------------------------------
function cabinetOuvert(date) {
    const jour = date.getDay();          // 0 = dimanche, 1 = lundi … 6 = samedi
    const h = date.getHours();
    if (jour >= 1 && jour <= 5) return h >= 8 && h < 17;
    if (jour === 6) return h >= 9 && h < 13;
    return false;
}

const statut = document.getElementById("statut-ouverture");
if (cabinetOuvert(new Date())) {
    statut.textContent = "● Le cabinet est ouvert en ce moment";
    statut.classList.add("ouvert");
} else {
    statut.textContent = "● Le cabinet est fermé en ce moment – laissez-nous un message";
    statut.classList.add("ferme");
}


// ---------------------------------------------------------------------
// 8. LE FORMULAIRE : compteur de caractères, vérification, envoi
// ---------------------------------------------------------------------
const formulaire = document.getElementById("formulaire");
const zoneMessage = document.getElementById("message");
const compteurCaracteres = document.getElementById("compteur-caracteres");
const retour = document.getElementById("message-formulaire");

// 8a. Compteur de caractères du message
zoneMessage.addEventListener("input", function () {
    compteurCaracteres.textContent = zoneMessage.value.length + " / 500 caractères";
});

// 8b. Afficher ou effacer une erreur sous un champ
function afficherErreur(idChamp, texte) {
    document.getElementById("erreur-" + idChamp).textContent = texte;
    document.getElementById(idChamp).classList.toggle("champ-invalide", texte !== "");
}

// 8c. Vérifier tous les champs : renvoie true si tout est correct
function verifierFormulaire() {
    let valide = true;

    const nom = formulaire.nom.value.trim();
    if (nom.length < 3) {
        afficherErreur("nom", "Veuillez entrer votre nom complet (3 lettres minimum).");
        valide = false;
    } else {
        afficherErreur("nom", "");
    }

    const email = formulaire.email.value.trim();
    // Expression régulière : quelque chose @ quelque chose . quelque chose
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        afficherErreur("email", "Adresse email invalide (exemple : nom@gmail.com).");
        valide = false;
    } else {
        afficherErreur("email", "");
    }

    // Téléphone facultatif, mais s'il est rempli : 9 chiffres commençant par 6 ou 2
    const telephone = formulaire.telephone.value.replace(/\s/g, "");
    if (telephone !== "" && !/^(\+237)?[62]\d{8}$/.test(telephone)) {
        afficherErreur("telephone", "Numéro camerounais invalide (exemple : 6XXXXXXXX).");
        valide = false;
    } else {
        afficherErreur("telephone", "");
    }

    if (formulaire.domaine.value === "") {
        afficherErreur("domaine", "Veuillez choisir un domaine.");
        valide = false;
    } else {
        afficherErreur("domaine", "");
    }

    if (formulaire.message.value.trim().length < 10) {
        afficherErreur("message", "Décrivez votre situation en quelques mots (10 caractères minimum).");
        valide = false;
    } else {
        afficherErreur("message", "");
    }

    return valide;
}

// 8d. À l'envoi du formulaire
formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();              // empêche le rechargement de la page

    if (!verifierFormulaire()) {
        retour.className = "message-formulaire echec";
        retour.textContent = "Merci de corriger les champs en rouge.";
        return;                              // on s'arrête là
    }

    // On prépare un email avec toutes les informations
    const sujet = "Demande de rendez-vous – " + formulaire.domaine.value;
    const corps =
        "Nom : " + formulaire.nom.value.trim() + "\n" +
        "Email : " + formulaire.email.value.trim() + "\n" +
        "Téléphone : " + (formulaire.telephone.value.trim() || "non précisé") + "\n" +
        "Domaine : " + formulaire.domaine.value + "\n\n" +
        formulaire.message.value.trim();

    retour.className = "message-formulaire succes";
    retour.textContent = "Merci " + formulaire.nom.value.trim() +
        " ! Votre messagerie va s'ouvrir : il ne reste plus qu'à cliquer sur Envoyer.";

    // Ouvre la messagerie du visiteur avec l'email déjà rempli
    window.location.href = "mailto:contact@cabinetdime.cm" +
        "?subject=" + encodeURIComponent(sujet) +
        "&body=" + encodeURIComponent(corps);

    formulaire.reset();
    compteurCaracteres.textContent = "0 / 500 caractères";
});


// ---------------------------------------------------------------------
// 9. LE BOUTON « RETOUR EN HAUT » apparaît quand on descend
// ---------------------------------------------------------------------
const boutonHaut = document.getElementById("bouton-haut");

window.addEventListener("scroll", function () {
    boutonHaut.classList.toggle("visible", window.scrollY > 400);
});

boutonHaut.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});
