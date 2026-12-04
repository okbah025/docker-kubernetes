
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Fichier dans lequel les textes seront stockés
const fichier = path.join(__dirname, "messages.txt");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Page principale
app.get("/", (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Mon espace</title>

        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: Arial, sans-serif;
            }

            body {
                min-height: 100vh;
                background: linear-gradient(135deg, #090e1c, #172554);
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
                color: white;
            }

            .container {
                width: 100%;
                max-width: 550px;
                padding: 35px;
                background: rgba(255,255,255,0.07);
                border: 1px solid rgba(255,255,255,0.12);
                border-radius: 20px;
                box-shadow: 0 15px 50px rgba(0,0,0,0.4);
            }

            h1 {
                text-align: center;
                margin-bottom: 12px;
            }

            .subtitle {
                text-align: center;
                color: #94a3b8;
                margin-bottom: 30px;
            }

            textarea {
                width: 100%;
                height: 140px;
                padding: 15px;
                border-radius: 12px;
                border: 1px solid #334155;
                background: #111c33;
                color: white;
                font-size: 16px;
                outline: none;
                resize: vertical;
            }

            textarea:focus {
                border-color: #8b5cf6;
            }

            button {
                width: 100%;
                padding: 15px;
                margin-top: 15px;
                background: linear-gradient(90deg, #6366f1, #8b5cf6);
                border: none;
                border-radius: 12px;
                color: white;
                font-size: 16px;
                font-weight: bold;
                cursor: pointer;
                transition: 0.3s;
            }

            button:hover {
                transform: translateY(-3px);
            }

            .result {
                margin-top: 25px;
                padding: 20px;
                background: #111c33;
                border-radius: 12px;
                border-left: 4px solid #8b5cf6;
            }

            #status {
                margin-top: 15px;
                text-align: center;
                color: #a78bfa;
            }

            .footer {
                text-align: center;
                margin-top: 25px;
                color: #64748b;
                font-size: 12px;
            }
        </style>
    </head>

    <body>
        <div class="container">

            <h1>✨ Mon espace</h1>
            <p class="subtitle">Enregistre tes messages sur le serveur</p>

            <textarea id="input"
                placeholder="Écris ton texte ici..."></textarea>

            <button onclick="enregistrer()">
                💾 Enregistrer mon texte
            </button>

            <div class="result">
                <h3>📁 Stockage</h3>
                <p>Ton texte sera enregistré dans messages.txt.</p>
            </div>

            <p id="status"></p>

            <p class="footer">Powered by Node.js</p>
        </div>

        <script>
            async function enregistrer() {
                const texte = document.getElementById("input").value;
                const status = document.getElementById("status");

                if (!texte.trim()) {
                    status.textContent = "⚠️ Écris quelque chose !";
                    return;
                }

                try {
                    const reponse = await fetch("/enregistrer", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ texte })
                    });

                    const resultat = await reponse.json();

                    if (!reponse.ok) {
                        throw new Error(resultat.message);
                    }

                    status.textContent = "✅ Texte enregistré avec succès !";
                    document.getElementById("input").value = "";

                } catch (erreur) {
                    status.textContent = "❌ Erreur lors de l'enregistrement.";
                    console.error(erreur);
                }
            }
        </script>

    </body>
    </html>
    `);
});

// Route qui enregistre le texte
app.post("/enregistrer", (req, res) => {
    const texte = req.body.texte;

    if (typeof texte !== "string" || !texte.trim()) {
        return res.status(400).json({
            message: "Texte invalide"
        });
    }

    const contenu = `[${new Date().toLocaleString("fr-FR")}]\n${texte}\n\n`;

    fs.appendFile(fichier, contenu, "utf8", (erreur) => {
        if (erreur) {
            console.error(erreur);

            return res.status(500).json({
                message: "Impossible d'enregistrer le texte"
            });
        }

        res.json({
            message: "Texte enregistré !"
        });
    });
});


// Page pour consulter tous les messages
app.get("/messages", (req, res) => {

    fs.readFile(fichier, "utf8", (erreur, contenu) => {

        if (erreur && erreur.code !== "ENOENT") {
            return res.status(500).send("Erreur de lecture du fichier.");
        }

        const texte = contenu || "";

        // Séparation des messages
        const messages = texte
            .split(/\n\n+/)
            .filter(message => message.trim());

        const cartes = messages.map((message, index) => `
            <div class="message">
                <div class="numero">MESSAGE #${index + 1}</div>
                <p>${echapperHTML(message)}</p>
            </div>
        `).join("");

        res.send(`
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">

            <title>Mes messages</title>

            <style>
                * {
                    box-sizing: border-box;
                    margin: 0;
                    padding: 0;
                    font-family: Arial, sans-serif;
                }

                body {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #090e1c, #172554);
                    color: white;
                    padding: 40px 20px;
                }

                .container {
                    max-width: 750px;
                    margin: auto;
                }

                h1 {
                    text-align: center;
                    font-size: 32px;
                    margin-bottom: 10px;
                }

                .subtitle {
                    text-align: center;
                    color: #94a3b8;
                    margin-bottom: 30px;
                }

                .top {
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                    margin-bottom: 25px;
                }

                a, button {
                    padding: 12px 18px;
                    border: none;
                    border-radius: 10px;
                    background: #6366f1;
                    color: white;
                    text-decoration: none;
                    cursor: pointer;
                    font-size: 14px;
                }

                a:hover, button:hover {
                    background: #8b5cf6;
                }

                .message {
                    background: rgba(255,255,255,0.07);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-left: 4px solid #8b5cf6;
                    padding: 22px;
                    margin-bottom: 15px;
                    border-radius: 12px;
                    overflow-wrap: anywhere;
                }

                .numero {
                    color: #a78bfa;
                    font-size: 12px;
                    font-weight: bold;
                    margin-bottom: 12px;
                }

                .message p {
                    white-space: pre-wrap;
                    line-height: 1.6;
                    color: #e2e8f0;
                }

                .empty {
                    text-align: center;
                    padding: 50px 20px;
                    background: rgba(255,255,255,0.06);
                    border-radius: 15px;
                    color: #94a3b8;
                }

                @media(max-width: 500px) {
                    .top {
                        flex-direction: column;
                    }

                    .top a, .top button {
                        text-align: center;
                    }
                }
            </style>
        </head>

        <body>
            <div class="container">

                <h1>📁 Mes messages</h1>
                <p class="subtitle">Tous les textes enregistrés sur le serveur</p>

                <div class="top">
                    <a href="/">← Retour à l'accueil</a>
                    <button onclick="location.reload()">↻ Actualiser</button>
                </div>

                ${messages.length > 0
                    ? cartes
                    : '<div class="empty">📭 Aucun message enregistré pour le moment.</div>'
                }

            </div>
        </body>
        </html>
        `);
    });
});

// Protection contre l'injection HTML
function echapperHTML(texte) {
    return texte.replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}


// Lancement du serveur
app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
