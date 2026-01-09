require("dotenv").config();

const express = require("express");
const app = express();
const path = require("node:path");
const { renderHomeCtrl, renderGameCtrl, renderGenresCtrl, renderGenrePageCtrl, deleteGameCtrl } = require('./controllers.js');

app.use(express.urlencoded());

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', renderHomeCtrl);
app.get('/game/:id', renderGameCtrl);
app.get('/genres', renderGenresCtrl);
app.get('/genre/:id', renderGenrePageCtrl);
app.post('/game/delete/:id', deleteGameCtrl);

const PORT = process.env.PORT || 3000;

app.listen(PORT, (err) => {
  console.log(`app is running on port: ${PORT}`);
  if (err) {
    throw Error(`error occured: ${err}`);
  }
});
