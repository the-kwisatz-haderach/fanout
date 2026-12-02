import { expect, it } from "vitest";

it("runs tests in Pacific/Kiritimati (UTC+14), set in vitest.config.ts", () => {
  expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe("Pacific/Kiritimati");
});
