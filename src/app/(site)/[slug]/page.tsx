import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { translate } from '@/lib/i18n'
import { getLocale } from '@/lib/locale'

type Section = { heading: string; paragraphs: string[]; bullets?: string[] }
type InfoPage = { title: string; subtitle: string; sections: Section[] }

const PAGES: Record<string, InfoPage> = {
  spaces: {
    title: 'Spaces',
    subtitle: 'Keep each subject in its own place, with its own whiteboard and history.',
    sections: [
      { heading: 'What a space is', paragraphs: ['A space groups lessons around a topic — biology revision, calculus, exam prep — so you can come back to the same board and keep building on it.'], bullets: ['One place per subject', 'Saved diagrams and notes', 'Pick up where you left off'] },
      { heading: 'Coming next', paragraphs: ['This learning build keeps lessons in a single list. A full Spaces view would add folders, sharing and per-space settings.'] },
    ],
  },
  explore: {
    title: 'Explore',
    subtitle: 'See what the board can draw before you start your own lesson.',
    sections: [
      { heading: 'Try a subject', paragraphs: ['Pick a diagram from the subject gallery on the homepage — graphs, force diagrams, reaction curves, Punnett squares or historical maps — to see how a lesson builds step by step.'] },
      { heading: 'Start with a question', paragraphs: ['Anything you can ask out loud can become a lesson. Type it or use the microphone and watch it get drawn out.'] },
    ],
  },
  parents: {
    title: 'A tutor for the questions after school',
    subtitle: 'The homework help that explains, not just answers — so your child can do the next one alone.',
    sections: [
      { heading: 'What your child actually gets', paragraphs: ['A patient back-and-forth lesson, a whiteboard that draws every step, and a short quiz at the end. They can interrupt, ask “why?” again, or say “try another way”.'], bullets: ['Works across maths, science, humanities and languages', 'Photos of homework and uploaded notes become the lesson', 'Socratic hints instead of copied answers'] },
      { heading: 'You stay in the loop', paragraphs: ['Lessons are saved, so you can see what was covered. Nothing in a lesson is an advertisement, and your family’s data is not sold.'] },
      { heading: 'Good habits, built in', paragraphs: ['The tutor asks your child to do the next step themselves. That small pause is the difference between getting an answer and learning a skill.'] },
    ],
  },
  schools: {
    title: 'Whiteboard tutoring for every classroom',
    subtitle: 'Give students a tutor that draws, asks, and waits for them to think.',
    sections: [
      { heading: 'Made for learning, not answer-sharing', paragraphs: ['Homework mode gives one hint at a time. Exam Prep turns your own study guide into a revision run-through with a quiz.'] },
      { heading: 'Any subject, any language', paragraphs: ['From calculus to chemistry to history, the board adapts to the subject — and the lesson language can be switched mid-lesson.'] },
      { heading: 'Controls that matter', paragraphs: ['Lessons are scoped to the account that created them. Deleting a lesson removes its messages and attachments.'] },
    ],
  },
  pricing: {
    title: 'Start free. Upgrade when you need to.',
    subtitle: 'This learning build has no payment processor — add your own billing when you take it further.',
    sections: [
      { heading: 'Free', paragraphs: ['Create an account, start lessons, upload notes and keep your history. Runs with the built-in scripted tutor, or with your own AI key.'], bullets: ['Unlimited local lessons', 'Files, URLs and saved notes', '11 interface languages'] },
      { heading: 'Plus (your implementation)', paragraphs: ['Wire a paid tier into your own billing provider and gate longer lessons behind it. The data model already has room for a plan field.'] },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'A learning project — read the practical terms for this demo build.',
    sections: [
      { heading: 'Use of this site', paragraphs: ['This application is provided as-is for learning and demonstration. It is an independent re-creation of an AI-whiteboard-tutor experience, not the official service.'] },
      { heading: 'Your content', paragraphs: ['Lessons, notes and attachments are stored in your own database. Do not upload material you do not have the right to share.'] },
      { heading: 'AI output', paragraphs: ['Generated explanations can be wrong. Check important facts against a textbook or a teacher.'] },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'What this build stores, and where it stays.',
    sections: [
      { heading: 'What is stored', paragraphs: ['An email address, a hashed password, your lessons, messages and extracted text from files you attach. Session tokens are stored as hashes in the local SQLite database.'] },
      { heading: 'What is sent out', paragraphs: ['If you configure a real AI provider, the lesson prompt and attached text are sent to that provider. No other analytics or advertising services are included.'] },
      { heading: 'Deletion', paragraphs: ['Deleting a lesson removes its messages and attachments. Account deletion is left as an exercise for your deployment.'] },
    ],
  },
  'ai-homework-helper': {
    title: 'AI homework helper',
    subtitle: 'Hint by hint, until you can do it yourself.',
    sections: [{ heading: 'How it works', paragraphs: ['Snap a problem, pick Homework mode, and the tutor asks what to try first. Each turn adds one hint and one small drawing.'] }],
  },
  'ai-math-tutor': {
    title: 'AI math tutor',
    subtitle: 'Graphs, working and the “why” behind each step.',
    sections: [{ heading: 'From equations to pictures', paragraphs: ['Ask about derivatives, curves or forces and the board draws the picture first — then walks through the working one step at a time.'] }],
  },
  'math-homework-help': {
    title: 'Math homework help',
    subtitle: 'Get unstuck without copying an answer.',
    sections: [{ heading: 'Try it', paragraphs: ['Pick Homework mode, paste your equation, and follow the hints.'] }],
  },
  'physics-ai': {
    title: 'Physics AI tutor',
    subtitle: 'Every force arrow, drawn one at a time.',
    sections: [{ heading: 'Try it', paragraphs: ['Ask why a kicked ball curves, or what forces act on a box on a slope.'] }],
  },
  'chemistry-ai': {
    title: 'Chemistry AI tutor',
    subtitle: 'Reaction curves and mechanisms, made visible.',
    sections: [{ heading: 'Try it', paragraphs: ['Ask how an inhibitor changes reaction speed.'] }],
  },
}

const LOCAL_TITLES: Record<string, 'navParents' | 'navSchools' | 'navPricing'> = {
  parents: 'navParents',
  schools: 'navSchools',
  pricing: 'navPricing',
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = PAGES[slug]
  return { title: page ? `${page.title} · Sketchloop` : 'Sketchloop' }
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = PAGES[slug]
  if (!page) notFound()
  const locale = await getLocale()
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)
  const title = LOCAL_TITLES[slug] ? t(LOCAL_TITLES[slug]!) : page.title

  return (
    <>
      <section className="section" style={{ paddingBottom: 30 }}>
        <div className="container-narrow">
          <h1 className="page-title">{title}</h1>
          <p className="page-sub">{page.subtitle}</p>
        </div>
      </section>
      <section className="section legal" style={{ paddingTop: 10 }}>
        <div className="container-narrow">
          {page.sections.map((section) => (
            <div key={section.heading} style={{ marginBottom: 28 }}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p) => <p key={p}>{p}</p>)}
              {section.bullets && (
                <ul>{section.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              )}
            </div>
          ))}
          <p style={{ marginTop: 34 }}><Link className="btn btn--ink" href="/#start">{t('startFree')}</Link></p>
        </div>
      </section>
    </>
  )
}
