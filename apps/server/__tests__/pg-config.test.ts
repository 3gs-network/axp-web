import { describe, expect, it } from "vitest";
import { poolConfig } from "../services/pg";

describe("poolConfig TLS", () => {
  it("encrypts a remote connection by default, verifying only with a CA", () => {
    expect(poolConfig("postgres://u:p@db.example.com:5432/x", "").ssl).toEqual({ rejectUnauthorized: false });
    expect(poolConfig("postgres://u:p@db.example.com:5432/x", "PEM").ssl).toEqual({
      ca: "PEM",
      rejectUnauthorized: true
    });
  });

  it("connects to a local host without TLS", () => {
    expect(poolConfig("postgres://u:p@localhost:5432/x", "").ssl).toBe(false);
  });

  it("turns TLS off for an explicit sslmode=disable, and strips it from the URL", () => {
    const config = poolConfig("postgres://u:p@axp-backoffice-postgres:5432/axp_leads?sslmode=disable", "PEM");
    expect(config.ssl).toBe(false);
    expect(config.connectionString).toBe("postgres://u:p@axp-backoffice-postgres:5432/axp_leads");
  });

  it("still encrypts for sslmode=require", () => {
    expect(poolConfig("postgres://u:p@db.example.com:5432/x?sslmode=require", "").ssl).toEqual({
      rejectUnauthorized: false
    });
  });
});
