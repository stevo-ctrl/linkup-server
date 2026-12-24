[README.md](https://github.com/user-attachments/files/36798844/README.md)
# Linkup 🎬

Share your screen with friends (movies, football, games, anything) and chat while you watch.

**What it can do**
- Rooms: make a room code, and friends who type the same code end up together
- Screen sharing **with sound**: one person shares and everyone in the room watches live
- Room chat with replies, emoji reactions and "is typing…"
- Private messages: click someone's name to message just them
- Floating emoji reactions over the video (😂 🔥 ⚽ …)
- Fullscreen mode (or double-click the video)

---

## ⭐ Easiest way (no big downloads): use Linkup in your browser

1. Install **Node.js LTS** from https://nodejs.org (one time).
2. Double-click **`Start-Linkup.bat`**. Keep the black window open. Your browser opens Linkup.
3. Use **Chrome or Edge**. Join a room, click **Share screen**, choose **Entire screen**, and tick **Also share system audio** so friends hear the sound.
4. For friends anywhere: do Step 4 below (put the server online). Then friends just open your link in Chrome or Edge. Nothing to install.

The desktop app steps below are optional.

---

## How it works (in one minute)

There are two parts:

| Part | What it is | Where it runs |
|---|---|---|
| **Server** (`server` folder) | The "meeting point". It keeps track of rooms and passes chat messages around. | First on your computer for testing, then online for free so friends anywhere can join |
| **App** (`app` folder) | The Linkup window you and your friends use | On everyone's Windows computer |

The video itself goes straight from the person sharing to each friend, not through the server.

---

## Step 1: Install Node.js (one time only)

1. Go to **https://nodejs.org**
2. Click the big green **LTS** button to download it
3. Open the downloaded file and click **Next** until it's finished (the default options are fine)

## Step 2: Install Linkup

1. Unzip the `Linkup.zip` file you got from me (right-click → **Extract All…**)
2. Open the `Linkup` folder
3. Double-click **`1-install.bat`**
4. Wait until it says **All done!** (it can take 3–5 minutes)

> If Windows shows a blue box saying *"Windows protected your PC"*, click **More info → Run anyway**. Windows shows this for any new file it doesn't recognise.

## Step 3: Try it on your own computer

1. Double-click **`2-start-server.bat`**. A black window opens. **Leave it open.**
2. Double-click **`3-start-app.bat`**. The Linkup window opens.
3. Type your name, click 🎲 for a room code, and click **Join room**.

**To test sharing by yourself:** double-click `3-start-app.bat` again to open a second window. Join the **same room code** with a **different name**. Click **Share screen** in one window and watch it appear in the other.

At this point only your own computer can join. For friends, do Step 4.

---

## Step 4: Put the server online so friends anywhere can join (free)

We'll use **Render** (render.com), which has a free plan. You also need a free **GitHub** account, which is where Render picks up your server files.

### 4a. Put the server files on GitHub
1. Make an account at **https://github.com**
2. Click the **+** at the top right → **New repository**
3. Name it `linkup-server`, leave it **Public**, and click **Create repository**
4. On the next page, click the link **"uploading an existing file"**
5. Open your `Linkup\server` folder and drag **only these two files** into the page:
   `server.js` and `package.json`
   (don't upload `node_modules` if you see it)
6. Click **Commit changes**

### 4b. Start the server on Render
1. Go to **https://render.com** and sign up using **"Sign in with GitHub"**
2. Click **New +** → **Web Service**
3. Choose your `linkup-server` repository (click **Connect**)
4. Fill in:
   - **Language / Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free**
5. Click **Create Web Service** and wait a few minutes until it says **Live**
6. At the top you'll see your address, something like
   `https://linkup-server-xxxx.onrender.com`. **Copy it.**
7. Paste that address into a web browser. You should see **"Linkup server is running ✅"**

### 4c. Point the app at your online server
1. Open `Linkup\app\renderer\config.js` with **Notepad** (right-click → Open with → Notepad)
2. Change this line:
   ```
   window.LINKUP_DEFAULT_SERVER = "http://localhost:3000";
   ```
   to your address, for example:
   ```
   window.LINKUP_DEFAULT_SERVER = "https://linkup-server-xxxx.onrender.com";
   ```
3. Save the file

You don't need `2-start-server.bat` anymore, because the server now lives online.

> **Already joined before?** The app remembers the last address you used. Click **Server address** on the join screen and paste the new one there once.

---

## Step 5: Make an installer and send it to friends

1. Double-click **`4-make-installer.bat`** (takes a few minutes the first time)
2. A folder opens with **`Linkup Setup 1.0.0.exe`** in it
3. Run it yourself to install Linkup with a desktop icon, just like any other app
4. Send the same file to your friends (Google Drive, WhatsApp as a document, a USB stick, …)
5. Tell them the **room code**, and you're watching together 🍿

> Friends will see the *"Windows protected your PC"* warning too → **More info → Run anyway**. It appears because the app isn't "signed" with a paid certificate. That's normal for home-made apps.

---

## Using Linkup

- **Share screen** → pick a whole screen or one window → keep **Share sound too** ticked → **Share**
- **For movies:** share your **whole screen** and play the movie fullscreen. If you share a single window, some players show up black.
- **Stop sharing:** click **⏹ Stop sharing**
- Only **one person shares at a time** per room
- **Private message:** click a person's name on the left
- **Reply / react** to a chat message: hover over it and use the little buttons
- **No sound?** Click the **🔊 Click to turn on sound** button if it appears, and check the volume slider

---

## Good to know

- **Internet speed:** the person sharing sends a separate copy of the video to each friend. Around **3 Mbps of upload per friend** works well, so 4 friends need about 12 Mbps upload. If friends see stuttering, lower `LINKUP_MAX_BITRATE_KBPS` in `config.js` (try 1500).
- **The free server falls asleep** after 15 minutes with nobody using it. The first person to join afterwards waits about a minute. If joining fails, open your server address in a browser, wait until you see ✅, then try again. While people are in a room it stays awake.
- **Netflix, Disney+, Showmax and similar** block screen sharing on purpose, so viewers may see a black screen. Videos on your computer, YouTube and most sports streams work.
- **Sound sharing works on Windows.** Your friends hear exactly what your computer plays, so mute other things (notifications, music) while sharing.
- Chat history is kept only while the room is open. When everyone leaves, it's gone.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `1-install.bat` says Node.js isn't installed | Install it from nodejs.org (Step 1), **restart your computer**, and try again |
| Install shows "vulnerabilities" or "npm audit fix" in red | Safe to ignore. Those warnings are about the build tools. **Don't** run `npm audit fix --force`, because it can break the app. |
| "Electron failed to install correctly" when opening the app | The download was interrupted. Double-click **`5-repair-app.bat`**, wait for **Done!**, then open `3-start-app.bat` again |
| "Couldn't reach the server" | For testing: is `2-start-server.bat` open? Online: wait a minute (it was asleep) and check the address in `config.js` |
| "That name is already used" | Someone in the room has that name. Pick another one. |
| A friend can chat but sees a **black screen** | Their network (or yours) blocks direct connections. This happens on some mobile hotspots, offices and universities. Try a different network, or add a TURN server (below). |
| Sharing a window shows black | Share the whole screen instead |
| `4-make-installer.bat` fails with "symbolic link" | Right-click it → **Run as administrator**, or turn on Windows **Developer Mode** (Settings → search "Developer settings") |

**Adding a TURN server (only if friends get black screens):** a TURN server relays video when two computers can't connect directly. Services like **Metered** (metered.ca) and **ExpressTURN** offer free starter plans. Sign up, copy the details they give you into the commented example line in `config.js` (remove the `//` at the start), then rebuild the installer with `4-make-installer.bat` and send it to friends again.

---

## Files

```
Linkup/
├── Start-Linkup.bat       easiest: runs Linkup in your browser
├── 1-install.bat          install everything (run once)
├── 2-start-server.bat     run the server on your computer (for testing)
├── 3-start-app.bat        open the app
├── 4-make-installer.bat   create Linkup Setup.exe for you and friends
├── 5-repair-app.bat       fix "Electron failed to install" errors
├── server/
│   ├── server.js          rooms, chat, private messages, connecting people
│   └── package.json
└── app/
    ├── main.js            the app window and screen capture
    ├── preload.js
    ├── package.json
    └── renderer/
        ├── config.js      ← settings you can change (server address etc.)
        ├── index.html     the layout
        ├── style.css      the look
        └── app.js         chat, sharing and everything you click
```
