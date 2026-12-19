const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const app = require('./app');
const { jwtSecret } = require('./config');

if (!jwtSecret) throw new Error('Set the JWT_SECRET environment variable');

// In production one server serves both the API and the built React site.
const site = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(site)) app.use(express.static(site));

const port = process.env.PORT || 3000;
app.listen(port, '0.0.0.0', () => console.log(`Listening on port ${port}`));
