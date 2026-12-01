# Accessibility Audit

Implemented baseline:

- Visible global keyboard focus and a skip-to-content link.
- Keyboard-operable navigation, task cards, menus, search, filters, and Kanban drag controls.
- Dialog focus trapping, Escape dismissal, and focus restoration for project forms, task drawers, and global search.
- Reduced-motion support from both system settings and an application preference.
- Higher-contrast preference, responsive touch targets, semantic headings, labels, tables, alerts, and loading/error text.

Before production, test the critical workflows with keyboard only, screen readers, browser zoom at 200% and 400%, Windows High Contrast, reduced motion, and automated WCAG tooling. Verify contrast with actual customer branding and test uploaded filenames, ERPNext validation messages, charts, and custom metadata values with assistive technology.
