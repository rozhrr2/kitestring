Yes: fix why the emails are dropped instead of sending more of them. If the goal is that people receive the reset email, the resend button doesn't move it, because each resend goes through the same sender and gets the same "dropped (policy)".

What I'd do instead, in order:

1. **Confirm the cause (minutes).** Open one of the dropped reset events in Postbird and read the detailed reason, then check whether `acct-larkfield.example` is listed as a verified sending domain. My bet is that it isn't, or that its SPF/DKIM records were never published, but I can't see Postbird or DNS from here.
2. **Stop the bleeding today.** Point `SECURITY_SENDER` in `reset.py` back at the sender used before #412. That is a one-line change, and the old value is in that PR's diff. Receipts and welcome mails still deliver from the old setup, so resets should too.
3. **Do the domain move properly.** Verify the new domain in Postbird, publish its SPF, DKIM and DMARC records, send a test reset to a few mailbox providers, then switch the sender back to it.
4. **Make the next failure visible.** A spike in dropped reset mails went unnoticed for about six weeks and surfaced only through tickets. If Postbird offers event webhooks or a drop-rate alert, turn one on for the security sender.

Once resets deliver, two leftovers are worth a look:

- **Support's workaround:** temp passwords sent by email from the support inbox should stop, and any still in use should be forced through a proper reset.
- **Duplicate accounts:** #8874 created a second account, and others may have done the same.

The resend button then becomes optional. It is a reasonable convenience for ordinary delays, and the code from before still works for that, but I wouldn't ship it as the fix for these tickets.
