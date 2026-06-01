import { useState } from 'react';
import { Heart, Activity, TrendingUp, AlertCircle, Calendar, Target } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Navigation } from './Navigation';
import type { View, UserRole } from '../App';

interface HealthDashboardProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  userRole: UserRole;
}

export function HealthDashboard({ onViewChange, onBackToLanding, userRole }: HealthDashboardProps) {
  const [selectedMetric, setSelectedMetric] = useState<'vitals' | 'activity' | 'nutrition'>('vitals');

  const vitalsData = [
    { date: 'Mon', heartRate: 72, bloodPressure: 120, glucose: 95 },
    { date: 'Tue', heartRate: 68, bloodPressure: 118, glucose: 92 },
    { date: 'Wed', heartRate: 75, bloodPressure: 122, glucose: 98 },
    { date: 'Thu', heartRate: 70, bloodPressure: 119, glucose: 94 },
    { date: 'Fri', heartRate: 73, bloodPressure: 121, glucose: 96 },
    { date: 'Sat', heartRate: 69, bloodPressure: 117, glucose: 90 },
    { date: 'Sun', heartRate: 71, bloodPressure: 120, glucose: 93 },
  ];

  const activityData = [
    { day: 'Mon', steps: 8500, calories: 2200 },
    { day: 'Tue', steps: 10200, calories: 2400 },
    { day: 'Wed', steps: 7800, calories: 2100 },
    { day: 'Thu', steps: 9500, calories: 2300 },
    { day: 'Fri', steps: 11000, calories: 2500 },
    { day: 'Sat', steps: 12500, calories: 2600 },
    { day: 'Sun', steps: 6000, calories: 1900 },
  ];

  const healthScoreData = [
    { category: 'Cardiovascular', score: 85 },
    { category: 'Metabolic', score: 78 },
    { category: 'Mental Health', score: 72 },
    { category: 'Sleep Quality', score: 68 },
    { category: 'Nutrition', score: 80 },
    { category: 'Physical Activity', score: 88 },
  ];

  const riskPredictions = [
    {
      condition: 'Type 2 Diabetes',
      risk: 'Low',
      percentage: 12,
      color: 'green',
      recommendations: ['Maintain current diet', 'Continue regular exercise', 'Monitor glucose levels monthly'],
    },
    {
      condition: 'Cardiovascular Disease',
      risk: 'Moderate',
      percentage: 35,
      color: 'orange',
      recommendations: ['Reduce sodium intake', 'Increase aerobic exercise', 'Consider stress management techniques'],
    },
    {
      condition: 'Hypertension',
      risk: 'Low',
      percentage: 18,
      color: 'green',
      recommendations: ['Continue monitoring blood pressure', 'Maintain healthy weight', 'Limit caffeine intake'],
    },
  ];

  const healthGoals = [
    { goal: 'Daily Steps', current: 9500, target: 10000, unit: 'steps' },
    { goal: 'Water Intake', current: 6, target: 8, unit: 'glasses' },
    { goal: 'Sleep Duration', current: 6.5, target: 8, unit: 'hours' },
    { goal: 'Weekly Exercise', current: 3, target: 5, unit: 'sessions' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation
        currentView="health-dashboard"
        onViewChange={onViewChange}
        onBackToLanding={onBackToLanding}
        userRole={userRole}
      />

      <div className="flex-1 container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Health Dashboard</h1>
          <p className="text-slate-600">
            Your personalized digital twin with health monitoring, risk predictions, and wellness tracking
          </p>
        </div>

        {/* Health Score Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <Heart className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-sm opacity-90">Overall Health Score</p>
            <p className="text-3xl font-bold">78/100</p>
            <p className="text-xs mt-2 opacity-75">↑ 5 points this month</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md">
            <Activity className="w-8 h-8 text-green-600 mb-2" />
            <p className="text-sm text-slate-600">Avg Heart Rate</p>
            <p className="text-3xl font-bold">71 bpm</p>
            <p className="text-xs text-green-600 mt-2">Normal range</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md">
            <TrendingUp className="w-8 h-8 text-purple-600 mb-2" />
            <p className="text-sm text-slate-600">Activity Level</p>
            <p className="text-3xl font-bold">9,357</p>
            <p className="text-xs text-slate-500 mt-2">steps/day avg</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md">
            <Target className="w-8 h-8 text-orange-600 mb-2" />
            <p className="text-sm text-slate-600">Goals Achieved</p>
            <p className="text-3xl font-bold">3/4</p>
            <p className="text-xs text-slate-500 mt-2">this week</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Chart Section */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Health Metrics</h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setSelectedMetric('vitals')}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    selectedMetric === 'vitals'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Vitals
                </button>
                <button
                  onClick={() => setSelectedMetric('activity')}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    selectedMetric === 'activity'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Activity
                </button>
              </div>
            </div>

            {selectedMetric === 'vitals' && (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={vitalsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Line type="monotone" dataKey="heartRate" stroke="#3b82f6" strokeWidth={2} name="Heart Rate" />
                  <Line type="monotone" dataKey="glucose" stroke="#8b5cf6" strokeWidth={2} name="Glucose" />
                </LineChart>
              </ResponsiveContainer>
            )}

            {selectedMetric === 'activity' && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Bar dataKey="steps" fill="#3b82f6" name="Steps" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Health Score Radar */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-6">Health Categories</h2>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={healthScoreData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Predictions & Goals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Risk Predictions */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-6">AI Risk Predictions</h2>
            <div className="space-y-4">
              {riskPredictions.map((prediction, idx) => (
                <div key={idx} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium">{prediction.condition}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        prediction.color === 'green'
                          ? 'bg-green-100 text-green-800'
                          : prediction.color === 'orange'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {prediction.risk} Risk
                    </span>
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-600">Risk Score</span>
                      <span className="font-semibold">{prediction.percentage}%</span>
                    </div>
                    <div className="bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          prediction.color === 'green'
                            ? 'bg-green-600'
                            : prediction.color === 'orange'
                            ? 'bg-orange-600'
                            : 'bg-red-600'
                        }`}
                        style={{ width: `${prediction.percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-xs text-slate-600">
                    <p className="font-medium mb-1">Recommendations:</p>
                    <ul className="space-y-1">
                      {prediction.recommendations.map((rec, i) => (
                        <li key={i}>• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Health Goals */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-6">Daily Health Goals</h2>
            <div className="space-y-6">
              {healthGoals.map((goal, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{goal.goal}</span>
                    <span className="text-sm text-slate-600">
                      {goal.current} / {goal.target} {goal.unit}
                    </span>
                  </div>
                  <div className="bg-slate-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${
                        (goal.current / goal.target) * 100 >= 100
                          ? 'bg-green-600'
                          : (goal.current / goal.target) * 100 >= 70
                          ? 'bg-blue-600'
                          : 'bg-orange-600'
                      }`}
                      style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}

              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-900 mb-1">Personalized Health Plan</p>
                    <p className="text-blue-800">
                      Your digital twin has created a customized plan based on your health data. Focus on improving sleep quality and water intake this week.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
