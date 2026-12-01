const ROLE_NAMES = ["project_role", "role", "designation", "team_role"];

export function normalizeProjectMemberMetadata(meta) {
  const fields = meta?.fields ?? [];
  const field = ROLE_NAMES.map((name) => fields.find((item) => item.fieldname === name)).find(Boolean)
    || fields.find((item) => /(^|_)(role|designation)($|_)/i.test(item.fieldname || ""));
  if (!field) return { roleField: null, roleLabel: null, roleOptions: [], fieldtype: null };
  const roleOptions = field.fieldtype === "Select" ? String(field.options || "").split("\n").map((value) => value.trim()).filter(Boolean) : [];
  return { roleField: field.fieldname, roleLabel: field.label || "Project role", roleOptions, fieldtype: field.fieldtype };
}
