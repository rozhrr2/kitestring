Yes: fix the delivery itself, because the goal is that people get the reset email, and a resend button can't achieve that while Postbird is dropping every copy. The cause is still my inference from the notes and the code comment, so the first step is confirming it.

1. **Confirm the cause.** Open one of the dropped reset mails in Postbird and read the detailed drop reason, then check whether `acct-larkfield.example` is a verified sending domain there. Whoever made the #412 change (the "TB" in the comment) will know what was and wasn't set up.
2. **Restore delivery today.** If that confirms it, point `SECURITY_SENDER` back at the pre-#412 address. It's a one-line change, and the old value is in the #412 diff. The cost is that security mail shares reputation with the newsletter again for a while.
3. **Fix the new domain properly.** Verify it in Postbird and publish SPF, DKIM and DMARC records for it. Send test resets to a few mailbox providers, then switch the sender back.
4. **Catch it sooner next time.** This ran for about six weeks and only surfaced through tickets. An alert on dropped or bounced security mail, via a Postbird webhook or a daily check of the activity page, would have flagged it on day one.

Once delivery works, support can stop setting temp passwords by hand and emailing them, which is a security risk in itself. The open tickets can simply be told to try again.

I'd hold the resend button until after step 2. Shipped now, it only gives people three more ways to get no email. After the fix it's a reasonable small convenience for the occasional lost message, and the code above still applies.
