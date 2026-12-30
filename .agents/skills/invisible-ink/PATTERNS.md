# Surface Patterns

Ready-to-apply patterns for each interface surface. Read the principles in `SKILL.md` first — these patterns assume them.

## Buttons & CTAs

The label completes "I want to ___". Specific verb + object when the action has consequences.

- ✅ `Save Draft` · `Delete Photo` · `Start Free Trial` · `Send to Alex`
- ❌ `Submit` · `OK` · `Yes` · `Click Here` · `Learn More` (as a primary action)

Rules:
- **Verb-first for actions, noun-only for navigation.** `Export PDF` (does something) vs `Settings` (goes somewhere).
- **The primary button repeats the screen's promise.** If the screen says "Choose a plan", the button is `Choose Plan`, not `Continue`.
- **Pairs must be parallel and unambiguous.** `[Cancel] [Delete]` ✅ — `[Cancel] [Yes]` ❌. If both options are actions, name both: `[Save Draft] [Discard]`, never `[Discard] [Cancel]` (cancel what?).
- **Don't set false expectations.** `Sign Up — It's Free` only if the whole flow is free, not just this screen.

## Error messages (extended)

Formula: **what happened + what to do next.** No blame, no internals, no dead ends. Match the message to the fix:

**Validation (user can fix it now):** say the requirement, not the failure.
- ❌ `Invalid phone number`
- ✅ `Enter a phone number with 10 digits`

**Permission / access:** name the path to access.
- ❌ `Access denied`
- ✅ `Only the folder's owner can delete it. Ask them, or duplicate the folder instead.`

**Offline / network:** state what still works and what happens on reconnect.
- ❌ `Network error. Try again later.`
- ✅ `You're offline. Your edits are saved and will sync when you're back.`

**System failure (user can't fix it):** own it, give a workaround or a timeframe.
- ❌ `An unexpected error occurred (code 500)`
- ✅ `Something broke on our end. Your data is safe — try again in a few minutes.`

**Payment (high stakes — plainest possible language):** always state what did and didn't happen.
- ❌ `Transaction failed`
- ✅ `Your card was declined. No money was taken. Try another card or contact your bank.`

Inline validation fires *after* the person leaves the field, never on the first keystroke. Nobody's email is valid three characters in.

## Empty states

An empty state is not an apology — it's the start of a path. Formula: **what goes here + how to put the first one here.**

- ❌ `No projects found.`
- ✅ `Projects you create will show up here. [Create Project]`

- ❌ `Your inbox is empty.` (after a search: wrong — this isn't an empty inbox)
- ✅ `No results for "invoice". Check the spelling or try a broader word.`

Distinguish the three empty states — they need different copy:
1. **First use** — teach and invite: `Scan your first receipt to start tracking expenses.`
2. **Cleared by the user** — celebrate briefly, don't nag: `All caught up.`
3. **No results** — explain why and offer a way out: `No files match your filters. [Clear Filters]`

## Onboarding

- **One idea per screen.** If a screen needs three sentences, it's three screens or (better) zero — cut it.
- **Show value before asking for anything.** Permissions, accounts, and notifications come after the person has seen why they'd want to say yes.
- **Teach in the moment, not upfront.** People forget tour content immediately. Prefer a hint on first contact with a feature over a slideshow before it.
- **Always skippable, never punished for skipping.**

- ❌ `Welcome to Fluxo! Fluxo is a revolutionary platform that reimagines how teams collaborate on...`
- ✅ `Turn meetings into shareable notes. Record your first one to see how.`

## Notifications

A notification is copy that interrupts someone's life. It must survive the lock screen: no context, one glance, possibly hours later.

- **Front-load the payload.** The first ~40 characters may be all that shows.
  - ❌ `You have received a new message from Dana`
  - ✅ `Dana: "Running 10 min late"`
- **Never restate what the notification is.** It's obviously new and obviously a notification.
  - ❌ `New notification: your order status has changed`
  - ✅ `Order shipped — arriving Thursday`
- **Would the person thank you for this?** If a notification serves the product's engagement metrics rather than the person, the right copy is no notification.

## Confirmations & destructive actions

- Ask only when the action is destructive, expensive, or irreversible. Confirming everything trains people to click through everything.
- Title = the question with its object. Body = the consequence. Buttons = the outcomes.

```
Delete "Q3 Report"?
This deletes the file for all 4 collaborators. You can't undo it.
[Cancel]  [Delete]
```

- The destructive button never gets the visual or verbal default. `[Cancel]` is safe and boring; that's the point.
- Prefer undo over confirmation when the action is reversible: `Message archived. [Undo]` is faster and kinder than asking first.

## Forms & fields

- **Labels live outside the field, always visible.** Placeholder-as-label vanishes the moment someone types, which is exactly when they forget what the field was.
- **Placeholders show format, not instructions:** label `Phone`, placeholder `(555) 123-4567`. Or no placeholder at all.
- **Helper text answers the question the field raises, before the error does:** `Password — at least 8 characters` beats letting them fail.
- **Say why you're asking** for anything sensitive: `Birthday — used to verify your age, never shown on your profile.`
- **Mark the exception, not the rule.** If most fields are required, mark the optional ones: `Nickname (optional)`.

## Loading & progress

- Under ~1 second: say nothing. A flash of "Loading..." is noise.
- Longer: say what's happening, specifically. `Uploading 3 of 12 photos...` beats `Loading...` beats a bare spinner.
- Long operations: set expectations and free the person. `This takes about 2 minutes. We'll notify you when it's ready.`
- Never fake precision — a progress bar that lies is worse than a spinner that doesn't.

## Success messages

- The best confirmation is the interface visibly changing; a message on top of that is often redundant.
- If you show one: outcome, short, calm. `Saved` · `Invitation sent to dana@work.com` · `Order placed — arriving Thursday`
- Include the next step only when there genuinely is one: `Exported. [Open File]`
- Skip `successfully`, skip the confetti, skip `Congratulations!` for routine actions. Save celebration for the person's achievements (finished the course), not the app's (saved a file).

## Tooltips & helper text

- A tooltip explains something the interface failed to make obvious — first ask if the label can just be better.
- One sentence, no period needed, never essential information (touch users may never see it).
- Explain the *consequence*, not the control: ❌ `This is the visibility toggle` → ✅ `Hide this board from people outside your team`
