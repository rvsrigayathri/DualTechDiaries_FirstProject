import SkillOptionPicker from './SkillOptionPicker'
import { SKILL_OPTION_CATALOGS } from '../../data/skillOptions'

/**
 * Backward-compatible wrapper rendering the Programming Languages sector picker.
 */
export default function ProgrammingLanguagePicker({ selected = [], onAdd, onRemove }) {
  return (
    <SkillOptionPicker
      catalog={SKILL_OPTION_CATALOGS.languages}
      selected={selected}
      onAdd={onAdd}
      onRemove={onRemove}
      defaultOpen
    />
  )
}
