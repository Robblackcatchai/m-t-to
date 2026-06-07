// ============================================
// MÉTÉO DE GATINEAU - Version complète
// ============================================

// Coordonnées exactes de Gatineau (Québec)
const VILLE = {
    nom: "Gatineau",
    latitude: 45.4765,
    longitude: -75.7009
};

// URL de l'API Open-Meteo
const API_URL = `https://api.open-meteo.com/v1/forecast?latitude=${VILLE.latitude}&longitude=${VILLE.longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,apparent_temperature&timezone=America/Toronto`;

// Dictionnaire des icônes en fonction de la température
function getIcone(temperature) {
    if (temperature < -15) return "🥶";
    if (temperature < -5) return "❄️";
    if (temperature < 0) return "☃️";
    if (temperature < 5) return "☁️";
    if (temperature < 10) return "🌧️";
    if (temperature < 15) return "🌥️";
    if (temperature < 20) return "🌤️";
    if (temperature < 25) return "⛅";
    if (temperature < 30) return "☀️";
    if (temperature < 35) return "🔥";
    return "🌡️";
}

// Formater la date
function formaterDate() {
    const aujourdhui = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return aujourdhui.toLocaleDateString('fr-CA', options);
}

// Formater l'heure
function formaterHeure() {
    const maintenant = new Date();
    return maintenant.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// Afficher l'heure de mise à jour
function afficherHorodatage() {
    const timestampDiv = document.getElementById('timestamp');
    if (timestampDiv) {
        timestampDiv.textContent = `Dernière mise à jour : ${formaterHeure()}`;
    }
}

// Ajouter une animation de mise à jour
function animerMiseAJour() {
    const carte = document.querySelector('.carte-meteo');
    if (carte) {
        carte.classList.add('mise-a-jour');
        setTimeout(() => carte.classList.remove('mise-a-jour'), 500);
    }
}

// Fonction principale pour récupérer la météo
async function getMeteo() {
    console.log("🌤️ Récupération de la météo de Gatineau...");
    
    // Récupération des éléments HTML
    const temperatureDiv = document.getElementById('temperature');
    const iconeDiv = document.getElementById('icone-meteo');
    const ventSpan = document.getElementById('vent');
    const humiditeSpan = document.getElementById('humidite');
    const ressentiSpan = document.getElementById('ressenti');
    const dateDiv = document.getElementById('date');
    
    // Vérification que tous les éléments existent
    if (!temperatureDiv || !iconeDiv || !ventSpan || !humiditeSpan || !ressentiSpan) {
        console.error("❌ Un ou plusieurs éléments HTML sont manquants !");
        return;
    }
    
    // Afficher la date
    if (dateDiv) {
        dateDiv.textContent = formaterDate();
    }
    
    // État de chargement
    temperatureDiv.textContent = "---°C";
    temperatureDiv.classList.add('chargement');
    ventSpan.textContent = "-- km/h";
    humiditeSpan.textContent = "--%";
    ressentiSpan.textContent = "--°C";
    
    try {
        // Vérification de la connexion internet
        if (!navigator.onLine) {
            throw new Error("Pas de connexion internet");
        }
        
        // Appel à l'API avec timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        
        const reponse = await fetch(API_URL, { signal: controller.signal });
        clearTimeout(timeoutId);
        
        // Vérification de la réponse
        if (!reponse.ok) {
            throw new Error(`Erreur HTTP : ${reponse.status}`);
        }
        
        // Conversion des données
        const donnees = await reponse.json();
        
        // Extraction des données météo
        const temperature = Math.round(donnees.current.temperature_2m);
        const vent = Math.round(donnees.current.wind_speed_10m);
        const humidite = donnees.current.relative_humidity_2m;
        const ressenti = Math.round(donnees.current.apparent_temperature);
        
        // Mise à jour de l'affichage
        temperatureDiv.textContent = `${temperature}°C`;
        temperatureDiv.classList.remove('chargement');
        
        iconeDiv.textContent = getIcone(temperature);
        ventSpan.textContent = `${vent} km/h`;
        humiditeSpan.textContent = `${humidite}%`;
        ressentiSpan.textContent = `${ressenti}°C`;
        
        // Affichage de l'horodatage
        afficherHorodatage();
        
        // Animation
        animerMiseAJour();
        
        // Log dans la console
        console.log(`✅ Météo mise à jour : ${temperature}°C, Ressenti : ${ressenti}°C, Vent : ${vent} km/h, Humidité : ${humidite}%`);
        
    } catch (erreur) {
        console.error("❌ Erreur météo :", erreur);
        
        // Affichage des messages d'erreur
        let message = "❌ Erreur";
        if (erreur.name === 'AbortError') {
            message = "⏱️ Délai dépassé";
        } else if (erreur.message === "Pas de connexion internet") {
            message = "📡 Pas d'internet";
        }
        
        temperatureDiv.textContent = message;
        temperatureDiv.classList.remove('chargement');
        iconeDiv.textContent = "⚠️";
        ventSpan.textContent = "-- km/h";
        humiditeSpan.textContent = "--%";
        ressentiSpan.textContent = "--°C";
        
        const timestampDiv = document.getElementById('timestamp');
        if (timestampDiv) {
            timestampDiv.textContent = "Erreur - Vérifiez votre connexion";
        }
    }
}

// Initialisation et rafraîchissement
document.addEventListener('DOMContentLoaded', () => {
    console.log("📱 Application météo démarrée");
    
    // Chargement initial
    getMeteo();
    
    // Rafraîchissement automatique toutes les 10 minutes
    setInterval(getMeteo, 600000);
    
    // Rafraîchir quand l'onglet redevient actif
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            console.log("👁️ Onglet visible - mise à jour");
            getMeteo();
        }
    });
});