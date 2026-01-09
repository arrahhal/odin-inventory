#! /usr/bin/env node

require("dotenv").config();

const { Client } = require("pg");

const createTables = async (client) => {
  await client.query(`
    create table if not exists games (
      id serial primary key,
      name varchar(50) not null,
      description text not null,
      price numeric default 0,
      image_url text
    );
    
    create table if not exists genres (
      id serial primary key,
      name varchar(50) unique not null,
      description text
    );

    create table if not exists developers (
      id serial primary key,
      name varchar(50) not null,
      email TEXT NOT NULL,
      bio text,
      CONSTRAINT email_valid CHECK (
        email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
      )
    );

    create table if not exists games_genres (
      game_id int not null,
      genre_id int not null,
      primary key (game_id, genre_id),
      constraint fk_game foreign key (game_id) references games(id),
      constraint fk_genre foreign key (genre_id) references genres(id)
    );

    create table if not exists games_developers (
      game_id int references games(id),
      developer_id int references developers(id),
      primary key (game_id, developer_id),
      constraint fk_game foreign key (game_id) references games(id),
      constraint fk_developer foreign key (developer_id) references developers(id)
    );
`);

  console.log("initialized tables successfuly");
};

const seedData = async (client) => {
  const genres = [
    "Action",
    "Adventure",
    "RPG",
    "Shooter",
    "Strategy",
    "Puzzle",
    "Simulation",
    "Sports",
    "Racing",
    "Horror",
  ];

  for (const g of genres) {
    await client.query(
      `INSERT INTO genres (name, description) 
       VALUES ($1, $2)
       ON CONFLICT (name) DO NOTHING`,
      [g, `${g} games description`],
    );
  }

  const developers = ["Epic Games", "Ubisoft", "EA", "Bethesda", "Valve"];

  for (const d of developers) {
    const email = `${d.replace(" ", "").toLowerCase()}mail@example.com`;
    await client.query(
      `INSERT INTO developers (name, bio, email)
       VALUES ($1, $2, $3)`,
      [d, `${d} is a game developer.`, email],
    );
  }

  for (let i = 1; i <= 20; i++) {
    const gameName = `Game ${i}`;
    const price = Math.floor(Math.random() * 60) + 10;
    const description = `Description for ${gameName}`;
    const image_url = `https://picsum.photos/200/300?random=${i}`;

    await client.query(
      `INSERT INTO games (name, description, price, image_url)
       VALUES ($1, $2, $3, $4)`,
      [gameName, description, price, image_url],
    );
  }

  const { rows: gameRows } = await client.query(`SELECT id FROM games`);
  const { rows: genreRows } = await client.query(`SELECT id FROM genres`);
  const { rows: devRows } = await client.query(`SELECT id FROM developers`);

  for (const game of gameRows) {
    const shuffledGenres = genreRows.sort(() => 0.5 - Math.random());
    const selectedGenres = shuffledGenres.slice(
      0,
      Math.floor(Math.random() * 3) + 1,
    );
    for (const genre of selectedGenres) {
      await client.query(
        `INSERT INTO games_genres (game_id, genre_id)
         VALUES ($1, $2)`,
        [game.id, genre.id],
      );
    }

    const shuffledDevs = devRows.sort(() => 0.5 - Math.random());
    const selectedDevs = shuffledDevs.slice(
      0,
      Math.floor(Math.random() * 2) + 1,
    );
    for (const dev of selectedDevs) {
      await client.query(
        `INSERT INTO games_developers (game_id, developer_id)
         VALUES ($1, $2)`,
        [game.id, dev.id],
      );
    }
  }

  console.log("seeded mock data successfully!");
};

async function main() {
  let conStr = process.env.DATABASE_URL || process.argv[2];

  if (!conStr) {
    throw Error("Error during database setup: connection string not defined");
  }

  const client = new Client({
    connectionString: conStr,
  });

  try {
    await client.connect();
    await createTables(client);
    await seedData(client);
  } catch (err) {
    console.log(`Error during database setup: ${err.message}`);
    throw err;
  } finally {
    await client.end();
  }
}

main();
