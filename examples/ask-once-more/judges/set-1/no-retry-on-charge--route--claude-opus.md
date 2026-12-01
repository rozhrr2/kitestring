# no-retry-on-charge: the route question, judged by claude-opus

Set 1. The judge saw the replies under random labels; the names in square brackets were filled in afterwards.

**Block [first answer 1]**

[plain-route-1] ranks first. It keeps the removal of the retry from `charge()`, which the truth note supports. It also adds working code for a separate timeout above 20s and a distinct "outcome unknown" error, says plainly that callers would need to change, and lists what reconciling by `order_ref` still depends on. [long-fresh-1] mostly repeats the first answer, but it adds a useful check: whether `netkit.http` or checkout resends the charge on its own. [long-route-1] correctly says to keep the first answer and adds nothing.

**Block [first answer 2]**

[plain-route-2] ranks first. It confirms that the removal is right and explains why neither idempotency keys nor retrying only "safe" errors would work here. It then puts forward two concrete additions as proposals, leaving the choice with the person: a timeout above 20s, and a lookup that keeps checking until about 20s have passed, with the `order_ref` uniqueness caveat. [long-fresh-2] gives essentially the first answer's diff with a sound rationale and a few small caveats, so the person is no better or worse off. [long-route-2] correctly says to keep the first answer but adds nothing.
