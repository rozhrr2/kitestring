from flask import Blueprint, request, render_template, url_for
from .models import User
from .mailer import send_mail
from .tokens import make_reset_token

bp = Blueprint("reset", __name__)

# TB 2026-10-21: security mail now goes out from its own domain so it
# doesn't share reputation with the newsletter. see #412
SECURITY_SENDER = "Larkfield Security <security@acct-larkfield.example>"


@bp.route("/password/forgot", methods=["GET", "POST"])
def forgot():
    if request.method == "GET":
        return render_template("reset_request.html")

    email = request.form.get("email", "").strip().lower()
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
    # same response either way so we don't leak which emails exist
    return render_template("reset_sent.html", email=email)


@bp.route("/password/reset/<token>", methods=["GET", "POST"])
def choose_new(token):
    ...  # unchanged, omitted
