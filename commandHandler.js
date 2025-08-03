/**
 * Command Handler
 * @param {Object} WaziumBot - Bot instance
 * @param {Object} m - Message object
 * @param {string} command - Command name
 * @param {Array} args - Command arguments
 * @param {string} text - Full text after command
 * @param {string} from - Chat ID
 * @param {string} sender - Sender ID
 * @param {string} pushname - Sender name
 */
const { handleCommand: newHandler } = require('./handlers/newCommandHandler')

const handleCommand = async (WaziumBot, m, command, args, text, from, sender, pushname) => {
    await newHandler(WaziumBot, m, command, args, text, from, sender, pushname)
}

module.exports = { handleCommand }
