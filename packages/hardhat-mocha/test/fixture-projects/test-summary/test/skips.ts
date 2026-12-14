import { describe, it } from "mocha";

it.skip("skips a test", () => {});

describe.skip("skips a suite", () => {
  it("skips a test in the suite", () => {});
});

it("skips dynamically", function () {
  this.skip();
});
