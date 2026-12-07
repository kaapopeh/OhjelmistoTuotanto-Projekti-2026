# Contributing

These guidelines cover issue management, Git, and GitHub. Track work in issues, keep `main` playable, and review changes before merging.

## Workflow

1. Pick an unassigned open issue and assign it to yourself.
2. Start a branch from the latest `main`, such as `feature/12-sniper-tower`. The number is the issue number.
3. Push your branch and open a pull request (PR) against `main`. Add `Closes #12` to link the issue.
4. After the PR is approved and merged, GitHub closes the linked issue.

## Issues

- Keep each issue small enough for one branch and PR, ideally one to three days of work. Split larger tasks into sub-issues.
- Use the **Feature**, **Bug report**, or **Other task** template. Write an English title that describes the work, such as *Add sniper tower*.
- Add acceptance criteria and record decisions in the issue, including decisions made elsewhere.
- Assign an issue to yourself before starting. If you stop working on it, unassign yourself and leave a note on where you stopped.
- Start with issues labelled `priority: high`. Search for available work with `is:open is:issue no:assignee`.

### Labels and branches

Use one issue type label and the corresponding branch prefix.

| Label | Purpose | Branch prefix |
| --- | --- | --- |
| `feature` | New functionality | `feature/` |
| `bug` | Bug fix | `fix/` |
| `refactor` | Internal code improvements | `refactor/` |
| `docs` | Documentation | `docs/` |
| `test` | Tests | `test/` |
| `chore` | Dependencies, configuration, or maintenance | `chore/` |

Other labels include `priority: high` for urgent work, `good first issue` for accessible starter tasks, and `discussion` for decisions the group should discuss before implementation.

### Issue status

| Status | How to recognise it |
| --- | --- |
| Available | Open and unassigned |
| In progress | The issue has an assignee |
| In review | An open PR links the issue |
| Completed | The change is in `main` and the issue is closed |

Close an issue after its change reaches `main`. For work the group chooses not to do, use **Close as not planned** and leave a reason.

## Branches and commits

- Make changes on a separate branch and open a PR. Do not push directly to `main`.
- Use `<type>/<issue-number>-<short-description>` when a task has an issue. Use lowercase letters and hyphens between words.
- Keep the branch up to date if `main` changes. The branch author resolves conflicts before merging.
- Write branch names, PR titles, and commit messages in English.
- Write a short imperative commit title, such as `Add sniper tower with long range`. Start with a capital letter and omit the final period. Explain why in the commit body when needed.
- Keep commits focused and avoid vague titles such as `fix` or `wip`.

```sh
git switch main
git pull
git switch -c feature/12-sniper-tower
```

## Pull requests and review

Use the [PR template](.github/pull_request_template.md) to describe what changed, why, and how you checked it. Include a screenshot or short video for visible UI changes. Link the issue with `Closes #12` when the PR completes it.

Before opening the PR, run `npm run build`, check the change in the browser with `npm run dev`, and remove unnecessary debug logs and commented-out code.

At least one other group member should approve the PR. Reviewers check that the change is understandable and works, and can run the branch locally if needed. Address comments by making a change or replying. Keep feedback about the code.

Once approved, the author selects **Squash and merge** and deletes the feature branch. Use draft PRs when you want feedback on work in progress.

## Repository hygiene

- Keep `node_modules/`, `dist/`, passwords, and API keys out of Git.
- Check `git status` and `git diff` before committing.
- Do not force push shared branches.
- Discuss larger changes such as moving files with the group early to avoid conflicts.
