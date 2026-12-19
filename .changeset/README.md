# Changesets

Write a changeset for every change that a user of the CLI will notice, and only for those.

```bash
pnpm changeset                # pick @w2d/cli, patch for a fix, minor for a feature
pnpm changeset --empty        # refactoring, tests, CI: nothing for the changelog
```

Describe what the user sees, not the code: "`w2d add` asks what to do with a note that is already in the deck", not "move saveNote to core". Until 1.0 there is no major.

Only `@w2d/cli` has a version. The other packages are internal and are listed in `ignore` in `config.json`.
