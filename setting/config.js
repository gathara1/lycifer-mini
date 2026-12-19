
'use strict';

const path = require('path');
const fs = require('fs');

// ═══════════════════════════════════════
//       VØRAX MINIBOT CONFIGURATION
//          𝑷𝒐𝒘𝒆𝒓𝒆𝒅 𝒃𝒚 𝑳𝒀𝑪𝑰𝑭𝑬𝑹
// ═══════════════════════════════════════

global.owner = ['254735638957'];
global.ownernumber = '254735638957';
global.creator = '254735638957@s.whatsapp.net';

global.OWNER_NAME = '𝑳𝒀𝑪𝑰𝑭𝑬𝑹';
global.ownername = '𝑳𝒀𝑪𝑰𝑭𝑬𝑹';
global.creatorName = '𝑳𝒀𝑪𝑰𝑭𝑬𝑹';
global.DEVELOPER = ['254735638957'];

global.BOT_NAME = 'VØRAX MiniBot';
global.botName = 'VØRAX MiniBot';
global.botname = 'VØRAX MiniBot';

global.footer = 'VØRAX MiniBot | 𝑳𝒀𝑪𝑰𝑭𝑬𝑹';
global.author = '𝑳𝒀𝑪𝑰𝑭𝑬𝑹';
global.bankowner = '𝑳𝒀𝑪𝑰𝑭𝑬𝑹';
global.packname = 'VØRAX | 𝑷𝒐𝒘𝒆𝒓𝒆𝒅 𝒃𝒚 𝑳𝒀𝑪𝑰𝑭𝑬𝑹';

global.version = '1.0.1';
global.location = 'Kenya';

global.status = false;
global.prefa = ['..', '', '!', '.', '#', 'global.prefa = ['', '!', '.', '#', '&'];'];
global.xprefix = '..';

global.gambar = 'https://files.catbox.moe/d84xgw.png';
global.thumbnail = 'https://files.catbox.moe/d84xgw.png';

global.themeemoji = '🔥';
global.wagc = 'https://chat.whatsapp.com/KmbpGSw41KT09ohFetNdHA';
global.link = 'https://chat.whatsapp.com/KmbpGSw41KT09ohFetNdHA';

global.autobio = true;
global.autoviewstatus = true;
global.autoread = true;
global.anti92 = false;
global.autoswview = true;

global.richpp = ' ';
global.hituet = 0;

global.onlyowner =
    'Only the VØRAX MiniBot owner can use this command.';

global.database =
    '*To join the VØRAX MiniBot database, contact 𝑳𝒀𝑪𝑰𝑭𝑬𝑹.*';

global.mess = {
    wait: '*𝑽Ø𝑹𝑨𝑿 is processing your request...*',
    success: '*Successfully completed ☑️*',
    on: '*Activated ✅*',
    prem: '*Feature for premium users only*',
    off: '*Deactivated 📛*',

    query: {
        text: '*Please provide a text query 📑*',
        link: '*Please provide a valid link 🔗*'
    },

    error: {
        fitur: '*Status 🌐: Feature or command error ❌*'
    },

    only: {
        group: '*Group-only feature ❌*',
        private: '*Private chat feature only ❌*',
        owner: '*Owner-only feature ❌*',
        admin: '*Bot owner feature only ❌*',
        badmin: '*Seek admin privileges to use this command ❌*',
        premium: '*Available for premium users only ❌*'
    }
};

// ═══════════════════════════════════════
//             AUTO RELOAD
// ═══════════════════════════════════════

const file = require.resolve(__filename);

fs.watchFile(file, () => {
    fs.unwatchFile(file);

    console.log(
        '\x1b[0;31m' +
        '[VØRAX] Configuration updated: ' +
        __filename +
        '\x1b[0m'
    );

    delete require.cache[file];
    require(file);
});
