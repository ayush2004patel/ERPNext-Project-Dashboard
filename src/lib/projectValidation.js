export function validateProject(form) {
  const errors = {};
  if (!form.project_name?.trim()) errors.project_name = "Project name is required.";
  else if (form.project_name.trim().length < 3) errors.project_name = "Project name must be at least 3 characters.";
  if (form.expected_start_date && form.expected_end_date && form.expected_end_date < form.expected_start_date) errors.expected_end_date = "End date cannot be before the start date.";
  if (form.notes?.length > 2000) errors.notes = "Notes must be 2,000 characters or fewer.";
  return errors;
}
