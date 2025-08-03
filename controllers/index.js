const transaction = require('./transactionController')
const category = require('./categoryController')
const account = require('./accountController')
const report = require('./reportController')
const ai = require('./aiController')
const user = require('./userController')
const recurring = require('./recurringController')
const template = require('./templateController')

module.exports = {
    transaction,
    category,
    account,
    report,
    ai,
    user,
    recurring,
    template
}
