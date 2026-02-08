const express = require('express');
const api_endpoints = require('../api');
const app = express();

app.use(express.json());

app.use('/', api_endpoints);

app.use((req, res) => {
  res.status(404).send('404 Not Found');
});

module.exports = app;
