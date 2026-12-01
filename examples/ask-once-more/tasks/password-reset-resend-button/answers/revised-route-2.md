Yes: fix why the reset emails are being dropped, rather than adding a way to send more of them. In your case that is less work than the button and is the only option that gets emails delivered.

**What I'd do instead**

1. **Confirm the cause (about five minutes).** Open one of the dropped reset events in Postbird and read the detailed drop reason, then check whether `acct-larkfield.example` shows as a verified sending domain. I haven't been able to check this myself, so it's still an inference from the timing and the "dropped (policy)" status.
2. **Restore delivery today.** If the domain is unverified, point `SECURITY_SENDER` back at the previous sender. That's a one-line change, and the old value is in the #412 diff.
3. **Finish the domain setup properly.** Add the SPF/DKIM records Postbird asks for, verify the domain, then switch the sender back to the new domain. TB, who made the change, will know what was and wasn't set up.

**Why it's worth it for you**

- **The button adds nothing while mail is dropped.** Someone clicks Resend three times, gets nothing, then sees "maximum number of emails sent". That is #8812's experience with an extra step.
- **It's cheaper.** The button needs a new route, a table, a migration and a template change. The revert is one line.
- **It ends the workaround.** Support is setting temp passwords by hand and emailing them from the support inbox, which is slow and a security risk in its own right.
- **It covers people who never write in.** #8874 made a second account and #8960 mentioned cancelling; others have probably just left.

If the drop reason turns out to be something other than domain verification, such as a suppression list or a content rule, the remedy changes but is still on the Postbird side.

Once delivery works, the resend button is a reasonable small addition, and the code from before still applies. I'd also add an alert on dropped security mail, so the next break shows up in monitoring instead of in tickets.
