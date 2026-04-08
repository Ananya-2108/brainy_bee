const migrateLegacyData = () => {
  let legacyUser = localStorage.getItem('ai_study_user');
  let users = JSON.parse(localStorage.getItem('ai_study_users')) || [];
  let userSession = JSON.parse(localStorage.getItem('ai_study_session')) || null;
  
  if (legacyUser) {
    legacyUser = JSON.parse(legacyUser);
    if (!users.find(u => u.email === legacyUser.email)) {
       users.push(legacyUser);
       localStorage.setItem('ai_study_users', JSON.stringify(users));
    }
    if (!userSession && legacyUser.email) {
       userSession = legacyUser;
       localStorage.setItem('ai_study_session', JSON.stringify(userSession));
    }
  }
  return { users, userSession };
};

const initData = migrateLegacyData();

export const state = {
  users: initData.users,
  user: initData.userSession,
  studyData: JSON.parse(localStorage.getItem('ai_study_data')) || [],
  subjects: JSON.parse(localStorage.getItem('ai_study_subj')) || [],
  schedule: JSON.parse(localStorage.getItem('ai_study_sched')) || [],
  materials: JSON.parse(localStorage.getItem('ai_study_materials')) || [],
  points: parseInt(localStorage.getItem('ai_study_pts')) || 0,
  streak: parseInt(localStorage.getItem('ai_study_streak')) || 0
};

export const saveState = () => {
  localStorage.setItem('ai_study_users', JSON.stringify(state.users));
  localStorage.setItem('ai_study_session', JSON.stringify(state.user));
  localStorage.setItem('ai_study_data', JSON.stringify(state.studyData));
  localStorage.setItem('ai_study_subj', JSON.stringify(state.subjects));
  localStorage.setItem('ai_study_sched', JSON.stringify(state.schedule));
  localStorage.setItem('ai_study_materials', JSON.stringify(state.materials));
  localStorage.setItem('ai_study_pts', state.points);
  localStorage.setItem('ai_study_streak', state.streak);
};

export const checkAuth = () => state.user !== null;

export const signup = (email, password, name, course) => {
  const existingUser = state.users.find(u => u.email === email);
  if (existingUser) return false;
  
  const newUser = { email, password, name: name || 'Student', course: course || '-' };
  state.users.push(newUser);
  state.user = newUser;
  saveState();
  return true;
};

export const login = (email, password) => {
  const existingUser = state.users.find(u => u.email === email);
  if (existingUser && existingUser.password === password) {
    state.user = existingUser;
    saveState();
    return true;
  }
  return false;
};

export const logout = () => {
  state.user = null;
  saveState();
};
