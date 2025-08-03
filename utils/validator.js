// Utilitas validator
function isValidAmount(amount) {
  return typeof amount === 'number' && amount > 0;
}

module.exports = { isValidAmount };
