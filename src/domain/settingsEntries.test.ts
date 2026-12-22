import { describe, expect, test } from "vitest";
import {
  DEFAULT_TEMPLATE_KEY, DEFAULT_TEMPLATE_SCOPE, defaultsFromEntries, defaultsToEntries, sanitizeEntries,
} from "./settingsEntries";

describe("per-user default as a mod-settings-style entry", () => {
  test("R5: each default is a user-scoped entry with the proposed scope and key, and reads back unchanged", () => {
    const defaults = { maria: "", sam: "t4", alex: "t2" };
    const entries = defaultsToEntries(defaults);
    expect(entries).toEqual([
      { id: `${DEFAULT_TEMPLATE_SCOPE}:${DEFAULT_TEMPLATE_KEY}:sam`, scope: DEFAULT_TEMPLATE_SCOPE, key: DEFAULT_TEMPLATE_KEY, value: "t4", userId: "sam" },
      { id: `${DEFAULT_TEMPLATE_SCOPE}:${DEFAULT_TEMPLATE_KEY}:alex`, scope: DEFAULT_TEMPLATE_SCOPE, key: DEFAULT_TEMPLATE_KEY, value: "t2", userId: "alex" },
    ]);
    expect(defaultsFromEntries(entries)).toEqual(defaults);
  });

  test("R13: changing one user's entry leaves every other user's entry as it was", () => {
    const before = defaultsToEntries({ maria: "", sam: "", alex: "t2" });
    const after = defaultsToEntries({ ...defaultsFromEntries(before), sam: "t3" });
    expect(after.find((e) => e.userId === "alex")).toEqual(before.find((e) => e.userId === "alex"));
    expect(defaultsFromEntries(after)).toEqual({ maria: "", sam: "t3", alex: "t2" });
  });

  test("R13: entries in another scope, with another key or for an unknown user are ignored", () => {
    const base = { id: "x", scope: DEFAULT_TEMPLATE_SCOPE, key: DEFAULT_TEMPLATE_KEY, value: "t2", userId: "sam" };
    expect(defaultsFromEntries([
      { ...base, scope: "ui-inventory.number-generator-settings.manage" },
      { ...base, key: "other" },
      { ...base, userId: "someone-else" },
    ])).toEqual({ maria: "", sam: "", alex: "" });
    expect(sanitizeEntries([base, { id: 1 }, null])).toEqual([base]);
    expect(sanitizeEntries("nope")).toBeNull();
  });
});
