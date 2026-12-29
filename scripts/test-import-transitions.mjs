import assert from "node:assert/strict";
import {
  IMPORT_REQUEST_STATUSES,
  IMPORT_STATUS_LABELS,
  IMPORT_STATUS_BADGES,
  IMPORT_STATUS_TRANSITIONS,
  canTransitionImportStatus,
  isImportRequestStatus,
} from "../src/lib/import-requests.ts";

// Valid forward transitions
assert.equal(canTransitionImportStatus("new", "reviewing"), true);
assert.equal(canTransitionImportStatus("new", "contacted"), true);
assert.equal(canTransitionImportStatus("reviewing", "sourcing"), true);
assert.equal(canTransitionImportStatus("sourcing", "quotation_provided"), true);
assert.equal(canTransitionImportStatus("quotation_provided", "confirmed"), true);
assert.equal(canTransitionImportStatus("awaiting_customer", "confirmed"), true);
assert.equal(canTransitionImportStatus("confirmed", "in_progress"), true);
assert.equal(canTransitionImportStatus("in_progress", "completed"), true);

// Reopen paths for non-destructive closure handling
assert.equal(canTransitionImportStatus("cancelled", "reviewing"), true);
assert.equal(canTransitionImportStatus("closed_no_response", "reviewing"), true);

// Invalid / skipped transitions must be rejected
assert.equal(canTransitionImportStatus("new", "completed"), false);
assert.equal(canTransitionImportStatus("new", "confirmed"), false);
assert.equal(canTransitionImportStatus("completed", "reviewing"), false);
assert.equal(canTransitionImportStatus("completed", "in_progress"), false);
assert.equal(canTransitionImportStatus("confirmed", "completed"), false);
assert.equal(canTransitionImportStatus("in_progress", "new"), false);

// Garbage input must be rejected
assert.equal(canTransitionImportStatus("bogus", "reviewing"), false);
assert.equal(canTransitionImportStatus("new", "bogus"), false);
assert.equal(canTransitionImportStatus(null, undefined), false);
assert.equal(isImportRequestStatus("DROP TABLE"), false);

// Every status has a label, a badge, and a transition entry with valid targets
for (const status of IMPORT_REQUEST_STATUSES) {
  assert.ok(IMPORT_STATUS_LABELS[status], `label missing for ${status}`);
  assert.ok(IMPORT_STATUS_BADGES[status], `badge missing for ${status}`);
  assert.ok(Array.isArray(IMPORT_STATUS_TRANSITIONS[status]), `transitions missing for ${status}`);
  for (const target of IMPORT_STATUS_TRANSITIONS[status]) {
    assert.ok(isImportRequestStatus(target), `invalid target ${target} from ${status}`);
    assert.notEqual(target, status, `self-transition on ${status}`);
  }
}

console.log("All import status transition assertions passed.");
