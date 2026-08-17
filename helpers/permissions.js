"use strict";

/**
 * Mirrors the frontend's src/lib/roles.ts ROLE_PERMISSIONS map. Keep the two
 * in sync — the frontend uses this to hide UI, the backend uses it to
 * actually deny requests.
 */
const FIELD_ENTRY_PERMISSIONS = [
  "trucks:certify",
  "tickets:createLoad",
  "tickets:createMeasure",
  "tickets:createDisposal",
  "hts:create",
];

const ROLE_PERMISSIONS = {
  Administrator: [
    "dashboard:view",
    "setup:view",
    "setup:edit",
    "trucks:view",
    "tickets:view",
    "review:act",
    "reconciliation:act",
    "reports:view",
    "reports:export",
    ...FIELD_ENTRY_PERMISSIONS,
  ],
  ProjectManager: [
    "dashboard:view",
    "trucks:view",
    "tickets:view",
    "review:act",
    "reconciliation:act",
    "reports:view",
    "reports:export",
    ...FIELD_ENTRY_PERMISSIONS,
  ],
  ClientViewer: ["dashboard:view", "trucks:view", "tickets:view", "reports:view"],
  TruckCertifier: ["trucks:certify", "trucks:view"],
  FieldMonitor: ["tickets:createLoad", "tickets:view"],
  TowerMonitor: ["tickets:createMeasure", "tickets:createDisposal", "tickets:view"],
  HtsMonitor: ["hts:create", "tickets:view"],
};

const hasPermission = (role, permission) => (ROLE_PERMISSIONS[role] || []).includes(permission);

module.exports = { ROLE_PERMISSIONS, hasPermission };
