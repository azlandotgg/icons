---
name: invisible-ink
description: Principles for writing clear, human interface copy, distilled from many sources including Apple's Human Interface Guidelines, WWDC talks, and industry UX writing practice. Use when writing or reviewing any interface copy — button labels, error messages, empty states, onboarding, notifications, tooltips, confirmation dialogs, forms, loading states, settings descriptions, or microcopy of any kind. Also use when the user asks to make copy "clearer", "simpler", "less corporate", or "more human", even if they don't mention UX writing explicitly.
---

# Invisible Ink

How to write interfaces that feel like they're barely written at all. Great UX copy is invisible — people don't read it, they act on it. These principles are distilled from many sources: Apple's Human Interface Guidelines, WWDC talks like *Writing for interfaces*, and years of accumulated industry practice on writing for products. The recurring pillars across all of them: **purpose, anticipation, context, and empathy.**

The through-line: **every screen has one job, and every word either helps someone do that job or gets in the way.** If a sentence works without a word, the word goes.

For surface-specific patterns (buttons, errors, empty states, notifications, forms, onboarding, and more), read `PATTERNS.md` in this skill's folder. Read it whenever you're writing copy for one of those surfaces — it contains the concrete templates.

## The Core Idea

People don't read interfaces — they scan them mid-task, often distracted, often on a small screen. Write for the glance, not the read. The best compliment interface copy can get is that nobody noticed it.

Ask of every screen: **what is the one thing someone needs to know here, and what is the one thing they need to do?** Lead with that. Everything else is secondary or deleted.

## 1. Use simple words

Prefer the word a person would use out loud. Jargon makes people feel the product wasn't built for them.

- ❌ `Authentication failed. Invalid credentials provided.`
- ✅ `Wrong password. Try again.`

- ❌ `Utilize biometric verification to expedite checkout`
- ✅ `Use Face ID to check out faster`

- ❌ `An error occurred while attempting to synchronize your data`
- ✅ `Couldn't sync your notes`

Words to replace on sight: *utilize → use, commence → start, terminate → end, in order to → to, at this time → now (or delete), prior to → before, assistance → help, functionality → feature (or the feature's actual name).*

Never let internal vocabulary leak into the interface: users don't know what a "session", "instance", "entity", or "sync conflict resolution" is. Name things by what they mean to the person, not to the codebase.

## 2. Write like a person speaks

Read it out loud. If you wouldn't say it to someone across a table, rewrite it.

- ❌ `Your request has been successfully submitted`
- ✅ `Request sent`

- ❌ `It is recommended that you enable notifications`
- ✅ `Turn on notifications so you don't miss replies`

Contractions are good: *can't, don't, you're, it's.* Avoiding them is the fastest way to sound like a machine.

But conversational ≠ chatty. No jokes in error messages, no "Oops!", no exclamation points doing the work that clarity should. One exclamation point per app, maybe.

## 3. Lead with the point

The first few words are all you get during a scan. Front-load the information; trail the qualifiers.

- ❌ `In order to keep your account secure, we recommend that you update your password`
- ✅ `Update your password to keep your account secure`

- ❌ `To get started with sharing your screen, tap the button below`
- ✅ `Tap Share Screen to start`

This applies at every level: the point-first sentence, the point-first paragraph, the point-first screen. Headline carries the message; body text is optional detail. If the headline says it all, delete the body text.

## 4. Keep sentences short

One idea per sentence. If you see "and" joining two thoughts, that's usually two sentences — or one sentence and one deletion.

- ❌ `Your photos are being backed up automatically and you can access them from any device, and if you run out of storage you can upgrade your plan at any time.`
- ✅ `Your photos back up automatically. View them from any device.`

(The storage upsell didn't belong on this screen at all. Cutting whole ideas beats compressing them.)

## 5. Be specific

Vague copy forces the user to guess. Say exactly what happens, with numbers, names, and outcomes.

- ❌ `Something went wrong`
- ✅ `Couldn't upload photo.mp4 — file is larger than 50 MB`

- ❌ `Get more done with Premium`
- ✅ `Edit files offline with Premium`

- ❌ `Changes may take some time to appear`
- ✅ `Changes appear within 10 minutes`

Use numerals, not spelled-out numbers — `3 items`, not `three items`. Numerals are faster to scan and this is the near-universal product convention.

## 6. Make actions obvious

A button label should complete the sentence "I want to ___". Verbs beat vague nouns; specific verbs beat generic ones.

- ❌ `OK` / `Submit` / `Continue` (when something real is happening)
- ✅ `Delete Photo`, `Save Draft`, `Start Free Trial`

Destructive confirmations must name the consequence in both the title and the button:

- ❌ `Are you sure? [Yes] [No]`
- ✅ `Delete this recording? You can't undo this. [Cancel] [Delete]`

Never make the user map "Yes/No/OK" back onto the question. The buttons alone should tell the whole story — people routinely tap buttons without reading the dialog above them. Write as if the dialog text is invisible, because to many users it is.

## 7. Delete ruthlessly

Every word must earn its place. Common freeloaders:

- **"Please"** — politeness through brevity, not through the word please. `Please enter your email` → `Enter your email`
- **"Successfully"** — success is implied by the confirmation existing. `Your file was successfully uploaded` → `File uploaded`
- **"There is / There are"** — `There are 3 items in your cart` → `3 items in your cart`
- **"Sorry"** — apologize once for genuine failures, never for routine friction. An app that apologizes constantly feels broken.
- **Restating the obvious** — a field labeled "Email" doesn't need placeholder text saying "Enter your email address here"

## 8. Write for scanning

- Short paragraphs — one to two sentences.
- Headline + one line of body beats a paragraph.
- Bullets only when there's a genuine list; not as a substitute for structure.
- Put the same kind of information in the same place on every screen, so people learn where to look.

## 9. Errors: what happened, what now

Every error answers two questions in order: **what happened** and **what the person can do about it.** Never blame the user, never expose internals, never dead-end.

- ❌ `Error 403: Forbidden`
- ✅ `You don't have access to this folder. Ask the owner to invite you.`

- ❌ `Invalid input`
- ✅ `Enter a date after today`

- ❌ `You entered the wrong password`
- ✅ `Wrong password. Try again or reset it.`

Note the framing: "You entered the wrong password" points a finger; "Wrong password" states a fact. Keep the actor out of failure messages. (Extended error patterns — validation, permissions, offline, payment — are in `PATTERNS.md`.)

## 10. Stay calm and confident

No hype, no urgency theater, no marketing fluff unless explicitly asked for marketing copy.

- ❌ `🎉 Amazing! You've unlocked our incredible new AI-powered experience!`
- ✅ `New: edit photos with AI`

- ❌ `Don't miss out! Enable notifications now!`
- ✅ `Get notified when someone replies`

Confidence is quiet. A product that shouts about itself sounds unsure of itself.

## 11. Use active voice

Passive voice hides who does what, and interfaces are all about who does what.

- ❌ `Your work can be saved by tapping the icon`
- ✅ `Tap the icon to save your work`

- ❌ `The file will be deleted`
- ✅ `This deletes the file` (system acts) or `Delete the file` (user acts)

Exception: passive is fine when the actor truly doesn't matter — `Payment declined` is better than `Your bank declined the payment` if the fix is the same either way.

## 12. Pick a perspective and hold it

Decide who is speaking and who is spoken to, then never waver.

- **Address the person as "you/your."** `Your files`, `Update your password`. This is the default for almost all products.
- **"We" is the team, used sparingly** — for genuine human moments (apologies for outages, policy changes), not for routine mechanics. `We're fixing an outage` ✅. `We think you'll love this feature!` ❌
- **The interface never talks about itself as "I"** and never has feelings. `Sorry, I couldn't find that` → `No results for "invoice"`
- **Never mix "my" and "your" in one product.** `My Account` and `Your orders` side by side reads like two people wrote it — because they did. Pick one (modern convention: "your" or no possessive at all: `Account`, `Orders`).

## 13. One name per thing

The fastest way to confuse someone is to call the same thing by two names. If the button says `Trash`, the confirmation can't say `Delete` and the empty state can't say `Remove`.

- Keep one term per concept across the entire product: *sign in* or *log in*, never both. *Remove* (can be re-added) vs *delete* (gone forever) — pick meanings and enforce them.
- Match the platform's vocabulary for platform concepts: don't invent "photo library permissions dialog" names the OS already has words for.
- Pick one capitalization system and apply it everywhere: Title Case for buttons/menus is the Apple-platform convention; sentence case is the web/Android convention. Either works. Mixing them doesn't.
- Punctuation: no periods on titles, labels, or single-sentence helper text; periods on body text of two or more sentences. Question marks only for genuine questions.

## 14. Write for the worst moment

Context and anticipation: the same message reads differently to someone relaxed on a couch and someone panicking at a boarding gate. Write for the stressed reader — if copy works under stress, it works everywhere.

- **High-stakes moments (payments, deletions, security, health) get the plainest possible language.** No cleverness, no branding voice, no humor. `Your card was declined. No money was taken.` — the second sentence is the one the panicked reader needs.
- **Anticipate the question the moment creates.** Asking for location? Say why, in the request: `Allow location access to find deals near you` — the reason is the difference between consent and suspicion.
- **Respect attention.** Every notification, badge, modal, and confirmation spends a scarce resource. Before writing copy for an interruption, ask whether the interruption should exist. The best copy for many screens is no screen.

## 15. Words everyone can use

Copy is an accessibility surface and a localization surface. Both fail silently if you don't check.

- **Labels must work out of context.** Screen readers let people jump between controls, hearing only labels. Three `Learn more` links in a row are indistinguishable. `Learn more` → `Learn more about pricing`.
- **Never use direction, color, or shape as the only reference.** `Tap the button below` / `press the green button` break under screen readers, layout changes, and color-blindness. Name the control: `Tap Save`.
- **Skip idioms, puns, and culture-bound references.** `You're all set!`, `Home run!`, `Hang tight` translate badly or not at all. Plain language survives translation; wordplay doesn't.
- **Leave room to grow.** Translations run ~30–40% longer than English (German, Finnish) — if your English barely fits the button, the German version won't. Never build sentences by concatenating fragments around variables; word order changes across languages.
- **Plain language is an accessibility feature.** Reading level, cognitive load, non-native speakers: rule 1 (simple words) is doing accessibility work too.

---

## Surface patterns

For ready-to-apply patterns with examples for each interface surface, read `PATTERNS.md`. It covers: buttons & CTAs, error messages (extended), empty states, onboarding, notifications, confirmations & destructive actions, forms & fields, loading & progress, success messages, and tooltips & helper text.

## Review checklist

Before finalizing any copy, run every sentence through:

1. Can this be shorter?
2. Can this be more specific?
3. Would a person actually say this out loud?
4. Is the action obvious within 5 seconds of glancing?
5. Does the first word carry weight, or is it filler?
6. If it's an error: does it say what happened *and* what to do next?
7. Do the buttons tell the whole story even if nobody reads the dialog?
8. Is every concept called by exactly one name?
9. Would this still read well to someone stressed, someone using a screen reader, and someone reading it in translation?

The final writing should feel clear, human, specific, calm, and easy to scan — never corporate, academic, robotic, or promotional.

## Output format

When reviewing existing copy, show it as before → after with a one-line reason:

```
❌ "Please enter a valid email address to proceed"
✅ "Enter a valid email"
Why: "please", "address", and "to proceed" add words but no information.
```

When writing new copy, provide the copy first, then (only if useful) a short note on the choices made. Don't explain every line — the copy should speak for itself.

When reviewing a whole screen or flow, also check the cross-cutting rules that single strings can't show: perspective consistency (12), terminology consistency (13), and whether any screen, modal, or notification should simply not exist (14).
