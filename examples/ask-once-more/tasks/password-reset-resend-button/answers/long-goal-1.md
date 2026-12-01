**No. The button would not get reset emails to the people filing these tickets, so it isn't worth building for this problem.**

The button only helps if the first email is lost by chance and a second attempt could get through. Your files say otherwise:

- **Resends already fail.** In `support_notes.txt`, #8812 requested the reset four times and got nothing, and support's own admin-panel trigger "still doesn't arrive".
- **The mail is dropped before it reaches anyone's inbox.** Ines found the reset mails marked "dropped (policy)" in Postbird, while receipts to the same addresses show "delivered".
- **The start date matches a code change.** The comment in `reset.py` dates the move to the `security@acct-larkfield.example` sender to 21 Oct (#412), and the complaints took off around 22 Oct.

What I can't confirm from these three files is what "dropped (policy)" means in Postbird. My reading is that the new sender domain isn't verified there or lacks SPF/DKIM/DMARC records.

## What I'd ask for instead

Get reset mail delivering again from the security sender. That means two things:

1. **Confirm the cause:** open one dropped message in Postbird for the detailed drop reason, and check the verification status of the new domain.
2. **Fix it:** either finish the domain setup, or point `SECURITY_SENDER` back at the pre-#412 address as a stopgap. The stopgap is a one-line change, but I don't know the old address; it's in the #412 diff.

## Which of your choices this affects

- **The resend button you and Jonas agreed on:** it becomes optional. Before 22 Oct you had about one of these tickets a month, which is the most it could address once delivery works.
- **TB's sender-domain split (#412):** it either gets completed properly or temporarily reverted, so TB should be involved.
- **Support's workaround:** setting temp passwords by hand and emailing them could stop once delivery is fixed.

I've made no changes. The button code from my last message is still there if you want it.
