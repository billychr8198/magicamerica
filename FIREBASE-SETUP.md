# Switch on accounts

Without these steps the site works as before, and everything stays in one browser. With them, you can sign in and have the same year on your phone and your computer. Plan about ten minutes. The free Spark plan is enough, and Firebase does not ask for a card.

Firebase moves its menus now and then. If you cannot find a page, look for its name in the left menu of the console.

## 1. Make a project

1. Open <https://console.firebase.google.com> and create a project, for example `magic-of-america`. You can switch Google Analytics off.
2. On the project page, add a **Web app** (the `</>` button). Give it any name. Leave *Firebase Hosting* unticked.
3. Firebase shows a block that starts with `const firebaseConfig = {`. Keep this page open.

## 2. Copy the values into the site

Open `js/firebase-config.js` and fill in the values from that block:

```js
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "magic-of-america.firebaseapp.com",
  projectId: "magic-of-america",
  storageBucket: "magic-of-america.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};

window.FIREBASE_CONFIG = firebaseConfig;
```

Copy only the values. Leave out the lines that start with `import`, and keep the last line of the file.

These values may be public. GitHub may still warn you about a key. The rules in step 4 are what protect your data.

## 3. Switch on sign-in

1. Open **Authentication** and press *Get started*.
2. Under **Sign-in method**, enable **Email/Password** and save. Leave *Email link* off.
3. Enable **Google** too, choose your support email, and save.
4. Under **Settings > Authorized domains**, add your address: `billychr8198.github.io`. Write only that, without `https://` and without the name of the repository.

## 4. Make the database

1. Open **Firestore Database** and press *Create database*. Keep the name `(default)`. Choose *Standard edition* if you are asked, the location `asia-southeast1 (Singapore)`, and *production mode*.
2. Open the **Rules** tab of Firestore. Replace what is there with the text of `firestore.rules`, and press *Publish*.

Two things go wrong easily here:

* **Realtime Database is a different product.** If the page address contains `-default-rtdb`, you are in the wrong place.
* **One project has one set of rules.** If you use a project that another site of yours already uses, do not replace its rules. Copy only the blocks that start with `match /magicOfAmerica/{uid}`, `match /uurwerk/{uid}`, `match /precinct60/{uid}` and `match /rodeorush/{uid}` and put them next to the blocks that are there.

## 5. Try it

1. Upload the changed files to GitHub and wait a minute.
2. Open the site, press the person at the top right, and create an account.
3. Wait for the green dot, then sign in on your phone. The lists should be there.

If something is not switched on yet, the account window says what is missing.

## If you see this

| Message | What to do |
| --- | --- |
| No person at the top | `js/firebase-config.js` is still empty, or the old file is still cached. Reload the page. |
| This way of signing in is not switched on | Step 3, points 2 and 3 |
| Firebase does not know this address yet | Step 3, point 4 |
| There is no Firestore database yet | Step 4, point 1 |
| Firestore refused the request | Step 4, point 2 |
| The Google window does not open or closes at once | Allow pop-ups. From an iPhone Home Screen icon, use email and password. |

## How syncing works

* Changes go out about a second after you make them. Without internet they wait on the device and go out later.
* If two devices change different tasks on the same day, both changes are kept. If they change the same task or the same note, the later one wins.
* Sound, volume and music stay separate on each device. The practice year is never synced.
* *Delete everything* in Settings empties your account on every device. Save a backup first.
* Anyone who opens your site can create an account, and it is separate from yours. To stop that, open **Authentication > Settings > User actions** after you have made your own account, and switch off *Enable create (sign-up)*.
* **The rules changed when the focus timers were added, last with Texas Rodeo Rush.** If you published them before, open *Firestore Database*, then *Rules*, paste the newest `firestore.rules`, and press *Publish*. Until then the planner works as before, but a timer without its rules cannot save to the account.
