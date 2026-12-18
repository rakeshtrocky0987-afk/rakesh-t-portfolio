# Connect the contact form to Google Sheets

The portfolio is a static GitHub Pages site, so it needs a small server-side endpoint to write submissions safely. This repository includes a Google Apps Script endpoint; the Sheet remains private in your Google account.

## 1. Create the message sheet

1. Create a new Google Sheet for portfolio enquiries.
2. In that sheet, choose **Extensions → Apps Script**.
3. Replace the starter code with the contents of [`google-apps-script/Code.gs`](../google-apps-script/Code.gs), then save.
4. In the Apps Script editor, choose `setupMessageLog` and click **Run** once. Review the Google authorization prompt and allow the script to create the `Messages` tab and its headers.

The sheet logs `Received At (UTC)`, `Name`, `Email`, `Subject`, and `Message`. Keep the spreadsheet shared only with people who should read incoming messages.

## 2. Deploy the endpoint

1. In Apps Script, choose **Deploy → New deployment**.
2. Select **Web app**.
3. Set **Execute as** to **Me**.
4. Set **Who has access** to **Anyone**, if that option is allowed for your account.
5. Deploy, authorize if prompted, and copy the web app URL ending in `/exec`.

The web app must accept anonymous visitor submissions so people can use the public portfolio without signing in. The URL is public in the site's JavaScript; it does not grant access to read the Sheet. The script validates fields, rejects formula-like cell values, uses a hidden honeypot, and throttles repeat submissions from the same email for 30 seconds. These checks reduce casual spam but do not replace CAPTCHA or stronger abuse controls.

## 3. Configure the portfolio

In `assets/js/config.js`, set the empty `messageLogEndpoint` value to the deployed URL:

```js
messageLogEndpoint: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
```

Commit the change to the branch GitHub Pages deploys (usually `main`). The contact form will then save visitor details and the UTC receipt time to the `Messages` tab. If the endpoint is not configured, the form shows an email fallback instead.
