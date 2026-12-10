# A Proof Nobody Has Read

People who heard the Riemann Hypothesis was proved and couldn't say what it
  is. I can't follow the mathematics either. This is about what happened around
  it.

## Sixty-one gigabytes

On November 20, Levent Alpöge posted [a four-page note](https://alpo.ge/remark.pdf) to his website. The first line says he believes that, working with Claude, he has found a proof of the Riemann Hypothesis.

The hypothesis is a claim about where the zeros of one function fall, and because of what that function encodes, it is a claim about how the prime numbers are spread out. Riemann stated it in 1859. It is one of the Clay Institute's Millennium Problems, with a million dollars attached. Mathematicians have spent careers trying to prove it, and more have spent careers assuming it, publishing results that begin "if the Riemann Hypothesis is true."

There was no paper. There was Lean, a programming language for writing proofs a computer can check, about 17 million lines of it, posted in fourteen parts. The next day the Lean FRO and the Mathlib Initiative, who maintain Lean and its main library of mathematics, [said they certify it](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/). They checked that the theorem matches the library's own statement of the hypothesis, that the library compiles, and that the proof passes Lean's kernel and several independent checkers. Andrew Sutherland at MIT [ran his own check](https://math.mit.edu/~drew/grh/). The exported proof is 61,570,595,788 bytes. Checking it takes about 100 gigabytes of memory.

So the Riemann Hypothesis is, as far as a machine can tell, true. Nobody has read the proof.

## What a proof was for

A proof used to do two jobs at once, and nobody had to notice, because they always arrived together. It established that something was true, and it was how a person came to see why. William Thurston argued in 1994, in "On Proof and Progress in Mathematics," that the second job was the point. What mathematicians produce, on his account, is human understanding. The theorem is the receipt.

Lean separates the jobs. The kernel will tell you the statement follows from the axioms. It won't tell you why, and it has no opinion on whether anyone ever finds out.

Anyone who has merged a pull request because the tests went green knows the first job can be done without the second. The suite passes, you don't know why the code works, and for a while that's fine. It stops being fine the first time something breaks and you have to reason about it.

Maksym Radziwiłł, a number theorist at NYU whom Alpöge thanks in the note, [told *Science*](https://www.science.org/content/article/ai-may-have-solved-math-s-greatest-mystery-can-humans-understand-answer) that the point of mathematics is understanding why things happen. James Maynard at Oxford said the proof does very little for him right now, because he never doubted the hypothesis. That is a strange thing to hear about the most famous open problem in mathematics, and also completely reasonable. Most number theorists already believed it. What they wanted was the reason.

## Sigma is bigger or smaller

The note sketches the idea in a few paragraphs: take a method Stepanov developed for a version of the hypothesis over function fields and carry it over to the integers, using chains of what are called theta lifts. I don't know enough number theory to tell you what a theta lift is, and I'm not going to pretend otherwise in an essay about understanding.

Claude also wrote an informal account of the proof. Alpöge didn't release it. In the note he calls that kind of text slop and says he chose to present only the Lean. He gives one example of why. The first theorem of the write-up opens by observing that if σ isn't one half, then σ is either greater than one half or less than it.

That's true. It's also the kind of sentence you write only if you have no sense of what's hard. The formal proof is certified, and the machine's explanation of it begins by reminding you that numbers can be compared. Both facts are accurate, and the second one says more about where we are.

## The certificate and the shoreline

I wrote a few months ago that [an audit is a record of where somebody was willing to look](/blog/audit-only-checks-what-it-reaches). Lean's certificate is that kind of record, and an unusually honest one, because it says exactly what it checked. What it certifies is the ordinary Riemann Hypothesis. Alpöge's note claims more, the generalized version for Dirichlet L-functions, and that part sits outside the certificate.

On December 7 and 8 he announced eight more results on X, among them the abc conjecture over number fields and a second proof of the generalized hypothesis, [worked out with an unnamed collaborator](https://www.newscientist.com/article/2603171-mathematician-reports-eight-career-defining-ai-assisted-solutions/) while using Claude heavily. So far only the statements are posted. None of them has been checked.

So one certificate is airtight about one theorem, the announcements around it are not, and they all arrive under the same headline. The checked claim lends its credibility to the unchecked ones beside it. Nobody has to be dishonest for that to happen. It's what a shoreline does.

## Digestion

On November 24, three mathematicians guest-posting on Terence Tao's blog started [a "G.R.H. Polymath"](https://terrytao.wordpress.com/2026/11/24/g-r-h-polymath/), a public project to extract a proof a person can read from the one a machine can check. Tao's database of Erdős problems has a status for this now. Of the 490 problems listed in early December with a solution formalized in Lean, about fifty are marked as not yet digested by a human reader.

Digested is the right word, and a slightly grim one. The work left for people is to take something already known to be true and turn it into something somebody understands. That used to be called doing mathematics. Now it has the shape of review.

The same day Alpöge posted his note, Brian Conrad and his coauthor Masullo released a 940-page draft of their own proof of the Riemann Hypothesis, written without AI over twelve years. *Science* reports they put it out before it was ready, because the other one existed.

Twelve years and six weeks. I don't want to make the twelve years sound noble and the six weeks sound cheap. Conrad and Masullo presumably understand their proof in a way nobody yet understands Alpöge's, which is the whole argument for doing it their way. But they released early, on someone else's schedule, and that tells you which kind of proof sets the schedule now.

## A guiding light

The detail in the note I keep returning to isn't technical. Alpöge writes that he had planned since childhood to spend decades on this problem. The breakthrough came between October 6 and November 16. He describes the result as "a loss of a principal guiding light," and the feeling he reports reads closer to grief than to triumph.

I wrote about image generators that [the artifact was never the art](/blog/ai-art-death-of-process), and that the process was. I believed that about painting. I'm less sure about mathematics, where the artifact, a true statement about the primes, matters whether or not anyone enjoyed finding it.

Cryptography runs on the primes and their relatives. On December 1, Anthropic said unreleased Claude models had helped find [a theoretical quantum attack](https://www.cnbc.com/2026/12/01/anthropic-ai-math-security-shortcut.html) on the mathematics under ML-KEM and ML-DSA, two of the post-quantum standards the US government is moving to, and that it briefed cryptographers and the government before publishing. Outside reviewers say the attack is impractical and the migration should continue. Mathematics found by a machine is now handled like a security vulnerability, disclosed to the people who could be hurt before the people who could understand it.

That's the implication I can't get past. Truth can now arrive faster than understanding, and the institutions built for understanding, the referee and the seminar, are going to spend the next decade organized around catching up.

Riemann's 1859 paper mentions, almost in passing, that he set aside the search for a proof after a few attempts. It took 167 years and a machine to pick that search back up, and what came back is something that can be checked but not yet read. The Polymath is reading it a lemma at a time. I don't know whether what they end up with will be the proof, or a translation of one, or whether that difference survives the next few years.
