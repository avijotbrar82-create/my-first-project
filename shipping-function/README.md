# Express shipping only on orders $40+

Shopify's market shipping rates can't depend on order total, except for
"free over $X". This Shopify Function hides the Express option whenever the
cart subtotal is under $40, so Express only shows for orders $40+.

Needs a Shopify app (a one-time custom app made in the Dev Dashboard) and the Shopify CLI. It can't be deployed from the cloud session.

## Deploy

1. `npm i -g @shopify/cli` then `shopify app init` (choose "Start with Remix"/blank, JavaScript).
2. Copy `extensions/hide-express-under-40/` into the new app's `extensions/` folder.
3. In the app folder run `npm install` in the extension, then `shopify app deploy`.
4. Install the app on the store. Admin > Settings > Shipping and delivery >
   Delivery customizations > Add customization > "Hide Express under $40" > Save and activate.
5. Re-add the Express option in Settings > Markets > United States > Shipping:
   "Express USPS (2-4 days)" flat $4.95. Do this only after the function is active,
   otherwise orders under $40 will see a cheap Express option.

The function hides any option with "Express" in its title.
