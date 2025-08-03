const {
    generateWAMessage,
    proto,
    areJidsSameUser,
    getContentType
} = require('@itsukichan/baileys')
const fs = require('fs')
const util = require('util')
const chalk = require('chalk')
const ora = require('ora')
const Table = require('cli-table3')
const { color } = require('./color')
const { sampleSendText } = require('./functions')
const { nocache } = require('./loader.js')
const { handleCommand } = require('../handlers/newCommandHandler.js')
require('../handlers/newCommandHandler.js')
nocache('../handlers/newCommandHandler.js', module => console.log(color('[ CHANGE ]', 'green'), color(`'${module}'`, 'green'), 'Updated'))
const { getSession, setSession } = require('./functions')

module.exports = WaziumBot = async (WaziumBot, m, msg, chatUpdate, store) => {
    try {
        // Extend WaziumBot with custom functions (only do this once)

        const { type } = m
        var body = (
            m.mtype === 'conversation' ? m.message.conversation :
                m.mtype === 'extendedTextMessage' ? m.message.extendedTextMessage.text :
                    m.mtype === 'buttonsResponseMessage' ? m.message.buttonsResponseMessage.selectedButtonId :
                        m.mtype === 'listResponseMessage' ? m.message.listResponseMessage.singleSelectReply.selectedRowId :
                            m.mtype === 'InteractiveResponseMessage' ? JSON.parse(m.message.interactiveResponseMessage.nativeFlowResponseMessage.paramsJson)?.id :
                                m.mtype === 'templateButtonReplyMessage' ? m.message.templateButtonReplyMessage.selectedId :
                                    m.mtype === 'messageContextInfo' ?
                                        m.message.buttonsResponseMessage?.selectedButtonId ||
                                        m.message.listResponseMessage?.singleSelectReply.selectedRowId ||
                                        m.message.InteractiveResponseMessage.NativeFlowResponseMessage ||
                                        m.text :
                                        ''
        );
        var budy = (typeof m.text == 'string' ? m.text : '')

        // Simplified prefix and command handling
        const prefix = '.'; // Default prefix
        const isCmd = body.startsWith(prefix)
        const command = isCmd ? body.slice(prefix.length).trim().split(/ +/).shift().toLowerCase() : ""
        const args = body.trim().split(/ +/).slice(1)
        const text = isCmd ? args.join(" ") : budy
        const from = m.key.remoteJid
        const pushname = m.pushName || "No Name"
        const botNumber = await WaziumBot.decodeJid(WaziumBot.user.id)
        const sender = m.sender

        // Jangan proses pesan dari bot sendiri
        if (sender.split('@')[0] === botNumber.split('@')[0]) {
            return;
        }

        // Log semua pesan (command & non-command) - versi simple, detail, dan berwarna
        console.log(
            chalk.bold.hex('#FFD700')('\n ========== Pesan Masuk ===============================>'),
            '\n' + chalk.cyan(' Isi:      ') + chalk.green(budy || m.mtype),
            '\n' + chalk.cyan(' Waktu:    ') + chalk.green(new Date().toLocaleString()),
            '\n' + chalk.cyan(' Dari:     ') + chalk.magenta(`${pushname} (${m.sender.split('@')[0]})`),
            '\n' + chalk.cyan(' Tipe Chat:') + chalk.blueBright(m.isGroup ? `Group Chat (${m.chat.split('@')[0]})` : 'Private Chat'),
            '\n' + chalk.bold.hex('#FFD700')(' ======================================================>')
        );

        // Perbaiki getSession menjadi async
        const session = await getSession(sender);

        // Eksekusi command, atau jika sedang dalam session apapun, atau jika pesan bebas
        if (isCmd && command) {
            const { user: userController } = require('../controllers')
            let userData = await userController.getUserById(sender)
            const session = await getSession(sender)
            const regisCommands = ['regis', 'register']
            if (!userData && regisCommands.includes(command)) {
                // Mulai session registrasi dan prompt input nama
                await setSession(sender, { type: 'register', step: 1 })
                await WaziumBot.sendText(from, 'Masukkan nama Anda:')
                return
            }
            await handleCommand(WaziumBot, m, command, args, text, from, sender, pushname)
        } else if (session) {
            // Teruskan SEMUA session (bukan hanya registrasi)
            await handleCommand(WaziumBot, m, command, args, text, from, sender, pushname)
        } else if (!isCmd) {
            // Cek user, jika belum terdaftar dan tidak sedang registrasi, kirim welcome
            const { user: userController } = require('../controllers')
            let userData = await userController.getUserById(sender)
            const session = await getSession(sender)
            // --- FIX: Jika session registrasi sudah ada, jangan kirim welcome message lagi ---
            if (!userData) {
                if (session && session.type === 'register') {
                    // Sudah dalam proses registrasi, jangan kirim welcome message lagi
                    return
                }
                // Deteksi kata registrasi baik dari tombol maupun chat biasa
                const regisKeywords = ['regis', 'register', 'registrasi', 'Registrasi', 'Regis', 'Register']
                const isRegis = regisKeywords.some(k => (body || '').toLowerCase().includes(k) || (budy || '').toLowerCase().includes(k))
                if (isRegis) {
                    if (userData) {
                        await WaziumBot.sendText(from, 'Nomor Anda sudah terdaftar. Tidak perlu registrasi ulang.')
                        return
                    }
                    // Mulai session registrasi dan return AGAR welcome message tidak terkirim ulang
                    await setSession(sender, { type: 'register', step: 1 })
                    await WaziumBot.sendText(from, 'Masukkan nama Anda:')
                    return
                }
                // Jika session registrasi belum ada dan bukan klik tombol registrasi, kirim welcome
                await WaziumBot.sendText(
                    from,
                    `Selamat datang di Wazium Bot! 🎉\n\nSaya adalah asisten keuangan Anda. Silakan registrasi dulu untuk mulai menggunakan bot ini.`
                )
                await WaziumBot.sendButtonMessage(
                    from,
                    'Klik tombol di bawah untuk registrasi.',
                    '', '',
                    [ { buttonId: 'regis', buttonText: { displayText: 'Registrasi' } } ]
                )
                return
            }
            // User sudah terdaftar, teruskan ke handleCommand untuk deteksi kategori tanpa prefix
            await handleCommand(WaziumBot, m, command, args, text, from, sender, pushname)
        }

    } catch (err) {
        console.error(util.format(err))
        let e = String(err)
    }
}
