

const express = require("express");
const cors = require("cors");

const prisma = require("./lib/prisma/prismaClient");


require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// INSCRIPTION
app.post("/api/personnes", async (req, res) => {
    try {
        const { nom, prenom, etudiant } = req.body;

        if (
            typeof nom !== "string" ||
            typeof prenom !== "string" ||
            typeof etudiant !== "boolean" ||
            !nom.trim() ||
            !prenom.trim()
        ) {
            return res.status(400).json({
                error: "Nom, prénom et statut étudiant obligatoires."
            });
        }

        const personne = await prisma.person.create({
            data: {
                nom: nom.trim(),
                prenom: prenom.trim(),
                etudiant
            }
        });

        res.status(201).json(personne);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Erreur lors de l'inscription."
        });
    }
});

// RECHERCHE
app.get("/api/personnes", async (req, res) => {
    try {
        const search = req.query.search?.trim();

        if (!search) {
            return res.status(400).json({
                error: "Veuillez saisir un nom ou un prénom."
            });
        }

        const personnes = await prisma.person.findMany({
            where: {
                OR: [
                    {
                        nom: {
                            contains: search,
                            mode: "insensitive"
                        }
                    },
                    {
                        prenom: {
                            contains: search,
                            mode: "insensitive"
                        }
                    }
                ]
            },
            orderBy: {
                nom: "asc"
            }
        });

        res.json(personnes);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Erreur lors de la recherche."
        });
    }
});

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Backend lancé sur le port ${PORT}`);
});

// Fermeture propre de Prisma
async function shutdown() {
    await prisma.$disconnect();
    server.close();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
