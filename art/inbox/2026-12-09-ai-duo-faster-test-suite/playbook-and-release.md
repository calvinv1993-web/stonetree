# S-135: the wording for the playbook and the lead's release steps, once S-135 is live

For the lead to take into `art/playbook.md` and `art/handover/lead.md` when S-135 goes live (not before: until then
main still has the old one-by-one suite).

## art/playbook.md, a story step by step

Step 5, the test file:
> - a test file `tests/<name>.test.cjs`, taking its port with `const PORT = Number(process.env.TEST_PORT) || <a port>`
>   (the runner hands every file a free one; `tests/test-ports.test.cjs` names a file that doesn't). Nothing to add to
>   `package.json`: the runner finds every test file by itself;

Step 6, the whole suite:
> 6. **Run the whole suite**: `npm run -s test:ui`. It runs every test file side by side, in about 4 minutes, and you
>    can run it while another chat runs it too. It only counts when it ends with **exit 0** and `all passed`; its last
>    lines say how many files and checks passed. A failing file is named with its FAIL lines, and its whole output is
>    printed again at the end. Say the number of files, the number of checks and the exit code.

## art/handover/lead.md, a release

Step 2, conflicts:
> - `package.json` `test:ui`: it stays `node tools/run-tests.cjs` (the runner finds the test files itself). A branch
>   from before S-135 that still appends to the old list: keep the runner's line, and give its new test file
>   `const PORT = Number(process.env.TEST_PORT) || <port>` (`node tests/test-ports.test.cjs` checks).

Step 4, the full run:
> 4. Run the full `npm run -s test:ui` once (about 4 minutes; it may run while a helper runs it too). Push **only if
>    its exit code is 0**: test it in the script, don't read it by eye. A failing file is named in the run's last
>    lines; run it again on its own with `node tools/run-tests.cjs <name>` (e.g. `chain-health`) if it may have
>    failed at random, then the whole run once more.

The go-live check itself (only stories with a yes, in the right order) doesn't change.
