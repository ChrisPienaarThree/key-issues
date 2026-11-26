# key-issues

A Claude Code mod that keeps a list of the issues you should not miss in a conversation, shown in a side pane.

## What it does

- Gives Claude a `flag_issue` tool and an instruction to use it when something comes up that you must not miss:
  - **decision**: something only you can decide
  - **risk**: a risk or safety concern
  - **unverified**: a fact or standard Claude could not check
  - **deadline**: a date or deadline
  - **skipped**: a step Claude skipped or did not test
  - **action**: something you must do yourself
- Shows the open issues in the **Key issues** pane, numbered. Risks are red, the rest yellow.
- Claude marks an issue settled with `resolve_issue`; settled issues drop to a "resolved" count.
- Claude still mentions each issue in its reply. The pane is a backstop.

## Commands

| Command | What it does |
| --- | --- |
| `/issues` | Open the pane. On a narrow terminal it lists the open issues as text instead. |
| `/issues-clear` | Clear all issues. |

## Limits

- The pane opens by itself only when the terminal is at least 144 columns wide.
- The list lasts for one session.
- It only shows what Claude flags. Claude can still miss an issue.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install key-issues --marketplace ChrisPienaarThree/key-issues
```

Answer `y` to add the marketplace, then pick a scope. From a shell:

```
claude plugin install key-issues --marketplace ChrisPienaarThree/key-issues
```

## Test

```
claude plugin test <mod folder>
```

## Licence

MIT. See `LICENSE`.
