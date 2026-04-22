const SOURCE_COLORS = {
  'Adzuna': 'bg-blue-100 text-blue-700',
  'LinkedIn': 'bg-sky-100 text-sky-700',
  'Indeed': 'bg-purple-100 text-purple-700',
  'Glassdoor': 'bg-green-100 text-green-700',
  'Dice': 'bg-orange-100 text-orange-700',
  'ZipRecruiter': 'bg-teal-100 text-teal-700',
  'JSearch': 'bg-gray-100 text-gray-700',
}

export default function JobCard({ job, rank, onApply, onSkillGap, onSave, isSaved }) {
  const scorePercent = Math.round(job.match_score * 100)
  const scoreColor = scorePercent >= 80 ? 'from-green-400 to-emerald-500' :
                     scorePercent >= 60 ? 'from-yellow-400 to-orange-500' :
                     scorePercent >= 30 ? 'from-orange-400 to-red-400' :
                     'from-red-400 to-red-600'
  const scoreBg = scorePercent >= 80 ? 'bg-green-50 border-green-200' :
                  scorePercent >= 60 ? 'bg-yellow-50 border-yellow-200' :
                  'bg-red-50 border-red-200'

  const source = job.source || 'Adzuna'
  const sourceClass = SOURCE_COLORS[source] || 'bg-gray-100 text-gray-700'

  return (
    <div className="card-hover bg-white rounded-2xl shadow-sm border border-gray-100/80 p-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-500 w-7 h-7 rounded-full flex items-center justify-center">
              {rank}
            </span>
            <h3 className="text-lg font-bold text-gray-900">{job.title}</h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider ${sourceClass}`}>
              {source}
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-3 ml-10">{job.company} &middot; {job.location}</p>
          {job.required_skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4 ml-10">
              {job.required_skills.slice(0, 8).map(skill => (
                <span key={skill} className="skill-tag text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full font-medium">{skill}</span>
              ))}
              {job.required_skills.length > 8 && (
                <span className="text-xs px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full">+{job.required_skills.length - 8}</span>
              )}
            </div>
          )}
          <div className="flex gap-2 ml-10">
            <button onClick={() => onApply(job.job_id)}
              className="btn-pulse text-sm bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-2 rounded-xl hover:shadow-lg hover:shadow-green-200 transition font-medium">
              Apply Now
            </button>
            <button onClick={() => onSkillGap(job.job_id)}
              className="text-sm bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl hover:bg-indigo-100 transition font-medium border border-indigo-100">
              Skill Gap
            </button>
            <button onClick={() => onSave(job.job_id)} disabled={isSaved}
              className={`text-sm px-4 py-2 rounded-xl font-medium transition ${
                isSaved ? 'bg-gray-50 text-gray-400 cursor-not-allowed border border-gray-100'
                        : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
              }`}>
              {isSaved ? '✓ Saved' : '☆ Save'}
            </button>
          </div>
        </div>
        <div className="flex flex-col items-center ml-4">
          <div className={`relative w-16 h-16 rounded-2xl ${scoreBg} border flex items-center justify-center`}>
            <span className={`text-xl font-extrabold bg-gradient-to-br ${scoreColor} bg-clip-text text-transparent`}>
              {scorePercent}
            </span>
          </div>
          <span className="text-[10px] text-gray-400 mt-1 font-medium uppercase tracking-wider">match</span>
        </div>
      </div>
    </div>
  )
}
