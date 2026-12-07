# TypeScript Fundamentals Checkpoint - Slack Bot

This is my TypeScript Fundamentals checkpoint (System Design - TypeScript 5 Fundamentals). It's a small Slack bot made with Node.js and Bolt, Slack's official framework. When some words are written in a channel where the bot is, it answers. It also has a `/hello` command, and every message of the channel is logged in the terminal. The instructions asked for a `bot.js` file, so the bot is written in JavaScript.

## What the bot does

- **Connects to Slack** with Socket Mode, so it runs on my computer without a public URL
- **Listens to the messages** of the public channels where it was added
- **Answers some trigger words** (the message just has to contain the word):
  - `hello`: "Hello @name! How are you?"
  - `hi`: "Hi @name!"
  - `help`: says which words it answers to
  - `thanks`: "You're welcome @name!"
  - `bye`: "Bye @name, see you soon!"
- **Answers the /hello command** with a message visible by everyone in the channel
- **Logs all the messages** in the terminal, with the time, the channel, the user and the text (edited and deleted messages too)

## Step 1: Create the Slack app

- I went on https://api.slack.com/apps, clicked "Create New App", chose "From scratch", gave it a name and picked my workspace

## Step 2: Add the permissions

In **OAuth & Permissions**, under "Bot Token Scopes", I added:

- `chat:write`, so the bot can post messages
- `channels:history`, so the bot can read the messages of the public channels
- `commands`, which Slack adds by itself when you create the slash command (step 5)

My Slack is in French, so "Portées des jetons bots" means "Bot Token Scopes":

![Bot token scopes](screenshots/1-scopes.jpg)

## Step 3: Turn on Socket Mode

- In **Socket Mode**, I turned it on and created an app-level token with the `connections:write` scope. This is the `xapp-` token.
- With Socket Mode, Slack sends the events to the bot through a websocket. Without it, Slack needs a public URL to send the events to (with ngrok for example).

![Socket Mode enabled](screenshots/2-socket-mode.jpg)

## Step 4: Enable the Events API

- In **Event Subscriptions**, I turned on "Enable Events"
- In "Subscribe to bot events", I added `message.channels` (the messages posted in public channels)

![Event subscriptions](screenshots/3-events.jpg)

## Step 5: Create the /hello command

- In **Slash Commands**, I created `/hello` with a short description. With Socket Mode, no Request URL is needed.

![The /hello slash command](screenshots/4-slash-command.jpg)

## Step 6: Install the app

- In **Install App**, I installed the app to my workspace and copied the **Bot User OAuth Token** (the `xoxb-` token)
- In Slack, I added the bot to a channel with `/invite @the-bot-name`

## Step 7: Run the bot

Install the packages:

```bash
npm install
```

Copy `.env.example` to `.env` and put the 2 tokens in it:

```bash
cp .env.example .env
```

```
SLACK_BOT_TOKEN=xoxb-...
SLACK_APP_TOKEN=xapp-...
```

Then start the bot:

```bash
node bot.js
```

(or `npm start`)

The `.env` file is in `.gitignore`, so my tokens are not on GitHub. Only `.env.example` is, with fake values.

## Results

I invited the bot in a channel of my workspace and tested it.

The trigger words: "Hello everyone", "ok thanks!" and "bye" each get an answer from the bot:

![Trigger words](screenshots/6-trigger-words.jpg)

The `/hello` command:

![The /hello command](screenshots/7-hello-command.jpg)

And in the terminal, every message of the channel is logged, with the trigger words that were found:

![Terminal](screenshots/5-terminal.png)

```
The Slack bot is running. Messages will be logged below.
[12:41:02 PM] channel C0CMAR1AU6R | U0CMKQR6GG4: Hello everyone
  -> trigger word "hello", the bot answers
[12:41:11 PM] channel C0CMAR1AU6R | U0CMKQR6GG4: ok thanks!
  -> trigger word "thanks", the bot answers
[12:41:14 PM] channel C0CMAR1AU6R | U0CMKQR6GG4: bye
  -> trigger word "bye", the bot answers
/hello used by irieemmanuel5 in #nouveau-canal
[12:41:30 PM] channel C0CMAR1AU6R | B0CMKRM7BGC: Hello <@U0CMKQR6GG4>! The bot is connected and listening to this channel.
```

## How bot.js works

- `require("dotenv").config()` reads the `.env` file. If a token is missing, the bot stops and says what to add.
- `new App({ token, appToken, socketMode: true })` connects the bot to Slack
- `app.event("message", ...)` receives all the message events and prints them in the terminal. Edited (`message_changed`) and deleted (`message_deleted`) messages have a different shape, so they are handled separately.
- the trigger words are in an object, `triggers`, with the answer for each word. `app.message(...)` splits the message into words, looks for a trigger word and answers with `say()`. It works on whole words, so "shell" doesn't trigger anything. Messages from bots are ignored, so the bot never answers itself.
- `app.command("/hello", ...)` handles the command:
  - `ack()` tells Slack the command was received. It has to be called in less than 3 seconds or Slack shows an error.
  - `respond()` posts the answer, with `response_type: "in_channel"` so everyone in the channel sees it
- `app.error(...)` logs the errors instead of crashing the bot
- `app.start()` starts the connection

## Packages

- `@slack/bolt`: the Slack framework
- `dotenv`: to read the `.env` file
