
'use strict';

const fs = require('fs');
const path = require('path');

const {
    isBotIsolated,
    getBotConfigPaths
} = require('../allfunc/bot-workspace');

// ═══════════════════════════════════════
//       VØRAX MINIBOT SETTINGS
//          𝑳𝒀𝑪𝑰𝑭𝑬𝑹
// ═══════════════════════════════════════

function getSettingsPath() {
    if (isBotIsolated()) {
        return getBotConfigPaths().setting;
    }

    return './setting.json';
}

const SETTINGS_PATH = getSettingsPath();

let settings = {};

try {
    if (fs.existsSync(SETTINGS_PATH)) {
        settings = JSON.parse(
            fs.readFileSync(SETTINGS_PATH, 'utf8') || '{}'
        );
    } else {
        const dir = path.dirname(SETTINGS_PATH);

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(
            SETTINGS_PATH,
            JSON.stringify({}, null, 2)
        );

        settings = {};
    }
} catch (error) {
    console.error(
        '[VØRAX] Failed to load settings:',
        error.message
    );

    settings = {};
}

// ═══════════════════════════════════════
//          DEBOUNCED SAVING
// ═══════════════════════════════════════

let _saveTimer = null;

function saveSettings() {
    if (_saveTimer) {
        clearTimeout(_saveTimer);
    }

    _saveTimer = setTimeout(() => {
        _saveTimer = null;

        fs.writeFile(
            SETTINGS_PATH,
            JSON.stringify(settings, null, 2),
            (error) => {
                if (error) {
                    console.error(
                        '[VØRAX] Failed to save settings:',
                        error.message
                    );
                }
            }
        );
    }, 500);
}

// ═══════════════════════════════════════
//          IMMEDIATE SAVE
// ═══════════════════════════════════════

function flushSettings() {
    if (_saveTimer) {
        clearTimeout(_saveTimer);
        _saveTimer = null;
    }

    try {
        fs.writeFileSync(
            SETTINGS_PATH,
            JSON.stringify(settings, null, 2)
        );
    } catch (error) {
        console.error(
            '[VØRAX] Settings flush failed:',
            error.message
        );
    }
}

process.once('exit', flushSettings);
process.once('SIGINT', flushSettings);
process.once('SIGTERM', flushSettings);

// ═══════════════════════════════════════
//             GET SETTING
// ═══════════════════════════════════════

/**
 * Get a setting for a user, group, or bot.
 *
 * @param {string} jid
 * @param {string} key
 * @param {*} defaultValue
 */

function getSetting(jid, key, defaultValue = false) {
    if (!settings[jid]) {
        return defaultValue;
    }

    return settings[jid][key] !== undefined
        ? settings[jid][key]
        : defaultValue;
}

// ═══════════════════════════════════════
//             SET SETTING
// ═══════════════════════════════════════

/**
 * Set a setting for a user, group, or bot.
 *
 * @param {string} jid
 * @param {string} key
 * @param {*} value
 */

function setSetting(jid, key, value) {
    if (!settings[jid]) {
        settings[jid] = {};
    }

    settings[jid][key] = value;

    saveSettings();
}

// ═══════════════════════════════════════
//               EXPORTS
// ═══════════════════════════════════════

module.exports = {
    getSetting,
    setSetting,
    flushSettings
};
