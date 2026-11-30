
import { createAccessControl } from "better-auth/plugins/access";
import {
  defaultStatements,
  adminAc,
} from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,
  orders: ["read", "complete"],
} as const;

export const ac = createAccessControl(statement);

// Admin retains all existing admin permissions.
export const adminRole = ac.newRole({
  ...adminAc.statements,
});

// Customer has no admin permissions.
export const userRole = ac.newRole({});

// Waiter gets only order-related permissions.
export const waiterRole = ac.newRole({
  orders: ["read", "complete"],
});
