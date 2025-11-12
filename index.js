import express from 'express';
import {openDb} from "./db.js";

const PORT = 3000;
const app = express();
app.use(express.json());


//Initialiser la base de données et créer les tables
app.get("/init", async (req, res) => {
  const db = await openDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS utilisateurs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT,
      email TEXT UNIQUE,
      motdepasse TEXT
    )
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS recettes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titre TEXT,
      description TEXT,
      temps_preparation INTEGER,
      difficulte INTEGER,
      budget INTEGER
    )
  `);

  res.send('base de données et tables crées');
});

//Ajouter une nouvelle recette
app.post("/recettes", async (req, res) => {
  const { 
    titre, 
    description,
    temps_preparation, 
    difficulte,
    budget
  } = req.body;
  const db = await openDb();

  // Insérer la nouvelle recette dans la base de données
  const result = await db.run(
    `INSERT INTO recettes (titre, description, temps_preparation, difficulte, budget) 
     VALUES (?, ?, ?, ?, ?)`,
    [titre, description, temps_preparation, difficulte, budget]
  );

  res.json({ id: result.lastID, message: 'Recette ajoutée avec succès' });
});

//Lire toutes les recettes
app.get("/recettes", async (req, res) => {
  const db = await openDb();
  const recettes = await db.all("SELECT * FROM recettes");
  res.json(recettes);
});

//Lire une recette par ID
app.get("/recettes/:id", async (req, res) => {
  const { id } = req.params;
  const db = await openDb();
  const recette = await db.get("SELECT * FROM recettes WHERE id = ?", [id]);
  res.json(recette);
});

//Mettre à jour une recette par ID
app.put("/recettes/:id", async (req, res) => {
  const { id } = req.params;
  const { 
    titre, 
    description,
    temps_preparation, 
    difficulte,
    budget
  } = req.body;
  const db = await openDb();

  await db.run(
    `UPDATE recettes 
     SET titre = ?, description = ?, temps_preparation = ?, difficulte = ?, budget = ? 
     WHERE id = ?`,
    [titre, description, temps_preparation, difficulte, budget, id]
  );

  res.json({ message: 'Recette mise à jour avec succès' });
});

//Supprimer une recette par ID
app.delete("/recettes/:id", async (req, res) => {
  const { id } = req.params;
  const db = await openDb();

  await db.run("DELETE FROM recettes WHERE id = ?", [id]);

  res.json({ message: 'Recette supprimée avec succès' });
});

//Démarrer le serveur
  app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

