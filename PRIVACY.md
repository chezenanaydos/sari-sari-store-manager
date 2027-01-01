# Privacy

Last updated: January 1, 2027

This describes what the current version (0.4) stores. Update it whenever that changes.

## If you create an account

The server's database stores:

- your username, and your full name and email if you give them;
- a scrambled (salted scrypt hash) version of your password, never the password itself;
- a scrambled sign-in token and its expiry date;
- supermarket prices you save while signed in: the product, supermarket, price, and date. Other accounts cannot see them.

If you use Google, Microsoft, or GitHub to sign in, that company tells us your name, email, and account ID. We save those, and GitHub may also give us your GitHub username. We never receive your password for that account, and we do not keep access to it after you sign in.

One cookie, `zen_session`, keeps you signed in for up to 30 days. Another cookie, `sarimi_oauth`, lasts up to 10 minutes while you sign in with one of those companies. Both are needed for sign-in and are not used for ads or tracking.

## What stays in your browser

Sales, stock, grocery entries and photos, edited prices, supermarket prices saved without signing in, monthly expenses typed in the calculator, your GCash QR picture, and display choices are saved only in the browser you use. They are not sent to the server, so:

- clearing your browser data deletes them;
- they do not appear on your other devices;
- anyone who uses the same browser profile can see them.

If you write down a customer's name or debt, please treat it as private.

## Sharing

The app has no ads or analytics, and its code does not send your store information to other companies. If you choose Google, Microsoft, or GitHub sign-in, that company knows you signed in to Sarimi. The company that hosts the website or database may process it to keep the service running.

## Your choices

You can use the app without an account. To see, correct, or delete your account information, contact https://github.com/chezenanaydos. Do not post passwords or personal details in a public GitHub issue.
