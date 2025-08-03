const formatter = require('./formatter');
const validator = require('./validator');

module.exports = {
  ...formatter,
  ...validator,
};
