
import { useState } from "react";
import "./App.css";

const API = "http://back:3000/api";

function App() {
    const [page, setPage] = useState("inscription");

    // Inscription
    const [nom, setNom] = useState("");
    const [prenom, setPrenom] = useState("");
    const [etudiant, setEtudiant] = useState(false);
    const [message, setMessage] = useState("");

    // Recherche
    const [search, setSearch] = useState("");
    const [personnes, setPersonnes] = useState([]);
    const [loading, setLoading] = useState(false);

    async function inscrire(e) {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(`${API}/personnes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nom,
                    prenom,
                    etudiant
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setMessage("Inscription réussie !");
            setNom("");
            setPrenom("");
            setEtudiant(false);

        } catch (error) {
            setMessage(error.message);
        }
    }

    async function rechercher(e) {
        e.preventDefault();

        if (!search.trim()) return;

        setLoading(true);
        setPersonnes([]);
        setMessage("");

        try {
            const response = await fetch(
                `${API}/personnes?search=${encodeURIComponent(search)}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setPersonnes(data);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container">

            <h1>Gestion des personnes</h1>

            <nav>
                <button
                    className={page === "inscription" ? "active" : ""}
                    onClick={() => {
                        setPage("inscription");
                        setMessage("");
                    }}
                >
                    Inscription
                </button>

                <button
                    className={page === "recherche" ? "active" : ""}
                    onClick={() => {
                        setPage("recherche");
                        setMessage("");
                    }}
                >
                    Recherche
                </button>
            </nav>

            {message && <p className="message">{message}</p>}

            {page === "inscription" && (
                <form onSubmit={inscrire} className="card">

                    <h2>Inscrire une personne</h2>

                    <label>Nom</label>
                    <input
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        required
                        placeholder="Nom"
                    />

                    <label>Prénom</label>
                    <input
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                        required
                        placeholder="Prénom"
                    />

                    <label>Est étudiant ?</label>
                    <select
                        value={String(etudiant)}
                        onChange={(e) =>
                            setEtudiant(e.target.value === "true")
                        }
                    >
                        <option value="true">Oui</option>
                        <option value="false">Non</option>
                    </select>

                    <button type="submit">
                        Enregistrer
                    </button>

                </form>
            )}

            {page === "recherche" && (
                <div className="card">

                    <h2>Rechercher une personne</h2>

                    <form onSubmit={rechercher}>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Nom ou prénom..."
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Recherche..." : "Rechercher"}
                        </button>
                    </form>

                    <div className="results">

                        {personnes.length === 0 && !loading && (
                            <p>Aucun résultat à afficher.</p>
                        )}

                        {personnes.map((personne) => (
                            <div key={personne.id} className="person">

                                <h3>
                                    {personne.prenom} {personne.nom}
                                </h3>

                                <span className={
                                    personne.etudiant ? "yes" : "no"
                                }>
                                    {personne.etudiant
                                        ? "Étudiant"
                                        : "Non étudiant"}
                                </span>

                            </div>
                        ))}

                    </div>
                </div>
            )}

        </div>
    );
}

export default App;
