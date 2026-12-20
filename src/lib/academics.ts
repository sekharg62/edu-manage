/** Numbered classes (5, 12, IX) read as "Class 5"; named ones (Nursery, LKG) stay as they are. */
const NUMBERED = /^(\d+|[IVXL]+)$/i

/** "5" → "Class 5", "LKG" → "LKG" */
export function gradeLabel(gradeName: string): string {
  return NUMBERED.test(gradeName.trim()) ? `Class ${gradeName}` : gradeName
}

/** Section title: grade "5" + "5-A" → "Class 5-A"; grade "LKG" + "LKG-A" → "LKG-A" */
export function sectionTitle(section: { name: string; grade: { name: string } }): string {
  return NUMBERED.test(section.grade.name.trim()) ? `Class ${section.name}` : section.name
}
