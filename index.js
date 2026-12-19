
const fs = require('fs');
const path = require('path');

// Shared stop list — blocks reconnect across all pair.js module instances
if (!global.stoppedBots) global.stoppedBots = new Set();

const readline = require('readline');
const chalk = require('chalk');
const figlet = require('figlet');
const { startupPassword } = require('./nexstore/token');
const { startKeepAlive } = require('./keepalive');

const AUTH_FILE = './auth.json';
const PAIRING_DIR = './nexstore/pairing/';

const startpairing = require('./pair');
const {
    getActiveLinkedNumbers,
    ensureSessionRestored
} = require('./session-db');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function isAuthenticated() {
    if (!fs.existsSync(AUTH_FILE)) return false;

    try {
        const data = JSON.parse(fs.readFileSync(AUTH_FILE));
        return Boolean(data && data.authenticated);
    } catch (err) {
        console.log(
            chalk.yellow(
                `⚠️ auth.json could not be parsed (${err.message}); treating as unauthenticated`
            )
        );
        return false;
    }
}

function setAuthenticated(value) {
    fs.writeFileSync(
        AUTH_FILE,
        JSON.stringify({ authenticated: value })
    );
}

const autoLoadPairs = async () => {
    // Prevent duplicate WhatsApp connections when the supervisor is active.
    const { shouldRunWhatsAppSupervisor } =
        require('./allfunc/whatsapp-host');

    if (shouldRunWhatsAppSupervisor()) {
        console.log(
            chalk.gray(
                '[VØRAX] Supervisor active — automatic pairing skipped.'
            )
        );
        return;
    }

    console.log(chalk.cyan('🔄 Loading paired WhatsApp users...'));

    let allUsers = [];

    for (let attempt = 1; attempt <= 5; attempt++) {
        try {
            const webLinked = await getActiveLinkedNumbers();

            allUsers = (webLinked || [])
                .map(n => {
                    const clean = String(n).replace(/[^0-9]/g, '');
                    return clean ? `${clean}@s.whatsapp.net` : null;
                })
                .filter(Boolean);

            if (allUsers.length > 0) {
                console.log(
                    chalk.green(
                        `🌐 Found ${allUsers.length} linked number(s).`
                    )
                );
                break;
            }
        } catch (error) {
            console.log(
                chalk.yellow(
                    `⚠️ Could not read linked numbers (${attempt}/5): ${error.message}`
                )
            );
        }

        if (allUsers.length === 0 && attempt < 5) {
            console.log(
                chalk.yellow(
                    `⏳ No linked numbers found (${attempt}/5). Retrying in 8 seconds...`
                )
            );
            await delay(8000);
        }
    }

    if (allUsers.length === 0) {
        console.log(
            chalk.yellow('ℹ️ No active linked users found.')
        );
        return;
    }

    console.log(
        chalk.green(`✅ ${allUsers.length} user(s) queued for reconnection.`)
    );

    await delay(500);

    const connectOne = async (userNumber, idx) => {
        const cleanNum = userNumber.replace(/[^0-9]/g, '');
        const sessionPath = path.join(PAIRING_DIR, cleanNum);

        try {
            const credsPath = path.join(sessionPath, 'creds.json');

            if (!fs.existsSync(credsPath)) {
                console.log(
                    chalk.blue(`🔁 Restoring session for ${userNumber}...`)
                );

                const restored = await ensureSessionRestored(cleanNum);

                if (!restored) {
                    console.log(
                        chalk.yellow(
                            `⚠️ No database backup for ${userNumber}. Re-pair required.`
                        )
                    );
                    return;
                }
            }

            // Validate credentials before connecting.
            try {
                const creds = JSON.parse(
                    fs.readFileSync(credsPath, 'utf-8')
                );

                if (
                    !creds ||
                    (!creds.registered && !creds.me && !creds.noiseKey)
                ) {
                    console.log(
                        chalk.yellow(
                            `⚠️ Invalid credentials for ${userNumber}.`
                        )
                    );
                    return;
                }
            } catch (parseError) {
                console.log(
                    chalk.yellow(
                        `⚠️ Corrupt credentials for ${userNumber}.`
                    )
                );
                return;
            }

            console.log(
                chalk.blue(
                    `🔄 Connecting [${idx + 1}/${allUsers.length}]: ${userNumber}`
                )
            );

            await startpairing(userNumber);

            console.log(chalk.green(`✅ Connected: ${userNumber}`));
        } catch (error) {
            console.log(
                chalk.red(
                    `❌ Connection failed for ${userNumber}: ${error.message}`
                )
            );
        }
    };

    const BATCH_SIZE = 3;

    for (let b = 0; b < allUsers.length; b += BATCH_SIZE) {
        const batch = allUsers.slice(b, b + BATCH_SIZE);

        await Promise.allSettled(
            batch.map((num, j) => connectOne(num, b + j))
        );

        if (b + BATCH_SIZE < allUsers.length) {
            console.log(
                chalk.cyan('⏳ Batch complete — next batch in 2 seconds...')
            );
            await delay(2000);
        }
    }

    console.log(chalk.green('✅ All paired users processed.'));
};

const initializeBot = async () => {
    console.clear();

    console.log(
        chalk.cyan(
            figlet.textSync('VORAX MINIBOT', {
                font: 'Standard',
                horizontalLayout: 'default',
                verticalLayout: 'default'
            })
        )
    );

    console.log(chalk.red('\n⚄︎══════════════════════════════════⚄︎'));
    console.log(chalk.bold.white('       VØRAX MINIBOT'));
    console.log(chalk.italic.white('       𝑳𝒀𝑪𝑰𝑭𝑬𝑹'));
    console.log(chalk.red('⚄︎══════════════════════════════════⚄︎\n'));

    await autoLoadPairs();

    if (isAuthenticated()) {
        console.log(
            chalk.green('✅ Welcome back! Authentication verified.')
        );
        launchBot();

    } else if (process.env.STARTUP_PASSWORD) {

        if (process.env.STARTUP_PASSWORD === startupPassword) {
            console.log(
                chalk.green('✅ Startup authentication successful.')
            );

            setAuthenticated(true);
            launchBot();

        } else {
            console.log(
                chalk.red('❌ Incorrect STARTUP_PASSWORD!')
            );
            process.exit(1);
        }

    } else {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        rl.stdoutMuted = true;

        console.log(
            chalk.bold.yellow('🔐 Enter password to start VØRAX:')
        );

        rl.question(chalk.green('Password: '), function (input) {
            if (input !== startupPassword) {
                console.log(
                    chalk.red('\n❌ Incorrect password. Exiting...')
                );
                process.exit(1);
            }

            console.log(
                chalk.green('\n✅ Password accepted. Starting VØRAX...')
            );

            setAuthenticated(true);
            rl.close();
            launchBot();
        });

        rl._writeToOutput = function (stringToWrite) {
            if (rl.stdoutMuted) {
                rl.output.write(chalk.cyan('*'));
            } else {
                rl.output.write(stringToWrite);
            }
        };
    }
};

function launchBot() {
    console.clear();

    console.log(
        chalk.bold.white(
            'VØRAX MINIBOT | Powered by 𝑳𝒀𝑪𝑰𝑭𝑬𝑹\n'
        )
    );

    try {
        startKeepAlive();
    } catch (error) {}

    let telegramLoaded = false;
    let whatsappLoaded = false;

    const botPath = path.join(__dirname, 'bot.js');

    if (fs.existsSync(botPath)) {
        try {
            console.log(
                chalk.blue('📱 Loading Telegram pairing system...')
            );

            require('./bot');

            telegramLoaded = true;

            console.log(
                chalk.green('✅ VØRAX Telegram system is active.')
            );

        } catch (error) {
            console.log(
                chalk.red('❌ Failed to load Telegram bot (bot.js):')
            );
            console.log(chalk.red('   Error:', error.message));
            console.log(
                chalk.yellow('⚠️ Continuing without Telegram bot...\n')
            );
        }

    } else {
        console.log(
            chalk.yellow('⚠️ bot.js not found, skipping Telegram bot...\n')
        );
    }

    const nexusPath = path.join(__dirname, 'case.js');

    if (fs.existsSync(nexusPath)) {
        try {
            console.log(
                chalk.blue('💬 Loading WhatsApp commands system...')
            );

            require('./case');

            whatsappLoaded = true;

            console.log(
                chalk.green('✅ WhatsApp commands loaded successfully!')
            );

        } catch (error) {
            console.log(
                chalk.red('❌ Failed to load WhatsApp commands (case.js):')
            );
            console.log(chalk.red('   Error:', error.message));
            console.log(
                chalk.yellow('⚠️ Continuing without WhatsApp commands...\n')
            );
        }

    } else {
        console.log(
            chalk.yellow('⚠️ case.js not found, skipping WhatsApp commands...\n')
        );
    }

    console.log(chalk.red('\n⚄︎══════════════════════════════════⚄︎'));
    console.log(
        chalk.bold.white('       VØRAX INITIALIZATION SUMMARY')
    );
    console.log(chalk.red('⚄︎══════════════════════════════════⚄︎'));

    console.log(
        telegramLoaded
            ? chalk.green('✅ VØRAX Telegram: ACTIVE')
            : chalk.red('❌ VØRAX Telegram: INACTIVE')
    );

    console.log(
        whatsappLoaded
            ? chalk.green('✅ VØRAX WhatsApp: ACTIVE')
            : chalk.red('❌ VØRAX WhatsApp: INACTIVE')
    );

    console.log(chalk.red('⚄︎══════════════════════════════════⚄︎\n'));

    if (!telegramLoaded && !whatsappLoaded) {
        console.log(
            chalk.red('⚠️ Warning: No bot systems loaded! Check your files.\n')
        );
    } else {
        console.log(
            chalk.green(
                '✅ VØRAX MiniBot is active | Powered by 𝑳𝒀𝑪𝑰𝑭𝑬𝑹\n'
            )
        );
    }

    const ignoredErrors = [
        'Socket connection timeout',
        'EKEYTYPE',
        'item-not-found',
        'rate-overlimit',
        'Connection Closed',
        'Timed Out',
        'Value not found',
        'Connection Failure',
        'ENOTFOUND',
        'ECONNRESET',
        'ETIMEDOUT',
        'ECONNREFUSED',
        'socket hang up',
        'stream ended unexpectedly',
        'Closing stale open session',
        'Request timeout',
        'Bad MAC',
        'Lost connection',
        'connect ETIMEDOUT',
        'read ECONNRESET',
        'write ECONNRESET',
        'Connection reset',
        'WebSocket closed',
        'Tag not found',
        'Connection lost'
    ];

    process.on('unhandledRejection', (reason, promise) => {
        if (ignoredErrors.some(e => String(reason).includes(e))) return;

        console.log(
            chalk.red('\n⚠️ Unhandled Promise Rejection:')
        );
        console.log(
            chalk.yellow('Reason:'),
            String(reason).substring(0, 200)
        );
    });

    process.on('uncaughtException', error => {
        if (ignoredErrors.some(e => String(error).includes(e))) return;

        console.log(
            chalk.red('\n❌ Uncaught Exception (bot staying alive):')
        );
        console.log(
            chalk.yellow('Error:'),
            error.message
        );
    });

    const originalConsoleError = console.error;

    console.error = function (message, ...optionalParams) {
        if (
            typeof message === 'string' &&
            ignoredErrors.some(e => message.includes(e))
        ) {
            return;
        }

        originalConsoleError.apply(
            console,
            [message, ...optionalParams]
        );
    };

    const originalStderrWrite = process.stderr.write;

    process.stderr.write = function (message, encoding, fd) {
        if (
            typeof message === 'string' &&
            ignoredErrors.some(e => message.includes(e))
        ) {
            return;
        }

        originalStderrWrite.apply(
            process.stderr,
            arguments
        );
    };

    console.log(chalk.blue('📊 VØRAX monitoring active...'));
    console.log(chalk.gray('Press Ctrl+C to stop the bot.\n'));
}

// Automatic restart interval.
const _RESTART_HOURS = parseInt(
    process.env.BOT_RESTART_HOURS || '4',
    10
);

const _RESTART_MS = _RESTART_HOURS * 60 * 60 * 1000;

setTimeout(async () => {
    console.log(
        chalk.cyan(
            `\n🔄 Auto-restart: ${_RESTART_HOURS} hours elapsed — flushing sessions then restarting...`
        )
    );

    // Save session backups before restarting.
    try {
        const { backupSessionFolder } = require('./session-db');
        const pairingDir = './nexstore/pairing';

        if (fs.existsSync(pairingDir)) {
            const dirs = fs.readdirSync(
                pairingDir,
                { withFileTypes: true }
            )
                .filter(d => d.isDirectory())
                .map(d => d.name);

            for (const dir of dirs) {
                const cleanNum = dir.replace(/[^0-9]/g, '');

                if (!cleanNum) continue;

                const sessionPath = `${pairingDir}/${dir}`;

                try {
                    await backupSessionFolder(
                        cleanNum,
                        sessionPath
                    );

                    console.log(
                        chalk.green(`✅ Session backed up: ${cleanNum}`)
                    );

                } catch (error) {
                    console.log(
                        chalk.yellow(
                            `⚠️ Backup failed for ${cleanNum}: ${error.message}`
                        )
                    );
                }
            }
        }

    } catch (flushError) {
        console.log(
            chalk.yellow(
                `⚠️ Pre-restart session flush error: ${flushError.message}`
            )
        );
    }

    console.log(
        chalk.cyan('✅ Sessions flushed. Restarting now...')
    );

    await new Promise(resolve => setTimeout(resolve, 1000));

    process.exit(0);

}, _RESTART_MS);

console.log(
    chalk.gray(
        `⏰ Auto-restart scheduled in ${_RESTART_HOURS} hours (env: BOT_RESTART_HOURS)`
    )
);

// Graceful shutdown.
process.on('SIGINT', async () => {
    console.log(
        chalk.yellow('\n\n⚠️ Shutting down VØRAX gracefully...')
    );

    console.log(chalk.green('👋 Goodbye from VØRAX!'));

    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log(
        chalk.yellow('\n\n⚠️ VØRAX received termination signal...')
    );

    process.exit(0);
});

initializeBot().catch(error => {
    console.log(
        chalk.red('\n❌ Fatal error during initialization:')
    );

    console.log(
        chalk.yellow('Error:'),
        error.message
    );

    if (error.stack) {
        console.log(chalk.gray(error.stack));
    }

    process.exit(1);
});
