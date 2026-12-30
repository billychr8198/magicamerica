# Reminder server

A closed web app cannot wake itself up. This small server keeps the times of your reminders and sends each one to your devices when it is due. It runs in your own Cloudflare account, on the free plan.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/billychr8198/magicamerica/tree/main/notify-server)

1. Press the button, sign in to Cloudflare and GitHub, and press the button to create and deploy.
2. Open the address that ends in `workers.dev`. The page shows the address to copy.
3. In The Magic of America, open the bell on *Today*, paste the address and press *Connect*.
4. Press *Turn on for this device* on each device, from the Home Screen or Dock app.

What it stores: the title and time of reminders that are still to come, and the push address of each device. A reminder is deleted when it has been sent. The keys that sign the notifications are made on the first visit and never leave the server.

If the website moves to another address, change `SITE` in `wrangler.jsonc`.
