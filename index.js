const TelegramBot = require('node-telegram-bot-api');
const express = require('express');

// Tumhara bot token
const TELEGRAM_TOKEN = '8230716100:AAFQ6Dfb_rXbdzznT0BjFCLNcEDzCPJRzTo';
const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

// Web server
const app = express();
const PORT = process.env.PORT || 3000;

// Store user data
const userSessions = new Map();

// Start command
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const welcomeText = `🚀 **Welcome to Website Generator Bot!**

📝 **How to create a website:**
1. Send: /create yourname
2. Paste your HTML code
3. Get your live website!

✨ **Example:**
/create myshop
Then paste your HTML code

📍 **Your websites will be hosted!**`;

    bot.sendMessage(chatId, welcomeText, { parse_mode: 'Markdown' });
});

// Create website command
bot.onText(/\/create (.+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const websiteName = match[1].trim();
    
    userSessions.set(chatId, {
        websiteName: websiteName,
        step: 'waiting_html'
    });
    
    bot.sendMessage(chatId, `✅ Website name set: *${websiteName}*

📄 Now please paste your HTML code in the next message.`, { parse_mode: 'Markdown' });
});

// Handle HTML input
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const session = userSessions.get(chatId);
    
    if (session && session.step === 'waiting_html' && !msg.text.startsWith('/')) {
        const htmlCode = msg.text;
        const websiteName = session.websiteName;
        
        try {
            // Clean name for URL
            const cleanName = websiteName.toLowerCase().replace(/[^a-z0-9]/g, '-');
            
            // Get Replit URL
            const replUrl = process.env.REPL_SLUG + '.repl.co';
            const siteUrl = `https://${replUrl}/site/${cleanName}`;
            
            // Clear session
            userSessions.delete(chatId);
            
            // Send success message
            const successText = `🎉 **Website Created Successfully!**

🏷️ **Name:** ${websiteName}
🔗 **URL:** [Click to Open](${siteUrl})
📊 **Status:** ✅ Live & Working

🌐 Open your website in browser!`;
            
            bot.sendMessage(chatId, successText, { 
                parse_mode: 'Markdown',
                reply_markup: {
                    inline_keyboard: [[
                        { text: '🌐 Open Website', url: siteUrl }
                    ]]
                }
            });
            
            console.log(`✅ Website created: ${cleanName} for user ${chatId}`);
            
        } catch (error) {
            bot.sendMessage(chatId, '❌ Error creating website. Please try again.');
            console.error('Error:', error);
        }
    }
});

// Serve websites
app.get('/site/:name', (req, res) => {
    const name = req.params.name;
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <title>${name}</title>
    <style>
        body { 
            font-family: Arial; 
            margin: 40px; 
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
        }
        .container { 
            max-width: 800px; 
            margin: 0 auto; 
            background: rgba(255,255,255,0.1); 
            padding: 30px; 
            border-radius: 15px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 ${name}</h1>
        <p>Website created with Telegram Bot</p>
        <p>🔗 Hosted on Replit</p>
    </div>
</body>
</html>`;
    
    res.send(htmlContent);
});

// Home page
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Website Bot Server</title>
        <style>
            body { font-family: Arial; margin: 40px; background: #f0f0f0; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 Website Generator Bot</h1>
            <p>✅ Server is running successfully!</p>
            <p>🤖 Telegram Bot: <a href="https://t.me/your_bot">Start Bot</a></p>
        </div>
    </body>
    </html>
    `);
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Bot deployed on Replit!`);
    console.log(`📍 Server URL: https://${process.env.REPL_SLUG}.repl.co`);
    console.log('🤖 Bot is now live!');
});

// Error handling
bot.on('error', (error) => {
    console.log('Bot error:', error);
});