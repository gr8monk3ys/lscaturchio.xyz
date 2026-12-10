# Five People, Five Phases

People who have worked somewhere with more than one team and noticed that the
  software had the same number of pieces. No background in management theory
  assumed.

## Eight people, two compilers

A contract research organization once had eight people and two compilers to write, one for COBOL and one for ALGOL. Melvin Conway tells the story in [three sentences](https://www.melconway.com/Home/Committees_Paper.html). After some early estimates of difficulty, five people went to COBOL and three to ALGOL. "The resulting COBOL compiler ran in five phases, the ALGOL compiler ran in three."

Nothing in the paper suggests anyone concluded that COBOL is a five-phase problem. The phases were people, and the boundaries between them were the places where one person handed work to another.

Conway put the anecdote in a paper called "How Do Committees Invent?" and sent it to the *Harvard Business Review* in 1967. HBR [rejected it](https://www.melconway.com/Home/Conways_Law.html) on the grounds that he had not proved his thesis. *Datamation* published it in April 1968. Fred Brooks later cited it in *The Mythical Man-Month* and called the idea "Conway's Law." The name stuck.

Forty-two years after publication, Conway added a note to the top of the paper on his own site. [Perhaps its most remarkable feature](https://www.melconway.com/Home/Committees_Paper.html), he wrote, "is that it made it to publication with its thesis statement in the third-last paragraph." So here it is, from that paragraph: organizations which design systems "are constrained to produce designs which are copies of the communication structures of these organizations."

## A proof in quotation marks

The argument Conway offered HBR is short, and he called it a ["proof"](https://www.melconway.com/Home/Committees_Paper.html), with the quotation marks. Draw any system as a graph, with subsystems as circles and the lines between them as the places where they communicate. For every circle there is a group of people who designed it. Now take any two circles joined by a line. For those parts to work together, the two groups that designed them must have negotiated an interface and agreed on it. Where there is no line, there was nothing to negotiate. So the graph of the system and the graph of the people who talk to each other come out the same shape, or the second is a collapsed version of the first.

The interface, in this reading, is a conversation that happened. Every place where your code calls someone else's code is a record of a meeting or a thread, and every place where two parts of a system ignore each other is a record of two groups that never had to talk.

Conway was candid about how much weight the step could bear. In a footnote he allows that the claim [may be trivial](https://www.melconway.com/Home/Committees_Paper.html), "hinging on the definition of meaningful negotiation." Or it may come from something less flattering: "one design group almost never will compromise its own design to meet the needs of another group unless [doing so is] absolutely imperative." The second reading is the one anyone who has shipped software inside a company will recognize. Teams do not merge their designs. They agree on the smallest surface where the two can touch, and they defend it.

From there he draws the line that does the real damage. Organizing a design team means some design decisions have already been made, "explicitly or otherwise," because some alternatives need communication paths that do not exist. "Therefore, there is no such thing as a design group which is both organized and unbiased."

He meant the word design broadly. His examples run from a weapon system to an airplane crash investigation, which he treats as a theory with subtheories, each assigned to someone.

## Copies of the org chart

His most compressed example takes two sentences. Two military services were directed by their commander-in-chief to develop a common weapon system for both of their needs. ["After great effort they produced a copy of their organization chart."](https://www.melconway.com/Home/Committees_Paper.html)

That line is dry enough to read as a joke, and Conway said on his site that the law [was not intended as one](https://www.melconway.com/Home/Conways_Law.html), quoting a description he endorsed: "a valid sociological observation." The observation took a while to get measured.

In a 2008 working paper, Alan MacCormack, John Rusnak and Carliss Baldwin of MIT and Harvard Business School [tested it on source code](https://www.hbs.edu/ris/Publication%20Files/08-039_1861e507-1dc1-4602-85b8-90d71559d85b.pdf). Their natural experiment was software that does the same job built by two kinds of organization: commercial firms, whose people are tightly coupled by shared goals, structure and behavior, and open source communities, whose contributors are loosely coupled by comparison. They matched five pairs of products by function and size, and measured each codebase's "propagation cost," the share of the system that can be affected, on average, when you change one randomly chosen file.

Solaris, the commercial operating system, came out at over 22%. For a system that size, the authors note, a change to one source file has the potential to impact over 2,400 others. Linux was around 7%. In every one of the five pairs the product from the loosely coupled organization was more modular, and the authors described the evidence for the mirroring hypothesis as "strong."

The reason is not mysterious once you have Conway's graph in mind. People who share an office and a manager can lean over and ask. Their code leans over and asks too, into whatever function is nearest, because the conversation that would have made that dependency expensive never had to happen. Contributors who only meet through a mailing list and a patch queue need narrow interfaces between their parts, since a narrow interface is the only kind they can negotiate at that distance.

The FBI's Virtual Case File, which I wrote about in [an earlier essay on Gall's law](/blog/every-working-system-was-small), was built by eight teams working in parallel whose pieces later proved too hard to combine. Conway would not have been surprised by the eight. He might have asked who decided on eight, and when.

## Where the mirror breaks

In 2016 Lyra Colfer and Carliss Baldwin went looking for the exceptions. Their working paper, ["The Mirroring Hypothesis: Theory, Evidence and Exceptions"](https://www.hbs.edu/ris/Publication%20Files/16-124_7ae90679-0ce6-4d72-9e9d-828872c7af49.pdf), reviews 142 empirical studies, most published between 2000 and 2015. Across the industry and firm studies, the pattern held. Of the descriptive ones, 70% found strong evidence of mirroring, 22% found partial support, and 8% found none.

The open collaborative projects, most of them software, were different. There the majority of descriptive studies, 56%, did not support the hypothesis. Colfer and Baldwin's explanation is that digital tools make possible new modes of coordination, which let groups deviate from the classical mirroring seen within firms. A version control system and a public issue tracker are communication structures too. They just do not look like an org chart.

They also found firms that broke the mirror on purpose, and the cases are instructive because of what it cost. When open source developers rejected Mozilla's code because it was too complex, a team at Netscape redesigned the codebase to keep the same functionality with a higher degree of modularity. Black and Decker built a modular power tool platform through "an intense collaborative effort across multiple functional units," and Sony designed the Walkman the same way. In each case, the authors write, the people involved "worked against their own organizational tendencies." Modular architectures, they add, "do not arise naturally within firms," where it is very common for theoretical modules to collapse into one large interconnected system.

So the law bends. It bends when someone makes it the top priority and pays for it, and it bends when people find a way to talk that is not the reporting line. Neither of those is the default. Colfer and Baldwin also describe a mirroring "trap," in which firms organized around their current architecture fall victim to architectural innovations arising outside their boundaries.

## His current favorite

The paper's last pages turn from compilers to budgets. The greatest single common factor Conway finds behind many of the poorly designed systems of his day is ["the availability of a design organization in need of work."](https://www.melconway.com/Home/Committees_Paper.html) Once an organization exists, it will be used, and once it is used, the system will have its shape. A manager whose prestige and power are tied to the size of his budget will expand his organization, and by Conway's graph the design acquires a seam for each new group.

His conclusion is modest: a design effort "should be organized according to the need for communication," and because the first design is almost never the best one, the organization has to stay flexible enough to change when the design does. That is a management principle. It is also a description of how rarely it happens, since voluntarily abandoning a design is "painful and expensive," and the uncertainty it admits is, in his word, "unflattering."

The note he added decades later points somewhere else. He invites readers to look around for applications, and offers his own. ["My current favorite](https://www.melconway.com/Home/Committees_Paper.html) is the complex of social issues encompassing poverty in America: access to labor markets, housing, education, and health care. After reading the paper, think about how the structures of our various governments affect their approaches to this system."

He does not say what you will find. Read with his graph in mind, though, a person who is poor is a single node with lines running to a housing agency, a benefits office, a clinic, a school district and an employment program, each designed by a separate group that may never have had to negotiate with the others. The interfaces between them are wherever the person carries a form from one building to the next. Nobody designed that seam on purpose. It is where the org chart ends.
