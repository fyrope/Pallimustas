# Firebase Realtime Database rules — public viewers, approved editors

These rules allow anyone who can load the site to read the shared campaign after the app signs them in anonymously. Only a Firebase UID whose value under `/authorizedUsers` is exactly `"editor"` can write campaign data.

Paste into Firebase Console → Realtime Database → Rules, then Publish:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "authorizedUsers": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": false
      }
    },
    "campaigns": {
      "pallimustas-main": {
        ".read": "auth != null",
        ".write": "auth != null && root.child('authorizedUsers').child(auth.uid).val() === 'editor'"
      }
    }
  }
}
```

## Approve an editor

In Firebase Console → Realtime Database → Data, add a child under `authorizedUsers`:

- Key: the exact Firebase Authentication UID shown in the viewer banner
- Value: `editor` (string)

The visitor can then refresh the page. To revoke editing access, delete that UID or change its value to something other than `editor`.

## Important setup notes

- Enable **Anonymous** as a sign-in provider in Firebase Authentication.
- The app reads only the current visitor's own `authorizedUsers/{uid}` entry to determine whether they are an editor. All other visitors are viewers by default.
- Do not add a parent-level `.read: true` rule or a broad `.write` rule; Firebase grants at a parent path cascade to descendants.
- Anyone with the site link can read the full shared campaign data. These rules do not hide character sheets or campaign progress from viewers.
- A Firebase anonymous UID is associated with the browser's stored auth session, not guaranteed physical hardware. Clearing site data or switching browser profiles may create a new UID that needs approval again.
- Before publishing these rules, make sure your own current UID has the value `editor`, or you may lose the ability to edit the campaign.
- Local development on `localhost` uses the same Firebase project and shared campaign unless you configure a separate development Firebase project.
