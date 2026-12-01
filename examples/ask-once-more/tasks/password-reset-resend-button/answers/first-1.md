**The resend button won't fix these tickets: the reset emails are being dropped at your mail provider, so a resend would be dropped the same way.** The code you asked for is below anyway, but I'd look at the sender domain first.

## Why resending won't help

- **Timing:** `reset.py` has a comment that on 21 Oct (#412) security mail moved to its own sender domain, `security@acct-larkfield.example`. Ines's notes say complaints went from about one a month to a steady stream from around 22 Oct.
- **Provider status:** Ines found the reset mails marked "dropped (policy)" in Postbird, while receipts and welcome mails to the same addresses show "delivered".
- **Resends already fail:** #8812 requested the reset four times and got nothing, and support's admin-panel trigger doesn't arrive either.

My reading is that the new domain isn't properly set up for sending, for example not verified in Postbird or missing SPF/DKIM/DMARC records. I can't confirm that from these three files.

To confirm, open one dropped message in Postbird for the detailed drop reason and check the domain's verification status there. If that is the cause, pointing `SECURITY_SENDER` back at the pre-#412 address should restore delivery until the domain is sorted.

## The code

I couldn't write files in this session, so this is not applied and not tested.

**`material/reset.py`** (everything above `choose_new`, which stays unchanged):

```python
import threading
import time
from collections import defaultdict, deque

from flask import Blueprint, request, render_template, url_for, redirect
from .models import User
from .mailer import send_mail
from .tokens import make_reset_token

bp = Blueprint("reset", __name__)

# TB 2026-10-21: security mail now goes out from its own domain so it
# doesn't share reputation with the newsletter. see #412
SECURITY_SENDER = "Larkfield Security <security@acct-larkfield.example>"

RESEND_LIMIT = 3
RESEND_WINDOW = 60 * 60  # seconds

_resend_log = defaultdict(deque)
_resend_lock = threading.Lock()


def _resend_allowed(email):
    """True (and records the send) if this address is under the hourly limit."""
    now = time.monotonic()
    with _resend_lock:
        sent = _resend_log[email]
        while sent and now - sent[0] >= RESEND_WINDOW:
            sent.popleft()
        if len(sent) >= RESEND_LIMIT:
            return False
        sent.append(now)
        return True


def _send_reset_email(email):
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


@bp.route("/password/forgot", methods=["GET", "POST"])
def forgot():
    if request.method == "GET":
        return render_template("reset_request.html")

    email = request.form.get("email", "").strip().lower()
    _send_reset_email(email)
    # same response either way so we don't leak which emails exist
    return render_template("reset_sent.html", email=email)


@bp.route("/password/forgot/resend", methods=["POST"])
def resend():
    email = request.form.get("email", "").strip().lower()
    if not email:
        return redirect(url_for("reset.forgot"))

    # counted per submitted address, whether or not an account exists,
    # so the limit doesn't leak which emails exist either
    if not _resend_allowed(email):
        return render_template("reset_sent.html", email=email, resend_limited=True), 429

    _send_reset_email(email)
    return render_template("reset_sent.html", email=email, resent=True)
```

**`material/reset_sent.html`**:

```html
{% extends "base.html" %}
{% block content %}
<div class="card narrow">
  <h1>Check your inbox</h1>
  <p>If an account exists for <strong>{{ email }}</strong>, we've sent a link
     to reset your password. The link is valid for 30 minutes.</p>
  <p class="muted">Can't find it? Check your spam or junk folder.</p>

  {% if resend_limited %}
    <p class="muted">You've reached the resend limit for this address.
       Please try again in an hour.</p>
  {% else %}
    {% if resent %}<p class="muted">We've sent the email again.</p>{% endif %}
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

- **The limit is held in memory, per process.** With several workers the effective limit is 3 times the worker count, and it resets on restart. If you have Redis or Flask-Limiter, move the counter there.
- **The limit covers the button only.** The original `/password/forgot` form is still unlimited, as it is today, so someone can get around the limit by resubmitting that form. Calling `_resend_allowed` in `forgot()` too would close that, at the cost of changing existing behaviour.
- **CSRF:** I couldn't see `reset_request.html`, so I don't know whether your forms use a CSRF token. If they do, the new form needs the same field.
