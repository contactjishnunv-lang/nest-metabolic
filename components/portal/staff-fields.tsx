import { staffRoles } from "@/lib/staff";

export function StaffFields() {
  return <>
    <label>Staff email <input name="email" type="email" maxLength={254} required /></label>
    <label>Staff name <input name="name" minLength={2} maxLength={120} required /></label>
    <label>Professional role <select name="role" required>
      <option value="">Choose a role</option>
      {Object.entries(staffRoles).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
    </select></label>
    <label>Credential check and approval reason <textarea name="reason" minLength={10} maxLength={500} required /></label>
  </>;
}
