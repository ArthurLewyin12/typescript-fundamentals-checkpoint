// Simple Slack bot made with Bolt (Slack's official framework).
// It connects to Slack, listens to the messages of the channels it is in,
// answers some trigger words and the /hello command, and logs every message in the terminal.

// loads the tokens from the .env file into process.env (quiet: no log line at startup)
require("dotenv").config({ quiet: true });
const { App } = require("@slack/bolt");

const { SLACK_BOT_TOKEN, SLACK_APP_TOKEN } = process.env;

if (!SLACK_BOT_TOKEN || !SLACK_APP_TOKEN) {
  console.error("A token is missing. Copy .env.example to .env and put your 2 Slack tokens in it.");
  process.exit(1);
}

// 1. Connect to Slack
// Socket Mode: Slack sends the events through a websocket, so the bot runs on my computer
// without needing a public URL. The app token (xapp-) is used for this connection,
// the bot token (xoxb-) is used to post messages.
const app = new App({
  token: SLACK_BOT_TOKEN,
  appToken: SLACK_APP_TOKEN,
  socketMode: true,
});

// The trigger words and what the bot answers to each one.
// {user} is replaced by a mention of the person who wrote the message.
const triggers = {
  hello: "Hello {user}! How are you?",
  hi: "Hi {user}!",
  help: "I answer to hello, hi, thanks and bye. You can also use the /hello command.",
  thanks: "You're welcome {user}!",
  bye: "Bye {user}, see you soon!",
};

// 2. Log every message of the channel in the terminal
app.event("message", async ({ event }) => {
  const time = new Date(Number(event.ts) * 1000).toLocaleTimeString();

  // edited and deleted messages have a subtype and a different shape
  if (event.subtype === "message_changed") {
    console.log(`[${time}] channel ${event.channel} | ${event.message.user} edited: ${event.message.text}`);
    return;
  }
  if (event.subtype === "message_deleted") {
    console.log(`[${time}] channel ${event.channel} | a message was deleted`);
    return;
  }
  console.log(`[${time}] channel ${event.channel} | ${event.user || event.bot_id}: ${event.text}`);
});

// 3. Answer the messages that contain a trigger word
// app.message() only receives the normal messages written by people.
app.message(async ({ message, say }) => {
  if (!message.text || !message.user) return;

  // the words of the message, in lowercase and without punctuation
  const words = message.text.toLowerCase().match(/[a-z']+/g) || [];
  const trigger = Object.keys(triggers).find((word) => words.includes(word));
  if (!trigger) return;

  console.log(`  -> trigger word "${trigger}", the bot answers`);
  await say(triggers[trigger].replace("{user}", `<@${message.user}>`));
});

// 4. The /hello command
// ack() has to be called in less than 3 seconds, otherwise Slack shows an error to the user.
// respond() posts the answer in the channel where the command was typed.
app.command("/hello", async ({ command, ack, respond }) => {
  await ack();
  console.log(`/hello used by ${command.user_name} in #${command.channel_name}`);
  await respond({
    response_type: "in_channel", // visible by everyone, not only by the user
    text: `Hello <@${command.user_id}>! The bot is connected and listening to this channel.`,
  });
});

// any error in a listener is logged here instead of crashing the bot
app.error(async (error) => {
  console.error("Something went wrong:", error);
});

(async () => {
  await app.start();
  console.log("The Slack bot is running. Messages will be logged below.");
})();
