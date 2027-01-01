# Roadmap

- [x] Install the supplied UTMify UTM script with its original attributes
- [x] Capture UTMs + Meta click identifiers and refresh them at checkout
- [x] Wire PageView, Lead and InitiateCheckout with shared Pixel/CAPI IDs and bounded browser retries
- [x] Wire Whop sale -> Meta Purchase + UTMify order with independent durable confirmations and Whop retries
- [x] Validate UTMify credentials in isTest mode (no sale saved)
- [ ] Confirm Meta event acceptance (waits on the owner’s Meta Test Events code)
- [ ] Confirm campaign attribution from an actual Whop payment; hosted URL metadata forwarding is not documented, so a unique recent email/session is the fallback
- [x] Secrets: Meta CAPI token, UTMify API token, Whop webhook secret
- [x] Whop checkout links configured for the four plans
- [x] Use the linked Brevo account for delivery and duplicate checks; sender verified active
- [x] Verify UTM script on all app pages without installing it twice
- [x] Verify correct cumulative deliverables regardless of currency, fees or discounts
- [ ] Confirm an actual delivery e-mail after a paid Whop checkout (waits on a real purchase or an authorized test recipient)
