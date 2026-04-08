import './style.css'
import { createIcons, icons } from 'lucide';
import { state, checkAuth, login, signup, logout, saveState } from './state.js';
import { analyzeStudyData, detectWeakSubjects, generateTips, chatRespond, generateSchedule } from './ai.js';
import { updateChart } from './charts.js';

const renderIcons = () => createIcons({ icons });

const views = {
  landing: document.getElementById('view-landing'),
  auth: document.getElementById('view-auth'),
  main: document.getElementById('view-main')
};

const subviews = {
  dashboard: document.getElementById('subview-dashboard'),
  input: document.getElementById('subview-input'),
  schedule: document.getElementById('subview-schedule'),
  materials: document.getElementById('subview-materials'),
  timer: document.getElementById('subview-timer'),
  chat: document.getElementById('subview-chat')
};

function switchView(viewName) {
  Object.values(views).forEach(v => {
    if(v) v.classList.remove('active');
    if(v) v.classList.add('hidden');
  });
  if (views[viewName]) {
    views[viewName].classList.remove('hidden');
    views[viewName].classList.add('active');
    renderIcons();
  }
}

function switchSubview(subviewName) {
  Object.values(subviews).forEach(v => {
    if(v) v.classList.remove('active');
    if(v) v.classList.add('hidden');
  });
  if (subviews[subviewName]) {
    subviews[subviewName].classList.remove('hidden');
    subviews[subviewName].classList.add('active');
  }
  
  // Update sidebar active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if(item.dataset.target === `subview-${subviewName}`) {
      item.classList.add('active');
    }
  });
}

// Side Nav Links
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    const target = item.dataset.target.replace('subview-', '');
    switchSubview(target);
  });
});


function init() {
  const isAuth = checkAuth();
  if (isAuth) {
    switchView('main');
    initDashboard();
  } else {
    switchView('landing');
  }
  renderIcons();
}

document.getElementById('btn-to-login')?.addEventListener('click', () => { setIsLoginMode(true); switchView('auth'); });
document.getElementById('btn-to-signup')?.addEventListener('click', () => { setIsLoginMode(false); switchView('auth'); });
document.getElementById('btn-hero-start')?.addEventListener('click', () => { setIsLoginMode(false); switchView('auth'); });
document.getElementById('btn-logout')?.addEventListener('click', () => { logout(); switchView('landing'); });

let isLoginMode = true;
function setIsLoginMode(mode) {
  isLoginMode = mode;
  const tAuthTitle = document.getElementById('auth-title');
  const tAuthSubtitle = document.getElementById('auth-subtitle');
  const tBtnSubmit = document.getElementById('btn-auth-submit');
  const tSignupFields = document.getElementById('signup-fields');
  const tToggle = document.getElementById('toggle-auth-mode');
  
  if (isLoginMode) {
    tAuthTitle.textContent = 'Welcome Back';
    tAuthSubtitle.textContent = 'Login to your AI dashboard';
    tBtnSubmit.textContent = 'Login';
    tSignupFields.classList.add('hidden');
    tToggle.parentElement.innerHTML = 'Don\'t have an account? <span id="toggle-auth-mode" class="text-primary cursor-pointer">Sign up</span>';
  } else {
    tAuthTitle.textContent = 'Create Account';
    tAuthSubtitle.textContent = 'Start your AI learning journey';
    tBtnSubmit.textContent = 'Sign Up';
    tSignupFields.classList.remove('hidden');
    tToggle.parentElement.innerHTML = 'Already have an account? <span id="toggle-auth-mode" class="text-primary cursor-pointer">Login</span>';
  }
  document.getElementById('toggle-auth-mode').addEventListener('click', () => setIsLoginMode(!isLoginMode));
  renderIcons();
}
document.getElementById('toggle-auth-mode')?.addEventListener('click', () => setIsLoginMode(!isLoginMode));

document.getElementById('auth-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  if (isLoginMode) {
    if(login(email, password)) { switchView('main'); initDashboard(); } 
    else { alert('Invalid email or password!'); }
  } else {
    const name = document.getElementById('auth-name').value;
    const course = document.getElementById('auth-course').value;
    if(signup(email, password, name, course)) {
      switchView('main');
      initDashboard();
    } else {
      alert('An account with this email already exists.');
    }
  }
});

function initDashboard() {
  document.getElementById('sidebar-user-name').textContent = state.user.name;
  document.getElementById('sidebar-user-course').textContent = state.user.course;
  refreshDashboard();
  switchSubview('dashboard');
}

function refreshDashboard() {
  document.getElementById('dash-pts').textContent = state.points;
  document.getElementById('dash-streak').textContent = state.streak;
  
  const analysis = analyzeStudyData(state.studyData);
  document.getElementById('pred-score').textContent = analysis.score;
  document.getElementById('pred-status').textContent = analysis.status;
  document.getElementById('pred-status').className = analysis.statusClass;
  document.getElementById('pred-insights').textContent = analysis.insights;
  
  updateChart(state.studyData);
  
  const weakSubj = detectWeakSubjects(state.studyData);
  const lstWeak = document.getElementById('list-weak-subjects');
  lstWeak.innerHTML = '';
  if(weakSubj.length === 0) {
     lstWeak.innerHTML = '<li class="text-muted">No weak subjects detected.</li>';
  } else {
     weakSubj.forEach(s => {
       lstWeak.innerHTML += `<li><i data-lucide="crosshair"></i> ${s}</li>`;
     });
  }
  
  const tips = generateTips(weakSubj);
  const lstTips = document.getElementById('list-ai-tips');
  lstTips.innerHTML = '';
  tips.forEach(t => {
     lstTips.innerHTML += `<li><i data-lucide="check-circle-2"></i> <span>${t}</span></li>`;
  });
  renderIcons();
  refreshScheduleView();
  refreshMaterialsView();
}

/* Study Input */
const inputHoursEl = document.getElementById('input-hours');
const inputHoursVal = document.getElementById('input-hours-val');
inputHoursEl?.addEventListener('input', (e) => {
  inputHoursVal.textContent = parseFloat(e.target.value).toFixed(1);
});
document.getElementById('form-study-input')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const subj = document.getElementById('input-subject').value;
  const diff = document.getElementById('input-difficulty').value;
  const hrs = parseFloat(inputHoursEl.value);
  const time = document.getElementById('input-time').value;
  const score = parseFloat(document.getElementById('input-score').value || 0);
  
  state.studyData.push({ subject: subj, difficulty: diff, hours: hrs, time: time, score: score, date: new Date().toISOString() });
  state.points += 10;
  state.streak = state.streak === 0 ? 1 : state.streak;
  saveState();
  
  refreshDashboard();
  switchSubview('dashboard');
  e.target.reset();
  inputHoursEl.value = 2.0;
  inputHoursVal.textContent = '2.0';
});

/* Schedule */
document.getElementById('btn-generate-schedule')?.addEventListener('click', () => {
    state.schedule = generateSchedule(state.studyData);
    saveState();
    refreshScheduleView();
});
function refreshScheduleView() {
   const container = document.getElementById('schedule-container');
   if(!state.schedule || state.schedule.length === 0) {
      container.innerHTML = '<p class="text-muted text-center" style="padding: 2rem;">No schedule generated yet. Log some data and click Generate.</p>';
      return;
   }
   container.innerHTML = '';
   state.schedule.forEach(dayPlan => {
      let sessionsHtml = dayPlan.sessions.map(s => `<div class="sched-session border-left"><span class="text-primary">${s.subject}</span> - ${s.hours} hr(s)</div>`).join('');
      container.innerHTML += `
        <div class="sched-day flex-col">
           <h4>${dayPlan.day}</h4>
           ${sessionsHtml}
        </div>
      `;
   });
}

/* Materials Logic */
document.getElementById('btn-new-material')?.addEventListener('click', () => {
   document.getElementById('form-add-material').classList.remove('hidden');
});
document.getElementById('btn-cancel-material')?.addEventListener('click', () => {
   document.getElementById('form-add-material').classList.add('hidden');
});

document.getElementById('form-add-material')?.addEventListener('submit', (e) => {
   e.preventDefault();
   const subject = document.getElementById('mat-subject').value;
   const type = document.getElementById('mat-type').value;
   const title = document.getElementById('mat-title').value;
   const content = document.getElementById('mat-content').value;
   
   state.materials.push({ subject, type, title, content, date: new Date().toISOString() });
   saveState();
   refreshMaterialsView();
   e.target.reset();
   document.getElementById('form-add-material').classList.add('hidden');
});

function refreshMaterialsView() {
   const container = document.getElementById('materials-container');
   if(!state.materials || state.materials.length === 0) {
      container.innerHTML = '<div class="glass" style="grid-column: 1 / -1"><p class="text-muted text-center" style="padding: 2rem;">No materials or notes added yet.</p></div>';
      return;
   }
   container.innerHTML = '';
   // filter for active user's materials could be done here if scoped, but currently state is shared/loaded
   state.materials.forEach(mat => {
      let icon = mat.type === 'Link' ? 'external-link' : (mat.type === 'Flashcards' ? 'layers' : 'file-text');
      container.innerHTML += `
        <div class="glass flex-col" style="padding: 1.5rem; gap: 0.5rem">
           <div class="flex-row" style="justify-content: space-between; align-items: flex-start;">
             <h4 class="text-primary">${mat.title}</h4>
             <i data-lucide="${icon}" class="text-muted" style="width: 16px; height: 16px;"></i>
           </div>
           <span class="text-small text-muted" style="background: rgba(255,255,255,0.05); padding: 0.2rem 0.5rem; border-radius: 4px; align-self: flex-start;">${mat.subject} | ${mat.type}</span>
           <p class="text-small" style="margin-top: 0.5rem; word-break: break-all;">${mat.content}</p>
        </div>
      `;
   });
   renderIcons();
}

/* Timer Logic */
let timerInterval;
let timeLeft = 25 * 60; // 25 min defaults
let timerRunning = false;
const timerDisplay = document.getElementById('timer-display');
const timerStatus = document.getElementById('timer-status');

function updateTimerUI() {
  const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const s = (timeLeft % 60).toString().padStart(2, '0');
  timerDisplay.textContent = `${m}:${s}`;
}
document.getElementById('btn-timer-toggle')?.addEventListener('click', () => {
  timerRunning = !timerRunning;
  document.getElementById('btn-timer-toggle').innerHTML = timerRunning ? '<i data-lucide="pause"></i>' : '<i data-lucide="play"></i>';
  renderIcons();
  
  if (timerRunning) {
    timerStatus.textContent = "Focusing...";
    timerInterval = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        timerStatus.textContent = "Session Complete! +5 points!";
        state.points += 5;
        saveState();
        refreshDashboard();
      }
      updateTimerUI();
    }, 1000);
  } else {
    clearInterval(timerInterval);
    timerStatus.textContent = "Paused";
  }
});
document.getElementById('btn-timer-reset')?.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerRunning = false;
  timeLeft = 25 * 60;
  timerStatus.textContent = "Ready to focus?";
  document.getElementById('btn-timer-toggle').innerHTML = '<i data-lucide="play"></i>';
  renderIcons();
  updateTimerUI();
});

/* Chatbot */
document.getElementById('form-chat')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const msg = input.value.trim();
  if(!msg) return;
  
  const history = document.getElementById('chat-history');
  history.innerHTML += `<div class="chat-bubble user">${msg}</div>`;
  input.value = '';
  
  setTimeout(() => {
    const res = chatRespond(msg);
    history.innerHTML += `<div class="chat-bubble bot">${res}</div>`;
    history.scrollTop = history.scrollHeight;
  }, 600);
});

document.addEventListener('DOMContentLoaded', init);
