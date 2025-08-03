const { getSession } = require('../lib/functions')
const { handleShortcuts } = require('./shortcutHandler')
const { handleSmartHistory } = require('./smartHistoryHandler')
const { handleFavoriteCommands } = require('./favoriteHandler')
const { handleBulkInput } = require('./bulkInputHandler')
const { handleQuickInput } = require('./quickInputHandler')
const { handleTemplateCommands, handleTemplateSession } = require('./templateHandler')
const { user: userController } = require('../controllers')

const handleMessage = async (WaziumBot, m, command, text, from, userId) => {
    // Get user data and session
    let userData = await userController.getUserById(userId)
    const session = await getSession(userId)

    // Initialize button and row variables
    let buttonId = null
    let rowId = null

    // Handle button response
    if (m.mtype === 'buttonsResponseMessage' && m.message.buttonsResponseMessage && m.message.buttonsResponseMessage.selectedButtonId) {
        buttonId = m.message.buttonsResponseMessage.selectedButtonId
        if (buttonId && (!command || command === "")) {
            // Normalize buttonId
            if (buttonId.startsWith('.')) buttonId = buttonId.slice(1)
            console.log(`[buttonId] Detected buttonId: ${buttonId} from user: ${userId}`)
            return buttonId
        }
    }

    // Handle list response
    if (m.mtype === 'listResponseMessage' && m.msg.singleSelectReply && m.msg.singleSelectReply.selectedRowId) {
        rowId = m.msg.singleSelectReply.selectedRowId
        if (rowId && (!command || command.startsWith('.'))) {
            // Normalize rowId
            if (rowId.startsWith('.')) rowId = rowId.slice(1)
            console.log(`[rowId] Detected rowId: ${rowId} from user: ${userId}`)
            return rowId
        }
    }

    // Handle shortcuts and auto-complete
    const shortcutCommand = await handleShortcuts(WaziumBot, command, text, rowId, from, userId)
    if (shortcutCommand) {
        return shortcutCommand
    }

    // Handle smart history
    const historyHandled = await handleSmartHistory(WaziumBot, command, text, from, userId)
    if (historyHandled) return null

    // Handle favorite commands
    const favoriteHandled = await handleFavoriteCommands(WaziumBot, command, text, rowId, from, userId)
    if (favoriteHandled) return null

    // Handle bulk input
    const bulkInputHandled = await handleBulkInput(WaziumBot, text, from, userId)
    if (bulkInputHandled) return null

    // Handle quick input
    const quickInputHandled = await handleQuickInput(WaziumBot, text, from, userId)
    if (quickInputHandled) return null

    // Handle template commands
    const templateHandled = await handleTemplateCommands(WaziumBot, command, text, rowId, from, userId)
    if (templateHandled) return null

    // Handle template session
    if (session && session.type === 'templateadd') {
        const templateSessionHandled = await handleTemplateSession(WaziumBot, session, text, rowId, from, userId)
        if (templateSessionHandled) return null
    }

    // If no special handling was needed, return the original command
    return command
}

module.exports = {
    handleMessage
}
