// ========== VARIABLES GLOBALES ==========
let taches = JSON.parse(localStorage.getItem('gmao_taches') || '[]');
let releves = JSON.parse(localStorage.getItem('gmao_releves') || '[]');
let alertes = JSON.parse(localStorage.getItem('gmao_alertes') || '[]');
let maintenancesPlanifiees = JSON.parse(localStorage.getItem('gmao_planifiees') || '[]');
let interventions = JSON.parse(localStorage.getItem('gmao_interventions') || '[]');
let moisActuel = new Date().getMonth();
let anneeActuelle = new Date().getFullYear();
let chartTemp = null;
let chartTempTech = null;
function mettreAJourStatsAccueil() {
    console.log('Mise à jour des statistiques...');
    
    // 1. Dernière température (depuis releves)
    if (releves.length > 0) {
        let dernier = releves[releves.length - 1];
        let derniereTemp = document.getElementById('derniereTemp');
        if (derniereTemp) derniereTemp.innerHTML = dernier.temperature + ' °C';
    } else {
        let derniereTemp = document.getElementById('derniereTemp');
        if (derniereTemp) derniereTemp.innerHTML = '-- °C';
    }
    
    // 2. État solaire
    let etatSolaire = document.getElementById('etatSolaireActuel');
    if (etatSolaire) etatSolaire.innerHTML = '🟢 Vert (Normal)';
    
    // 3. Dernière maintenance
    if (interventions.length > 0) {
        let derniere = interventions[interventions.length - 1];
        let derniereMaintenance = document.getElementById('derniereMaintenance');
        if (derniereMaintenance) derniereMaintenance.innerHTML = derniere.date.split(',')[0];
    }
    
    // 4. Prochaine maintenance
    let tachesNonFaites = taches.filter(t => !t.fini);
    if (tachesNonFaites.length > 0) {
        let prochaine = tachesNonFaites[0];
        let prochaineMaintenance = document.getElementById('prochaineMaintenance');
        if (prochaineMaintenance) prochaineMaintenance.innerHTML = prochaine.date.split(',')[0];
    } else {
        let prochaineMaintenance = document.getElementById('prochaineMaintenance');
        if (prochaineMaintenance) prochaineMaintenance.innerHTML = '--';
    }
}
// ========== GESTION DU NOM PRESPONSABLE ==========
function getNomResponsable() {
    let nom = localStorage.getItem('nom_responsable');
    if (!nom) {
        nom = prompt("📝 Veuillez entrer votre nom (responsable morgue) :", "Agent morgue");
        if (nom && nom.trim() !== '') {
            localStorage.setItem('nom_responsable', nom.trim());
            return nom.trim();
        }
        return "Agent morgue";
    }
    return nom;
}

function modifierNomResponsable() {
    let nouveauNom = prompt("📝 Modifier votre nom :", localStorage.getItem('nom_responsable') || "Agent morgue");
    if (nouveauNom && nouveauNom.trim() !== '') {
        localStorage.setItem('nom_responsable', nouveauNom.trim());
        alert('✅ Nom mis à jour : ' + nouveauNom);
        rafraichir();
    }
}
// ========== UTILISATEURS ==========
const UTILISATEURS = {
    responsable: { email: "responsable@hopital.com", password: "responsable123", role: "responsable" },
    technicien: { email: "technicien@hopital.com", password: "technicien123", role: "technicien" }
};

// ========== FONCTIONS D'AFFICHAGE ==========
function afficherPageConnexion() {
    document.getElementById('pageAccueil').style.display = 'none';
    document.getElementById('pageConnexion').style.display = 'block';
}

function afficherPageConnexionTechnicien() {
    document.getElementById('pageAccueil').style.display = 'none';
    document.getElementById('pageConnexionTechnicien').style.display = 'block';
}

function connexion() {
    let email = document.getElementById('loginEmail').value;
    let pwd = document.getElementById('loginPassword').value;
    let errorDiv = document.getElementById('loginError');
    
    if (email === UTILISATEURS.responsable.email && pwd === UTILISATEURS.responsable.password) {
        localStorage.setItem('gmao_role', 'responsable');
        document.getElementById('pageConnexion').style.display = 'none';
        document.getElementById('pageResponsable').style.display = 'block';
        chargerDonnees();
        afficherCalendrier();
        rafraichir();
        initialiserGraphique();
    }
    else {
        errorDiv.style.display = 'block';
        errorDiv.innerHTML = '❌ Email ou mot de passe incorrect';
        setTimeout(() => { errorDiv.style.display = 'none'; }, 3000);
    }
}

function connexionTechnicien() {
    let email = document.getElementById('loginEmailTech').value;
    let pwd = document.getElementById('loginPasswordTech').value;
    let errorDiv = document.getElementById('loginErrorTech');
    
    if (email === UTILISATEURS.technicien.email && pwd === UTILISATEURS.technicien.password) {
        localStorage.setItem('gmao_role', 'technicien');
        document.getElementById('pageConnexionTechnicien').style.display = 'none';
        document.getElementById('pageTechnicien').style.display = 'block';
        chargerDonnees();
        afficherCalendrierTechnicien();
        afficherPageTechnicien();
        initialiserGraphiqueTechnicien();
    }
    else {
        errorDiv.style.display = 'block';
        errorDiv.innerHTML = '❌ Email ou mot de passe incorrect';
        setTimeout(() => { errorDiv.style.display = 'none'; }, 3000);
    }
}

function deconnexion() {
    localStorage.removeItem('gmao_role');
    document.getElementById('pageResponsable').style.display = 'none';
    document.getElementById('pageTechnicien').style.display = 'none';
    document.getElementById('pageConnexion').style.display = 'none';
    document.getElementById('pageConnexionTechnicien').style.display = 'none';
    document.getElementById('pageAccueil').style.display = 'block';
    if (chartTemp) chartTemp.destroy();
    if (chartTempTech) chartTempTech.destroy();
}

function chargerDonnees() {
    taches = JSON.parse(localStorage.getItem('gmao_taches') || '[]');
    releves = JSON.parse(localStorage.getItem('gmao_releves') || '[]');
    alertes = JSON.parse(localStorage.getItem('gmao_alertes') || '[]');
    maintenancesPlanifiees = JSON.parse(localStorage.getItem('gmao_planifiees') || '[]');
    interventions = JSON.parse(localStorage.getItem('gmao_interventions') || '[]');
    mettreAJourStatsAccueil();  // ← AJOUTER CETTE LIGNE
}

function sauvegarder() {
    localStorage.setItem('gmao_taches', JSON.stringify(taches));
    localStorage.setItem('gmao_releves', JSON.stringify(releves));
    localStorage.setItem('gmao_alertes', JSON.stringify(alertes));
    localStorage.setItem('gmao_planifiees', JSON.stringify(maintenancesPlanifiees));
    localStorage.setItem('gmao_interventions', JSON.stringify(interventions));
    mettreAJourStatsAccueil();  // ← AJOUTER CETTE LIGNE
}

// ========== CALENDRIER PAR MOIS ==========
function getJoursDansMois(annee, mois) {
    return new Date(annee, mois + 1, 0).getDate();
}

function afficherCalendrier() {
    let moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    let moisAffichage = document.getElementById('moisActuel');
    if (moisAffichage) {
        moisAffichage.innerText = moisNoms[moisActuel] + ' ' + anneeActuelle;
    }

    let nbJours = getJoursDansMois(anneeActuelle, moisActuel);
    let storageKey = 'calendrier_' + anneeActuelle + '_' + moisActuel;
    let data = JSON.parse(localStorage.getItem(storageKey) || '[]');

    if (data.length === 0) {
        data = [];
        for (let jour = 1; jour <= nbJours; jour++) {
            let dateStr = jour.toString().padStart(2, '0') + '/' + (moisActuel+1).toString().padStart(2, '0') + '/' + anneeActuelle;
            for (let heure of ['Matin', 'Soir']) {
                data.push({
                    id: Date.now() + jour + (heure === 'Matin' ? 0 : 1000),
                    date: dateStr,
                    heure: heure,
                    temperature: '',
                    pression: '',
                    intensite: '',
                    consommation: '',
                    etatCompresseur: 'Normal',
                    tensionBatterie: '',
                    productionSolaire: '',
                    pressionHuile: '',
                    tempExterieure: '',
                    observations: '',
                    actions: '',
                    photo: ''
                });
            }
        }
        localStorage.setItem(storageKey, JSON.stringify(data));
    }

    let tbody = document.getElementById('calendrierBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    for (let i = 0; i < data.length; i++) {
        let ligne = data[i];
        let row = tbody.insertRow();
        row.innerHTML = `
            <td>${ligne.date}</td>
            <td>${ligne.heure}</td>
            <td><input type="number" step="0.1" class="temp-input" data-id="${ligne.id}" value="${ligne.temperature || ''}" placeholder="°C" style="width:70px;"></td>
            <td><input type="number" step="0.1" class="pression-input" data-id="${ligne.id}" value="${ligne.pression || ''}" placeholder="bar" style="width:70px;"></td>
            <td><input type="number" step="0.1" class="intensite-input" data-id="${ligne.id}" value="${ligne.intensite || ''}" placeholder="A" style="width:70px;"></td>
            <td><input type="number" step="0.1" class="conso-input" data-id="${ligne.id}" value="${ligne.consommation || ''}" placeholder="kW" style="width:70px;"></td>
            <td><select class="etat-input" data-id="${ligne.id}" style="width:100px;"><option ${ligne.etatCompresseur === 'Normal' ? 'selected' : ''}>Normal</option><option ${ligne.etatCompresseur === 'Anormal' ? 'selected' : ''}>Anormal</option><option ${ligne.etatCompresseur === 'Panne' ? 'selected' : ''}>Panne</option></select></td>
            <td><input type="number" step="0.1" class="tension-input" data-id="${ligne.id}" value="${ligne.tensionBatterie || ''}" placeholder="V" style="width:70px;"></td>
            <td><input type="number" step="0.1" class="prod-input" data-id="${ligne.id}" value="${ligne.productionSolaire || ''}" placeholder="kWh" style="width:70px;"></td>
            <td><input type="number" step="0.1" class="huile-input" data-id="${ligne.id}" value="${ligne.pressionHuile || ''}" placeholder="bar" style="width:70px;"></td>
            <td><input type="number" step="0.1" class="texter-input" data-id="${ligne.id}" value="${ligne.tempExterieure || ''}" placeholder="°C" style="width:70px;"></td>
            <td><input type="text" class="obs-input" data-id="${ligne.id}" value="${ligne.observations || ''}" placeholder="..." style="width:120px;"></td>
            <td><input type="text" class="action-input" data-id="${ligne.id}" value="${ligne.actions || ''}" placeholder="..." style="width:120px;"></td>
            <td><input type="file" class="photo-input" data-id="${ligne.id}" accept="image/*" style="width:80px;"><br>${ligne.photo ? '<img src="'+ligne.photo+'" width="30">' : ''}</td>
        `;
    }
    ajouterEcouteursCalendrier();
}

function ajouterEcouteursCalendrier() {
    document.querySelectorAll('.temp-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'temperature', e.target.value)));
    document.querySelectorAll('.pression-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'pression', e.target.value)));
    document.querySelectorAll('.intensite-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'intensite', e.target.value)));
    document.querySelectorAll('.conso-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'consommation', e.target.value)));
    document.querySelectorAll('.etat-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'etatCompresseur', e.target.value)));
    document.querySelectorAll('.tension-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'tensionBatterie', e.target.value)));
    document.querySelectorAll('.prod-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'productionSolaire', e.target.value)));
    document.querySelectorAll('.huile-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'pressionHuile', e.target.value)));
    document.querySelectorAll('.texter-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'tempExterieure', e.target.value)));
    document.querySelectorAll('.obs-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'observations', e.target.value)));
    document.querySelectorAll('.action-input').forEach(el => el.addEventListener('change', (e) => modifierChampCalendrier(e.target.dataset.id, 'actions', e.target.value)));
    document.querySelectorAll('.photo-input').forEach(el => el.addEventListener('change', (e) => {
        let file = e.target.files[0];
        if (file) {
            let reader = new FileReader();
            reader.onload = function(ev) { modifierChampCalendrier(e.target.dataset.id, 'photo', ev.target.result); };
            reader.readAsDataURL(file);
        }
    }));
}
function modifierChampCalendrier(id, champ, valeur) {
            let storageKey = 'calendrier_' + anneeActuelle + '_' + moisActuel;
            let data = JSON.parse(localStorage.getItem(storageKey) || '[]');
            let index = data.findIndex(d => d.id == id);
            
            if (index !== -1) {
                data[index][champ] = valeur;
                localStorage.setItem(storageKey, JSON.stringify(data));
                mettreAJourGraphique();
                verifierAlerteTemperature(data[index].temperature, data[index].date, data[index].heure);
                
                // ========== AJOUT AUTOMATIQUE À L'HISTORIQUE ==========
                if (champ === 'temperature' && data[index].temperature && data[index].temperature !== '') {
                    // Récupérer le nom du responsable (demande une seule fois)
                    let nomResponsable = getNomResponsable();
                    let etatComp = data[index].etatCompresseur || 'Normal';
                    
                    // Vérifier si ce relevé existe déjà dans l'historique
                    let existeDeja = releves.some(r => r.date === data[index].date + ' (' + data[index].heure + ')');
                    
                    if (!existeDeja) {
                        releves.push({
                            date: data[index].date + ' (' + data[index].heure + ')',
                            temperature: parseFloat(data[index].temperature),
                            nom: nomResponsable,
                            solaire: etatComp
                        });
                        sauvegarder();
                        rafraichir();
                        console.log('✅ Relevé ajouté à l\'historique:', data[index].date, data[index].heure, data[index].temperature);
                    }
                }
                // ========== FIN AJOUT ==========
            }
        }

function sauvegarderCalendrier() {
    // Récupérer toutes les valeurs modifiées via les événements 'change'
    let moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    alert('✅ Calendrier de ' + moisNoms[moisActuel] + ' ' + anneeActuelle + ' sauvegardé');
    initialiserGraphique();
}

function changerMois(delta) {
    let nouveauMois = moisActuel + delta;
    let anneeModifiee = anneeActuelle;

    if (nouveauMois < 0) {
        nouveauMois = 11;
        anneeModifiee--;
    } else if (nouveauMois > 11) {
        nouveauMois = 0;
        anneeModifiee++;
    }

    moisActuel = nouveauMois;
    anneeActuelle = anneeModifiee;

    // Mettre à jour l'affichage du mois
    let moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    let moisAffichage = document.getElementById('moisActuel');
    if (moisAffichage) {
        moisAffichage.innerText = moisNoms[moisActuel] + ' ' + anneeActuelle;
    }

    // Recharger le calendrier
    afficherCalendrier();
    
    // Recharger le graphique
    initialiserGraphique();
    if (chartTempTech) initialiserGraphiqueTechnicien();
    
    // Mettre à jour les statistiques de la page d'accueil
    mettreAJourStatsAccueil();
}
function afficherCalendrierTechnicien() {
    let storageKey = 'calendrier_' + anneeActuelle + '_' + moisActuel;
    let data = JSON.parse(localStorage.getItem(storageKey) || '[]');
    let tbody = document.getElementById('calendrierTechBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (let i = 0; i < data.length; i++) {
        let ligne = data[i];
        let row = tbody.insertRow();
        row.innerHTML = `
            <td>${ligne.date}</td>
            <td>${ligne.heure}</td>
            <td>${ligne.temperature || '-'}°C</td>
            <td>${ligne.etatCompresseur || '-'}</td>
            <td>${ligne.observations || '-'}</td>
        `;
    }
}

function verifierAlerteTemperature(temp, date, heure) {
    let t = parseFloat(temp);
    if (!isNaN(t) && t > 5) {
        let notif = document.getElementById('notificationZone');
        if (notif) {
            notif.style.display = 'block';
            notif.innerHTML = '⚠️ ALERTE : Température ' + t + '°C à ' + date + ' (' + heure + ') - Seuil normal: 0-5°C';
            setTimeout(() => notif.style.display = 'none', 5000);
        }
        if (t > 7) {
            genererMaintenance('URGENT', 'COMPRESSEUR', 'Température critique ' + t + '°C');
        } else if (t > 5) {
            genererMaintenance('PREVENTIF', 'ÉVAPORATEUR', 'Température anormale ' + t + '°C');
        }
    }
}

function genererMaintenance(type, composant, cause) {
    let newId = Date.now();
    taches.push({ id: newId, date: new Date().toLocaleString(), type: type, composant: composant, action: type === 'URGENT' ? 'Intervention immédiate' : 'Maintenance préventive', cause: cause, fini: false });
    sauvegarder();
    rafraichir();
}

function initialiserGraphique() {
    let ctx = document.getElementById('graphiqueTemp');
    if (!ctx) return;
    ctx = ctx.getContext('2d');
    let storageKey = 'calendrier_' + anneeActuelle + '_' + moisActuel;
    let data = JSON.parse(localStorage.getItem(storageKey) || '[]');
    let jours = [];
    let tempsMatin = [];
    let tempsSoir = [];
    for (let i = 0; i < data.length; i++) {
        if (data[i].heure === 'Matin') {
            jours.push(data[i].date);
            tempsMatin.push(data[i].temperature ? parseFloat(data[i].temperature) : null);
            if (i + 1 < data.length && data[i+1].heure === 'Soir') {
                tempsSoir.push(data[i+1].temperature ? parseFloat(data[i+1].temperature) : null);
            } else {
                tempsSoir.push(null);
            }
        }
    }
    if (chartTemp) chartTemp.destroy();
    chartTemp = new Chart(ctx, {
        type: 'line',
        data: {
            labels: jours,
            datasets: [
                { label: 'Matin', data: tempsMatin, borderColor: '#2e7d32', backgroundColor: 'transparent', tension: 0.3 },
                { label: 'Soir', data: tempsSoir, borderColor: '#795548', backgroundColor: 'transparent', tension: 0.3 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: { y: { min: -5, max: 15, title: { display: true, text: 'Température (°C)' } } }
        }
    });
}

function mettreAJourGraphique() {
    if (chartTemp) initialiserGraphique();
    if (chartTempTech) initialiserGraphiqueTechnicien();
}

function initialiserGraphiqueTechnicien() {
    let ctx = document.getElementById('graphiqueTempTech');
    if (!ctx) return;
    ctx = ctx.getContext('2d');
    let storageKey = 'calendrier_' + anneeActuelle + '_' + moisActuel;
    let data = JSON.parse(localStorage.getItem(storageKey) || '[]');
    let jours = [];
    let tempsMatin = [];
    let tempsSoir = [];
    for (let i = 0; i < data.length; i++) {
        if (data[i].heure === 'Matin') {
            jours.push(data[i].date);
            tempsMatin.push(data[i].temperature ? parseFloat(data[i].temperature) : null);
            if (i + 1 < data.length && data[i+1].heure === 'Soir') {
                tempsSoir.push(data[i+1].temperature ? parseFloat(data[i+1].temperature) : null);
            } else {
                tempsSoir.push(null);
            }
        }
    }
    if (chartTempTech) chartTempTech.destroy();
    chartTempTech = new Chart(ctx, {
        type: 'line',
        data: {
            labels: jours,
            datasets: [
                { label: 'Matin', data: tempsMatin, borderColor: '#7b1fa2', backgroundColor: 'transparent', tension: 0.3 },
                { label: 'Soir', data: tempsSoir, borderColor: '#4a148c', backgroundColor: 'transparent', tension: 0.3 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: { y: { min: -5, max: 15 } }
        }
    });
}

async function signalerProbleme() {
    let nom = document.getElementById('signalNom').value;
    let tel = document.getElementById('signalTel').value;
    let composant = document.getElementById('composantProbleme').value;
    let description = document.getElementById('descriptionProbleme').value;
    let bruit = document.getElementById('bruitEntendu').value;
    let urgence = document.getElementById('niveauUrgence').value;
    
    if (!nom || !tel) {
        document.getElementById('messageAlerte').innerHTML = '<div class="alert-red">❌ Veuillez entrer votre nom et téléphone</div>';
        return;
    }
    if (!description) {
        document.getElementById('messageAlerte').innerHTML = '<div class="alert-red">❌ Veuillez décrire le problème</div>';
        return;
    }
    
    let date = new Date().toLocaleString();
    let newId = Date.now();
    alertes.push({ id: newId, date: date, nom: nom, tel: tel, composant: composant, description: description, bruit: bruit, urgence: urgence, traite: false });
    let priorite = (urgence === 'Critique' || urgence === 'Élevée') ? 'URGENT' : 'PREVENTIF';
    taches.push({ id: newId, date: date, type: priorite, composant: composant, action: '🚨 ALERTE: Problème sur ' + composant, cause: description.substring(0,100), fini: false });
    sauvegarder();
    rafraichir();
    let sujet = encodeURIComponent('🚨 ALERTE - Chambre froide - ' + composant);
    let corps = encodeURIComponent('🚨 ALERTE CHAMBRE FROIDE MORTUAIRE\n\n📅 Date : ' + date + '\n👤 Signalé par : ' + nom + '\n📞 Téléphone : ' + tel + '\n\n🔧 COMPOSANT : ' + composant + '\n📝 PROBLÈME : ' + description + '\n🔊 BRUIT : ' + bruit + '\n⚡ URGENCE : ' + urgence + '\n\n📍 Hôpital Sakété-Ifangni, Bénin\n\n🔗 Site : ' + window.location.href);
    window.location.href = 'mailto:hzsakete@gmail.com?subject=' + sujet + '&body=' + corps;
    document.getElementById('descriptionProbleme').value = '';
    document.getElementById('messageAlerte').innerHTML = '<div class="alert-green">✅ Alerte enregistrée. Votre email va s\'ouvrir, cliquez sur Envoyer.</div>';
    setTimeout(() => document.getElementById('messageAlerte').innerHTML = '', 5000);
}

function ajouterMaintenancePlanifiee() {
    let date = document.getElementById('planifDate').value;
    let composant = document.getElementById('planifComposant').value;
    let action = document.getElementById('planifAction').value;
    let technicien = document.getElementById('planifTechnicien').value;
    if (!date || !action) { alert('Veuillez remplir la date et l\'action'); return; }
    maintenancesPlanifiees.push({ id: Date.now(), date: date, composant: composant, action: action, technicien: technicien || 'Non assigné', statut: 'planifiee' });
    sauvegarder();
    alert('✅ Maintenance planifiée');
    document.getElementById('planifDate').value = '';
    document.getElementById('planifAction').value = '';
    document.getElementById('planifTechnicien').value = '';
}

function afficherMaintenancesPlanifiees() {
    let container = document.getElementById('planifList');
    if (!container) return;
    if (maintenancesPlanifiees.length === 0) { container.innerHTML = '<p>Aucune maintenance planifiée</p>'; return; }
    let html = '';
    for (let i = maintenancesPlanifiees.length - 1; i >= 0; i--) {
        let m = maintenancesPlanifiees[i];
        html += '<div class="tache-preventif"><strong>📅 ' + m.date + '</strong><br>🔧 ' + m.composant + '<br>📋 ' + m.action + '<br>👤 ' + m.technicien + '<button class="btn-small" onclick="terminerPlanifiee(' + m.id + ')">✓ Terminer</button></div>';
    }
    container.innerHTML = html;
}

function terminerPlanifiee(id) {
    let index = maintenancesPlanifiees.findIndex(m => m.id === id);
    if (index !== -1) {
        interventions.push({ id: Date.now(), date: new Date().toLocaleString(), composant: maintenancesPlanifiees[index].composant, action: maintenancesPlanifiees[index].action, type: 'Planifiée' });
        maintenancesPlanifiees.splice(index, 1);
        sauvegarder();
        afficherMaintenancesPlanifiees();
        afficherInterventions();
    }
}

function afficherStats() {
    let urgentes = taches.filter(t => t.type === 'URGENT' && !t.fini).length;
    let preventives = taches.filter(t => t.type === 'PREVENTIF' && !t.fini).length;
    document.getElementById('statUrgent').innerText = urgentes;
    document.getElementById('statPreventif').innerText = preventives;
    document.getElementById('statTotal').innerText = taches.length;
    document.getElementById('statReleves').innerText = releves.length;
}

function afficherTaches() {
    let liste = taches.filter(t => !t.fini);
    if (liste.length === 0) { document.getElementById('tachesList').innerHTML = '<p>✅ Aucune maintenance en attente</p>'; return; }
    let html = '';
    for (let i = liste.length - 1; i >= 0; i--) {
        let t = liste[i];
        let classe = t.type === 'URGENT' ? 'tache-urgent' : 'tache-preventif';
        html += '<div class="' + classe + '"><strong>📅 ' + t.date + '</strong><br>🔧 ' + t.composant + '<br>📋 ' + t.action + '<br>🔍 ' + t.cause + '<br><button class="btn-small" onclick="terminerTache(' + t.id + ')">✓ Terminer</button></div>';
    }
    document.getElementById('tachesList').innerHTML = html;
}

function afficherHistorique() {
    if (releves.length === 0) { document.getElementById('historiqueList').innerHTML = '<p>Aucun relevé</p>'; return; }
    let html = '';
    for (let i = releves.length - 1; i >= 0; i--) {
        let r = releves[i];
        let couleur = r.temperature > 7 ? '#c62828' : (r.temperature > 5 ? '#ff9800' : '#2e7d32');
        html += '<div style="padding:10px; border-bottom:1px solid #ddd;"><strong>📅 ' + r.date + '</strong><br>🌡️ <span style="color:' + couleur + '">' + r.temperature + '°C</span><br>👤 ' + r.nom + '<br>☀️ ' + r.solaire + '</div>';
    }
    document.getElementById('historiqueList').innerHTML = html;
}

function terminerTache(id) {
    let t = taches.find(t => t.id === id);
    if (t) { t.fini = true; interventions.push({ id: Date.now(), date: new Date().toLocaleString(), composant: t.composant, action: t.action, type: 'Tâche' }); sauvegarder(); rafraichir(); afficherInterventions(); }
}

function toutTerminer() {
    if (confirm('Terminer toutes les maintenances ?')) {
        taches.forEach(t => { if (!t.fini) { t.fini = true; interventions.push({ id: Date.now(), date: new Date().toLocaleString(), composant: t.composant, action: t.action, type: 'Tâche' }); } });
        sauvegarder(); rafraichir(); afficherInterventions();
    }
}

function exporterCSV() {
    let storageKey = 'calendrier_' + anneeActuelle + '_' + moisActuel;
    let data = JSON.parse(localStorage.getItem(storageKey) || '[]');
    let csv = "Date;Heure;Température;Pression;Intensité;Consommation;État compresseur;Tension batterie;Production solaire;Pression huile;Temp extérieure;Observations;Actions\n";
    for (let d of data) {
        csv += (d.date || '') + ';';
        csv += (d.heure || '') + ';';
        csv += (d.temperature || '') + ';';
        csv += (d.pression || '') + ';';
        csv += (d.intensite || '') + ';';
        csv += (d.consommation || '') + ';';
        csv += (d.etatCompresseur || '') + ';';
        csv += (d.tensionBatterie || '') + ';';
        csv += (d.productionSolaire || '') + ';';
        csv += (d.pressionHuile || '') + ';';
        csv += (d.tempExterieure || '') + ';';
        csv += (d.observations || '') + ';';
        csv += (d.actions || '') + '\n';
    }
    let a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], {type: 'text/csv'}));
    a.download = 'calendrier_' + (moisActuel+1) + '_' + anneeActuelle + '.csv';
    a.click();
}

function exporterCSVHistorique() {
    let csv = "Date,Température,Nom,Solaire\n";
    for (let r of releves) csv += '"' + r.date + '",' + r.temperature + ',"' + r.nom + '","' + r.solaire + '"\n';
    let a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv]));
    a.download = 'historique_' + new Date().toISOString().slice(0,10) + '.csv';
    a.click();
}

function effacerHistorique() {
    if (confirm('Effacer TOUT l\'historique ?')) { taches = []; releves = []; alertes = []; sauvegarder(); rafraichir(); }
}

function afficherPageTechnicien() {
    afficherAlertesTechnicien();
    afficherTachesTechnicien();
    afficherMaintenancesPlanifiees();
    afficherInterventions();
}

function afficherAlertesTechnicien() {
    let alertesNonTraitees = alertes.filter(a => !a.traite);
    if (alertesNonTraitees.length === 0) { document.getElementById('alertesList').innerHTML = '<p>Aucune alerte</p>'; return; }
    let html = '';
    for (let i = alertesNonTraitees.length - 1; i >= 0; i--) {
        let a = alertesNonTraitees[i];
        html += '<div class="tache-urgent"><strong>📅 ' + a.date + '</strong><br>👤 ' + a.nom + ' - 📞 ' + a.tel + '<br>🔧 ' + a.composant + '<br>📝 ' + a.description + '<br>🔊 ' + a.bruit + '<br>⚡ ' + a.urgence + '<button class="btn-small" onclick="contacterMorguier(\'' + a.tel + '\')">📞 Contacter</button><button class="btn-small" onclick="traiterAlerte(' + a.id + ')">✅ Traité</button></div>';
    }
    document.getElementById('alertesList').innerHTML = html;
}

function contacterMorguier(tel) { alert('📞 Contacter le responsable: ' + tel); }

function traiterAlerte(id) {
    let a = alertes.find(a => a.id === id);
    if (a) { a.traite = true; sauvegarder(); afficherPageTechnicien(); rafraichir(); }
}

function afficherTachesTechnicien() {
    let tachesNonFaites = taches.filter(t => !t.fini);
    if (tachesNonFaites.length === 0) { document.getElementById('tachesTechnicienList').innerHTML = '<p>✅ Aucune tâche</p>'; return; }
    let html = '';
    for (let i = tachesNonFaites.length - 1; i >= 0; i--) {
        let t = tachesNonFaites[i];
        html += '<div class="' + (t.type === 'URGENT' ? 'tache-urgent' : 'tache-preventif') + '"><strong>📅 ' + t.date + '</strong><br>🔧 ' + t.composant + '<br>📋 ' + t.action + '<br><button class="btn-small" onclick="terminerTacheTechnicien(' + t.id + ')">✓ Terminer</button></div>';
    }
    document.getElementById('tachesTechnicienList').innerHTML = html;
}

function terminerTacheTechnicien(id) {
    let t = taches.find(t => t.id === id);
    if (t) { t.fini = true; interventions.push({ id: Date.now(), date: new Date().toLocaleString(), composant: t.composant, action: t.action, type: 'Tâche' }); sauvegarder(); afficherPageTechnicien(); rafraichir(); }
}

function afficherInterventions() {
    let interventions = JSON.parse(localStorage.getItem('gmao_interventions') || '[]');
    let container = document.getElementById('interventionsList');
    if (!container) return;
    
    if (interventions.length === 0) {
        container.innerHTML = '<p>Aucune intervention</p>';
        return;
    }
    
    let html = '';
    for (let i = interventions.length - 1; i >= 0; i--) {
        let inter = interventions[i];
        html += `<div style="padding:8px; border-bottom:1px solid #ddd;">
            <strong>📅 ${inter.date}</strong><br>
            🔧 ${inter.composant}<br>
            ✅ ${inter.action}
        </div>`;
    }
    container.innerHTML = html;
}

function supprimerToutesInterventions() {
    if (confirm('⚠️ Êtes-vous sûr de vouloir supprimer TOUTES les interventions ? Cette action est définitive.')) {
        // Vider le tableau des interventions
        interventions = [];
        // Sauvegarder dans localStorage
        localStorage.setItem('gmao_interventions', JSON.stringify(interventions));
        // Rafraîchir l'affichage
        afficherInterventions();
        // Afficher un message de confirmation
        alert('✅ Toutes les interventions ont été supprimées');
        // Recharger la page technicien pour être sûr
        if (typeof afficherPageTechnicien === 'function') {
            afficherPageTechnicien();
        }
    }
}

function toggleChatbot() {
    let b = document.getElementById('chatbotBody');
    if (b) b.style.display = b.style.display === 'none' ? 'flex' : 'none';
}

function envoyerMessageChatbot() {
    let input = document.getElementById('chatInput');
    let message = input.value.trim();
    if (!message) return;
    let chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    chatMessages.innerHTML += '<div class="user-message">' + message + '</div>';
    setTimeout(() => repondreChatbot(message), 500);
    input.value = '';
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function repondreChatbot(message) {
    let msg = message.toLowerCase();
    let reponse = "🤖 Je suis l'assistant technique. Veuillez préciser votre question sur la maintenance, les pannes ou les réparations.";

    let sujets = {
        'compresseur ne démarre pas|compresseur ne tourne pas': "🔧 Vérifiez le condensateur, le relais, la pression gaz et l'alimentation électrique.",
        'compresseur bruit|bruit compresseur': "🔊 Bruit de claquement = coup sec, bruit de grattement = pièce usée, bruit sourd = choc interne.",
        'compresseur chauffe|compresseur surchauffe': "🌡️ Nettoyez le condenseur. Vérifiez la ventilation. Contrôlez la charge de gaz.",
        'compresseur copeland': "🔧 Compresseur à piston ou scroll. Vérifiez l'huile, la température, les vibrations.",
        'évaporateur givre|évaporateur gel': "❄️ Dégivrez manuellement. Vérifiez la sonde de dégivrage. Contrôlez le cycle.",
        'évaporateur nettoyage': "🧹 Utilisez une brosse douce et de l'eau savonneuse. Ne pas utiliser d'eau sous pression.",
        'condenseur encrassé|condenseur sale': "🧽 Nettoyez les ailettes avec une brosse et de l'air comprimé. Vérifiez le ventilateur.",
        'condenseur surchauffe': "🌡️ Manque de ventilation, ailettes sales, ventilateur défectueux.",
        'gaz r410a|pression gaz': "💨 Pression normale : 8-10 bar au repos, 15-20 bar en fonctionnement.",
        'fuite gaz|gaz fuite': "🔍 Utilisez un détecteur de fuite ou de l'eau savonneuse. Une fuite crée des bulles.",
        'recharge gaz': "⚠️ Ne rechargez qu'après avoir réparé la fuite. Portez des gants et lunettes.",
        'ventilateur ne tourne pas': "🔌 Vérifiez l'alimentation, le condensateur, le moteur. Testez la continuité.",
        'ventilateur bruit': "🔊 Grincement = roulement usé. Claquement = pale cassée ou débris.",
        'thermostat défectueux|thermostat hs': "🌡️ Testez la sonde. Vérifiez le réglage. Remplacez si la température ne correspond pas.",
        'sonde température hs|sonde hs': "📊 Mesurez la résistance. Comparez avec une sonde neuve. Écart >10% = à remplacer.",
        'détendeur bloqué': "❄️ Différence de température entrée/sortie. Si glacé = bloqué, si chaud = ouvert.",
        'filtre déshydrateur': "🧹 Différence >2°C = obstrué. Remplacez à chaque intervention sur le circuit.",
        'code erreur onduleur|onduleur erreur': "⚠️ Notez le code. Consultez la notice. Redémarrez. Si persiste, contactez SAV.",
        'onduleur ne s allume pas|onduleur mort': "🔌 Vérifiez les fusibles, la batterie, les connexions. Testez l'entrée DC.",
        'onduleur surchauffe': "🌡️ Nettoyez les ventilateurs. Vérifiez la ventilation ambiante. Réduisez la charge.",
        'mppt erreur|mppt defaut': "⚡ Vérifiez la tension panneaux, les connexions. Un MPPT défectueux n'optimise pas la charge.",
        'regulateur mppt': "📊 Contrôlez la tension batterie et panneaux. Les paramètres doivent correspondre.",
        'batterie 48v': "🔋 Tension normale : 46V à 54V. Charge complète ≈ 54V. Déchargée ≈ 44V.",
        'tension batterie faible': "⚠️ Rechargez immédiatement. Une décharge profonde détruit la batterie.",
        'test batterie': "🔋 Utilisez un multimètre. Testez à vide et en charge. Écart >10% = usée.",
        'remplacer batterie': "🔧 Coupez l'alimentation. Débranchez les câbles (moins en premier). Respectez la polarité.",
        'panneau solaire cassé|panneau cassé': "⚠️ Coupez l'alimentation. Remplacez le panneau. Risque d'arc électrique.",
        'panneau solaire propre|nettoyer panneau': "🧽 Nettoyez avec eau et éponge douce. Ne marchez pas sur les panneaux.",
        'panneau solaire ombrage|ombre panneau': "🌳 Une cellule ombragée réduit la production de tout le panneau. Coupez les branches.",
        'production solaire faible|panneau produit peu': "📉 Vérifiez saleté, ombrage, orientation, connexions.",
        'câblage dc oxydé|borne oxydée': "🧹 Nettoyez les bornes avec une brosse métallique. Appliquez de la vaseline technique.",
        'fusible fondu': "⚠️ Court-circuit ou surcharge. Vérifiez le circuit avant de remplacer.",
        'disjoncteur saute': "⚠️ Surcharge ou court-circuit. Recherchez le défaut avant de réarmer.",
        'mise à la terre|terre electrique': "⛓️ Vérifiez la continuité. Une mauvaise terre peut endommager les équipements.",
        'parafoudre': "⚡ Contrôlez le voyant. Remplacez si usé. Protège contre la foudre.",
        'gradateur panneaux': "📉 Perte de puissance due à l'âge ou défaut. Testez chaque panneau individuellement.",
        'micro onduleur': "🔧 Testez la sortie AC. Si panne, remplacez-le. Plus simple que l'onduleur central.",
        'diodes panneaux|diode panneau': "🔧 Testez avec un multimètre. Une diode HS court-circuite le panneau.",
        'test panneau solaire': "📊 Mesurez le courant de court-circuit et la tension à vide. Comparez aux specs.",
        'outils necessaires|outillage': "🧰 Multimètre, pince ampèremétrique, manomètre, tournevis isolés, gants.",
        'securite intervention|securite': "⚠️ Coupez l'alimentation. Vérifiez l'absence de tension. Portez des EPI.",
        'mise en service': "✅ Vérifiez toutes les connexions. Testez en progression : panneaux, batterie, onduleur.",
        'maintenance preventive': "📅 Nettoyez les filtres, vérifiez les connexions, contrôlez les tensions chaque mois.",
        'maintenance corrective': "🔧 Intervenez rapidement. Une panne non traitée peut aggraver les dégâts.",
        'log de maintenance|historique intervention': "📝 Notez chaque intervention : date, panne, action, pièces changées.",
        'garantie equipement': "📄 Conservez les factures. La garantie constructeur est souvent de 2 à 5 ans.",
        'sav constructeur': "📞 Contactez le SAV avec la référence et le numéro de série de l'équipement.",
        'formation technique': "📚 Suivez des formations sur le R404A, les onduleurs solaires.",
        'documentation technique|notice': "📄 Conservez les notices techniques à portée de main. Numérisez-les."
    };

    for (let [cles, rep] of Object.entries(sujets)) {
        if (cles.split('|').some(mot => msg.includes(mot))) {
            reponse = rep;
            break;
        }
    }

    let chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.innerHTML += `<div class="bot-message">${reponse}</div>`;
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function rafraichir() {
    afficherStats();
    afficherTaches();
    afficherHistorique();
    if (document.getElementById('pageResponsable').style.display !== 'none') afficherCalendrier();
}

function verifierConnexionExistante() {
    let role = localStorage.getItem('gmao_role');
    
    if (role === 'responsable') {
        document.getElementById('pageAccueil').style.display = 'none';
        document.getElementById('pageConnexion').style.display = 'none';
        document.getElementById('pageResponsable').style.display = 'block';
        chargerDonnees();
        afficherCalendrier();
        rafraichir();
        initialiserGraphique();
        mettreAJourStatsAccueil();  // Met à jour les 4 cartes
    } 
    else if (role === 'technicien') {
        document.getElementById('pageAccueil').style.display = 'none';
        document.getElementById('pageConnexionTechnicien').style.display = 'none';
        document.getElementById('pageTechnicien').style.display = 'block';
        chargerDonnees();
        afficherCalendrierTechnicien();
        afficherPageTechnicien();
        initialiserGraphiqueTechnicien();
    }
}
// ========== GESTION DU NOM DU RESPONSABLE ==========
function getNomResponsable() {
    let nom = localStorage.getItem('nom_responsable');
    if (!nom) {
        nom = prompt("📝 Veuillez entrer votre nom (responsable morgue) :", "Jean KOUASSI");
        if (nom && nom.trim() !== '') {
            localStorage.setItem('nom_responsable', nom.trim());
            return nom.trim();
        } else {
            return "Responsable morgue";
        }
    }
    return nom;
}

function modifierNomResponsable() {
    let nouveauNom = prompt("📝 Modifier votre nom :", localStorage.getItem('nom_responsable') || "Responsable morgue");
    if (nouveauNom && nouveauNom.trim() !== '') {
        localStorage.setItem('nom_responsable', nouveauNom.trim());
        alert('✅ Nom mis à jour : ' + nouveauNom);
        rafraichir();
    }
}
verifierConnexionExistante();