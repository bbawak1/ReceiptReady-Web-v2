/**
 * Starts the ReceiptReady web server.
 * Listens on the port in the PORT environment variable, or 8080 if it is not set.
 */
const express = require('express');

const app = express();
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');

app.get('/', function (request, response) {
  response.render('page/index');
});

const port = process.env.PORT || 8080;
app.listen(port, function () {
  console.log('ReceiptReady listening on port ' + port);
});
