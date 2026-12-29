import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import campusHeroImg from '../assets/jupic.jpg';
import roverSprintImg from '../assets/activities/rover-sprint.jpg';
import debateMotionImg from '../assets/activities/debate-motion.jpg';
import lakePhotowalkImg from '../assets/activities/lake-photowalk.jpg';
import pcbClinicImg from '../assets/activities/pcb-clinic.jpg';
import interhallFinalImg from '../assets/activities/interhall-final.jpg';
import darkroomExhibitImg from '../assets/activities/darkroom-exhibit.jpg';
import { formatCategory, getCategoryShort } from '../components/ClubVisualPlate';
import StatusBadge from '../components/StatusBadge';
import { mergeFrontendClubs } from '../data/frontendClubs';

const CAMPUS_WINDOWS = [
  {
    id: 'ALL',
    label: 'All windows',
    venue: 'TSC, faculty labs, and Zahir Raihan Auditorium',
    categories: ['TECHNOLOGY', 'ACADEMIC', 'ARTS', 'SPORTS', 'COMMUNITY'],
  },
  {
    id: 'LABS',
    label: 'Evening labs (5 to 8 pm)',
    venue: 'Mathematical and Physical Sciences Building',
    categories: ['TECHNOLOGY'],
  },
  {
    id: 'TSC',
    label: 'Afternoon TSC (3 to 6 pm)',
    venue: 'Teacher-Student Centre Amphitheatre',
    categories: ['ACADEMIC', 'COMMUNITY'],
  },
  {
    id: 'AUDITORIUM',
    label: 'Weekend arts (10 am to 4 pm)',
    venue: 'Zahir Raihan Auditorium and Prantik Lake',
    categories: ['ARTS', 'SPORTS'],
  },
];

const CAMPUS_ACTIVITIES = [
  {
    id: 'act-rover-sprint',
    type: 'UPCOMING',
    date: '04 Jan',
    time: '5:30 pm',
    title: 'Autonomous rover prototype sprint',
    clubName: 'Robotics Club',
    clubSlug: 'robotics-club',
    venue: 'MPS Faculty Robotics Lab',
    summary: 'Open bench session on sensor calibration, navigation, and chassis testing.',
    image: roverSprintImg,
    imageAlt: 'Autonomous wheeled rover prototype on a university robotics lab workbench',
  },
  {
    id: 'act-debate-motion',
    type: 'UPCOMING',
    date: '09 Jan',
    time: '3:30 pm',
    title: 'Winter parliamentary open motion',
    clubName: 'Debate Society',
    clubSlug: 'debate-society',
    venue: 'TSC Amphitheatre',
    summary: 'British Parliamentary round with adjudication feedback for new speakers.',
    image: debateMotionImg,
    imageAlt: 'Students gathered in an outdoor brick amphitheatre during a debate session',
  },
  {
    id: 'act-lake-photowalk',
    type: 'UPCOMING',
    date: '12 Jan',
    time: '6:30 am',
    title: 'Migratory bird sunrise photo walk',
    clubName: 'Photography Club',
    clubSlug: 'photography-club',
    venue: 'Prantik Lake Bank',
    summary: 'Field walk covering telephoto framing and natural morning light.',
    image: lakePhotowalkImg,
    imageAlt: 'Misty winter sunrise over a calm campus lake with lotus blooms and birds',
  },
  {
    id: 'act-pcb-clinic',
    type: 'RECENT',
    date: '18 Dec',
    time: '4:00 pm',
    title: 'Embedded PCB and soldering clinic',
    clubName: 'Robotics Club',
    clubSlug: 'robotics-club',
    venue: 'MPS Lab Room 204',
    summary: 'Junior cohorts assembled microcontroller breakout boards.',
    image: pcbClinicImg,
    imageAlt: 'Close-up of hands soldering components onto a green printed circuit board',
  },
  {
    id: 'act-interhall-final',
    type: 'RECENT',
    date: '14 Dec',
    time: '5:00 pm',
    title: 'Inter-hall debate showcase final',
    clubName: 'Debate Society',
    clubSlug: 'debate-society',
    venue: 'Zahir Raihan Auditorium',
    summary: 'Final round on higher-education policy across campus halls.',
    image: interhallFinalImg,
    imageAlt: 'Wooden podiums with microphones on a university auditorium stage',
  },
  {
    id: 'act-darkroom-exhibit',
    type: 'RECENT',
    date: '06 Dec',
    time: '11:00 am',
    title: 'Monsoon archive print exhibition',
    clubName: 'Photography Club',
    clubSlug: 'photography-club',
    venue: 'Zahir Raihan Gallery Hall',
    summary: 'Forty monochrome campus prints captured during the autumn term.',
    image: darkroomExhibitImg,
    imageAlt: 'Framed black-and-white landscape photographs hung inside a university gallery',
  },
];

const JOIN_STEPS = [
  {
    number: '1',
    title: 'Register a student account',
    summary: 'Sign up with your university email. Self-registered accounts start with Student standing.',
    state: 'Open',
    isIn: false,
  },
  {
    number: '2',
    title: 'Apply from a club dossier',
    summary: 'Open any published society page and submit a membership request in one click.',
    state: 'Pending',
    isIn: false,
  },
  {
    number: '3',
    title: 'Wait for manager approval',
    summary: 'The assigned Club Manager approves or declines your request. Declined requests can reapply.',
    state: 'Approved',
    isIn: true,
  },
];

const CAMPUS_FAQS = [
  {
    id: 'faq-multiple',
    question: 'Can I join more than one society?',
    answer:
      'Yes. You may apply to any number of published clubs. Each student-club pair holds one membership record so duplicate applications to the same club are blocked.',
  },
  {
    id: 'faq-withdraw',
    question: 'Can I withdraw an application or reapply after being declined?',
    answer:
      'Yes. Pending applications can be withdrawn and approved memberships can be left anytime from your dashboard. If a manager declines your request, you can submit a fresh application from the club page or your dashboard.',
  },
  {
    id: 'faq-managers',
    question: 'How are club managers assigned?',
    answer:
      'All self-registered accounts begin with Student standing. University Administrators promote accounts to Club Manager and assign them to specific societies through the Admin Desk.',
  },
  {
    id: 'faq-roster',
    question: 'Who can view a club member roster?',
    answer:
      'Society descriptions, categories, and total member counts are public. Individual member names and emails on the approved roster are visible only after signing in.',
  },
];

const DISCIPLINES = [
  {
    code: 'TECHNOLOGY',
    title: 'Technology and engineering',
    summary: 'Autonomous rovers, embedded hardware, and systems workshops.',
    meetingSpot: 'MPS Faculty Lab Wing',
  },
  {
    code: 'ACADEMIC',
    title: 'Academic and rhetoric',
    summary: 'Parliamentary debate motions, policy forums, and reading circles.',
    meetingSpot: 'TSC Seminar Hall',
  },
  {
    code: 'ARTS',
    title: 'Visual and performing arts',
    summary: 'Analogue darkroom walks, campus photography, and exhibitions.',
    meetingSpot: 'Zahir Raihan Auditorium',
  },
  {
    code: 'SPORTS',
    title: 'Athletics and field sports',
    summary: 'Inter-hall tournaments, endurance training, and playground fixtures.',
    meetingSpot: 'Central Gymnasium Ground',
  },
  {
    code: 'COMMUNITY',
    title: 'Community and service',
    summary: 'Environmental conservation, bird census, and campus welfare drives.',
    meetingSpot: 'Chourangi Square',
  },
];

export default function HomePage() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickFilter, setQuickFilter] = useState('');
  const [selectedWindow, setSelectedWindow] = useState('ALL');
  const [activityFilter, setActivityFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    apiClient
      .get('/clubs/')
      .then((res) => {
        if (active) setClubs(mergeFrontendClubs(res.data || []));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const quickFilteredClubs = useMemo(() => {
    const q = quickFilter.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [clubs, quickFilter]);

  const currentWindowObj = useMemo(
    () => CAMPUS_WINDOWS.find((w) => w.id === selectedWindow) || CAMPUS_WINDOWS[0],
    [selectedWindow]
  );

  const matchedClubs = useMemo(() => {
    if (selectedWindow === 'ALL') return clubs;
    return clubs.filter((c) => currentWindowObj.categories.includes(c.category));
  }, [clubs, selectedWindow, currentWindowObj]);

  const clubSlugs = useMemo(() => new Set(clubs.map((c) => c.slug)), [clubs]);

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'ALL') return CAMPUS_ACTIVITIES;
    return CAMPUS_ACTIVITIES.filter((item) => item.type === activityFilter);
  }, [activityFilter]);

  return (
    <main>
      {/* SECTION 1: Hero with image placeholder on the right */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-14 pb-16 md:pt-20 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl sm:text-6xl lg:text-[4.25rem] font-bold text-ink leading-[1.0]">
              Jahangirnagar student societies.
            </h1>

            <p className="text-lg text-ink-2 max-w-[40ch] leading-relaxed">
              Read each club charter, check open rosters, and apply online.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link className="ink-btn ink-btn-primary" to="/clubs">
                Browse directory
              </Link>
              <Link className="ink-btn" to="/register">
                Join as student
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <div className="overflow-hidden rounded-well border border-rule bg-paper-2 w-full h-[300px] sm:h-[380px] lg:h-[420px]">
              <img
                src={campusHeroImg}
                alt="Shaheed Minar monument on the Jahangirnagar University campus"
                fetchPriority="high"
                className="w-full h-full object-cover object-[center_62%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Live society finder (moved below hero) */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-16 md:py-24 border-t border-rule space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-16 items-end">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold text-ink">
              Find a society
            </h2>
            <p className="text-base text-ink-2 max-w-[44ch]">
              Live registry from the campus directory. Select any row to open its full dossier.
            </p>
          </div>

          <div>
            <label htmlFor="home-quick-filter" className="ink-label">
              Search societies
            </label>
            <input
              id="home-quick-filter"
              type="search"
              value={quickFilter}
              onChange={(e) => setQuickFilter(e.target.value)}
              placeholder="Robotics, debate, photography"
              className="ink-input"
            />
          </div>
        </div>

        <div className="ink-ruled">
          {loading ? (
            <p className="py-5 text-sm text-muted">Loading society list…</p>
          ) : quickFilteredClubs.length === 0 ? (
            <p className="py-5 text-sm text-muted">
              No published society matches that search.
            </p>
          ) : (
            quickFilteredClubs.map((club) => (
              <Link
                key={club.id}
                to={`/clubs/${club.slug}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_auto] items-center gap-x-6 gap-y-1 py-4 hover:bg-paper-2 px-2 -mx-2 rounded-control transition-colors"
              >
                <span className="text-base font-semibold text-ink truncate">
                  {club.name}
                </span>
                <span className="hidden sm:block text-sm text-muted truncate">
                  {getCategoryShort(club.category)}
                </span>
                <span className="ink-tag ink-tag-in tabular-nums justify-self-end">
                  {club.member_count || 0} in
                </span>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* SECTION 3: Recent & Upcoming Activities (paper-2 band) */}
      <section className="bg-paper-2 border-y border-rule py-20 md:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-[60ch]">
              <h2 className="text-4xl md:text-5xl font-bold text-ink">
                Recent and upcoming activities
              </h2>
              <p className="text-base text-ink-2">
                Workshops, debates, and exhibitions across campus. Sample highlights preview until
                the events API is connected.
              </p>
            </div>

            <div role="group" aria-label="Filter activities by timing" className="flex flex-wrap gap-2">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'UPCOMING', label: 'Upcoming' },
                { id: 'RECENT', label: 'Recent' },
              ].map((tab) => {
                const active = activityFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActivityFilter(tab.id)}
                    className={
                      active
                        ? 'ink-tag ink-tag-on py-2 px-4 text-sm cursor-pointer'
                        : 'ink-tag ink-tag-out py-2 px-4 text-sm cursor-pointer hover:text-ink'
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ink-ruled">
            {filteredActivities.map((item) => {
              const targetHref = clubSlugs.has(item.clubSlug)
                ? `/clubs/${item.clubSlug}`
                : '/clubs';
              return (
                <article
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-[128px_96px_minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-x-6 gap-y-3 py-6 items-start md:items-center"
                >
                  <div className="overflow-hidden rounded-well border border-rule bg-paper-2 w-full md:w-32 h-28 md:h-20 shrink-0">
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover saturate-[0.75] contrast-[0.98]"
                    />
                  </div>

                  <div className="font-mono text-sm text-ink tabular-nums">
                    <div>{item.date}</div>
                    <div className="text-xs text-muted">{item.time}</div>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <h3 className="text-lg font-bold text-ink leading-snug">
                      <Link className="hover:text-accent transition-colors" to={targetHref}>
                        {item.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted max-w-[54ch]">{item.summary}</p>
                  </div>

                  <div className="text-sm text-ink-2">
                    <div className="font-semibold text-ink">{item.clubName}</div>
                    <div className="text-xs text-muted">{item.venue}</div>
                  </div>

                  <div className="md:justify-self-end">
                    <StatusBadge status={item.type} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: How joining works */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 md:py-24 space-y-12">
        <div className="space-y-3 max-w-[56ch]">
          <h2 className="text-4xl md:text-5xl font-bold text-ink">
            How joining works
          </h2>
          <p className="text-base text-ink-2">
            Three steps from registration to an active roster spot.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {JOIN_STEPS.map((step) => (
            <div key={step.number} className="space-y-4 border-t border-ink pt-6">
              <div className="flex items-center justify-between gap-4">
                <span className="text-5xl font-bold text-ink tabular-nums leading-none">
                  {step.number}
                </span>
                <span className={step.isIn ? 'ink-tag ink-tag-in' : 'ink-tag ink-tag-out'}>
                  {step.state}
                </span>
              </div>
              <h3 className="text-xl font-bold text-ink leading-snug">{step.title}</h3>
              <p className="text-sm text-ink-2 leading-relaxed">{step.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: Campus session timetable */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 md:py-28 border-t border-rule space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-[56ch]">
            <h2 className="text-4xl md:text-5xl font-bold text-ink">
              Match your campus hours
            </h2>
            <p className="text-base text-ink-2">
              Pick a time between lectures to see which societies meet then.
            </p>
          </div>
          <p className="text-sm text-muted">{currentWindowObj.venue}</p>
        </div>

        <div
          role="group"
          aria-label="Filter societies by weekly campus session window"
          className="flex flex-wrap gap-2"
        >
          {CAMPUS_WINDOWS.map((win) => {
            const active = win.id === selectedWindow;
            return (
              <button
                key={win.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedWindow(win.id)}
                className={
                  active
                    ? 'ink-btn ink-btn-primary ink-btn-sm'
                    : 'ink-btn ink-btn-sm'
                }
              >
                {win.label}
              </button>
            );
          })}
        </div>

        <div className="ink-ruled">
          {matchedClubs.length > 0 ? (
            matchedClubs.map((club) => (
              <article
                key={club.id}
                className="grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_auto] gap-x-8 gap-y-2 py-6 items-start md:items-center"
              >
                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-ink">
                    <Link className="hover:text-accent transition-colors" to={`/clubs/${club.slug}`}>
                      {club.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-muted mt-0.5">{formatCategory(club.category)}</p>
                </div>

                <p className="text-sm text-ink-2 max-w-[62ch]">{club.description}</p>

                <div className="flex items-center gap-3 md:justify-self-end">
                  <span className="ink-tag ink-tag-in tabular-nums">
                    {club.member_count || 0} in
                  </span>
                  <Link
                    className="text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap"
                    to={`/clubs/${club.slug}`}
                  >
                    Open
                  </Link>
                </div>
              </article>
            ))
          ) : (
            <div className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-muted">No societies scheduled in this exact window.</p>
              <button type="button" onClick={() => setSelectedWindow('ALL')} className="ink-btn ink-btn-sm">
                Show all windows
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: Five Campus Disciplines (ink band) */}
      <section className="bg-ink text-paper py-20 md:py-28">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-3 max-w-[54ch]">
              <h2 className="text-4xl md:text-5xl font-bold text-paper">
                Five campus disciplines
              </h2>
              <p className="text-base text-paper-3">
                Jump directly into the directory filtered by domain.
              </p>
            </div>
            <Link
              className="inline-flex items-center justify-center rounded-control bg-paper px-5 py-2.5 text-sm font-semibold text-ink hover:bg-accent-soft hover:text-accent-soft-ink whitespace-nowrap shrink-0 transition-colors"
              to="/clubs"
            >
              View full directory
            </Link>
          </div>

          <div className="border-t border-paper-3/30">
            {DISCIPLINES.map((item) => (
              <Link
                key={item.code}
                to={`/clubs?category=${item.code}`}
                className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] gap-x-8 gap-y-1 py-6 border-b border-paper-3/25 items-baseline hover:border-paper transition-colors"
              >
                <span className="text-xl font-bold text-paper">{item.title}</span>
                <span className="text-sm text-paper-3">{item.summary}</span>
                <span className="text-xs text-paper-3 md:text-right whitespace-nowrap">
                  {item.meetingSpot}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: Frequently asked questions */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 lg:gap-16 items-start">
          <div className="space-y-3">
            <h2 className="text-4xl md:text-5xl font-bold text-ink">
              Common questions
            </h2>
            <p className="text-base text-ink-2 max-w-[38ch]">
              How student accounts, applications, and society rosters work in the registry.
            </p>
          </div>

          <div className="ink-ruled">
            {CAMPUS_FAQS.map((item) => (
              <details key={item.id} className="group py-5">
                <summary className="flex items-center justify-between gap-6 cursor-pointer list-none text-lg font-bold text-ink hover:text-accent transition-colors">
                  <span>{item.question}</span>
                  <span
                    className="font-mono text-base text-muted shrink-0 group-open:rotate-45 transition-transform"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-ink-2 max-w-[62ch] leading-relaxed">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
