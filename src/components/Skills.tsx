import { getSkillGroups } from '../utils/resumeLoader';

export default function Skills() {
  return (
    <dl className="grid gap-7 sm:grid-cols-2 sm:gap-x-10">
      {getSkillGroups().map(group => (
        <div key={group.label}>
          <dt className="mb-2 text-lg font-semibold tracking-tight">{group.label}</dt>
          <dd className="leading-relaxed text-gray-300">{group.items.join(', ')}</dd>
        </div>
      ))}
    </dl>
  );
}
