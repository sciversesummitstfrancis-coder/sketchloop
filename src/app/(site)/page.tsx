import Link from 'next/link'
import { AskComposer } from '@/components/ask-composer'
import { DemoReel } from '@/components/demo-reel'
import { SubjectGallery } from '@/components/subject-gallery'
import { translate } from '@/lib/i18n'
import { getLocale } from '@/lib/locale'

export default async function HomePage() {
  const locale = await getLocale()
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)

  const faqs = [
    {
      q: 'Is this cheating?',
      a: 'No more than a tutor is. Sketchloop explains the steps, asks you to try the next one and checks your thinking. It is built so you can do the next problem on your own. Please follow your school’s rules on AI.',
    },
    {
      q: 'How accurate is it?',
      a: 'It plans a lesson before it speaks, draws graphs from coordinates rather than guesswork, and keeps each step small. Mistakes are rarer, not impossible — ask it to double-check and confirm important facts with your teacher or textbook.',
    },
    {
      q: 'Does it really teach in my language?',
      a: 'Yes. You can choose English, Chinese, Spanish, French, German, Italian, Portuguese, Japanese, Korean or Malay, and switch language in the middle of a lesson without losing your place.',
    },
    {
      q: 'Can I use my own notes, photos or PDFs?',
      a: 'Yes. Add a photo of your homework, a PDF, a text file or a link, and the lesson is built from it.',
    },
    {
      q: 'Does it work on my phone?',
      a: 'Yes, in your phone’s browser, with nothing to download. The layout adapts so the board and chat stay readable.',
    },
    {
      q: 'Is it free?',
      a: 'You can start free, with no card. This demo runs with scripted lessons until you add an AI key; then every lesson uses your chosen provider.',
    },
    {
      q: 'Is it safe? Who makes it?',
      a: 'This is an independent learning project inspired by an AI-whiteboard tutor. Lessons are stored in your own database. You can delete a lesson at any time.',
    },
  ]

  return (
    <>
      <section className="hero" id="top">
        <div className="container">
          <h1>
            <span className="stuck">{t('heroA')}</span> <mark className="mark">{t('heroB')}</mark>
          </h1>
          <p className="hero-sub">{t('heroSub')}</p>
          <AskComposer locale={locale} />
        </div>
      </section>

      <section className="section" id="teach">
        <div className="container">
          <div className="section-head">
            <h2 className="h2">{t('teachA')}<br />{t('teachB')}</h2>
            <p className="lede">{t('teachLede')}</p>
          </div>
          <ul className="points">
            {[t('point1'), t('point2'), t('point3'), t('point4')].map((point) => (
              <li key={point}>
                <svg className="check-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 12.5 5 5L20 6" stroke="var(--green)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <DemoReel />
        </div>
      </section>

      <section className="section" id="forms" style={{ background: 'rgba(238,241,252,0.7)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="container">
          <div className="section-head">
            <h2 className="h2">{t('formsA')}<br /><mark className="mark">{t('formsB')}</mark></h2>
            <p className="lede">{t('formsLede')}</p>
            <p style={{ marginTop: 18 }}><Link className="entry" href="/#start">{t('tryTopic')} →</Link></p>
          </div>
          <SubjectGallery />
          <p className="more-note" style={{ textAlign: 'center' }}>
            English · Literature · Geography · Economics · Computer Science · Statistics · Psychology · Government · Accounting · Philosophy · Spanish · Music Theory · Art History · Engineering …or anything else you’re learning.
          </p>
        </div>
      </section>

      <section className="section" id="exam">
        <div className="container">
          <div className="section-head">
            <h2 className="h2">{t('examA')}<br />{t('examB')}</h2>
            <p className="lede">{t('examLede')}</p>
            <p style={{ marginTop: 18 }}><Link className="entry" href="/#start">{t('tryExam')} →</Link></p>
          </div>
          <div className="demo-grid">
            <div className="demo-card">
              <h3>From your notes</h3>
              <p>Upload a study guide or PDF and pick Exam Prep.</p>
              <div className="demo-dialogue">
                <div className="bubble bubble--you">Here’s my genetics sheet</div>
                <div className="bubble bubble--tutor">I’ll walk through genes and alleles, then Punnett squares — and flag the trap that A and B parents can have an O child.</div>
                <div className="bubble bubble--tutor">Quick check: which parent combination gives O?</div>
              </div>
            </div>
            <div className="demo-card">
              <h3>Traps, then quiz</h3>
              <p>It revises in teaching order, not page order.</p>
              <div className="demo-dialogue">
                <div className="bubble bubble--tutor">1 · Vocabulary 2 · Mechanism 3 · Worked example</div>
                <div className="bubble bubble--tutor">⚠ Classic mix-up: dominant doesn’t mean most common.</div>
                <div className="bubble bubble--you">Oh — that’s what I got wrong.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="homework" style={{ background: 'rgba(238,241,252,0.7)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="container">
          <div className="section-head">
            <h2 className="h2">{t('hwA')}<br />{t('hwB')}</h2>
            <p className="lede">{t('hwLede')}</p>
            <p style={{ marginTop: 18 }}><Link className="entry" href="/#start">{t('tryHw')} →</Link></p>
          </div>
          <div className="demo-grid">
            <div className="demo-card">
              <h3>One hint at a time</h3>
              <div className="demo-dialogue">
                <div className="bubble bubble--you">2x + 5 = 17</div>
                <div className="bubble bubble--tutor">What would you move first to get x on its own?</div>
                <div className="bubble bubble--you">The 5?</div>
                <div className="bubble bubble--tutor">Yes. Now work out the right-hand side yourself.</div>
              </div>
            </div>
            <div className="demo-card">
              <h3>You do the work</h3>
              <div className="demo-dialogue">
                <div className="bubble bubble--tutor">Try the next line. I’ll check it with you.</div>
                <div className="bubble bubble--you">2x = 12, so x = 6?</div>
                <div className="bubble bubble--tutor">Exactly. Put 6 back in the original to prove it.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <h2 className="h2" style={{ textAlign: 'center', marginBottom: 28 }}>{t('faqA')}</h2>
          <div className="faq">
            {faqs.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section cta">
        <div className="container">
          <h2 className="h2">{t('ctaA')}<br /><mark className="mark">{t('ctaB')}</mark></h2>
          <p className="lede">{t('ctaLede')}</p>
          <p style={{ marginTop: 24 }}><Link className="btn btn--ink btn--lg" href="/#start">{t('ctaBtn')}</Link></p>
        </div>
      </section>
    </>
  )
}
