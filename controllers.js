const { getAllGames, getGameById, getAllGenres, getGenreById, getGenreGames, deleteGameById } = require("./db/queries")

async function renderHomeCtrl(req, res) {
  const allGames = await getAllGames();
  res.render('index', {
    games: allGames
  });
};

async function renderGameCtrl (req, res) {
  const { id } = req.params;
  const game = await getGameById(id);
  res.render('game-page', {
    ...game
  });
}

async function renderGenresCtrl(req, res) {
  const allGenres = await getAllGenres();
  res.render('genres', {
    genres: allGenres
  });
}

async function renderGenrePageCtrl(req, res) {
  const { id } = req.params;
  const genre = await getGenreById(id);
  const games = await getGenreGames(id);
  console.log(games);
  res.render('genre-page', {
    ...genre,
    games
  });
}

async function deleteGameCtrl(req, res) {
  const { id } = req.params;
  const { password } = req.body;

  if (password !== 'odin123') {
    return res.status(401).send('Wrong password');
  }

  await deleteGameById(id);
  res.redirect('/');
}

module.exports = {
  renderHomeCtrl,
  renderGameCtrl,
  renderGenresCtrl,
  renderGenrePageCtrl,
  deleteGameCtrl,
}
