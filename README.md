# Food POS

A point of sale for small food businesses in Kenya. It runs in the browser, installs like an
app, and works without internet. There is no account, and every record stays on the seller's
device.

## Use

1. Open the app and enter your business name, till number or paybill, and a PIN.
2. Add your products in Settings.
3. Sell. The customer pays your till, and you enter the code from your M-Pesa message.
4. Download a backup often, from Settings > Backup. Clearing the browser data or losing the
   device deletes the records. Installing the app makes it less likely that the browser clears
   them by itself.

The app cannot see your M-Pesa account, so always check the amount in your own M-Pesa message.

## Develop

Needs Node 22.18 or newer.

```bash
npm install
npm run dev
```

## Check

```bash
npm run typecheck
npm test
npm run build
```

`npm run preview` serves the production build, including offline support.

## Publish

Upload `build/` to any static host that uses HTTPS. Browsers only install apps and allow
offline use over HTTPS. Keep the same web address between releases, because the records belong
to that address. Serve `sw.js` without long caching.

## Prompts on the customer's phone (optional)

Without this section the app records payments by hand. To let sellers send M-Pesa prompts
(STK push), publish the relay in `relay/`, a Cloudflare Worker. It is needed because Daraja
sends payment results to a public address, which a browser does not have.

1. Set `APP_ORIGIN` in `relay/wrangler.jsonc` to the address of your published app.
2. Publish the relay:

   ```bash
   cd relay && npm install && npm run deploy
   ```

3. Build the app with the address of the relay:

   ```bash
   VITE_RELAY_URL=https://your-relay.example npm run build
   ```

Each seller then enters their own Daraja keys in Settings. Start with the sandbox keys. The
relay passes the keys to Safaricom without storing them, and keeps each payment result for at
most a day.
