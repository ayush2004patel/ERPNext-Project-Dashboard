import { describe, expect, it } from "vitest";
import { normalizeProjectMemberMetadata } from "./projectMemberMetadata";

describe("Project User metadata", () => {
  it("detects a custom Select role field", () => expect(normalizeProjectMemberMetadata({ fields: [{ fieldname: "project_role", label: "Delivery Role", fieldtype: "Select", options: "Manager\nDeveloper" }] })).toEqual({ roleField: "project_role", roleLabel: "Delivery Role", roleOptions: ["Manager", "Developer"], fieldtype: "Select" }));
  it("detects role-like custom fields", () => expect(normalizeProjectMemberMetadata({ fields: [{ fieldname: "team_designation", label: "Team designation", fieldtype: "Data" }] }).roleField).toBe("team_designation"));
  it("returns no role field for standard Project User metadata", () => expect(normalizeProjectMemberMetadata({ fields: [{ fieldname: "user" }, { fieldname: "view_attachments" }] }).roleField).toBeNull());
});
