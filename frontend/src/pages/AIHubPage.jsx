import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CoverLetterTab from '../components/ai/CoverLetterTab'
import ResumeAnalyzerTab from '../components/ai/ResumeAnalyzerTab'
import InterviewPrepTab from '../components/ai/InterviewPrepTab'
import CareerAdvisorTab from '../components/ai/CareerAdvisorTab'

const TABS = [
  { id: 'cover', label: '✍️ Cover Letter', desc: 'Generate custom cover letters' },
  { id: 'resume', label: '📄 Resume Analyzer', desc: 'Score & improve your resume' },
  { id: 'interview', label: '🎤 Interview Prep', desc: 'Practice with AI questions' },
  { id: 'career', label: '🚀 Career Advisor', desc: 'Plan your career path' },
]

export default function AIHubPage() {
  const [activeTab, setActiveTab] = useState('cover')

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <span className="gradient-text">AI Career Tools</span>
        </h1>
        <p className="text-gray-500">Powered by AI to help you land your dream job.</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 px-5 py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}>
            <div>{tab.label}</div>
            <div className={`text-[10px] mt-0.5 ${activeTab === tab.id ? 'text-indigo-200' : 'text-gray-400'}`}>{tab.desc}</div>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'cover' && <CoverLetterTab />}
      {activeTab === 'resume' && <ResumeAnalyzerTab />}
      {activeTab === 'interview' && <InterviewPrepTab />}
      {activeTab === 'career' && <CareerAdvisorTab />}
    </div>
  )
}
