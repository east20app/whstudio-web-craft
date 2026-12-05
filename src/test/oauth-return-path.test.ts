import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "@/lib/oauth-return-path";

describe("oauthReturnPath", () => {
  it("preserves the complete consent route, query and fragment", () => {
    expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc%20123#decision")).toBe("/.lovable/oauth/consent?authorization_id=abc%20123#decision");
  });

  it("rejects external network paths", () => {
    expect(oauthReturnPath("//outside.invalid/steal")).toBe("/");
    expect(oauthReturnPath("https://outside.invalid/steal")).toBe("/");
  });

  it("rejects backslashes and control characters", () => {
    expect(oauthReturnPath("/\\outside.invalid/steal")).toBe("/");
    expect(oauthReturnPath("/safe\u0000path")).toBe("/");
  });

  it("canonicalizes dot segments without decoding the query again", () => {
    expect(oauthReturnPath("/%2e%2e/account?next=%2F%2Foutside.invalid")).toBe("/account?next=%2F%2Foutside.invalid");
  });
});
