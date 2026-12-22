# Contributing

`main` is a straight line of signed commits. GitHub enforces three rules on it:

- Every commit has a verified signature.
- There are no merge commits.
- Changes come from a pull request that is up to date and passes `check`.

## Sign your commits

[Set up commit signing](https://docs.github.com/en/authentication/managing-commit-signature-verification), then turn it on for this repo:

```sh
git config commit.gpgsign true
```

## Update your branch

Rebase locally, so your commits keep your signature:

```sh
git fetch origin
git rebase origin/main
git push --force-with-lease
```

Avoid the **Update branch** button on the pull request. GitHub can't sign commits with your key.

If your commits lost their signature, pull the branch and sign them again:

```sh
git rebase --force-rebase -S origin/main
git push --force-with-lease
```

On a Dependabot pull request, comment `@dependabot recreate` instead.

## Land a pull request

This part is for maintainers. GitHub's **Rebase and merge** button creates new, unsigned commits, so `main` rejects them. Fast-forward `main` to the pull request's branch instead, which keeps the same commits:

```text
Before:  A ── B            ← main
               └── C ── D  ← my-branch

After:   A ── B ── C ── D  ← main, my-branch
```

Do it once the pull request is ready for review and `check` is green. GitHub then marks it as merged.

### From GitHub

Comment `/fast-forward` on the pull request. If it can't land, you get a reply with the reason.

### From your terminal

Add the alias once:

```sh
git config alias.land '!f() { b="${1:?usage: git land <branch>}"; git fetch origin && git push origin "refs/remotes/origin/$b:refs/heads/main"; }; f'
```

Then land the branch:

```sh
git land my-branch
```

If the push is rejected, the pull request is still a draft, the branch is behind `main`, a commit is unsigned or `check` hasn't passed.
