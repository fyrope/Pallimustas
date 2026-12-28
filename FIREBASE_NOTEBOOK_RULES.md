# Firebase rules for character notebooks

All visitors can read each character's shared notebook. Only approved editors (a UID whose `authorizedUsers/{uid}` value is exactly `"editor"`) can acquire the editing lock or create, edit, and delete notes. The existing one-editor-at-a-time lock still applies independently to each character.

## Firebase setup

The complete ruleset is in `FIREBASE_NOTEBOOK_RULES.json`. It preserves public campaign reads and approved-editor campaign writes and now applies the same approved-editor requirement to notebook writes.

If you have already published the previous PR's rules, you do not need to replace the whole ruleset. In Firebase Console → Realtime Database → Rules, update only the existing `characterNotebooks` block. Keep all existing read rules and note validation. Add this condition to BOTH the `lock` `.write` rule and the `notes` `.write` rule:

```
root.child('authorizedUsers').child(auth.uid).val() === 'editor'
```

For the `notes` write rule, keep the existing requirement that the UID owns the current, unexpired lock. For the `lock` write rule, keep the existing ownership and expiry checks. Do not change the root-level rules, `authorizedUsers`, or `campaigns` rules. Publish the updated rules after reviewing them.

The UI also hides notebook editing controls from viewers, but Firebase rules are the security boundary: viewers cannot write even if they bypass the UI.

## Lock behaviour

- A lock lasts 45 seconds and is renewed every 15 seconds while an approved editor is editing.
- If a browser closes or loses connection, the lock expires and another approved editor can take over.
- Viewers can continue reading notes while an editor holds the lock.
- Anonymous Authentication must remain enabled.
