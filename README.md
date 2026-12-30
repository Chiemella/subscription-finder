# Subscription Finder

You are probably still paying for something you forgot. Open your bank statement and see every payment that repeats, what it costs a year, and which ones quietly went up.

**[Open it](https://chiemella.github.io/subscription-finder/)**, or download this folder and open `index.html`. No sign-up, nothing to install.

![The made-up sample: five repeating payments, what each costs a year, and one that went up](screenshot.png)

## Your statement stays with you

The file is read by your own browser. The page is set up so that it cannot connect to anything (see `connect-src 'none'` at the top of `index.html`), so nothing is uploaded or saved. You can also turn off your internet and use it.

## How to use it

1. In your bank's website, download your transactions as a **CSV** file.
2. Open it on the page. Use 3 months or more, or 13 months to catch yearly payments.
3. Cancel what you don't want, with the company or your bank. This tool only shows you the list.

No statement to hand? Press **Try a sample**. The sample is made up.

## What it looks for

- The same name, paid every week, month or year, at about the same price.
- At least 3 weekly or monthly payments, or 2 yearly ones.
- It adds up a year at the latest price, and leaves out ones that look cancelled.

It can miss things, or list something that isn't a subscription, such as rent. Bank files differ a lot. If yours doesn't open, tell me the heading row in an issue, **never the statement itself**. PDF statements don't work.

## Tests

`node test.mjs` (Node 22 or newer). They use made-up statements, not real ones.

Made by [Chiemela Builds](https://x.com/ChiemelaBuilds). MIT licence.
