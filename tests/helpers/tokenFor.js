const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../../src/config');

const tokenFor = (role, userId = 'test-user') =>
  jwt.sign({ sub: userId, role }, jwtSecret);

module.exports = { tokenFor };
