import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { icon: '🧠', title: 'AI-Powered Matching', desc: 'Sentence-BERT semantic matching goes beyond keywords. We understand what your skills actually mean and find jobs that truly fit your expertise.' },
  { icon: '📊', title: 'Skill Gap Analysis', desc: 'See exactly which skills you need for any role. Get a visual breakdown of matched vs missing skills with priority rankings.' },
  { icon: '📚', title: 'Learning Roadmaps', desc: 'For every missing skill, get curated YouTube tutorials, Coursera/Udemy courses, and recommended textbooks to close the gap.' },
  { icon: '✍️', title: 'AI Cover Letters', desc: 'Generate personalized, compelling cover letters for any job in seconds. Tailored to your skills and the specific role.' },
  { icon: '🎤', title: 'Interview Prep', desc: 'Get AI-generated interview questions specific to each job — technical, behavioral, and situational — with answer tips.' },
  { icon: '🚀', title: 'Career Path Advisor', desc: 'Discover your ideal career trajectory with AI-powered advice, salary insights, and actionable next steps.' },
]

const STEPS = [
  { num: '01', title: 'Upload Your Resume', desc: 'Drop your PDF or DOCX resume. Our NLP engine extracts your skills automatically using spaCy and ESCO taxonomy.' },
  { num: '02', title: 'Get Matched', desc: 'Our Sentence-BERT model creates a semantic embedding of your skills and finds the top 50 most relevant jobs from multiple sources.' },
  { num: '03', title: 'Analyze & Apply', desc: 'View skill gaps, generate cover letters, prep for interviews, and track all your applications in one place.' },
]

const STATS = [
  { value: '10,000+', label: 'Jobs Indexed' },
  { value: '50+', label: 'Skills Detected' },
  { value: '6', label: 'Job Sources' },
  { value: '4', label: 'AI Tools' },
]

const COMPARISONS = [
  { feature: 'Semantic skill matching', us: true, linkedin: false, indeed: false, jobscan: false },
  { feature: 'Skill gap analysis', us: true, linkedin: false, indeed: false, jobscan: true },
  { feature: 'AI cover letter generator', us: true, linkedin: false, indeed: false, jobscan: false },
  { feature: 'Interview prep questions', us: true, linkedin: false, indeed: false, jobscan: false },
  { feature: 'Career path advisor', us: true, linkedin: false, indeed: false, jobscan: false },
  { feature: 'Learning resources', us: true, linkedin: true, indeed: false, jobscan: false },
  { feature: 'Application tracking', us: true, linkedin: true, indeed: true, jobscan: false },
  { feature: 'Free to use', us: true, linkedin: false, indeed: true, jobscan: false },
]

export default function LandingPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen">
      {/* ═══ NAVBAR ═══ */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <span className="text-white font-bold text-sm">JM</span>
            </div>
            <span className="text-xl font-extrabold gradient-text">JobMatch AI</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/" className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-full font-medium hover:shadow-lg hover:shadow-indigo-300 transition">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-600 hover:text-indigo-600 font-medium px-4 py-2">Login</Link>
                <Link to="/register" className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-full font-medium hover:shadow-lg hover:shadow-indigo-300 transition text-sm">
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-200/40 via-purple-200/30 to-pink-200/20 rounded-full blur-3xl -z-10"></div>
        <div className="absolute top-40 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-blue-200/30 to-cyan-200/20 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-full px-4 py-1.5 mb-6 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            <span className="text-sm text-indigo-700 font-medium">Powered by Sentence-BERT & Claude AI</span>
          </div>

          <h1 className="text-6xl md:text-7xl font-extrabold text-gray-900 leading-tight mb-6 animate-fade-in">
            Find Jobs That
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
              Actually Match
            </span>
            <br />
            Your Skills
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-delay-1">
            Stop guessing. Our AI analyzes your skills semantically — not just keywords — and matches you with roles where you'll actually succeed. Plus, get AI-powered cover letters, interview prep, and career advice.
          </p>

          <div className="flex gap-4 justify-center animate-fade-in-delay-2">
            <Link to="/register"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:shadow-2xl hover:shadow-indigo-300 transition-all hover:-translate-y-0.5">
              Start Free — No Credit Card
            </Link>
            <a href="#how-it-works"
              className="bg-white text-gray-700 px-8 py-4 rounded-2xl font-semibold text-lg border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 transition-all">
              See How It Works
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-6 max-w-3xl mx-auto mt-16 animate-fade-in-delay-3">
            {STATS.map(s => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-extrabold gradient-text">{s.value}</div>
                <div className="text-sm text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Everything You Need to Land Your Dream Job</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">Six powerful AI-driven features in one platform. No more juggling between tools.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="card-hover glass rounded-2xl p-7 border border-white/50">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-500">Three simple steps from upload to offer.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((s, i) => (
              <div key={i} className="relative">
                <div className="text-8xl font-black text-indigo-100 absolute -top-6 -left-2">{s.num}</div>
                <div className="relative bg-white rounded-2xl p-8 shadow-lg border border-gray-100 card-hover">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{s.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON TABLE ═══ */}
      <section className="py-20 px-6 bg-white/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Why JobMatch AI?</h2>
            <p className="text-lg text-gray-500">See how we compare to the competition.</p>
          </div>
          <div className="glass rounded-2xl overflow-hidden border border-white/50 shadow-xl">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Feature</th>
                  <th className="px-4 py-4 text-sm font-bold text-center">
                    <span className="gradient-text">JobMatch AI</span>
                  </th>
                  <th className="px-4 py-4 text-sm font-semibold text-center text-gray-500">LinkedIn</th>
                  <th className="px-4 py-4 text-sm font-semibold text-center text-gray-500">Indeed</th>
                  <th className="px-4 py-4 text-sm font-semibold text-center text-gray-500">Jobscan</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISONS.map((c, i) => (
                  <tr key={i} className="border-b border-gray-100 last:border-0">
                    <td className="px-6 py-3.5 text-sm text-gray-700">{c.feature}</td>
                    <td className="px-4 py-3.5 text-center text-lg">{c.us ? '✅' : '❌'}</td>
                    <td className="px-4 py-3.5 text-center text-lg">{c.linkedin ? '✅' : '❌'}</td>
                    <td className="px-4 py-3.5 text-center text-lg">{c.indeed ? '✅' : '❌'}</td>
                    <td className="px-4 py-3.5 text-center text-lg">{c.jobscan ? '✅' : '❌'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ═══ TECH STACK ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Built With Cutting-Edge Technology</h2>
          <p className="text-lg text-gray-500 mb-12">Enterprise-grade AI infrastructure you can trust.</p>
          <div className="flex flex-wrap justify-center gap-4">
            {['React 18', 'Python Flask', 'Sentence-BERT', 'spaCy NLP', 'Pinecone Vector DB', 'PostgreSQL',
              'MongoDB', 'Claude AI', 'Tailwind CSS', 'Docker', 'JWT Auth', 'Recharts'].map(tech => (
              <span key={tech} className="px-5 py-2.5 bg-white rounded-xl text-sm font-medium text-gray-700 border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-300 hover:text-indigo-600 transition cursor-default">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-3xl p-12 text-center overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
            <div className="relative">
              <h2 className="text-4xl font-extrabold text-white mb-4">Ready to Find Your Perfect Job?</h2>
              <p className="text-lg text-indigo-100 mb-8 max-w-xl mx-auto">Join thousands of job seekers who've discovered their ideal career path with AI-powered matching.</p>
              <Link to="/register"
                className="inline-block bg-white text-indigo-700 px-10 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl hover:-translate-y-1 transition-all">
                Get Started Free →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-gray-200 bg-white/80 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-bold text-xs">JM</span>
                </div>
                <span className="text-lg font-extrabold gradient-text">JobMatch AI</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                AI-powered career intelligence platform. Built as a Graduate Capstone Project at Governors State University, Spring 2026.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-bold text-gray-900 mb-4">Product</h4>
              <div className="space-y-2.5">
                <Link to="/register" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Job Matching</Link>
                <Link to="/register" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Skill Gap Analysis</Link>
                <Link to="/register" className="block text-sm text-gray-500 hover:text-indigo-600 transition">AI Cover Letters</Link>
                <Link to="/register" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Interview Prep</Link>
                <Link to="/register" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Career Advisor</Link>
              </div>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-bold text-gray-900 mb-4">Company</h4>
              <div className="space-y-2.5">
                <a href="#" className="block text-sm text-gray-500 hover:text-indigo-600 transition">About Us</a>
                <a href="#" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Careers</a>
                <a href="#" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Blog</a>
                <a href="#" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Contact</a>
                <a href="#" className="block text-sm text-gray-500 hover:text-indigo-600 transition">Privacy Policy</a>
              </div>
            </div>

            {/* Team */}
            <div>
              <h4 className="font-bold text-gray-900 mb-4">Our Team</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">Varun Sai Dasari</p>
                  <p className="text-xs text-gray-400">Data Engineering & Backend</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Muzamil Aldin Mohammad</p>
                  <p className="text-xs text-gray-400">ML Pipeline & NLP</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Subramanyam Reddy Kalpeti</p>
                  <p className="text-xs text-gray-400">Frontend & Visualization</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-8 flex items-center justify-between">
            <p className="text-sm text-gray-400">
              © 2026 JobMatch AI. Graduate Capstone Project — Governors State University, CPSC 8985.
            </p>
            <div className="flex gap-4">
              <a href="https://github.com/varundasari-de/job-recommendation-platform" target="_blank" rel="noopener noreferrer"
                className="text-gray-400 hover:text-gray-600 transition text-sm font-medium">
                GitHub
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-600 transition text-sm font-medium">Terms</a>
              <a href="#" className="text-gray-400 hover:text-gray-600 transition text-sm font-medium">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
