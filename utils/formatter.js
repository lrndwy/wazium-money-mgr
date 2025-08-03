// Utilitas formatter
function formatCurrency(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('id-ID');
}

module.exports = { formatCurrency, formatDate };
