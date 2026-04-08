export function analyzeStudyData(studyList) {
  if(!studyList || studyList.length === 0) return { score: '--', status: 'No Data', insights: 'Log some study time to get AI insights.' };
  
  let totalHours = 0;
  let totalScore = 0;
  studyList.forEach(s => {
    totalHours += s.hours;
    totalScore += s.score;
  });
  
  let avgScore = totalScore / studyList.length;
  // AI Simulation: predicted score increases slightly with more hours logged
  let predScore = Math.min(100, Math.round(avgScore + (totalHours * 1.2)));
  
  let status = 'Needs Improvement';
  let statusClass = 'text-danger';
  if(predScore >= 85) { status = 'Excellent'; statusClass = 'text-success'; }
  else if(predScore >= 70) { status = 'Good'; statusClass = 'text-primary'; }
  else if(predScore >= 50) { status = 'Average'; statusClass = 'text-warning'; }
  
  return {
    score: predScore + '%',
    status,
    statusClass,
    insights: `Your predicted performance is ${status.toLowerCase()} based on an average past score of ${Math.round(avgScore)}% and ${totalHours} hours studied.`
  };
}

export function detectWeakSubjects(studyList) {
   const subjMap = {};
   studyList.forEach(s => {
     if(!subjMap[s.subject]) subjMap[s.subject] = { totalScore: 0, count: 0, hours: 0, difficulty: s.difficulty };
     subjMap[s.subject].totalScore += s.score;
     subjMap[s.subject].hours += s.hours;
     subjMap[s.subject].count++;
     subjMap[s.subject].difficulty = s.difficulty; // keep latest
   });

   const weak = [];
   for(const [subj, data] of Object.entries(subjMap)) {
      let avg = data.totalScore / data.count;
      if (avg < 60 || (data.difficulty === 'hard' && data.hours < 3)) {
         weak.push(subj);
      }
   }
   return [...new Set(weak)];
}

export function generateTips(weakSubjects) {
  if (weakSubjects.length === 0) return ['Keep up the great work!', 'Review past material periodically to maintain retention.'];
  return [
    `Focus more on <strong class="text-danger">${weakSubjects.join(', ')}</strong>.`,
    `Try the 25-minute Pomodoro timer for difficult topics to maintain focus.`,
    `Ensure you allocate enough sleep after night study sessions.`
  ];
}

export function chatRespond(msg) {
  const m = msg.toLowerCase();
  if(m.includes('math')) return "Mathematics requires practice. Try breaking problems into smaller steps and review formulas daily.";
  if(m.includes('schedule') || m.includes('plan')) return "I can generate a personalized schedule for you in the Schedule tab! Just log some study data first.";
  if(m.includes('improve') || m.includes('weak')) return "To improve, focus on your weak subjects marked in red on the dashboard, and maintain a consistent study streak.";
  if(m.includes('tired') || m.includes('sleep')) return "Rest is crucial for memory consolidation. Don't compromise your sleep!";
  return "That's an interesting question! For now, focus on logging your hours and let me analyze your patterns.";
}

export function generateSchedule(studyList) {
   const subjects = [...new Set(studyList.map(s => s.subject))];
   if(subjects.length === 0) return [];
   let schedule = [];
   const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
   
   days.forEach(d => {
      let numSessions = Math.floor(Math.random() * 2) + 1;
      let daySessions = [];
      for(let i=0; i<numSessions; i++) {
        let subject = subjects[Math.floor(Math.random() * subjects.length)];
        let hours = Math.floor(Math.random() * 2) + 1;
        daySessions.push({ subject, hours });
      }
      schedule.push({ day: d, sessions: daySessions });
   });
   return schedule;
}
