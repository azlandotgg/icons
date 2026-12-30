<!--
RELEASE NOTES TEMPLATE

Save the notes as .github/release-notes/v0.4.0.md, without the "## v0.4.0" line. The release workflow uses that file
as the body of the draft release, and fails if it is missing. Delete the sections you don't need.
These comments are hidden on GitHub. Every icon name below is an example.

VERSION
- New icons: minor.
- Fix to an existing drawing: patch.
- Rename, removal, or a prop or default change: major. Before 1.0, a minor marked Breaking.
- Docs, site and tooling changes don't get a release on their own.

HEADLINE
- One line of counts, in this order: new, redrawn, fixed. Leave out zeros.
- Example: "12 new icons, 2 redrawn."
- Count every drawing, outline and filled separately: an icon with both versions is two icons, and a filled version added to an existing icon is one new icon.

ADDED
- New icons, grouped by category, one line per category, names in code font, alphabetical.
- A family counts once per icon: list wifi-low, wifi-medium and wifi, not "Wi-Fi levels".
- A filled version or a modifier added to an icon that already exists goes here too, not in Changed.

CHANGED
- Only icons that look different. Say what moved and why, in one line.
- Name the icon first. No "improved", no "updated": say what is different.

FIXED
- Drawing bugs that don't change the idea of the icon: a gap, a slash off center, a stray crumb.
- If the fix is visible at 20px, it belongs in Changed.

BREAKING
- A rename, a removal, or a prop or default change. Say what to do instead, in the same line.
- A renamed icon keeps its old name as a keyword so search still finds it.
- Moving an icon to another category is not breaking. Import names don't change.

PACKAGES
- Changes to the React or Vue API, CSS variables, peer dependency ranges. Skip the section if there are none.

STYLE
- "modifiers" and "status", never "badges". American spelling ("color").
- Short lines. No marketing words.
-->

## v0.4.0

14 new icons, 2 redrawn, 1 fixed.

### Added

- **arrows**: `arrow-up-left`, `arrow-down-left`
- **status**: `signal-none`
- **weather**: `moon`, `sun`
- `folder-plus` and `file-plus` now have a filled version.
- `bell-plus`: a bell with a plus modifier.
- `wifi-check`: a Wi-Fi fan with a check status.

### Changed

- `bell`: the clapper sits 0.5 lower, so it no longer touches the body.
- `cloud-off`: the slash is shorter, so it passes the cloud by the same amount at both ends.

### Fixed

- `wifi-off`: the slash is centered on the fan.

### Breaking

- `volume-x` is renamed to `volume-off`. Replace `VolumeXIcon` with `VolumeOffIcon`. Searching for "volume x" still finds it.
- `lock-keyhole-open` is removed. Use `lock-open`.
- The default `dimOpacity` is now `0.4`. Set it to `0.35` to keep the old look.

### Packages

- React: `AzlanIconProvider` now accepts `accentColor` and `dimOpacity`.
- Vue: `createAzlanIcons` accepts a reactive object, so defaults can change at runtime.

<!--
FIRST RELEASE EXAMPLE

## v0.1.0

188 icons. Outline for all, filled for 70.

### Added

- **arrows**: ...
- **actions**: ...
-->

<!--
PATCH EXAMPLE

## v0.4.1

1 fixed.

### Fixed

- `calendar-plus`: the dot under the modifier is removed, so it is no longer cut in half.
-->

<!--
OPEN CASES: decide these and add them above

- An icon is split in two, or two icons are merged.
- An icon is deprecated but not removed yet.
- A whole family changes, such as every slash moving at once.
- Several icons change for one reason, such as a new keyshape rule.
- An icon is added to the library and the site in different releases.
- A release with only package changes and no icon changes.
-->
