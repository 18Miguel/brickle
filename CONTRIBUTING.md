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

On a Dependabot pull request, comment `@dependabot rebase` instead.

## Land a pull request

This part is for maintainers. GitHub's **Rebase and merge** button creates new, unsigned commits, so `main` rejects them. Fast-forward `main` to the pull request's branch instead.

Add the alias once:

```sh
git config alias.land '!f() { b="${1:?usage: git land <branch>}"; git fetch origin && git push origin "refs/remotes/origin/$b:refs/heads/main"; }; f'
```

Then, once `check` is green:

```sh
git land my-branch
```

GitHub marks the pull request as merged. If the push is rejected, the branch is behind `main`, a commit is unsigned or `check` hasn't passed.
