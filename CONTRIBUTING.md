# Contributing

Bug reports, fixes and documentation are all welcome. This repository is the desktop program for Windows and
Linux. The Android app is in [plusboard_android](https://github.com/noelnovo/plusboard_android). If you do
not know which one has the problem, open the issue here.

Logs and screenshots can show what you copied. Check them before you post them. Report security problems
[in private](SECURITY.md).

## How a change gets in

1. **Find or open an issue.** Look through the [open issues](https://github.com/noelnovo/plusboard_server/issues) first,
   then [open one](https://github.com/noelnovo/plusboard_server/issues/new/choose) if yours is not there. New issues get
   the label `needs triage`.
2. **Wait until it is accepted.** The maintainer reproduces the bug, or agrees on the idea with you in the
   issue. An accepted issue loses `needs triage` and gets
   [`help wanted`](https://github.com/noelnovo/plusboard_server/labels/help%20wanted), or
   [`good first issue`](https://github.com/noelnovo/plusboard_server/labels/good%20first%20issue) if it is small. Code
   for an issue that is not accepted yet may have to be declined.
3. **Say that you are taking it.** Leave a comment, and the issue is assigned to you, so that two people do
   not do the same work.
4. **Fork the repository and make a branch from `dev`**, with the number of the issue in its name:

   ```sh
   git clone https://github.com/YOUR-USERNAME/plusboard_server.git
   cd plusboard_server
   git remote add upstream https://github.com/noelnovo/plusboard_server.git
   git fetch upstream
   git switch -c 12-short-description upstream/dev
   ```

5. **Make the change**, with a test when you fix a bug or change behaviour, and run the checks below.
6. **Push the branch to your fork** with `git push -u origin HEAD`, and **open a pull request against `dev`**,
   not `main`. Write `Fixes #12` in it: GitHub links the two, and closes the issue after the merge.

Typos, documentation and small, obvious fixes do not need an issue. Start at step 4.

## After you open the pull request

- CI on a pull request from a fork waits until the maintainer approves the run.
- The maintainer reviews every change, and is the only one who can merge and publish releases. Answer
  review comments with new commits on the same branch.
- Keep one pull request to one subject. It is easier to review, and it gets merged sooner.
- You can use AI tools. You must understand and test what you send, and answer the review yourself.

## Build and check

You need the Go version in [`go.mod`](go.mod). On Linux:

```sh
make build              # ./plusboard
make test               # unit tests and go vet
make integration-test   # needs Docker
gofmt -l src            # must print nothing
```

On Windows, `make` is not needed:

```powershell
go build -o plusboard.exe .\src\cmd\plusboard
go test ./src/cmd/... ./src/internal/...
```

CI runs all of this on Linux, and the build and the unit tests on Windows too. The Windows program that CI
builds is attached to the run, so you can try a pull request without building it.

To try your build, stop the installed Plusboard first, because both use the same ports. Then run
`plusboard daemon`. The [README](README.md#project-layout) explains where everything is.

## What fits

- Windows and Linux behave the same. If a change can only work on one of them, say so in the pull request.
- Everything stays on the local network. No accounts and no servers outside it.
- The app and the desktop program share one [protocol](README.md#protocol). A change to it needs a pull request
  in both repositories, and must keep working with the versions already installed.
- A new dependency needs a reason in the pull request.

Contributions are published under the [MIT licence](LICENSE) of the project.
