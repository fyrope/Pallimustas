/* Shared per-character notebooks with a Firebase Realtime Database editing lease. */
let notebookSdk = null;
let notebookDatabase = null;
let notebookUid = null;
let notebookCanEdit = false;
let notebookCharacterId = null;
let notebookNotes = {};
let notebookLock = null;
let notebookEditing = false;
let notebookEditingNoteId = null;
let notebookLockLost = false;
let notebookHeartbeat = null;
let notebookLockRef = null;
let notebookNotesRef = null;
let notebookUnsubscribeLock = null;
let notebookUnsubscribeNotes = null;
let notebookUnsubscribeServerTimeOffset = null;
let notebookServerTimeOffset = 0;
let notebookServerTimeOffsetReady = Promise.resolve(false);
let notebookStatus = "Connecting to notebook storage…";

const NOTEBOOK_LOCK_TTL_MS = 45000;
const NOTEBOOK_HEARTBEAT_MS = 15000;

function getNotebookServerNow() {
  return Date.now() + notebookServerTimeOffset;
}

// Expired leases become editable without requiring a page refresh.
setInterval(() => {
  if (notebookLock && notebookLock.expiresAt <= getNotebookServerNow()) {
    notebookLock = null;
    if (!notebookEditing && state?.view === "sheet" && state.selectedId === notebookCharacterId) render();
  }
}, 5000);

function initializeCharacterNotebooks(databaseSdk, database, uid, canEdit) {
  notebookSdk = databaseSdk;
  notebookDatabase = database;
  notebookUid = uid;
  notebookCanEdit = canEdit === true;

  // Firebase rules evaluate time using the server clock. Use the same clock
  // for lock timestamps instead of relying on each player's device clock.
  notebookUnsubscribeServerTimeOffset?.();
  notebookServerTimeOffset = 0;
  notebookServerTimeOffsetReady = new Promise((resolve) => {
    let settled = false;
    const finish = (available) => {
      if (settled) return;
      settled = true;
      resolve(available);
    };
    const offsetRef = notebookSdk.ref(notebookDatabase, ".info/serverTimeOffset");
    notebookUnsubscribeServerTimeOffset = notebookSdk.onValue(offsetRef, (snapshot) => {
      const offset = snapshot.val();
      if (typeof offset === "number" && Number.isFinite(offset)) {
        notebookServerTimeOffset = offset;
        finish(true);
        if (!notebookEditing && state?.view === "sheet" && state.selectedId === notebookCharacterId) render();
      }
    }, (error) => {
      console.error("Could not read Firebase server time offset:", error);
      finish(false);
    });
  });
}

function stopNotebookHeartbeat() {
  if (notebookHeartbeat) clearInterval(notebookHeartbeat);
  notebookHeartbeat = null;
}

async function releaseCharacterNotebookLock() {
  stopNotebookHeartbeat();
  const lockRef = notebookLockRef;
  const uid = notebookUid;
  if (!notebookSdk || !lockRef || !uid) return;
  try {
    await notebookSdk.runTransaction(lockRef, (current) => {
      if (!current || current.uid !== uid) return;
      return null;
    });
  } catch (error) {
    console.warn("Could not release notebook editing lock; it will expire automatically.", error);
  }
}

function ensureNotebookSubscription(characterId) {
  if (!notebookSdk || !notebookDatabase || !notebookUid) return;
  if (notebookCharacterId === characterId && notebookUnsubscribeNotes && notebookUnsubscribeLock) return;

  if (notebookCharacterId && notebookCharacterId !== characterId) {
    if (notebookEditing) {
      notebookEditing = false;
      notebookEditingNoteId = null;
      releaseCharacterNotebookLock();
    }
    notebookUnsubscribeLock?.();
    notebookUnsubscribeNotes?.();
  }

  notebookCharacterId = characterId;
  notebookNotes = {};
  notebookLock = null;
  notebookStatus = "Loading notebook…";
  notebookLockRef = notebookSdk.ref(notebookDatabase, `characterNotebooks/${characterId}/lock`);
  notebookNotesRef = notebookSdk.ref(notebookDatabase, `characterNotebooks/${characterId}/notes`);

  notebookUnsubscribeLock = notebookSdk.onValue(notebookLockRef, (snapshot) => {
    const previousOwner = notebookLock?.uid || null;
    const serverNow = getNotebookServerNow();
    const previousLocked = Boolean(notebookLock && notebookLock.expiresAt > serverNow);
    notebookLock = snapshot.val() || null;
    const nextOwner = notebookLock?.uid || null;
    const nextLocked = Boolean(notebookLock && notebookLock.expiresAt > serverNow);
    if (notebookEditing && nextOwner !== notebookUid) {
      notebookLockLost = true;
      stopNotebookHeartbeat();
      notebookStatus = "The editing lock was lost. Copy your unsaved text before closing this editor.";
      notify(notebookStatus);
    }
    if (!notebookEditing && !notebookLockLost && (previousOwner !== nextOwner || previousLocked !== nextLocked)) render();
  }, (error) => {
    notebookStatus = "Notebook access is unavailable. Check the Firebase notebook rules.";
    console.error("Notebook lock listener failed:", error);
    if (state?.view === "sheet" && state.selectedId === characterId) render();
  });

  notebookUnsubscribeNotes = notebookSdk.onValue(notebookNotesRef, (snapshot) => {
    notebookNotes = snapshot.val() || {};
    notebookStatus = "Up to date";
    if (!notebookEditing && state?.view === "sheet" && state.selectedId === characterId) render();
  }, (error) => {
    notebookStatus = "Notebook access is unavailable. Check the Firebase notebook rules.";
    console.error("Notebook notes listener failed:", error);
    if (state?.view === "sheet" && state.selectedId === characterId) render();
  });
}

function notebookIsLockedByAnother() {
  return Boolean(notebookLock && notebookLock.expiresAt > getNotebookServerNow() && notebookLock.uid !== notebookUid);
}

function renderCharacterNotebook(character) {
  ensureNotebookSubscription(character.id);
  const lockedByAnother = notebookIsLockedByAnother();
  const notes = Object.entries(notebookNotes || {})
    .filter(([, note]) => note && typeof note === "object")
    .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));

  let editor = "";
  if (notebookEditing) {
    const note = notebookEditingNoteId ? notebookNotes[notebookEditingNoteId] : null;
    editor = `<form class="notebook-editor" data-notebook-form>
      <label>Note title<input name="title" maxlength="100" required value="${escapeHtml(note?.title || "")}" placeholder="Give this note a title"></label>
      <label>Note<textarea name="body" rows="8" maxlength="20000" required placeholder="Write your notes here…">${escapeHtml(note?.body || "")}</textarea></label>
      <div class="notebook-actions">
        <button class="button primary" type="submit">Save note</button>
        ${notebookEditingNoteId ? '<button class="button subtle" type="button" data-notebook-action="delete">Delete note</button>' : ""}
        <button class="button subtle" type="button" data-notebook-action="cancel">Cancel</button>
      </div>
    </form>`;
  }

  const noteRows = notes.map(([id, note]) => `<article class="notebook-entry">
    <div class="notebook-entry-head"><h3>${escapeHtml(note.title || "Untitled note")}</h3>
      <span>${note.updatedAt ? escapeHtml(new Date(note.updatedAt).toLocaleString()) : ""}</span></div>
    <p>${escapeHtml(note.body || "")}</p>
    ${notebookCanEdit && !lockedByAnother && !notebookEditing ? `<button class="button subtle" type="button" data-notebook-action="edit" data-note-id="${escapeHtml(id)}">Edit note</button>` : ""}
  </article>`).join("");

  const lockMessage = !notebookCanEdit
    ? "Viewer mode · you can read this notebook, but only approved editors can make changes."
    : lockedByAnother
      ? "Someone else is editing this notebook. You can keep reading; editing will become available when they finish."
    : notebookEditing
      ? "You have the editing lock. Other players can read, but cannot edit until you finish."
        : "Approved editors can edit this notebook when it is not already being edited.";

  return `<section class="panel notebook-panel" aria-label="${escapeHtml(character.name)} shared notebook">
    <div class="section-head notebook-heading"><div><div class="section-title">Notebook</div><div class="section-helper">${escapeHtml(character.name)} · shared with the campaign</div></div>
      ${notebookCanEdit && !notebookEditing && !lockedByAnother ? '<button class="button primary" type="button" data-notebook-action="new">＋ New note</button>' : ""}
    </div>
    <div class="notebook-lock-status ${lockedByAnother ? "is-locked" : ""}">${escapeHtml(lockMessage)}</div>
    ${editor}
    <div class="notebook-entries">${noteRows || (!notebookEditing ? '<div class="empty-note">No notes yet. Add the first note to this character’s notebook.</div>' : "")}</div>
    <div class="section-helper notebook-sync-status">${escapeHtml(notebookStatus)}</div>
  </section>`;
}

async function beginCharacterNotebookEdit(noteId = null) {
  if (!notebookCanEdit) {
    notify("Only approved editors can change the notebook.");
    return;
  }
  if (!notebookSdk || !notebookLockRef || !notebookUid) {
    notify("The notebook is still connecting. Try again in a moment.");
    return;
  }
  try {
    const hasServerTime = await notebookServerTimeOffsetReady;
    if (!hasServerTime) {
      notify("Could not verify Firebase server time. Check your connection and try again.");
      return;
    }
    if (notebookIsLockedByAnother()) {
      notify("Someone else is currently editing this notebook.");
      return;
    }
    const result = await notebookSdk.runTransaction(notebookLockRef, (current) => {
      const now = getNotebookServerNow();
      if (current && current.uid !== notebookUid && current.expiresAt > now) return;
      return { uid: notebookUid, expiresAt: now + NOTEBOOK_LOCK_TTL_MS, updatedAt: now };
    });
    if (!result.committed || result.snapshot.val()?.uid !== notebookUid) {
      notebookLock = result.snapshot.val() || notebookLock;
      render();
      notify("Someone else obtained the editing lock first.");
      return;
    }
    notebookLock = result.snapshot.val();
    notebookEditing = true;
    notebookLockLost = false;
    notebookEditingNoteId = noteId;
    notebookStatus = "Editing · changes are saved when you press Save note";
    // The lease expires automatically if this browser disconnects unexpectedly.
    stopNotebookHeartbeat();
    const activeLockRef = notebookLockRef;
    const activeUid = notebookUid;
    notebookHeartbeat = setInterval(async () => {
      try {
        const heartbeat = await notebookSdk.runTransaction(activeLockRef, (current) => {
          if (!current || current.uid !== activeUid) return;
          const now = getNotebookServerNow();
          return { ...current, expiresAt: now + NOTEBOOK_LOCK_TTL_MS, updatedAt: now };
        });
        if (!heartbeat.committed || heartbeat.snapshot.val()?.uid !== activeUid) {
          notebookLockLost = true;
          stopNotebookHeartbeat();
          notebookStatus = "Your editing lock expired or was taken over. Copy your unsaved text before cancelling.";
          notify(notebookStatus);
          const status = document.querySelector(".notebook-sync-status");
          if (status) status.textContent = notebookStatus;
        }
      } catch (error) {
        console.error("Notebook lock heartbeat failed:", error);
      }
    }, NOTEBOOK_HEARTBEAT_MS);
    render();
  } catch (error) {
    console.error("Could not acquire notebook editing lock:", error);
    notify("Could not start editing. Check the Firebase notebook rules and your connection.");
  }
}

async function saveCharacterNotebook(form) {
  if (!notebookCanEdit || !notebookEditing || !notebookSdk || !notebookNotesRef) return;
  if (notebookLockLost) {
    notify("Your editing lock was lost. Copy your text and cancel this editor before trying again.");
    return;
  }
  const formData = new FormData(form);
  const title = String(formData.get("title") || "").trim();
  const body = String(formData.get("body") || "").trim();
  if (!title || !body) {
    notify("Add both a title and some note text before saving.");
    return;
  }
  const nextNotes = { ...(notebookNotes || {}) };
  const noteId = notebookEditingNoteId || (notebookSdk.push(notebookNotesRef).key);
  if (!noteId) {
    notify("Could not create a note ID. Please try again.");
    return;
  }
  nextNotes[noteId] = { title, body, updatedAt: Date.now() };
  try {
    await notebookSdk.set(notebookNotesRef, nextNotes);
    notebookNotes = nextNotes;
    notebookEditing = false;
    notebookLockLost = false;
    notebookEditingNoteId = null;
    notebookStatus = "Saved";
    await releaseCharacterNotebookLock();
    render();
    notify("Notebook note saved.");
  } catch (error) {
    console.error("Could not save notebook note:", error);
    notify("Could not save the note. Your editor is still open; check the Firebase notebook rules.");
  }
}

async function handleCharacterNotebookAction(action, noteId = null) {
  if (!notebookCanEdit) {
    notify("Only approved editors can change the notebook.");
    return;
  }
  if (action === "new") return beginCharacterNotebookEdit();
  if (action === "edit") return beginCharacterNotebookEdit(noteId);
  if (action === "cancel") {
    notebookEditing = false;
    notebookLockLost = false;
    notebookEditingNoteId = null;
    await releaseCharacterNotebookLock();
    render();
    return;
  }
  if (action === "delete" && notebookEditing && !notebookLockLost && notebookEditingNoteId) {
    const nextNotes = { ...(notebookNotes || {}) };
    delete nextNotes[notebookEditingNoteId];
    try {
      await notebookSdk.set(notebookNotesRef, nextNotes);
      notebookNotes = nextNotes;
      notebookEditing = false;
      notebookLockLost = false;
      notebookEditingNoteId = null;
      await releaseCharacterNotebookLock();
      render();
      notify("Notebook note deleted.");
    } catch (error) {
      console.error("Could not delete notebook note:", error);
      notify("Could not delete the note. Check the Firebase notebook rules.");
    }
  }
}
