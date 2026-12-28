# Firebase rules for character notebooks

The notebook feature stores shared notes separately from campaign progress:

`characterNotebooks/{characterId}/notes` — notes for that character.
`characterNotebooks/{characterId}/lock` — the current short-lived editing lease.

All visitors already sign in anonymously through Firebase Authentication. These rules let any signed-in visitor read notes, but only the visitor holding the current, unexpired lock can create, edit, or delete notes.

## Add this inside the existing Realtime Database `rules` object

Do not replace your existing campaign or `authorizedUsers` rules. Merge this `characterNotebooks` child into the existing root `rules` object:

```json
"characterNotebooks": {
  "$characterId": {
    ".read": "auth != null",
    "lock": {
      ".read": "auth != null",
      ".write": "auth != null && ((!data.exists() && newData.child('uid').val() === auth.uid) || (data.exists() && data.child('expiresAt').val() <= now && newData.child('uid').val() === auth.uid) || (data.child('uid').val() === auth.uid && (!newData.exists() || (newData.child('uid').val() === auth.uid && newData.child('expiresAt').val() > now && newData.child('expiresAt').val() <= now + 60000))))",
      ".validate": "!newData.exists() || (newData.hasChildren(['uid', 'expiresAt', 'updatedAt']) && newData.child('uid').isString() && newData.child('uid').val() === auth.uid && newData.child('expiresAt').isNumber() && newData.child('updatedAt').isNumber())"
    },
    "notes": {
      ".read": "auth != null",
      ".write": "auth != null && root.child('characterNotebooks').child($characterId).child('lock').child('uid').val() === auth.uid && root.child('characterNotebooks').child($characterId).child('lock').child('expiresAt').val() > now",
      "$noteId": {
        ".validate": "newData.hasChildren(['title', 'body', 'updatedAt']) && newData.child('title').isString() && newData.child('title').val().length > 0 && newData.child('title').val().length <= 100 && newData.child('body').isString() && newData.child('body').val().length > 0 && newData.child('body').val().length <= 20000 && newData.child('updatedAt').isNumber()"
      }
    }
  }
}
```

## Important

- Keep your existing root-level `.read` and `.write` restrictions. Do not add broad permissions at the root.
- Keep the existing public campaign read and approved-editor campaign write rules unchanged.
- Publish the merged rules in Firebase Console → Realtime Database → Rules.
- The app uses anonymous authentication, so Anonymous Authentication must remain enabled.
- A lock lasts 45 seconds and is renewed every 15 seconds while the editor is active. If a browser closes or loses connection, the lock expires and another player can edit.
- This is a cooperative editing lock, not a trusted identity system: any visitor who can access the public campaign can also read and edit its notebooks, one at a time.
