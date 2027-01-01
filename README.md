# The Magic of America

A daily planner for 1 January to 31 December 2027. It runs on GitHub Pages as it is. There is nothing to install or build.

## Put it online

**With GitHub Desktop or git:** copy everything in this folder into your repository, commit and push.

**In the browser:** GitHub accepts at most 100 files at a time. Use the second zip, `magic-of-america-upload-in-4-parts.zip`. Open part 1, select everything inside it, drag it onto *Add file > Upload files*, and commit. Do the same with parts 2, 3 and 4. They fit together by themselves.

Then open *Settings > Pages*, choose *Deploy from a branch*, pick `main` and `/ (root)`, and save.

## Add your own pictures

Athletes, presidents, inventors, artists and company logos have an empty picture space.

* **On one device:** open the card on the site and press *Choose a photo*. The picture stays in that browser, or in your account when you are signed in, and goes into your backup.
* **For every device:** put a `.jpg` in `assets/portraits`, named as in `PICTURES.md`, and add the name to the list in `js/pictures.js`.

## What is where

| Folder or file | Contents |
| --- | --- |
| `index.html`, `css`, `js` | The site |
| `js/cards.js` | The 365 cards, with seven sentences each |
| `js/calm.js` | The guided meditations and the 20 journal questions |
| `js/rare.js` | The 30 rare cards and their six ranks |
| `js/firebase-config.js` | Your Firebase values, empty at first |
| `js/sync.js`, `js/firebase-sdk.js` | Accounts and syncing |
| `js/focus.js` | The link with the focus timers: Oranje Uurwerk, Precinct 60 and Texas Rodeo Rush |
| `firestore.rules` | Rules to paste into Firestore |
| `js/words.js` | Rewards, indicators, holidays, daily lines |
| `assets/img` | 315 photos |
| `assets/friends`, `assets/scenes` | The carved eagle, animals, objects, parade and the twelve monthly scenes |
| `assets/rare` | Pictures of the 30 rare cards |
| `assets/town` | Pictures of the 52 buildings, their moving parts and night lights |
| `assets/audio` | Three tunes and the sounds |
| `CREDITS.md` | Source page of every photo |

## Use it on several devices

The site can keep your year in an account of your own through Firebase. This is off until you add your Firebase values. `FIREBASE-SETUP.md` has the steps.

Without an account, your lists are stored only in your browser. *Settings > Save a backup* keeps a copy in both cases.

## The eagle

The eagle on the Today page follows your list. It grows at 100 and at 200 cards. The young eagle has five moods, and the two older ones have one picture each so far.

To add a mood, save a transparent picture as `assets/friends/eagle-teen-proud.webp` (or `eagle-adult-tired.webp`, and so on) and add the mood to `have` in the `EAGLE` block of `js/words.js`. The moods are `tired`, `unsure`, `steady`, `proud` and `flying`.

## Study and work hours

A time block adds its hours when it is ticked, has a start and an end, and is in a category that counts. Two blocks at the same time are counted once. The *Hours* tab adds them up by course, project, assignment and category for the last 7 days, a month, the year or your own dates. It prints, and it downloads as a table.

Categories, courses, projects and assignments are edited on the site: use the links under the task form on *Today*, the buttons on *Hours*, or *Settings*. Removing one takes it off the menus, and old tasks keep its name.

## Gems and the gem shop

The gem at the top opens the shop: rewards that the user writes, a day off, ten outfits for the eagle (`assets/outfits`, `OUTFITS` in `js/words.js`), a parade, town buildings and missed cards. What a day brings is in `TIERS` in `js/words.js`. The other amounts are at the top of `js/store.js`. Every purchase keeps its own price, so changing a price never touches what was bought before. A full day needs three tasks (`FULL`), from January 2.

## National strength and the eight indicators

`index` in `js/store.js` is the national strength. It starts at 0, and 100 is the goal. Each finished day moves it by a part of one step: 1 for a full list, 2/3, 1/3, 0 and -1/2 (`w` in `TIERS`). It never falls below 0. One step is 100 / (0.9 x days in the user's year), so a year with 90% of all possible steps ends at 100, and a perfect year at 111.

Each indicator in `INDICATORS` has a real start `a` and a real goal `b`. At strength s it is a x (b/a)^(s/100), a steady rate of growth, or a + (b-a) x s/100 for those with `lin`. Sources: BEA, BLS, Census Bureau, CDC, NCES, USPTO and the National Park Service.

## The opening

`js/opening.js` is the ceremony: curtain, parade, flag, promise, timer, countdown. It plays once for each year, and again from *Keep going*. The promise is sealed until December 31.

## The focus timers

The *Timer* tab offers three timers, and the user picks one: [Oranje Uurwerk](https://billychr8198.github.io/Orange-Uurwerk/), [Precinct 60](https://billychr8198.github.io/NYPD-Timer/) or [Texas Rodeo Rush](https://billychr8198.github.io/Rodeo-Rush/). The row above the timer changes to another one. They are listed at the top of `js/focus.js`. *Focus* next to a task of today takes that task to the timer. Each round lands on the calendar with its real start and end, without the pauses, and adds to the hours. Ticking the task stays up to the user, and a round never changes the gems or the percentage of the day. When a task was planned and also focused on, the longer of the two counts.

A round can be switched to *General* in the timer or under the list of the day. It is then kept as General Focus and not counted.

The user commits to one timer, and the others are locked until it is finished. A change is possible until the first full hour. Rounds started in a locked timer are kept and count when that timer is free. Every full hour of focus gives 5 gems (`HOURG`). Finishing a timer gives a prize, once for each timer: 168 for the 84 hours of Oranje Uurwerk and of Precinct 60, and 180 for the 90 hours of Texas Rodeo Rush (`PRIZES` at the top of `js/store.js`). In a browser that the sites share, this works without an account. On more devices it needs an account and the newest `firestore.rules`.

## The rare cards

Every 50 hours turn over one rare card, up to 30 cards at 1,500 hours. Gems cannot open them. If you untick hours, the card turns back. Names, texts, order and ranks are in `js/rare.js`.

## Deadlines and appointments

The panel on Today and the list under Calendar hold assignments, forms, things to do and appointments. The words, colours and usual alert times are in `js/words.js` (`REMTYPES`, `ALERTS`). `js/bell.js` works out when each one rings.

**Notifications while the app is closed** need a small server, because a closed web page cannot wake itself up. It is in `notify-server/`, runs on Cloudflare's free plan, and needs no payment card. In the app, press the bell on Today and follow the steps. It keeps only the titles and times of coming notifications, and the address of your devices. More is in `notify-server/README.md`.

On an iPhone, notifications work only in the app on the Home Screen, from iOS 16.4.

## Meditation and journaling

The three guided meditations play from YouTube, inside the page. To add one, copy a line in `js/calm.js` and change the YouTube id. *Breathe with the sun* is a silent timer that also works without internet. *Add your own video* keeps a file in the browser of that device only; it is never uploaded. A meditation is counted when it ends, or with *I finished it*.

The 20 questions are in `js/calm.js` too. Answers are saved by question number, so add new questions at the end of the list. One of them comes up each day, and every question shows what was answered before. The journal can be downloaded as a text file.

## The Private tab

One yes-or-no answer a day. No adds 2 gems and yes takes 2. The amount is `HABIT` at the top of `js/store.js`. The answers are saved like your lists, so they are in your backup and your account, and they are left out of the progress report.

Seven days with No in a row build one of the 52 buildings in the town on that page, with a card and gems: 2 for the first week, 4 for the second, up to 20 a week. A day with Yes, or a past day without an answer, starts the week again. The gems then start at 2 again, and finished buildings stay. A building can also be bought for 120 gems. The numbers are `TMAX` and `TPRICE` at the top of `js/store.js`.

Names and letters are in `js/town-cards.js`, the map and its movement in `js/town.js`, and the pictures in `assets/town`. The town is a map with four districts: Homestead, Main Street, Golden Years and Dreamers Square. `LOT` in `js/town.js` says on which lot each building stands, and `ROADS` holds the street names. The cars keep to the right, turn at crossings and wait for each other. The town follows the clock and the month: windows light up in the evening, and there is snow in winter. A device that is set to reduce motion shows it standing still.

After a change to a file in `js` or `css`, raise the number after `?v=` in `index.html`, so that browsers load the new file at once.

## Zoom

Every photo, portrait, athlete, animal and monthly scene opens in a full-screen viewer. Zoom with the buttons, the mouse wheel, two fingers, a double tap, or the + and - keys, and drag to move. For photos from Wikimedia Commons the viewer also loads the large original from there. Without internet it uses the copy in `assets/img`.
