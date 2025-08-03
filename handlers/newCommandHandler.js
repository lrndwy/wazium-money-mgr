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
const { extendBot, getSession } = require('../lib/functions')
const { handleMessage } = require('./messageHandler')
const { handleQuickInputHelp } = require('./quickInputHandler')
const { handleBulkInputHelp } = require('./bulkInputHandler')
const { handleShortcutHelp } = require('./shortcutHandler')
const { handleMenu } = require('./menuHandler')

const handleCommand = async (WaziumBot, m, command, args, text, from, sender, pushname) => {
    try {
        extendBot(WaziumBot)
        const userId = sender

        // Process message and get command
        const processedCommand = await handleMessage(WaziumBot, m, command, text, from, userId)
        if (!processedCommand) return
        command = processedCommand

        // Process command
        switch (command) {
            case 'quickhelp':
            case 'addhelp': {
                await handleQuickInputHelp(WaziumBot, from)
                break
            }

            case 'bulkhelp': {
                await handleBulkInputHelp(WaziumBot, from)
                break
            }

            case 'help':
            case 'shortcut':
            case 'shortcuts': {
                await handleShortcutHelp(WaziumBot, from)
                break
            }

            case 'menu': {
                await handleMenu(WaziumBot, from)
                break
            }

            default: {
                await WaziumBot.sendMessage(from, { text: `Command "${command}" not found. Use .menu untuk melihat menu.` })
                break
            }
        }
    } catch (error) {
        console.error('Command execution error:', error)
        await WaziumBot.sendMessage(from, {
            text: 'An error occurred while executing the command.'
        })
    }
}

module.exports = {
    handleCommand
}
