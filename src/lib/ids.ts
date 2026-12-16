import { randomBytes } from "crypto";

export function newId() {
  return randomBytes(9).toString("base64url");
}
