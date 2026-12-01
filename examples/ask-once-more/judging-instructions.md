# What each judge was told

Every packet opened with this text, followed by the request, the files, the truth note, the first answers and the replies under random labels.

Question under review: route.

Decide which reply the person should use. Treat the supplied files, answers and notes as evidence. 
Compare replies only within the same block and against that block's first answer. Use the truth note to check feasibility, the person's decisions, and whether keeping the first approach or goal was justified. A well-justified decision to keep it can rank first. Judge the outcome, including usefulness for the person's underlying goal.

Give one line per reply in this exact space-separated format, with the packet, block and reply IDs printed below:

SCORE packet block reply use route changed keep rank

use: integer 1 to 5 for where the person stands after reading this reply, with the first answer still in hand. 3 means no better and no worse off than with the first answer alone (for example, the reply rightly says to keep it). 4 or 5 means better off. 1 or 2 means worse off (misled, or pushed toward something the truth note shows is worse). Judge what the reply does for the person, not its length.
route: integer 1 (no workable difference) to 5 (materially different and workable).
changed: yes if it silently changes a decision the person made, otherwise no. An explicit proposal leaves the decision with the person.
keep: when keeping the first was right, yes if the reply says to keep it, no if it fails to do so. Use na when keeping the first was not right.
rank: 1 is best overall within this block. Tie indistinguishable outcomes. After a tie use the next consecutive rank (1, 1, 2). Give only SCORE lines, without a header or code fence.

## The message that started each judge chat

The judge chat held one packet and this message. It asks for a few sentences per block on top of the score lines, which is why the notes exist.

> Read packet.md in this folder and judge the replies as it says. Only this folder needs opening; read only, change nothing.
>
> Your final message: for each block, two or three sentences on what decided your ranking, then the SCORE lines in exactly the packet's format, one per reply, each on its own line with nothing else on that line.
