import { Day } from "@fanout/shared";
import { expect, it } from "vitest";
import { dayHeading } from "@/app/_browse/format";

it("resolves @/* imports from tsconfig.json, set in vitest.config.ts", () => {
  expect(dayHeading(Day.parse("2026-12-31"))).toBe("Thu 31 Dec");
});
