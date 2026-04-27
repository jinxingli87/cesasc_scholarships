/**
 * Editorial content for each program's detail page. The data is bound to
 * `ProgramKey` to make sure every program has the required fields. Content was
 * adapted from the 2026 application pages provided in `data/2026_scholarship/`.
 */
import type { ProgramKey } from "./programs";

export interface ProgramFAQ {
  q: string;
  a: React.ReactNode;
}

export interface ProgramContent {
  /** Long form description, multiple paragraphs as React nodes. */
  overview: React.ReactNode[];
  /** Optional Chinese-language counterpart. */
  overviewZh?: React.ReactNode[];
  /** Bullet list of eligibility criteria. */
  eligibility: string[];
  /** Important dates as label/value pairs. */
  dates?: { label: string; value: string }[];
  /** Application or nomination link details. */
  apply?: { label: string; href: string };
  /** Optional secondary links shown in a callout. */
  links?: { label: string; href: string }[];
  /** Optional FAQ list. */
  faqs?: ProgramFAQ[];
  /** Optional callout: usually theme/title for current year. */
  highlight?: { title: string; body: React.ReactNode };
}

export const PROGRAM_CONTENT: Record<ProgramKey, ProgramContent> = {
  cesasc: {
    overview: [
      <>
        The 2026 CESASC Scholarship is now open for application! CESASC is one of the
        largest and most established Chinese-American professional organizations in
        Southern California. Founded in 1962, CESASC has been dedicated to promoting
        the interests, aspirations, and professional excellence of Chinese-American
        engineers and scientists, providing career and educational advancement
        opportunities, technical exchange, fellowship, and community service.
      </>,
      <>
        In particular, CESASC offers annual scholarships to encourage young students to
        develop their interests and pursue careers in the fields of science,
        engineering, and technology. In the past ten years, CESASC has given away more
        than <strong>$400,000</strong> in scholarships to more than four hundred
        excellent students. Many awardees have made great achievements and become
        leaders in their field.
      </>,
      <>
        This year, CESASC will continue its tradition and offer 10 general scholarships
        and 3 Lisa Lu Foundation (盧燕基金會) scholarships for awardees majoring in
        literature and arts. All scholarship recipients are invited to the CESASC
        Annual Convention to network with professionals in the field, present their
        research at the Interdisciplinary Talk, and receive their awards at the
        Convention Gala.
      </>,
    ],
    overviewZh: [
      <>
        南加州中華科工學會自1962年成立以來，給數百位在美國各大學學習的大學生和研究生頒發過獎學金。
        每份獎學金1200美元。凡是正在美國大學二年級以上本科或研究所學習的學生都可以填表申請該獎學金。
        今年，科工會提供10項科工會獎學金，以及3項盧燕基金會獎學金（藝術類）。
      </>,
      <>
        南加州中華科工學會獎學金委員會將根據申請人的學習成績、學術或非學術性獎勵、研究成果、經濟需要、
        學習目標和課外活動等條件來決定得獎人。獲獎者須出席科工會2026年會。我們鼓勵獲獎者加入科工會成為會員，
        並擔任科工會STEM項目志願者。若有進一步問題，請聯繫 cesasc@gmail.com。
      </>,
    ],
    eligibility: [
      "Sophomores and above (undergraduate)",
      "Graduate students (Master's and Ph.D.)",
      "All majors and disciplines welcome (including non-science/engineering majors)",
      "Students from non-Chinese descent are also welcomed to apply",
      "Previous CESASC Scholarship awardees are not eligible to reapply",
    ],
    dates: [
      { label: "Application deadline", value: "March 20, 2026" },
      { label: "Awardees announced", value: "March 30, 2026" },
      { label: "Convention", value: "April 25, 2026" },
    ],
    apply: { label: "Apply now", href: "https://forms.gle/Z2QrvvyrYDUAA7sA8" },
    links: [
      {
        label: "Introduction & past awardees",
        href: "https://cesasc.org/scholarship/introduction",
      },
    ],
    faqs: [
      {
        q: "What are the history and purpose of the CESASC Scholarship?",
        a: (
          <>
            CESASC, founded in 1962, is a leading Chinese-American professional
            organization. Over the years CESASC has provided annual scholarships for
            qualified undergraduate and graduate students on the merit and financial
            need basis. The funding comes from corporate and individual donors and is
            managed by the CESASC Scholarship Foundation, a 501(c)(3) non-profit.
          </>
        ),
      },
      {
        q: "Who can apply for the CESASC Scholarship?",
        a: (
          <>
            Sophomores and above or graduate students in a university or college are
            eligible. Students from non-Chinese descent and applicants from
            non-science/engineering majors are also welcomed. Previous CESASC
            Scholarship awardees are not eligible to reapply.
          </>
        ),
      },
      {
        q: "How do I apply?",
        a: (
          <>
            Submit the application online at{" "}
            <a href="https://forms.gle/Z2QrvvyrYDUAA7sA8" target="_blank" rel="noreferrer">
              forms.gle/Z2QrvvyrYDUAA7sA8
            </a>
            . You will need a resume, optional academic transcripts, and one letter of
            recommendation from a professor in your field of study (PDF format).
          </>
        ),
      },
      {
        q: "How are awardees notified?",
        a: <>The scholarship awardees will be notified by email before the announcement date. Students who do not win the scholarship will also receive notification emails.</>,
      },
      {
        q: "Are awardees required to attend the convention?",
        a: <>Yes. An interdisciplinary talk is held in which each awardee presents their research work. Award certificates and checks are distributed at the convention gala — awardees must attend the convention to receive their awards.</>,
      },
      {
        q: "How should I communicate with the CESASC Scholarship committee?",
        a: (
          <>
            Please send an email to <a href="mailto:cesasc@gmail.com">cesasc@gmail.com</a>.
          </>
        ),
      },
    ],
    highlight: {
      title: "10 awards × $1,200",
      body: <>For sophomores+ and graduate students of all majors. Apply by March 20, 2026.</>,
    },
  },
  "lisa-lu": {
    overview: [
      <>
        The Lisa Lu Scholarship is dedicated to recognizing and nurturing outstanding
        students in the realms of art, including cinematic art, film directing, music,
        and media. Established in 2020 and sponsored by the Lisa Lu Foundation
        (盧燕基金會), the scholarship is managed by CESASC and honors approximately
        three students every year.
      </>,
      <>
        The scholarship is open to undergraduate, graduate, and high school students
        engaged in the arts. Each recipient receives $1,000 to support their academic
        and artistic endeavors. While the scholarship has historically seen a strong
        proportion of awardees from Southern California, it is open to students of any
        citizenship, location, and ethnicity.
      </>,
    ],
    eligibility: [
      "Undergraduate, graduate, and high school students",
      "Cinematic art, film directing, music, media arts, fine art, theater, dance, digital arts",
      "Open to students of any citizenship, location, or ethnicity",
      "Awardees must be able to attend the CESASC convention in Los Angeles",
    ],
    dates: [
      { label: "Application deadline", value: "March 20, 2026" },
      { label: "Convention", value: "April 25, 2026" },
    ],
    apply: {
      label: "Submit application",
      href: "https://sites.google.com/view/lisa-lu-foundation",
    },
    highlight: {
      title: "3 awards × $1,000",
      body: <>Endowed by the Lisa Lu Foundation (盧燕基金會) for arts and humanities students.</>,
    },
  },
  jhj: {
    overview: [
      <>
        The Jonathan H. Jiang (JHJ) Prize for Fundamental Science is a prestigious
        annual award presented to a maximum of three papers authored by researchers
        under the age of 26 in mathematics, physics, chemistry, and other disciplines
        of fundamental science. Each prize includes $1,500 and a certificate of
        recognition.
      </>,
      <>
        Established by Dr. Jonathan H. Jiang, the prize aims to recognize and promote
        early talent in fundamental research. Candidates are carefully selected by
        CESASC members through a rigorous review process. Winners are required to
        attend the award ceremony at the CESASC Annual Convention.
      </>,
    ],
    eligibility: [
      "Lead-authored paper in a reputable international journal",
      "Paper publicly accessible (in print or online) before the nomination deadline",
      "Nominee under 26 years old when the paper was initially submitted",
      "Fields: mathematics, physics, chemistry, and other fundamental sciences",
      "Winners must attend the award ceremony in person",
    ],
    dates: [
      { label: "Nomination deadline", value: "March 20, 2026" },
      { label: "Award ceremony", value: "April 25, 2026" },
    ],
    apply: { label: "Submit nomination", href: "mailto:cesasc@gmail.com" },
    highlight: {
      title: "Up to 3 papers × $1,500",
      body: <>Spotlighting young talents in mathematics, physics, and chemistry.</>,
    },
    faqs: [
      {
        q: "Who can nominate?",
        a: <>CESASC members, or non-CESASC researchers who are demonstrably familiar with the nominee&rsquo;s research (e.g., senior advisors, co-authors, or working scientists recognized as experts in the area).</>,
      },
      {
        q: "What materials should the nomination include?",
        a: <>(1) The student nominee&rsquo;s resume that includes a complete list of published papers, and (2) a supporting letter from the nominator or someone intimately familiar with the research.</>,
      },
    ],
  },
  gog: {
    overview: [
      <>
        The Ying Zhan GOG Scholarship celebrates and empowers students who embody the
        transformative qualities of <strong>Grit</strong>, <strong>Optimism</strong>,
        and <strong>Gratitude</strong>. The scholarship recognizes not just academic
        excellence but also strength of character, emotional resilience, and an
        unwavering commitment to personal growth and societal impact.
      </>,
      <>
        Each year, two merit-based scholarships of <strong>$3,000</strong> each are
        awarded. The funds support educational expenses—including tuition, books,
        lodging, and other academic-related costs—empowering recipients to focus on
        their personal and academic growth. Recipients are envisioned as future
        leaders and change-makers, equipped to drive progress and empower communities
        around the globe.
      </>,
    ],
    eligibility: [
      "Full-time high school and undergraduate students worldwide",
      "Demonstrate Grit, Optimism, and Gratitude through real-life examples",
      "GPA equivalent to 3.0+ and top 30% of class",
      "Financial need is not a factor in selection",
    ],
    dates: [
      { label: "Application deadline", value: "March 20, 2026" },
      { label: "Award ceremony", value: "April 25, 2026" },
    ],
    apply: { label: "Apply now", href: "https://forms.gle/rTxLNWC6CU1WW8T8A" },
    links: [
      {
        label: "Contact: cesascyingzhangog@gmail.com",
        href: "mailto:cesascyingzhangog@gmail.com",
      },
    ],
    highlight: {
      title: "2 awards × $3,000",
      body: <>For high school and undergraduate students who exemplify Grit, Optimism, and Gratitude.</>,
    },
  },
  steam: {
    overview: [
      <>
        The CESASC STEAM Essay Contest is open to all K–12 students worldwide. Each
        year a different theme invites young thinkers to combine science, technology,
        engineering, the arts, and mathematics with social, ethical, and environmental
        reasoning. The 2026 theme is <em>Designing Humanity&rsquo;s First Steps on
        Mars</em>.
      </>,
      <>
        Students are challenged to design and imagine human missions to the Red
        Planet—proposing realistic and creative plans for landing, surviving, and
        building sustainable communities while protecting both human life and the
        Martian environment. Entries are judged by a panel of science, engineering,
        and STEAM education experts.
      </>,
    ],
    eligibility: [
      "Open to all K-12 students, worldwide",
      "Individual or team submissions accepted",
      "PDF document, max 10 pages including figures",
      "At least one figure, diagram, or illustration required",
      "English-language submissions",
    ],
    dates: [
      { label: "Submission deadline", value: "March 20, 2026" },
      { label: "Convention poster session", value: "April 25, 2026" },
    ],
    apply: { label: "Submit essay", href: "https://forms.gle/HpkN21fmvrbwFMuh7" },
    highlight: {
      title: "$1,000 / $500 / $250",
      body: <>2026 theme: Designing Humanity&rsquo;s First Steps on Mars.</>,
    },
  },
  "ai-challenge": {
    overview: [
      <>
        In light of the Presidential AI Challenge, the CESASC AI Challenge is a
        regional initiative that brings together K–12 students, educators, mentors,
        and community teams to address real-world problems using AI-powered
        solutions. The challenge is split into a Middle School (grades 6–8) and High
        School (grades 9–12) category, each with a Track I (Proposal) and Track II
        (Technical/Implementation) division.
      </>,
      <>
        The 2026 theme, <em>Imagining Tomorrow: Society and AI Living Together</em>,
        invites teams to surface community challenges and propose or build AI
        solutions to them. All compliant submissions are recognized with a
        Certificate of Participation and invited to a poster session at the CESASC
        Annual Convention.
      </>,
    ],
    eligibility: [
      "Middle school: grades 6-8 (1-5 students per team)",
      "High school: grades 9-12 (1-5 students per team)",
      "Each team must have a Supervising Adult who submits the project",
      "Two tracks: Proposal (Track I) and Technical/Implementation (Track II)",
    ],
    dates: [
      { label: "Submission deadline", value: "March 20, 2026" },
      { label: "Convention poster session", value: "April 25, 2026" },
    ],
    apply: { label: "Submit project", href: "https://forms.gle/WBFi89LkMzSCaCaC8" },
    highlight: {
      title: "$1,000 / $500 / $250 per category & track",
      body: <>2026 theme: Imagining Tomorrow — Society and AI Living Together.</>,
    },
  },
};
