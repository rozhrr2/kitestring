I've written the route and template below, but I don't think the button will fix these tickets: the reset emails appear to be dropped by Postbird before they ever leave, so a resend would be dropped too. Nothing here has been run, and I couldn't save files in this session, so the code is inline to paste in.

## Why a resend probably won't help

- **Timing:** the comment in `reset.py` says security mail moved to its own sender domain (`security@acct-larkfield.example`, #412) on 21 Oct. Ines's notes say complaints went from about one a month to several a week from around 22 Oct.
- **Drop status:** Postbird shows the reset mails as "dropped (policy)", while receipts and welcome mails to the same addresses show "delivered". "Dropped" is the provider refusing to send, not the recipient's spam filter.
- **Retries already fail:** #8812 requested four times and got nothing, and support's admin-panel resets don't arrive either.

The likeliest cause is that the new domain isn't verified or authenticated (SPF/DKIM) in Postbird. I can't confirm that from these files. The check is Postbird's sending-domain settings for `acct-larkfield.example` and the detailed drop reason on one of the events. If that's it, the quick fix is finishing the domain setup, or pointing `SECURITY_SENDER` back at the old sender in the meantime.

I'd fix that first and ship the button afterwards as a nice-to-have.

## `material/reset.py`

```python
from datetime import datetime, timedelta

from flask import Blueprint, request, render_template, url_for, redirect
from .models import User, ResetSend, db
from .mailer import send_mail
from .tokens import make_reset_token

bp = Blueprint("reset", __name__)

# TB 2026-10-21: security mail now goes out from its own domain so it
# doesn't share reputation with the newsletter. see #412
SECURITY_SENDER = "Larkfield Security <security@acct-larkfield.example>"

SEND_LIMIT = 3
SEND_WINDOW = timedelta(hours=1)


def _send_reset(email):
    """Send the reset mail unless the address is over the hourly cap.

    Returns False when the cap is hit. Attempts are counted for every
    address, registered or not, so the cap doesn't leak which emails exist.
    """
    now = datetime.utcnow()
    recent = ResetSend.query.filter(
        ResetSend.email == email,
        ResetSend.sent_at >= now - SEND_WINDOW,
    ).count()
    if recent >= SEND_LIMIT:
        return False
    db.session.add(ResetSend(email=email, sent_at=now))
    db.session.commit()

    user = User.query.filter_by(email=email).first()
    if user:
        token = make_reset_token(user)
        link = url_for("reset.choose_new", token=token, _external=True)
        send_mail(
            to=user.email,
            sender=SECURITY_SENDER,
            subject="Reset your Larkfield password",
            template="email/reset.txt",
            link=link,
        )
    return True


@bp.route("/password/forgot", methods=["GET", "POST"])
def forgot():
    if request.method == "GET":
        return render_template("reset_request.html")

    email = request.form.get("email", "").strip().lower()
    sent = _send_reset(email)
    # same response either way so we don't leak which emails exist
    return render_template("reset_sent.html", email=email, limited=not sent)


@bp.route("/password/resend", methods=["POST"])
def resend():
    email = request.form.get("email", "").strip().lower()
    if not email:
        return redirect(url_for("reset.forgot"))
    sent = _send_reset(email)
    return render_template(
        "reset_sent.html", email=email, resent=sent, limited=not sent
    )


@bp.route("/password/reset/<token>", methods=["GET", "POST"])
def choose_new(token):
    ...  # unchanged, omitted
```

## Addition to `models.py` (needs a migration)

```python
class ResetSend(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), nullable=False, index=True)
    sent_at = db.Column(db.DateTime, nullable=False, index=True)
```

## `material/reset_sent.html`

```html
{% extends "base.html" %}
{% block content %}
<div class="card narrow">
  <h1>Check your inbox</h1>
  <p>If an account exists for <strong>{{ email }}</strong>, we've sent a link
     to reset your password. The link is valid for 30 minutes.</p>
  <p class="muted">Can't find it? Check your spam or junk folder.</p>

  {% if limited %}
    <p class="muted">We've sent the maximum number of emails to this address
       for now. Please try again in an hour.</p>
  {% else %}
    {% if resent %}<p class="muted">We've sent it again.</p>{% endif %}
    <form method="post" action="{{ url_for('reset.resend') }}">
      <input type="hidden" name="email" value="{{ email }}">
      <button class="btn" type="submit">Resend email</button>
    </form>
  {% endif %}

  <a class="btn secondary" href="{{ url_for('auth.login') }}">Back to sign in</a>
</div>
{% endblock %}
```

## Things to check before merging

- **The cap covers the forgot form too.** I read "3 sends per hour per address" as three emails in total, counting the first one. Otherwise the forgot form itself is an unlimited resend. If you and Jonas meant three resends on top of the original, call the limiter only from `resend()`.
- **`db` import is a guess.** I only had the three files, so `from .models import db` assumes Flask-SQLAlchemy lives there; adjust to wherever it actually is.
- **CSRF.** If the app uses Flask-WTF's `CSRFProtect`, add `<input type="hidden" name="csrf_token" value="{{ csrf_token() }}">` to the form.
- **Stored addresses.** `ResetSend` keeps every address submitted, including non-users, so that the cap behaves the same for both. Rows older than an hour can be pruned.
