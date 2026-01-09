const db = require("./index.js");

async function getGameById(id) {
  try {
    const { rows: games } = await db.query(
      `
    select * from games
    where id = $1
    `,
      [id],
    );

    const { rows: developers } = await db.query(
      `
    select d.name from games g
    inner join games_developers gd
    on g.id = gd.game_id
    inner join developers d
    on gd.developer_id = d.id
    where g.id = $1
      `,
      [id],
    );

    const { rows: genres } = await db.query(
      `
      select g.name from genres g
      inner join games_genres gg
      on g.id = gg.genre_id
      where gg.game_id = $1;
	`,
      [id],
    );

    games[0].developers = developers;
    games[0].genres = genres;

    return games[0];
  } catch (err) {
    throw err;
  }
}

async function getAllGames() {
  try {
    const { rows } = await db.query(`
      select * from games
      `);

    for (const game of rows) {
      const { rows } = await db.query(
        `
      select genres.name from genres g
      inner join games_genres gg
      on g.id = gg.genre_id
      inner join genres
      on genres.id = gg.genre_id
      where gg.game_id = $1;
	`,
        [game.id],
      );
      const genres = [...rows];
      game.genres = genres;
    }

    return rows;
  } catch (err) {
    throw err;
  }
}

async function addGame({
  name,
  developerIds,
  genreIds,
  image_url,
  description,
  price,
}) {
  let client;
  try {
    client = await db.connect();
    await client.query("BEGIN");

    const { rows } = await client.query(
      `
    insert into games(name, description, price, image_url)
    values ($1, $2, $3, $4)
    returning id
    `,
      [name, description, price, image_url],
    );

    const gameId = rows[0].id;

    for (const d of developerIds) {
      await client.query(
        `
	insert into games_developers (game_id, developer_id)
	values ($1, $2)
	`,
        [gameId, d],
      );
    }

    for (const g of genreIds) {
      await client.query(
        `
	insert into games_genres(game_id, genre_id)
	values($1, $2)
	`,
        [gameId, g],
      );
    }

    await client.query("commit");
    return gameId;
  } catch (err) {
    if (client) {
      await client.query("rollback");
    }
    throw err;
  } finally {
    if (client) client.release();
  }
}

async function deleteGameById(id) {
  try {
    await db.query(
      `
    delete from games_genres
    where game_id = $1
      `,
      [id],
    );

    await db.query(
      `
    delete from games_developers
    where game_id = $1
      `,
      [id],
    );

    await db.query(
      `
    delete from games
    where id = $1
    `,
      [id],
    );
  } catch (err) {
    throw err;
  }
}

async function getAllDeveopers() {
  try {
    const { rows } = await db.query(`
    select * from developers
    `);
    return rows;
  } catch (err) {
    throw err;
  }
}

async function getAllGenres() {
  try {
    const { rows } = await db.query(`
    select * from genres
    `);
    return rows;
  } catch (err) {
    throw err;
  }
}

async function getGenreGames(genreId) {
  try {
    const { rows } = await db.query(
      `
    select distinct g.* from games as g
    inner join games_genres as gg
    on g.id = gg.game_id
    where gg.genre_id = $1
      `,
      [genreId],
    );

    for (const game of rows) {
      const { rows } = await db.query(
        `
      select g.name from genres g
      inner join games_genres gg
      on g.id = gg.genre_id
      where gg.game_id = $1;
	`,
        [game.id],
      );
      game.genres = rows;
    }

    return rows;
  } catch (err) {
    throw err;
  }
}

async function getGenreById(id) {
  try {
    const { rows } = await db.query(
      `
  select * from genres
  where id = $1
    `,
      [id],
    );
    return rows[0];
  } catch (err) {
    throw err;
  }
}

module.exports = {
  getGameById,
  getGenreById,
  getGenreGames,
  getAllGames,
  getAllDeveopers,
  getAllGenres,
  addGame,
  deleteGameById,
};
