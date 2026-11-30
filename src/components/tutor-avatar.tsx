import { getTutor } from '@/lib/tutors'

export function TutorAvatar({ tutorId, size = 40 }: { tutorId?: string | null; size?: number }) {
  const tutor = getTutor(tutorId)
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`${tutor.name} avatar`}>
      <circle cx="32" cy="32" r="31" fill={tutor.accent} opacity="0.18" />
      <circle cx="32" cy="32" r="27" fill={tutor.accent} opacity="0.3" />
      <path d="M10 64c2-13 10-19 22-19s20 6 22 19" fill={tutor.shirt} />
      <circle cx="32" cy="27" r="13" fill={tutor.skin} />
      <path d="M19 27a13 13 0 0 1 26 0c0-11-6-16-13-16s-13 5-13 16Z" fill={tutor.hair} />
      <path d="M19 25c-2 7 0 12 3 15-4-5-5-12-3-15ZM45 25c2 7 0 12-3 15 4-5 5-12 3-15Z" fill={tutor.hair} />
      <circle cx="27" cy="27" r="1.5" fill="#16223B" />
      <circle cx="37" cy="27" r="1.5" fill="#16223B" />
      <path d="M28 33q4 3 8 0" stroke="#16223B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="31" r="2" fill="#E89B8B" opacity="0.5" />
      <circle cx="42" cy="31" r="2" fill="#E89B8B" opacity="0.5" />
    </svg>
  )
}
