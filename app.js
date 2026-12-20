(function () {
  'use strict';

  const ALL_QUESTIONS = window.JEE_QUESTIONS || [];
  const KNOWN_SOURCE_INSTITUTIONS = new Set(['NTA','Allen Career Institute','Aakash Institute','FIITJEE','Resonance','Narayana']);
  const REQUIRED_SOURCE_FIELDS = ['statement','sourceInstitution','sourceDocumentTitle','examYear','chapter','topic','sourceQuestionNumber','sourceUrlOrReference','verifiedAnswerStatus','solution'];
  function hasQuestionContent(q) {
    return !!((q.statement && String(q.statement).trim()) || q.question_image_url || q.diagram_image_url || q.question_text || q.latex_content);
  }
  function isAuthenticatedQuestion(q) {
    if (!q || typeof q !== 'object') return false;
    if (REQUIRED_SOURCE_FIELDS.some(f => f === 'statement' ? false : (!q[f] || String(q[f]).trim() === ''))) return false;
    if (!hasQuestionContent(q)) return false;
    if (!KNOWN_SOURCE_INSTITUTIONS.has(q.sourceInstitution) && q.sourceInstitutionVerified !== true) return false;
    if (q.origin !== 'PYQ' && q.origin !== 'Institute') return false;
    if (q.verifiedAnswerStatus !== 'verified') return false;
    if (q.verification_status && q.verification_status !== 'VERIFIED_AND_READY') return false;
    if (!q.correctAnswer || String(q.correctAnswer).trim() === '') return false;
    if (q.type === 'MCQ' && (!Array.isArray(q.options) || q.options.length < 2)) return false;
    return true;
  }
  const K = {
    profile: 'jee_profile_v1',
    papers: 'jee_papers_v1',
    attempts: 'jee_attempts_v1',
  };
  const STORAGE_BACKUP_KEY = 'jee_history_backup_v1';
  const VERIFICATION_KEY = 'jee_question_verification_v1';
  const STORAGE_KEYS = new Set([...Object.values(K), VERIFICATION_KEY]);
  function liveQuestionBank() { return approvedQuestionBank(); }
  function getQS() { return liveQuestionBank(); }
  function getQMap() { return new Map(getQS().map(q => [q.id, q])); }
  let QS = [];
  let QMAP = new Map();
  function refreshBank() { QS = getQS(); QMAP = getQMap(); }
  function pendingBankCount() { return verificationQuestions().filter(q => q.verification_status !== 'VERIFIED_AND_READY').length; }

  const SUBJECTS = ['Physics', 'Chemistry', 'Mathematics'];
  const MODES = [
    { value: 'full-mock', label: 'Full JEE Mock', desc: 'All 3 subjects, JEE pattern (75 Q / 180 min).' },
    { value: 'full-subject', label: 'Full Subject Test', desc: 'One subject, 25 questions (20 MCQ + 5 Numerical).' },
    { value: 'chapter-wise', label: 'Chapter-wise', desc: 'Pick chapters within a subject.' },
    { value: 'topic-wise', label: 'Topic-wise', desc: 'Focus on specific topics/chapters.' },
    { value: 'mixed', label: 'Mixed Chapters', desc: 'Select multiple chapters across a subject.' },
    { value: 'pyq', label: 'PYQ Practice', desc: 'Only official NTA PYQs with verified source metadata.' },
    { value: 'weak-topic', label: 'Weak-topic Revision', desc: 'Adaptive: prioritizes your weak/incorrect topics.' },
  ];

  function num(v, fb) { const n = Number(v); return Number.isFinite(n) ? n : fb; }
  function coerceArray(v, legacyKeys) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') {
      for (const key of legacyKeys) if (Array.isArray(v[key])) return v[key];
    }
    return null;
  }
  function defaultProfile() {
    return { id:'student_local', name:'Student', targetAccuracy:90, testsAttempted:0, totalQuestionsAttempted:0, overallAccuracy:0, topicStats:{}, chapterStats:{}, recentScores:[], storageVersion:1 };
  }
  function normalizeProfile(v) {
    const d = defaultProfile();
    if (!v || typeof v !== 'object' || Array.isArray(v)) return d;
    const p = Object.assign({}, d, v);
    p.topicStats = v.topicStats && typeof v.topicStats === 'object' && !Array.isArray(v.topicStats) ? v.topicStats : {};
    p.chapterStats = v.chapterStats && typeof v.chapterStats === 'object' && !Array.isArray(v.chapterStats) ? v.chapterStats : {};
    p.recentScores = coerceArray(v.recentScores, []) || [];
    p.testsAttempted = num(v.testsAttempted, 0);
    p.totalQuestionsAttempted = num(v.totalQuestionsAttempted, 0);
    p.overallAccuracy = num(v.overallAccuracy, 0);
    p.targetAccuracy = num(v.targetAccuracy, 90);
    return p;
  }
  function normalizePaper(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
    const base = { id:'', createdAt:'', mode:'', config:{ name:'Test', subjects:[], durationMinutes:60, marksCorrect:4, marksIncorrect:-1, maxMarks:0 }, selectedChapters:[], questionIds:[] };
    const out = Object.assign({}, base, p);
    out.config = Object.assign({}, base.config, p.config && typeof p.config === 'object' && !Array.isArray(p.config) ? p.config : {});
    out.config.subjects = coerceArray(out.config.subjects, []) || [];
    out.selectedChapters = coerceArray(out.selectedChapters, []) || [];
    out.questionIds = coerceArray(out.questionIds, []) || [];
    return out;
  }
  function normalizeAttempt(a) {
    if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
    const out = Object.assign({ responses:{}, currentIndex:0 }, a);
    out.responses = out.responses && typeof out.responses === 'object' && !Array.isArray(out.responses) ? out.responses : {};
    out.currentIndex = num(out.currentIndex, 0);
    if (out.score && typeof out.score === 'object' && !Array.isArray(out.score)) {
      const s = Object.assign({ questionResults:[], subjectScores:[], chapterAccuracy:[], difficultyPerformance:[], weakestChapters:[], strongestChapters:[] }, out.score);
      s.questionResults = coerceArray(s.questionResults, []) || [];
      s.subjectScores = coerceArray(s.subjectScores, []) || [];
      s.chapterAccuracy = coerceArray(s.chapterAccuracy, []) || [];
      s.difficultyPerformance = coerceArray(s.difficultyPerformance, []) || [];
      s.weakestChapters = coerceArray(s.weakestChapters, []) || [];
      s.strongestChapters = coerceArray(s.strongestChapters, []) || [];
      out.score = s;
    }
    return out;
  }
  function readJSON(k, fb) {
    try {
      const raw = localStorage.getItem(k);
      if (raw === null || raw === '') return fb;
      const v = JSON.parse(raw);
      return v === null || v === undefined ? fb : v;
    } catch { return fb; }
  }
  function safeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('Storage write failed', k, e); } }
  function isValidStored(k, v) {
    if (v === null || v === undefined) return false;
    if (k === K.profile) return typeof v === 'object' && !Array.isArray(v);
    return Array.isArray(v);
  }
  function storageSnapshot() {
    const s = readJSON(STORAGE_BACKUP_KEY, {});
    return s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  }
  function uid(p) { return p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9); }
  function read(k, fb) { const v = readJSON(k, undefined); return v === undefined ? fb : v; }
  function write(k, v) {
    if (STORAGE_KEYS.has(k)) {
      const prev = readJSON(k, undefined);
      if (isValidStored(k, prev)) {
        const s = storageSnapshot();
        s[k] = prev;
        safeSet(STORAGE_BACKUP_KEY, s);
      }
    }
    safeSet(k, v);
  }
  function restoreStorage() {
    const backup = storageSnapshot();
    for (const key of Object.values(K)) {
      const current = readJSON(key, undefined);
      if (isValidStored(key, current)) continue;
      const saved = backup[key];
      const restored = key === K.profile
        ? (saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : null)
        : coerceArray(saved, [key === K.papers ? 'papers' : 'attempts']);
      if (restored) safeSet(key, restored);
      else if (current === undefined) safeSet(key, key === K.profile ? defaultProfile() : []);
    }
  }
  restoreStorage();
  function getProfile() { return normalizeProfile(read(K.profile, defaultProfile())); }
  function saveProfile(p) { write(K.profile, normalizeProfile(p)); }
  function getPapers() { return (coerceArray(read(K.papers, []), ['papers']) || []).map(normalizePaper).filter(Boolean); }
  function getPaper(id) { return getPapers().find(p => p.id === id); }
  function savePaper(p) { const a = getPapers(); a.unshift(normalizePaper(p) || p); write(K.papers, a); }
  function getAttempts() { return (coerceArray(read(K.attempts, []), ['attempts']) || []).map(normalizeAttempt).filter(Boolean); }
  function getAttempt(id) { return getAttempts().find(a => a.id === id); }
  function saveAttempt(a) { const all = getAttempts(); const next = normalizeAttempt(a) || a; const i = all.findIndex(x => x.id === next.id); if (i >= 0) all[i] = next; else all.unshift(next); write(K.attempts, all); }

  function defaultVerificationState() {
    return { adminName: '', reviews: {}, history: [] };
  }
  function normalizeVerificationState(v) {
    const d = defaultVerificationState();
    if (!v || typeof v !== 'object' || Array.isArray(v)) return d;
    return {
      adminName: typeof v.adminName === 'string' ? v.adminName : '',
      reviews: v.reviews && typeof v.reviews === 'object' && !Array.isArray(v.reviews) ? v.reviews : {},
      history: coerceArray(v.history, []) || []
    };
  }
  function getVerificationState() { return normalizeVerificationState(read(VERIFICATION_KEY, defaultVerificationState())); }
  function saveVerificationState(v) { write(VERIFICATION_KEY, normalizeVerificationState(v)); }
  function getReview(qid) { const s=getVerificationState(); return s.reviews[qid] || null; }
  function baseQuestionById(id) { return ALL_QUESTIONS.find(q => q.id === id) || null; }
  function mergedQuestion(q) {
    const r = getReview(q.id);
    if (!r) return Object.assign({}, q);
    const out = Object.assign({}, q, r.overrides || {});
    // Preserve original immutable source/image references.
    out.id = q.id;
    out.sourceInstitution = q.sourceInstitution;
    out.sourceDocumentTitle = q.sourceDocumentTitle;
    out.examYear = q.examYear;
    out.sourceQuestionNumber = q.sourceQuestionNumber;
    out.sourceUrlOrReference = q.sourceUrlOrReference;
    out.original_pdf_url = q.original_pdf_url;
    out.original_page_number = q.original_page_number;
    out.original_question_number = q.original_question_number;
    out.question_image_url = q.question_image_url;
    out.diagram_image_url = q.diagram_image_url;
    out.official_answer = q.official_answer || q.correctAnswer;
    out.source_reference = q.source_reference || q.sourceUrlOrReference;
    if (r.status === 'VERIFIED_AND_READY') {
      out.verification_status = 'VERIFIED_AND_READY';
      out.verifiedAnswerStatus = 'verified';
    } else if (r.status === 'REJECTED') {
      out.verification_status = 'REJECTED';
      out.verifiedAnswerStatus = 'rejected';
    } else if (r.status === 'MANUAL_EXPERT_REVIEW') {
      out.verification_status = 'MANUAL_EXPERT_REVIEW';
      out.verifiedAnswerStatus = 'pending_manual_review';
    } else {
      out.verification_status = q.verification_status || 'PENDING_MANUAL_REVIEW';
      out.verifiedAnswerStatus = q.verifiedAnswerStatus || 'pending_manual_review';
    }
    out.verification_review = r;
    return out;
  }
  function verificationQuestions() { return ALL_QUESTIONS.map(mergedQuestion); }
  function verificationStats() {
    const qs = verificationQuestions();
    const total = qs.length;
    const verified = qs.filter(q => q.verification_status === 'VERIFIED_AND_READY').length;
    const pending = qs.filter(q => q.verification_status === 'PENDING_MANUAL_REVIEW').length;
    const rejected = qs.filter(q => q.verification_status === 'REJECTED').length;
    const expertReview = qs.filter(q => q.verification_status === 'MANUAL_EXPERT_REVIEW').length;
    return { total, verified, pending, rejected, expertReview, remaining: pending + expertReview };
  }
  function canUseInExam(q) {
    return q && q.verification_status === 'VERIFIED_AND_READY' && q.verifiedAnswerStatus === 'verified';
  }
  function approvedQuestionBank() {
    // Base verified questions remain available; pending/rejected overrides never leak into exam bank.
    return verificationQuestions().filter(canUseInExam).filter(isAuthenticatedQuestion);
  }


  function configFor(subjects) {
    const full = subjects.length === 3;
    return {
      name: full ? 'JEE Main (Paper 1) - B.E./B.Tech' : 'JEE Main - ' + subjects.join(', ') + ' Test',
      durationMinutes: full ? 180 : subjects.length === 2 ? 120 : 60,
      subjects: subjects.slice(),
      questionsPerSubject: 25,
      sectionAMcq: 20,
      sectionBNumerical: 5,
      marksCorrect: 4,
      marksIncorrect: -1,
      marksUnattempted: 0,
      maxMarks: subjects.length * 25 * 4,
      patternNote: 'Recent JEE Main Paper 1 pattern: 20 MCQ + 5 Numerical per subject, 3 hours for 3 subjects, +4/-1/0. Configurable; verify against official NTA 2027 bulletin when released.',
    };
  }

  function shuffle(a) { const b = a.slice(); for (let i=b.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; }
  function pickN(a,n) { return a.length <= n ? shuffle(a) : shuffle(a).slice(0,n); }
  function tk(s,c,t) { return s+'||'+c+'||'+t; }
  function ck(s,c) { return s+'||'+c; }

  function weakness(q, profile) {
    const ts = profile.topicStats[tk(q.subject,q.chapter,q.topic)];
    if (!ts || !ts.attempted) return 0.5;
    const acc = ts.correct / ts.attempted;
    return (1-acc)*0.7 + (ts.lastResult !== 'correct' ? 0.2 : 0) + Math.min(ts.streakWrong*0.15, 0.45);
  }
  function adaptivePick(pool, n, profile) {
    if (pool.length <= n) return shuffle(pool);
    const scored = pool.map(q => ({ q, w: weakness(q, profile) + Math.random()*0.15 }));
    const weak = scored.filter(s=>s.w>=0.55).sort((a,b)=>b.w-a.w).map(s=>s.q);
    const med = scored.filter(s=>s.w>=0.25 && s.w<0.55).sort((a,b)=>b.w-a.w).map(s=>s.q);
    const strong = scored.filter(s=>s.w<0.25).sort((a,b)=>a.w-b.w).map(s=>s.q);
    const nWeak = Math.round(n*0.5), nMed = Math.round(n*0.3), nStrong = Math.max(0, n-nWeak-nMed);
    const out = [], used = new Set();
    function take(arr, count) { for (const q of shuffle(arr)) { if (out.length>=n||count<=0) break; if (used.has(q.id)) continue; out.push(q); used.add(q.id); count--; } }
    take(weak,nWeak); take(med,nMed); take(strong,nStrong);
    for (const q of shuffle(scored.map(s=>s.q))) { if (out.length>=n) break; if (!used.has(q.id)) { out.push(q); used.add(q.id); } }
    return out;
  }

  function generatePaper(opts) {
    const profile = getProfile();
    const match = q => {
      if (!opts.subjects.includes(q.subject)) return false;
      if (opts.chapters.length && !opts.chapters.includes(q.chapter)) return false;
      if (opts.mode === 'pyq' && q.origin !== 'PYQ') return false;
      return true;
    };
    const all = QS.filter(match);
    const selected = [];
    const counts = {};
    let shortened = false;
    for (const subj of opts.subjects) {
      const pool = all.filter(q => q.subject === subj);
      const mcq = pool.filter(q => q.type === 'MCQ');
      const num = pool.filter(q => q.type === 'NUMERICAL');
      if (mcq.length < opts.config.sectionAMcq || num.length < opts.config.sectionBNumerical) shortened = true;
      const adaptive = opts.mode === 'weak-topic' || opts.mode === 'full-mock' || opts.mode === 'full-subject' || opts.mode === 'mixed';
      const useAdaptive = adaptive && profile.testsAttempted > 0;
      const pick = useAdaptive ? adaptivePick : pickN;
      const m = pick(mcq, opts.config.sectionAMcq, profile);
      const nq = pick(num, opts.config.sectionBNumerical, profile);
      counts[subj] = { MCQ: m.length, NUMERICAL: nq.length };
      selected.push(...m, ...nq);
    }
    const ordered = [];
    for (const subj of opts.config.subjects) {
      const sq = selected.filter(q=>q.subject===subj);
      ordered.push(...sq.filter(q=>q.type==='MCQ').map(q=>q.id));
      ordered.push(...sq.filter(q=>q.type==='NUMERICAL').map(q=>q.id));
    }
    const config = Object.assign({}, opts.config, {
      requestedQuestionsPerSubject: opts.config.questionsPerSubject,
      requestedMaxMarks: opts.config.maxMarks,
      actualCounts: counts,
      shortened,
      questionsPerSubject: Math.max(0, ...Object.values(counts).map(c => c.MCQ + c.NUMERICAL)),
      sectionAMcq: Object.values(counts).reduce((a,c) => a + c.MCQ, 0),
      sectionBNumerical: Object.values(counts).reduce((a,c) => a + c.NUMERICAL, 0),
      maxMarks: ordered.length * opts.config.marksCorrect
    });
    const paper = { id: uid('paper'), createdAt: new Date().toISOString(), mode: opts.mode, config, selectedChapters: opts.chapters.slice(), questionIds: ordered };
    savePaper(paper);
    return paper;
  }

  function buildAttempt(paper) {
    const now = Date.now();
    const responses = {};
    for (const qid of paper.questionIds) responses[qid] = { questionId:qid, answer:null, status:'not_visited', timeSpentSec:0, visited:false };
    if (paper.questionIds[0]) { responses[paper.questionIds[0]].status='not_answered'; responses[paper.questionIds[0]].visited=true; }
    return { id:uid('attempt'), paperId:paper.id, startedAt:new Date(now).toISOString(), deadlineAt:new Date(now+paper.config.durationMinutes*60*1000).toISOString(), submittedAt:null, autoSubmitted:false, durationMinutes:paper.config.durationMinutes, responses, currentIndex:0 };
  }

  function normalizeNum(s) {
    const t = String(s).trim().replace(/\s+/g,'');
    if (t === '') return '';
    const n = Number(t);
    return Number.isNaN(n) ? t.toLowerCase() : String(parseFloat(n.toFixed(6)));
  }
  function isCorrect(q, a) {
    if (a === null || String(a).trim() === '') return false;
    if (q.type === 'MCQ') return String(a).trim().toUpperCase() === q.correctAnswer.trim().toUpperCase();
    return normalizeNum(a) === normalizeNum(q.correctAnswer);
  }
  function classify(q, answer, time) {
    if (answer === null || String(answer).trim() === '') return time > 30 ? 'Time management issue' : 'Not attempted';
    if (time < 15 && q.difficulty !== 'Easy') return 'Blind guessing';
    if (q.type === 'NUMERICAL') {
      const a = Number(answer), c = Number(q.correctAnswer);
      if (!Number.isNaN(a) && !Number.isNaN(c) && c !== 0 && Math.abs(a-c)/Math.abs(c) < 0.1) return 'Calculation error';
      return 'Incorrect application of formula';
    }
    if (time < 20) return 'Misreading the question';
    if ((q.commonMistakes||[]).some(m=>m.toLowerCase().includes('formula'))) return 'Formula forgotten';
    return 'Conceptual misunderstanding';
  }

  function evaluate(paper, attempt, questions) {
    const qm = new Map(questions.map(q=>[q.id,q]));
    const results = [];
    let total=0, correct=0, incorrect=0, unattempted=0, neg=0, timeTotal=0;
    for (const qid of paper.questionIds) {
      const q = qm.get(qid); if (!q) continue;
      const resp = attempt.responses[qid] || {};
      const selected = resp.answer ?? null;
      const blank = selected === null || String(selected).trim() === '';
      const ok = isCorrect(q, selected);
      let marks = 0, status = 'unattempted';
      if (blank) { unattempted++; status='unattempted'; }
      else if (ok) { marks=paper.config.marksCorrect; correct++; status='correct'; }
      else { marks=paper.config.marksIncorrect; incorrect++; neg+=Math.abs(marks); status='incorrect'; }
      total += marks;
      timeTotal += resp.timeSpentSec || 0;
      results.push({ questionId:q.id, subject:q.subject, chapter:q.chapter, topic:q.topic, difficulty:q.difficulty, type:q.type, origin:q.origin, selected, correct:q.correctAnswer, status, marks, timeSpentSec:resp.timeSpentSec||0, mistakeCategory: status==='correct'?'Not attempted':classify(q,selected,resp.timeSpentSec||0) });
    }
    const subjectScores = paper.config.subjects.map(sub => {
      const sr = results.filter(r=>r.subject===sub);
      const c = sr.filter(r=>r.status==='correct').length, w = sr.filter(r=>r.status==='incorrect').length, u = sr.filter(r=>r.status==='unattempted').length;
      return { subject:sub, score:sr.reduce((a,r)=>a+r.marks,0), max:sr.length*paper.config.marksCorrect, correct:c, incorrect:w, unattempted:u, accuracy:(c+w)===0?0:c/(c+w)*100, timeSpentSec:sr.reduce((a,r)=>a+r.timeSpentSec,0) };
    });
    const chMap = new Map();
    for (const r of results) {
      const k = ck(r.subject,r.chapter);
      const e = chMap.get(k) || { subject:r.subject, chapter:r.chapter, attempted:0, correct:0 };
      if (r.status !== 'unattempted') e.attempted++;
      if (r.status === 'correct') e.correct++;
      chMap.set(k,e);
    }
    const chapterAccuracy = Array.from(chMap.values()).map(c=>({...c, accuracy:c.attempted===0?0:c.correct/c.attempted*100})).sort((a,b)=>a.accuracy-b.accuracy);
    const diff = ['Easy','Medium','Hard'].map(d => {
      const dr = results.filter(r=>r.difficulty===d);
      const att = dr.filter(r=>r.status!=='unattempted').length, corr = dr.filter(r=>r.status==='correct').length;
      return { difficulty:d, attempted:att, correct:corr, accuracy: att===0?0:corr/att*100 };
    });
    const weakest = chapterAccuracy.filter(c=>c.attempted>0).slice(0,3).map(c=>c.chapter);
    const strongest = chapterAccuracy.filter(c=>c.attempted>0).slice().sort((a,b)=>b.accuracy-a.accuracy).slice(0,3).map(c=>c.chapter);
    const attCount = correct+incorrect;
    return { totalScore:total, maxMarks:paper.config.maxMarks, correct, incorrect, unattempted, accuracy:attCount===0?0:correct/attCount*100, totalTimeSec:timeTotal, avgTimePerQuestionSec:results.length===0?0:timeTotal/results.length, negativeMarks:neg, subjectScores, questionResults:results, chapterAccuracy, difficultyPerformance:diff, weakestChapters:weakest, strongestChapters:strongest };
  }

  function updateProfile(profile, report) {
    const p = normalizeProfile(profile);
    const results = coerceArray(report.questionResults, []) || [];
    p.testsAttempted++;
    p.totalQuestionsAttempted += num(report.correct, 0) + num(report.incorrect, 0);
    for (const r of results) {
      const k = tk(r.subject,r.chapter,r.topic);
      const t = p.topicStats[k] || { subject:r.subject, chapter:r.chapter, topic:r.topic, attempted:0, correct:0, incorrect:0, unattempted:0, totalTimeSec:0, lastSeen:new Date().toISOString(), lastResult:'unattempted', streakWrong:0 };
      if (r.status==='correct') { t.attempted++; t.correct++; t.streakWrong=0; t.lastResult='correct'; }
      else if (r.status==='incorrect') { t.attempted++; t.incorrect++; t.streakWrong++; t.lastResult='incorrect'; }
      else { t.unattempted++; t.lastResult='unattempted'; }
      t.totalTimeSec += r.timeSpentSec; t.lastSeen = new Date().toISOString(); p.topicStats[k]=t;
      const ckey = ck(r.subject,r.chapter);
      const c = p.chapterStats[ckey] || { subject:r.subject, chapter:r.chapter, attempted:0, correct:0, totalTimeSec:0 };
      if (r.status!=='unattempted') { c.attempted++; if (r.status==='correct') c.correct++; }
      c.totalTimeSec += r.timeSpentSec; p.chapterStats[ckey]=c;
    }
    const allAtt = Object.values(p.topicStats).reduce((a,t)=>a+t.attempted,0);
    const allCorr = Object.values(p.topicStats).reduce((a,t)=>a+t.correct,0);
    p.overallAccuracy = allAtt===0?0:allCorr/allAtt*100;
    p.recentScores.unshift({ date:new Date().toISOString(), score:report.totalScore, max:report.maxMarks, accuracy:report.accuracy });
    p.recentScores = p.recentScores.slice(0,30);
    return p;
  }

  function recommendations(profile) {
    const recs = [];
    const chapters = Object.values(profile.chapterStats);
    const weak = chapters.filter(c=>c.attempted>=2 && c.correct/c.attempted<0.6).sort((a,b)=>a.correct/a.attempted-b.correct/b.attempted);
    for (const w of weak.slice(0,4)) recs.push({ t:'Focus', text:w.subject+' / '+w.chapter+': '+Math.round(w.correct/w.attempted*100)+'% accuracy. Revise concepts and practice 10-15 targeted questions.' });
    const slow = Object.values(profile.topicStats).filter(t=>t.attempted>=2 && t.totalTimeSec/t.attempted>150);
    for (const s of slow.slice(0,2)) recs.push({ t:'Speed', text:s.topic+' ('+s.chapter+'): averaging '+Math.round(s.totalTimeSec/s.attempted)+'s/question. Practice timed drills and shortcuts.' });
    if (profile.overallAccuracy>=85) recs.push({ t:'Strong', text:'Overall accuracy '+profile.overallAccuracy.toFixed(1)+'%. Move to full mixed mocks and increase difficulty.' });
    else if (profile.testsAttempted>0) recs.push({ t:'Plan', text:'Overall accuracy '+profile.overallAccuracy.toFixed(1)+'%. Focus next 3 tests on weak chapters, then a mixed mock.' });
    if (recs.length===0) recs.push({ t:'Start', text:'Take your first diagnostic test to generate a personalized plan.' });
    return recs;
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // --- Unique question tracking / deduplication (deterministic, no deletion) ---
  function normalizeText(s) {
    return String(s||'')
      .replace(/\r/g,'\n')
      .replace(/[“”]/g,'"').replace(/[‘’]/g,"'")
      .replace(/\s+/g,' ')
      .trim()
      .toLowerCase();
  }
  function normalizeMath(s) {
    return normalizeText(s)
      .replace(/\\left|\\right/g,'')
      .replace(/\s*([=+\-*/^_{}(),.:])\s*/g,'$1')
      .replace(/\u2212/g,'-')
      .replace(/\u00d7/g,'*')
      .replace(/\u00f7/g,'/');
  }
  function optionSignature(q) {
    if (!Array.isArray(q.options)) return q.type === 'NUMERICAL' ? 'NUMERICAL' : '';
    return q.options.map(o => normalizeMath(o.id) + ':' + normalizeMath(o.text)).join('|');
  }
  function isPlaceholderQuestion(q) {
    const stmt = normalizeText(q.question_text || q.statement || '');
    return !q.question_text && (
      stmt.includes('original nta question preserved as image') ||
      stmt.includes('original question image preserved') ||
      stmt.startsWith('[original nta question image preserved]')
    );
  }
  function contentFingerprint(q) {
    // For untranscribed image-only placeholders, never collapse across different source question numbers.
    if (isPlaceholderQuestion(q)) {
      return ['PLACEHOLDER_IMAGE', q.sourceInstitution||'', q.sourceDocumentTitle||'', q.examYear||'', q.sourceQuestionNumber||'', q.id||''].join('||');
    }
    const optSig = optionSignature(q);
    const parts = [
      normalizeMath(q.question_text || q.statement || ''),
      normalizeMath(q.latex_content || ''),
      optSig.includes('see original question image') ? '' : optSig,
      normalizeMath(q.correctAnswer || q.official_answer || ''),
      normalizeText(q.type || ''),
    ];
    return parts.join('||');
  }
  function hashString(str) {
    // FNV-1a 32-bit deterministic hash, hex
    let h = 2166136261;
    for (let i=0;i<str.length;i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fnv1a_' + (h >>> 0).toString(16).padStart(8,'0');
  }
  function aggressiveFingerprint(q) {
    if (isPlaceholderQuestion(q)) {
      return 'PLACEHOLDER_IMAGE||' + [q.sourceInstitution||'',q.sourceDocumentTitle||'',q.examYear||'',q.sourceQuestionNumber||'',q.id||''].join('||');
    }
    return normalizeMath(q.question_text || q.statement || '')
      .replace(/[^a-z0-9=+*/^(){}\[\].,:-]/g,'')
      + '||' + optionSignature(q).replace(/[^a-z0-9=+*/^(){}\[\].,:-]/g,'');
  }
  function tokenSet(s) {
    return new Set(normalizeMath(s).split(/[^a-z0-9]+/).filter(t=>t.length>1));
  }
  function jaccard(a,b) {
    const A=tokenSet(a), B=tokenSet(b);
    if (!A.size && !B.size) return 1;
    let inter=0; for (const x of A) if (B.has(x)) inter++;
    const union = new Set([...A,...B]).size || 1;
    return inter/union;
  }
  function classifyPair(a,b) {
    if (a.id === b.id) return null;
    const sameSourceKey = a.sourceInstitution===b.sourceInstitution && a.sourceDocumentTitle===b.sourceDocumentTitle && a.examYear===b.examYear && a.sourceQuestionNumber===b.sourceQuestionNumber;
    const fpA = contentFingerprint(a), fpB = contentFingerprint(b);
    const hashA = hashString(fpA), hashB = hashString(fpB);
    const aggA = aggressiveFingerprint(a), aggB = aggressiveFingerprint(b);
    const sim = jaccard(fpA, fpB);
    if (sameSourceKey || (hashA === hashB && fpA.length > 10)) return {type:'EXACT_DUPLICATE', hashA, hashB, similarity:1};
    if (aggA && aggA === aggB) return {type:'SAME_QUESTION_DIFFERENT_FORMAT', hashA, hashB, similarity:sim};
    if (sim >= 0.92) return {type:'POTENTIALLY_SIMILAR', hashA, hashB, similarity:sim};
    if (sim >= 0.80) return {type:'RELATED_QUESTION', hashA, hashB, similarity:sim};
    return null;
  }
  function questionSourceKey(q) {
    return [q.sourceInstitution||'', q.examYear||'', q.sourceDocumentTitle||''].join(' | ');
  }
  function buildDedupReport() {
    const all = verificationQuestions().map(q => {
      const fp = contentFingerprint(q);
      return Object.assign({}, q, { _fingerprint: fp, _contentHash: hashString(fp) });
    });
    const byHash = new Map();
    for (const q of all) {
      const arr = byHash.get(q._contentHash) || []; arr.push(q); byHash.set(q._contentHash, arr);
    }
    const classifications = [];
    const seenPairs = new Set();
    for (let i=0;i<all.length;i++) {
      for (let j=i+1;j<all.length;j++) {
        const pairKey = all[i].id+'__'+all[j].id;
        if (seenPairs.has(pairKey)) continue;
        const c = classifyPair(all[i], all[j]);
        if (c) { seenPairs.add(pairKey); classifications.push({a:all[i], b:all[j], classification:c.type, similarity:c.similarity, hashA:c.hashA, hashB:c.hashB}); }
      }
    }
    const exactDupPairs = classifications.filter(c=>c.classification==='EXACT_DUPLICATE');
    const formatDupPairs = classifications.filter(c=>c.classification==='SAME_QUESTION_DIFFERENT_FORMAT');
    const similarPairs = classifications.filter(c=>c.classification==='POTENTIALLY_SIMILAR');
    // canonical unique: keep first by id order; exact/format duplicates don't create new unique
    const duplicateIds = new Set();
    for (const p of exactDupPairs) duplicateIds.add(p.b.id);
    for (const p of formatDupPairs) duplicateIds.add(p.b.id);
    // similar are flagged only, not removed
    const uniqueQuestions = all.filter(q => !duplicateIds.has(q.id));
    const relatedIds = new Set(similarPairs.flatMap(p=>[p.a.id,p.b.id]));
    const verifiedUnique = uniqueQuestions.filter(q => q.verification_status === 'VERIFIED_AND_READY');
    const unverified = uniqueQuestions.filter(q => q.verification_status !== 'VERIFIED_AND_READY' && q.verification_status !== 'REJECTED');
    const rejected = uniqueQuestions.filter(q => q.verification_status === 'REJECTED');
    const savedUnique = uniqueQuestions.filter(q => q.verification_status !== 'REJECTED');

    const sources = {};
    for (const q of all) {
      const key = questionSourceKey(q);
      if (!sources[key]) sources[key] = { source:key, sourceInstitution:q.sourceInstitution, examYear:q.examYear, sourceDocumentTitle:q.sourceDocumentTitle, totalDocumentsDiscovered:1, totalDocumentsProcessed:1, totalQuestionsExtracted:0, totalUniqueQuestionsExtracted:0, exactDuplicateQuestions:0, potentiallySimilarQuestions:0, verifiedUniqueQuestions:0, unverifiedQuestions:0, rejectedQuestions:0, successfullySavedUniqueQuestions:0, newlyAddedUniqueQuestionsToExistingDb:0, questionIds:[] };
      const s = sources[key];
      s.totalQuestionsExtracted++;
      s.questionIds.push(q.id);
    }
    for (const s of Object.values(sources)) {
      const qs = all.filter(q => questionSourceKey(q)===s.source);
      const qIds = new Set(qs.map(q=>q.id));
      const srcExact = exactDupPairs.filter(p=>qIds.has(p.a.id)||qIds.has(p.b.id));
      const srcFmt = formatDupPairs.filter(p=>qIds.has(p.a.id)||qIds.has(p.b.id));
      const srcSim = similarPairs.filter(p=>qIds.has(p.a.id)||qIds.has(p.b.id));
      const srcUnique = qs.filter(q=>!duplicateIds.has(q.id));
      s.totalUniqueQuestionsExtracted = srcUnique.length;
      s.exactDuplicateQuestions = qs.filter(q=>duplicateIds.has(q.id)).length;
      s.potentiallySimilarQuestions = srcSim.length;
      s.verifiedUniqueQuestions = srcUnique.filter(q=>q.verification_status==='VERIFIED_AND_READY').length;
      s.unverifiedQuestions = srcUnique.filter(q=>q.verification_status!=='VERIFIED_AND_READY' && q.verification_status!=='REJECTED').length;
      s.rejectedQuestions = srcUnique.filter(q=>q.verification_status==='REJECTED').length;
      s.successfullySavedUniqueQuestions = srcUnique.filter(q=>q.verification_status!=='REJECTED').length;
      // This app has a single cumulative DB; newly added = unique in this source (no prior sources loaded).
      s.newlyAddedUniqueQuestionsToExistingDb = srcUnique.length;
      s.totalDocumentsDiscovered = 2; // question paper + answer key for this source
      s.totalDocumentsProcessed = 2;
      s.cumulativeGlobalUniqueQuestionCount = uniqueQuestions.length;
    }

    function bySubject(qs) { const out={}; for (const q of qs) out[q.subject]=(out[q.subject]||0)+1; return out; }
    function byChapter(qs) { const out={}; for (const q of qs){ const k=q.subject+'||'+q.chapter; out[k]={subject:q.subject,chapter:q.chapter,count:(out[k]?.count||0)+1}; } return Object.values(out).sort((a,b)=>a.subject.localeCompare(b.subject)||b.count-a.count); }

    return {
      totalQuestionsExtracted: all.length,
      totalUniqueQuestionsExtracted: uniqueQuestions.length,
      exactDuplicateQuestions: all.filter(q=>duplicateIds.has(q.id)).length,
      sameQuestionDifferentFormat: formatDupPairs.length,
      potentiallySimilarQuestionsPendingReview: similarPairs.length,
      verifiedUniqueQuestions: verifiedUnique.length,
      unverifiedQuestions: unverified.length,
      rejectedQuestions: rejected.length,
      successfullySavedUniqueQuestions: savedUnique.length,
      newlyAddedUniqueQuestionsToExistingDb: uniqueQuestions.length,
      cumulativeGlobalUniqueQuestionCount: uniqueQuestions.length,
      subjectWiseUnique: bySubject(uniqueQuestions),
      chapterWiseUnique: byChapter(uniqueQuestions),
      verifiedSubjectWiseUnique: bySubject(verifiedUnique),
      sources: Object.values(sources),
      duplicatePairs: classifications.map(c=>({type:c.classification, similarity:+c.similarity.toFixed(3), a:{id:c.a.id, q:c.a.sourceQuestionNumber, subject:c.a.subject, hash:c.hashA}, b:{id:c.b.id, q:c.b.sourceQuestionNumber, subject:c.b.subject, hash:c.hashB}})),
      uniqueQuestions: uniqueQuestions.map(q=>({id:q.id, sourceQuestionNumber:q.sourceQuestionNumber, subject:q.subject, chapter:q.chapter, verification_status:q.verification_status, contentHash:q._contentHash, canonicalId:q.id, sourceReferences:[q.sourceUrlOrReference, q.original_pdf_url].filter(Boolean)}))
    };
  }

  function fmtTime(ms) {
    const t = Math.max(0, Math.floor(ms/1000));
    return String(Math.floor(t/3600)).padStart(2,'0')+':'+String(Math.floor(t%3600/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  }
  function subjectIndexMap(paper) {
    const map={};
    paper.config.subjects.forEach(s=>map[s]=[]);
    paper.questionIds.forEach((id,i)=>{ const q=QMAP.get(id); if(q) map[q.subject].push(i); });
    return map;
  }
  function displayQuestionNo(paper, globalIndex, map) {
    const q=QMAP.get(paper.questionIds[globalIndex]);
    const idxs=q && map ? map[q.subject] : null;
    const local=idxs ? idxs.indexOf(globalIndex) : -1;
    return local>=0 ? local+1 : globalIndex+1;
  }
  function badge(q) {
    const source = [q.sourceInstitution, q.examYear, q.sourceQuestionNumber ? 'Q'+q.sourceQuestionNumber : ''].filter(Boolean).join(' · ');
    const vs = q.verification_status || (q.verifiedAnswerStatus==='verified' ? 'VERIFIED_AND_READY' : 'PENDING_MANUAL_REVIEW');
    return '<span class="badge '+String(q.difficulty || 'medium').toLowerCase()+'">'+esc(q.difficulty || 'Medium')+'</span> <span class="badge '+(q.origin==='Institute'?'pattern':'pyq')+'">'+esc(q.origin || 'PYQ')+'</span>'+(vs!=='VERIFIED_AND_READY'?'<span class="badge" style="background:#fff3cd;color:#8a5a00">Pending review</span>':'')+(source?' <span class="muted" style="font-size:12px">'+esc(source)+'</span>':'');
  }
  function renderQuestionContent(q) {
    const img = q.question_image_url || q.diagram_image_url || '';
    const text = (q.question_text || q.statement || '').trim();
    const latex = q.latex_content ? '<div class="q-latex">'+esc(q.latex_content)+'</div>' : '';
    const image = img ? '<figure class="q-figure"><img src="'+esc(img)+'" alt="Original question '+esc(q.original_question_number||q.sourceQuestionNumber||'')+'" loading="lazy" onclick="window.open(this.src,\'_blank\')" style="cursor:zoom-in"><figcaption class="muted" style="margin-top:8px">Original NTA question image (click to zoom). '+(q.original_page_number?('Page '+esc(q.original_page_number)+'. '):'')+'<a href="'+esc(q.original_pdf_url||'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/04/202604092096865379.pdf')+'" target="_blank" rel="noopener">Original PDF</a></figcaption></figure>' : '';
    const showText = text && !/^\[Original NTA question image preserved\]/.test(text);
    return (showText?'<div class="q-text">'+esc(text)+'</div>':'') + latex + image;
  }
  function solutionHtml(q) {
    const s = q.solution;
    if (typeof s === 'string' || !s || typeof s !== 'object') {
      return '<div class="solution"><h4>Solution</h4><div>'+esc(s || 'Verified answer from the cited source.')+'</div></div>';
    }
    const steps = coerceArray(s.steps, []) || [];
    const traps = Array.isArray(s.traps) ? s.traps.map(esc).join('; ') : esc(s.traps || '—');
    return '<div class="solution"><h4>Solution & Exam Trick</h4><div><strong>Correct approach:</strong> '+esc(s.correctApproach || '—')+'</div><div class="kv"><strong>Steps:</strong><ul>'+steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div><div class="kv"><strong>Shortcut / exam trick:</strong> '+esc(s.shortcut || '—')+'</div><div class="kv"><strong>Common traps:</strong> '+traps+'</div><div class="kv"><strong>Key formula/concept:</strong> '+esc(s.keyFormula || '—')+'</div><div class="kv"><strong>How to recognize similar questions:</strong> '+esc(s.recognition || '—')+'</div>'+((coerceArray(q.commonMistakes, []) || []).length?'<div class="kv"><strong>Common mistakes:</strong> '+(coerceArray(q.commonMistakes, []) || []).map(esc).join('; ')+'</div>':'')+'</div>';
  }
  function layout(shellClass, inner) {
    return '<div class="'+(shellClass||'app-shell')+'">'+inner+'</div>';
  }
  function topbar(active) {
    return '<header class="topbar"><div class="brand"><div class="logo">J</div><div><div>JEE Main 2027 Prep</div><div class="tag">Adaptive mock-test platform</div></div></div>'+
      '<nav><a href="#/" class="'+(active==='home'?'active':'')+'">Dashboard</a><a href="#/configure" class="'+(active==='configure'?'active':'')+'">New Test</a><a href="#/history" class="'+(active==='history'?'active':'')+'">History</a><a href="#/verify" class="'+(active==='verify'?'active':'')+'">Question Verification</a><a href="#/dedup" class="'+(active==='dedup'?'active':'')+'">Unique Questions</a></nav></header>';
  }

  const app = document.getElementById('app');
  let examTimer = null;
  let examState = null;

  function stopExamTimer() { if (examTimer) { clearInterval(examTimer); examTimer=null; } }

  function renderDashboard() {
    stopExamTimer();
    refreshBank();
    const p = getProfile();
    const attempts = getAttempts().filter(a=>a.submittedAt && a.score);
    const papers = getPapers();
    const recs = recommendations(p);
    const last = attempts[0]?.score;
    const weak = Object.values(p.chapterStats).filter(c=>c.attempted>=2).map(c=>({...c,acc:c.correct/c.attempted*100})).sort((a,b)=>a.acc-b.acc).slice(0,6);
    const vs = verificationStats();
    app.innerHTML = layout('app-shell', topbar('home') +
      '<div class="page"><h1 class="page-title">Preparation Dashboard</h1><p class="page-sub">Target: 90%+ accuracy / 99+ percentile in JEE Main 2027 (January). Progress is based on your mock-test performance.</p>'+
      '<div class="notice '+(QS.length?'':'warn')+'"><strong>Authenticated question bank:</strong> '+(QS.length ? QS.length+' verified questions are loaded from traceable source documents.' : 'No authenticated questions are loaded. Tests are unavailable until verified question papers are added.')+(pendingBankCount() ? ' '+pendingBankCount()+' item(s) pending/rejected and blocked from exams/scoring until verified.' : '')+' <a href="#/verify" style="font-weight:700;color:var(--brand)">Open Question Verification</a></div>'+
      '<div class="grid grid-4" style="margin-bottom:20">'+
        card('Verified Questions', vs.verified, 'Eligible for exams', vs.verified===vs.total?'good':'warn')+
        card('Pending Review', vs.pending, 'Blocked from exams', vs.pending?'warn':'good')+
        card('Rejected', vs.rejected, 'Blocked from exams', vs.rejected?'bad':'')+
        card('Total Source Questions', vs.total, 'NTA 2026-04-02 Shift 1', '')+
      '</div>'+
      '<div class="grid grid-4" style="margin-bottom:20">'+
        card('Tests Taken', p.testsAttempted, 'Completed attempts', '')+
        card('Overall Accuracy', p.testsAttempted ? p.overallAccuracy.toFixed(1)+'%' : '—', 'On attempted questions', p.overallAccuracy>=90?'good':p.overallAccuracy>=60?'warn':'')+
        card('Last Score', last ? last.totalScore+'/'+last.maxMarks : '—', last ? last.accuracy.toFixed(1)+'% accuracy' : 'No test yet', '')+
        card('Target Readiness', !p.testsAttempted?'Start':p.overallAccuracy>=90?'On Track':'Building', 'Target: 90%+ accuracy', p.overallAccuracy>=90?'good':'warn')+
      '</div>'+
      '<div class="grid grid-2" style="margin-bottom:20">'+
        '<div class="card"><h3>Adaptive Recommendations</h3>'+recs.map(r=>'<div style="padding:10px 0;border-bottom:1px solid #eef2f5;font-size:14px;line-height:1.6"><span style="font-weight:600;color:#a14a10;margin-right:8px">'+esc(r.t)+':</span>'+esc(r.text)+'</div>').join('')+'<div style="margin-top:14px"><a class="btn btn-primary" href="#/configure">Start an adaptive test</a></div></div>'+
        '<div class="card"><h3>Weakest Chapters (by accuracy)</h3>'+(weak.length===0?'<div class="muted">No chapter data yet. Complete a test.</div>':'<div class="bar-chart">'+weak.map(c=>barRow(c.chapter,c.acc)).join('')+'</div>')+'</div>'+
      '</div>'+
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">Recent Tests</h3><a class="btn btn-secondary btn-sm" href="#/history">View all</a></div>'+
        (attempts.length===0?'<div class="empty">No tests taken yet. <a href="#/configure" style="color:var(--brand);font-weight:600">Create your first test</a>.</div>':
          '<table><thead><tr><th>Date</th><th>Test</th><th>Score</th><th>Accuracy</th><th></th></tr></thead><tbody>'+attempts.slice(0,5).map(a=>{
            const pp = papers.find(x=>x.id===a.paperId);
            return '<tr><td>'+new Date(a.submittedAt).toLocaleString()+'</td><td>'+esc(pp?.config.name||'Test')+' <span class="muted">('+esc(pp?.mode||'')+')</span></td><td style="font-weight:600">'+a.score.totalScore+'/'+a.score.maxMarks+'</td><td style="color:'+(a.score.accuracy>=75?'#1a7a55':'#b86a00')+';font-weight:600">'+a.score.accuracy.toFixed(1)+'%</td><td><a class="btn btn-secondary btn-sm" href="#/result/'+a.id+'">View analysis</a></td></tr>';
          }).join('')+'</tbody></table>')+
      '</div></div>');
  }
  function card(title, val, label, cls) { return '<div class="card"><h3>'+esc(title)+'</h3><div class="stat '+cls+'">'+val+'</div><div class="stat-label">'+esc(label)+'</div></div>'; }
  function barRow(label, pct) { return '<div class="bar-row"><div class="bar-label" title="'+esc(label)+'">'+esc(label)+'</div><div class="bar-track"><div class="bar-fill" style="width:'+Math.max(pct,2)+'%;background:'+(pct<50?'#d9534f':pct<75?'#e09a2a':'#2e9b5a')+'"></div></div><div class="bar-val">'+pct.toFixed(0)+'%</div></div>'; }

  let cfg = { mode:'full-subject', subjects:['Physics'], chapters:[] };
  function needsChapters(mode) { return ['chapter-wise','topic-wise','mixed'].includes(mode); }
  function configureSubtitle(mode) {
    if (mode === 'full-mock') return 'All three subjects, all chapters and the full JEE pattern are included automatically.';
    if (needsChapters(mode)) return 'Choose a subject and at least one chapter for this focused test.';
    return 'All chapters of the selected subject are included automatically. No chapter selection is needed.';
  }
  function setConfigMode(mode) {
    cfg.mode = mode;
    cfg.chapters = [];
    if (mode === 'full-mock') cfg.subjects = SUBJECTS.slice();
    else cfg.subjects = [cfg.subjects[0] || 'Physics'];
  }
  function renderConfigure() {
    stopExamTimer();
    refreshBank();
    const eff = cfg.mode==='full-mock' ? SUBJECTS.slice() : cfg.subjects;
    const cfgObj = configFor(eff);
    const chapters = Array.from(new Set(QS.filter(q=>eff[0]&&q.subject===eff[0]).map(q=>q.chapter)));
    const poolCount = QS.filter(q => eff.includes(q.subject) && (!cfg.chapters.length||cfg.chapters.includes(q.chapter)) && (cfg.mode!=='pyq'||q.origin==='PYQ')).length;
    const needChapters = needsChapters(cfg.mode);
    const canStart = eff.length>0 && (!needChapters||cfg.chapters.length>0) && poolCount>0;
    const noChaptersNote = needChapters ? '' : '<div class="notice" style="margin-top:12px"><strong>All chapters included:</strong> '+(cfg.mode==='full-mock'?'Physics, Chemistry and Mathematics':esc(eff[0]||''))+' will be covered automatically. You do not need to choose a chapter.</div>';
    const availabilityNote = canStart ? '' : needChapters && cfg.chapters.length===0 ? '<div class="notice warn">Select at least one chapter to continue.</div>' : '<div class="notice warn">Insufficient authenticated questions are available for this selection. Try another subject/mode, or add verified source papers. The bank will never be filled with AI-generated questions.</div>';
    app.innerHTML = layout('app-shell', topbar('configure')+
      '<div class="page"><h1 class="page-title">Configure Test</h1><p class="page-sub">'+esc(configureSubtitle(cfg.mode))+'</p>'+
      '<div class="grid grid-2"><div class="card"><div class="section-title"><span class="bar"></span>Test Mode</div>'+
      MODES.map(m=>'<label data-mode="'+m.value+'" style="display:flex;gap:10px;padding:10px 12px;border:1px solid '+(cfg.mode===m.value?'#6aaed0':'#dbe3ea')+';border-radius:8px;background:'+(cfg.mode===m.value?'#f0f8fc':'#fff')+';cursor:pointer;margin-bottom:8px"><input type="radio" name="mode" value="'+m.value+'" '+(cfg.mode===m.value?'checked':'')+'><div><div style="font-weight:600;font-size:14px">'+esc(m.label)+'</div><div class="muted">'+esc(m.desc)+'</div></div></label>').join('')+
      '<div class="section-title" style="margin-top:20"><span class="bar"></span>Subject</div><div class="chips">'+SUBJECTS.map(s=>'<div class="chip '+(eff.includes(s)?'active':'')+'" data-subject="'+s+'">'+s+'</div>').join('')+'</div>'+
      (cfg.mode==='full-mock'?'<div class="muted" style="margin-top:8px">Full mock includes all three subjects.</div>':'')+
      noChaptersNote+
      (needChapters?'<div class="section-title" style="margin-top:20"><span class="bar"></span>Chapters ('+esc(eff[0]||'')+')</div><div class="chips">'+chapters.map(c=>'<div class="chip '+(cfg.chapters.includes(c)?'active green':'')+'" data-chapter="'+esc(c)+'">'+esc(c)+'</div>').join('')+'</div>':'')+'</div>'+
      '<div class="card"><div class="section-title"><span class="bar"></span>Exam Configuration</div><table><tbody>'+
      '<tr><td class="muted">Pattern</td><td>JEE Main Paper 1 (B.E./B.Tech) style</td></tr>'+
      '<tr><td class="muted">Subjects</td><td>'+eff.join(', ')+'</td></tr>'+
      '<tr><td class="muted">Questions/subject</td><td>'+cfgObj.questionsPerSubject+' (Sec A: '+cfgObj.sectionAMcq+' MCQ + Sec B: '+cfgObj.sectionBNumerical+' Numerical)</td></tr>'+
      '<tr><td class="muted">Total questions</td><td>'+cfgObj.questionsPerSubject*eff.length+'</td></tr>'+
      '<tr><td class="muted">Duration</td><td>'+cfgObj.durationMinutes+' minutes</td></tr>'+
      '<tr><td class="muted">Marking</td><td>+'+cfgObj.marksCorrect+' correct, '+cfgObj.marksIncorrect+' incorrect, 0 unattempted</td></tr>'+
      '<tr><td class="muted">Max marks</td><td>'+cfgObj.maxMarks+'</td></tr>'+
      '<tr><td class="muted">Verified questions in pool</td><td>'+poolCount+' matching questions</td></tr></tbody></table>'+
      '<div class="notice warn" style="margin-top:16"><strong>Configurable & provisional:</strong> '+esc(cfgObj.patternNote)+'</div>'+
      '<div class="notice"><strong>Authenticity rule:</strong> Only traceable questions with original statement/options, source institution, document title, year, chapter/topic, question number, URL/reference and verified answer are used. If fewer are available, the test is shortened.</div>'+
      '<div class="notice"><strong>Adaptive engine:</strong> If you have prior attempts, the generator prioritizes weak/wrong topics (~50%), medium (~30%), and strong/revision (~20%) from the verified bank only.</div>'+
      availabilityNote+
      '<button class="btn btn-primary" id="startTest" style="width:100%;justify-content:center;margin-top:8px" '+(canStart?'':'disabled')+'>Start Test</button>'+
      '<div class="muted" style="margin-top:10px;text-align:center">Timer starts when the exam screen loads. Progress auto-saves.</div></div></div></div>');

    app.querySelectorAll('[data-mode]').forEach(el=>el.addEventListener('click',()=>{ setConfigMode(el.dataset.mode); renderConfigure(); }));
    app.querySelectorAll('[data-subject]').forEach(el=>el.addEventListener('click',()=>{ if (cfg.mode==='full-mock') return; const s=el.dataset.subject; if (cfg.subjects.includes(s) && cfg.subjects.length>1) cfg.subjects=cfg.subjects.filter(x=>x!==s); else cfg.subjects=[s]; cfg.chapters=[]; renderConfigure(); }));
    app.querySelectorAll('[data-chapter]').forEach(el=>el.addEventListener('click',()=>{ const c=el.dataset.chapter; cfg.chapters=cfg.chapters.includes(c)?cfg.chapters.filter(x=>x!==c):cfg.chapters.concat([c]); renderConfigure(); }));
    const start = document.getElementById('startTest');
    if (start) start.addEventListener('click',()=>{
      const paper = generatePaper({ mode:cfg.mode, subjects:eff, chapters:cfg.chapters, config:configFor(eff) });
      const a = buildAttempt(paper); saveAttempt(a);
      location.hash = '#/exam/'+a.id;
    });
  }

  function renderExam(attemptId) {
    stopExamTimer();
    let a = getAttempt(attemptId);
    if (!a) { location.hash='#/'; return; }
    if (a.submittedAt) { location.hash='#/result/'+a.id; return; }
    const paper = getPaper(a.paperId);
    if (!paper) { location.hash='#/'; return; }
    const questions = paper.questionIds.map(id=>QMAP.get(id)).filter(Boolean);
    examState = { attempt:a, paper, questions, lastSwitch:Date.now(), submitting:false, showSubmit:false, subjectFilter:null };
    drawExam();
    examTimer = setInterval(()=>{
      const st = examState;
      if (!st || st.attempt.submittedAt || st.submitting) return;
      if (Date.now() >= new Date(st.attempt.deadlineAt).getTime()) { submitExam(true); return; }
      const el = document.getElementById('timerVal');
      if (el) { el.textContent = fmtTime(new Date(st.attempt.deadlineAt).getTime()-Date.now()); }
      const note = document.getElementById('timerNote');
      const rem = new Date(st.attempt.deadlineAt).getTime()-Date.now();
      if (note) { note.textContent = rem<60000?'Hurry!':rem<300000?'Under 5 min':'Running'; note.style.color = rem<60000?'#ff9a90':rem<300000?'#ffd280':'#9fd3b2'; }
      const t = document.getElementById('timerVal');
      if (t) t.className = 'timer ' + (rem<60000?'danger':rem<300000?'warn':'');
    }, 1000);
  }

  function flushTime(st, a) {
    const qid = st.paper.questionIds[a.currentIndex];
    const delta = Math.max(0, Math.round((Date.now()-st.lastSwitch)/1000));
    st.lastSwitch = Date.now();
    if (!qid || !a.responses[qid] || delta<=0) return a;
    const next = JSON.parse(JSON.stringify(a));
    next.responses[qid].timeSpentSec += delta;
    return next;
  }
  function persistExam(a) { examState.attempt=a; saveAttempt(a); }
  function goTo(index) {
    const st = examState; if (!st) return;
    let a = st.attempt;
    a = flushTime(st, a);
    const max = st.paper.questionIds.length-1;
    const idx = Math.max(0, Math.min(max, index));
    const qid = st.paper.questionIds[idx];
    const r = a.responses[qid];
    if (r && (r.status==='not_visited' || !r.visited)) {
      a = JSON.parse(JSON.stringify(a));
      a.responses[qid].visited = true;
      const st = a.responses[qid].status;
      const marked = st === 'marked' || st === 'answered_marked';
      a.responses[qid].status = r.answer ? (marked ? 'answered_marked' : 'answered') : (marked ? 'marked' : 'not_answered');
    }
    a.currentIndex = idx;
    st.lastSwitch = Date.now();
    persistExam(a);
    drawExam();
  }
  function setAnswer(qid, value) {
    const st=examState; if (!st) return;
    const a=JSON.parse(JSON.stringify(st.attempt));
    const r=a.responses[qid]; if (!r) return;
    const marked = r.status==='marked'||r.status==='answered_marked';
    r.answer = (value===''||value===null)?null:value;
    r.visited=true;
    r.status = r.answer ? (marked?'answered_marked':'answered') : (marked?'marked':'not_answered');
    persistExam(a); drawExam();
  }
  function clearResponse() {
    const st=examState; if (!st) return;
    const qid=st.paper.questionIds[st.attempt.currentIndex];
    const a=JSON.parse(JSON.stringify(st.attempt)); const r=a.responses[qid];
    const marked=r.status==='marked'||r.status==='answered_marked';
    r.answer=null; r.status=marked?'marked':'not_answered';
    persistExam(a); drawExam();
  }
  function markReviewNext() {
    const st=examState; if (!st) return;
    let a=JSON.parse(JSON.stringify(st.attempt));
    const qid=st.paper.questionIds[a.currentIndex];
    const r=a.responses[qid];
    const has=r.answer!==null&&r.answer!=='';
    r.status=has?'answered_marked':'marked'; r.visited=true;
    a.responses[qid]=r;
    a=flushTime(st,a);
    const idx=Math.min(st.paper.questionIds.length-1,a.currentIndex+1);
    const nqid=st.paper.questionIds[idx];
    if (!a.responses[nqid].visited) { a.responses[nqid].visited=true; a.responses[nqid].status=a.responses[nqid].answer?'answered':'not_answered'; }
    a.currentIndex=idx; st.lastSwitch=Date.now();
    persistExam(a); drawExam();
  }
  function submitExam(auto) {
    const st=examState; if (!st || st.submitting || st.attempt.submittedAt) return;
    st.submitting=true;
    let a=flushTime(st, JSON.parse(JSON.stringify(st.attempt)));
    const report=evaluate(st.paper,a,st.questions);
    a.submittedAt=new Date().toISOString(); a.autoSubmitted=auto; a.score=report;
    saveAttempt(a);
    saveProfile(updateProfile(getProfile(),report));
    st.attempt=a;
    stopExamTimer();
    location.hash='#/result/'+a.id;
  }

  function drawExam() {
    const st=examState; if (!st) return;
    const {attempt:a, paper, questions}=st;
    const qid=paper.questionIds[a.currentIndex];
    const q=QMAP.get(qid);
    const resp=a.responses[qid];
    const subIdx=subjectIndexMap(paper);
    const currentSub=q?.subject||paper.config.subjects[0];
    const localNo=displayQuestionNo(paper,a.currentIndex,subIdx);
    const localTotal=(subIdx[currentSub]||[]).length;
    const counts={nv:0,na:0,a:0,m:0,am:0};
    for (const id of paper.questionIds) { const s=a.responses[id]?.status||'not_visited'; if(s==='not_visited')counts.nv++; else if(s==='not_answered')counts.na++; else if(s==='answered')counts.a++; else if(s==='marked')counts.m++; else if(s==='answered_marked')counts.am++; }

    let optionsHtml='';
    if (q?.type==='MCQ' && q.options) {
      optionsHtml='<div class="options">'+q.options.map(o=>{
        const sel=resp.answer===o.id;
        return '<label class="option '+(sel?'selected':'')+'"><input type="radio" name="qopt" '+(sel?'checked':'')+' data-answer="'+esc(o.id)+'"><span class="opt-id">'+o.id+'.</span><span class="opt-text">'+esc(o.text)+'</span></label>';
      }).join('')+'</div>';
    } else if (q?.type==='NUMERICAL') {
      optionsHtml='<div style="font-size:13px;color:#5a6875;margin-bottom:8">Enter your numerical answer (integer/decimal):</div><input class="num-input" id="numAns" type="text" inputmode="decimal" placeholder="e.g. 2.5" value="'+esc(resp.answer||'')+'">';
    }

    app.innerHTML = layout('exam-shell',
      '<div class="exam-top"><div><div class="title">'+esc(paper.config.name)+'</div><div style="font-size:12px;color:#b9c9d7">'+esc(paper.mode)+' • '+paper.questionIds.length+' questions • +'+paper.config.marksCorrect+'/'+paper.config.marksIncorrect+'</div></div>'+
      '<div style="display:flex;align-items:center;gap:12"><div style="font-size:12px;color:#c8d6e2;text-align:right"><div>Time Left</div><div id="timerNote" style="color:#9fd3b2">Running</div></div><div class="timer" id="timerVal">'+fmtTime(new Date(a.deadlineAt).getTime()-Date.now())+'</div></div></div>'+
      '<div class="exam-body"><div class="exam-main"><div class="subject-tabs">'+paper.config.subjects.map(s=>{
        const idxs=subIdx[s]||[];
        let ans=0; for(const i of idxs){const stt=a.responses[paper.questionIds[i]]?.status; if(stt==='answered'||stt==='answered_marked')ans++;}
        return '<button class="subject-tab '+(currentSub===s?'active':'')+'" data-subject-tab="'+s+'">'+s+'<span class="sub-score">'+ans+'/'+idxs.length+'</span></button>';
      }).join('')+'</div>'+
      '<div class="q-panel">'+(q?'<div class="q-header"><div><div class="q-num">'+esc(currentSub)+' Question '+localNo+' <span style="color:#6a7a88;font-weight:500">of '+localTotal+'</span></div><div style="font-size:12px;color:#6a7a88;margin-top:4">'+esc(q.chapter)+' • '+esc(q.topic)+'</div></div><div class="q-meta">'+badge(q)+'<span class="badge" style="background:#eef2f5;color:#4a5a68">'+(q.type==='MCQ'?'Section A (MCQ)':'Section B (Numerical)')+'</span><span style="font-size:12px;color:#5a6875">+'+paper.config.marksCorrect+' / '+paper.config.marksIncorrect+'</span></div></div>'+renderQuestionContent(q)+optionsHtml+'<div class="exam-actions"><button class="btn btn-secondary" id="markNext">Mark for Review & Next</button><button class="btn btn-secondary" id="clearResp">Clear Response</button><div class="spacer"></div><button class="btn btn-secondary" id="prevQ" '+(a.currentIndex===0?'disabled':'')+'>Previous</button><button class="btn btn-primary" id="saveNext">Save & Next</button></div>':'<div class="empty">Question not found.</div>')+'</div></div>'+
      '<aside class="exam-side"><div class="palette-head"><h3>Question Palette</h3><div class="muted">Click a number to jump</div></div><div class="palette-legend"><div class="leg"><span class="leg-box nv"></span> Not Visited ('+counts.nv+')</div><div class="leg"><span class="leg-box na"></span> Not Answered ('+counts.na+')</div><div class="leg"><span class="leg-box a"></span> Answered ('+counts.a+')</div><div class="leg"><span class="leg-box m"></span> Marked ('+counts.m+')</div><div class="leg" style="grid-column:span 2"><span class="leg-box am"></span> Answered & Marked ('+counts.am+')</div></div>'+
      paper.config.subjects.map(s=>'<div class="palette-section"><h4>'+s+'</h4><div class="palette-grid">'+(subIdx[s]||[]).map((i,localI)=>{
        const id=paper.questionIds[i]; const stt=a.responses[id]?.status||'not_visited';
        return '<button class="pbtn '+stt+' '+(i===a.currentIndex?'current':'')+'" data-q="'+i+'">'+(localI+1)+'</button>';
      }).join('')+'</div></div>').join('')+
      '<div class="palette-submit"><button class="btn btn-green" id="submitOpen" style="width:100%;justify-content:center">Submit Test</button><div class="muted" style="margin-top:8px;text-align:center">Auto-saves on every action.</div></div></aside></div>'+
      (st.showSubmit?'<div class="modal-overlay"><div class="modal"><h2>Submit test?</h2><p>Review your attempt summary. You cannot change answers after submission.</p><div class="summary-grid"><div class="summary-item"><div class="v" style="color:#2e9b5a">'+(counts.a+counts.am)+'</div><div class="k">Answered</div></div><div class="summary-item"><div class="v" style="color:#d9534f">'+(counts.na+counts.nv)+'</div><div class="k">Not answered</div></div><div class="summary-item"><div class="v" style="color:#7b5ea7">'+(counts.m+counts.am)+'</div><div class="k">Marked for review</div></div><div class="summary-item"><div class="v">'+paper.questionIds.length+'</div><div class="k">Total questions</div></div></div><div class="actions"><button class="btn btn-secondary" id="cancelSubmit">Go back</button><button class="btn btn-danger" id="confirmSubmit">Confirm Submit</button></div></div></div>':'')+
      '</div>');

    app.querySelectorAll('[data-q]').forEach(el=>el.addEventListener('click',()=>goTo(parseInt(el.dataset.q,10))));
    app.querySelectorAll('[data-subject-tab]').forEach(el=>el.addEventListener('click',()=>{ const idxs=subIdx[el.dataset.subjectTab]||[]; if(idxs.length) goTo(idxs[0]); }));
    app.querySelectorAll('[data-answer]').forEach(el=>el.addEventListener('change',()=>setAnswer(qid,el.dataset.answer)));
    const num=document.getElementById('numAns');
    if (num) num.addEventListener('input',e=>setAnswer(qid,e.target.value));
    const sv=document.getElementById('saveNext'); if(sv) sv.addEventListener('click',()=>{ goTo(a.currentIndex+1); });
    const pr=document.getElementById('prevQ'); if(pr) pr.addEventListener('click',()=>goTo(a.currentIndex-1));
    const cl=document.getElementById('clearResp'); if(cl) cl.addEventListener('click',clearResponse);
    const mn=document.getElementById('markNext'); if(mn) mn.addEventListener('click',markReviewNext);
    const so=document.getElementById('submitOpen'); if(so) so.addEventListener('click',()=>{ st.showSubmit=true; drawExam(); });
    const cs=document.getElementById('cancelSubmit'); if(cs) cs.addEventListener('click',()=>{ st.showSubmit=false; drawExam(); });
    const cf=document.getElementById('confirmSubmit'); if(cf) cf.addEventListener('click',()=>submitExam(false));
  }

  function renderResult(attemptId) {
    stopExamTimer();
    const a=getAttempt(attemptId);
    const paper=a?getPaper(a.paperId):null;
    if (!a||!paper||!a.score) { app.innerHTML=layout('app-shell',topbar('')+'<div class="page"><div class="empty">Result not found. <a href="#/">Go to dashboard</a></div></div>'); return; }
    const r=a.score;
    const subIdx=subjectIndexMap(paper);
    const results=r.questionResults.filter(x=>(resultFilter.subject==='All'||x.subject===resultFilter.subject)&&(resultFilter.status==='all'||x.status===resultFilter.status));
    app.innerHTML=layout('app-shell',topbar('')+
      '<div class="page"><div style="display:flex;justify-content:space-between;gap:16;alignItems:flex-start;flex-wrap:wrap"><div><h1 class="page-title">Test Result & Analysis</h1><p class="page-sub">'+esc(paper.config.name)+' • '+esc(paper.mode)+' • Submitted '+new Date(a.submittedAt).toLocaleString()+(a.autoSubmitted?' (auto-submitted on timeout)':'')+'</p></div><div style="display:flex;gap:8"><a class="btn btn-primary" href="#/configure">Take Next Test</a><a class="btn btn-secondary" href="#/">Dashboard</a></div></div>'+
      '<div class="grid grid-4" style="margin-bottom:20">'+card('Total Score',r.totalScore+' <span style="font-size:16px;color:#6a7a88">/ '+r.maxMarks+'</span>',r.negativeMarks>0?'Negative: -'+r.negativeMarks:'No negative marks',r.totalScore>=r.maxMarks*0.7?'good':r.totalScore<0?'bad':'')+card('Accuracy',r.accuracy.toFixed(1)+'%','On attempted questions',r.accuracy>=90?'good':r.accuracy>=60?'warn':'bad')+card('Questions','<span style="color:#1a7a55">'+r.correct+'✓</span> / <span style="color:#c0392b">'+r.incorrect+'✗</span> / <span style="color:#6a7a88">'+r.unattempted+'—</span>','Correct / Incorrect / Unattempted','small')+card('Time',Math.round(r.totalTimeSec/60)+' min','Avg '+Math.round(r.avgTimePerQuestionSec)+' sec/question','small')+'</div>'+
      '<div class="grid grid-2" style="margin-bottom:20"><div class="card"><h3>Subject-wise Performance</h3><table><thead><tr><th>Subject</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Unattempted</th><th>Accuracy</th></tr></thead><tbody>'+r.subjectScores.map(s=>'<tr><td style="font-weight:600">'+s.subject+'</td><td>'+s.score+'/'+s.max+'</td><td style="color:#1a7a55">'+s.correct+'</td><td style="color:#c0392b">'+s.incorrect+'</td><td>'+s.unattempted+'</td><td style="font-weight:600;color:'+(s.accuracy>=75?'#1a7a55':s.accuracy>=50?'#b86a00':'#c0392b')+'">'+s.accuracy.toFixed(1)+'%</td></tr>').join('')+'</tbody></table></div>'+
      '<div class="card"><h3>Chapter-wise Accuracy</h3>'+(r.chapterAccuracy.length===0?'<div class="muted">No data.</div>':'<div class="bar-chart">'+r.chapterAccuracy.map(c=>barRow(c.chapter,c.accuracy)).join('')+'</div>')+'<div style="margin-top:12;font-size:13px"><span style="color:#c0392b;font-weight:600">Weakest:</span> '+(r.weakestChapters.join(', ')||'—')+' <span style="margin-left:12;color:#1a7a55;font-weight:600">Strongest:</span> '+(r.strongestChapters.join(', ')||'—')+'</div></div></div>'+
      '<div class="card" style="margin-bottom:20"><h3>Difficulty-wise Performance</h3><div class="grid grid-3">'+r.difficultyPerformance.map(d=>'<div style="padding:12px;background:#f8fafb;border-radius:8px;border:1px solid #e8ecef"><div style="font-weight:700;margin-bottom:4px">'+d.difficulty+'</div><div style="font-size:22px;font-weight:700;color:'+(d.accuracy>=75?'#1a7a55':d.accuracy>=50?'#b86a00':'#c0392b')+'">'+d.accuracy.toFixed(0)+'%</div><div class="muted">'+d.correct+'/'+d.attempted+' correct (attempted)</div></div>').join('')+'</div></div>'+
      '<div class="card"><div style="display:flex;justify-content:space-between;gap:12;alignItems:center;flex-wrap:wrap;margin-bottom:12"><h3 style="margin:0">Question-wise Analysis & Solutions</h3><div style="display:flex;gap:8;flex-wrap:wrap"><select id="subFilter"><option value="All">All Subjects</option>'+paper.config.subjects.map(s=>'<option value="'+s+'" '+(resultFilter.subject===s?'selected':'')+'>'+s+'</option>').join('')+'</select><select id="statusFilter"><option value="all">All Questions</option><option value="incorrect" '+(resultFilter.status==='incorrect'?'selected':'')+'>Incorrect Only</option><option value="unattempted" '+(resultFilter.status==='unattempted'?'selected':'')+'>Unattempted Only</option><option value="correct" '+(resultFilter.status==='correct'?'selected':'')+'>Correct Only</option></select></div></div>'+
      (results.length===0?'<div class="empty">No questions in this filter.</div>':results.map(res=>{
        const q=QMAP.get(res.questionId) || { subject:res.subject||'Unknown', chapter:res.chapter||'Unknown', topic:res.topic||'Unknown', difficulty:res.difficulty||'Medium', type:res.type||'MCQ', origin:res.origin||'PYQ', statement:'This question is no longer in the active verified bank; stored result metadata is shown.', options:[], correctAnswer:res.correct??'', solution:'Verified answer stored with the original attempt.' };
        const qNo=displayQuestionNo(paper,r.questionResults.indexOf(res),subIdx);
        return '<div class="result-q '+res.status+'"><div class="rq-head"><div><span style="font-weight:700;margin-right:8">Q'+qNo+'.</span><span class="muted">'+esc(q.subject)+' • '+esc(q.chapter)+' • '+esc(q.topic)+'</span></div><div style="display:flex;gap:6;alignItems:center;flex-wrap:wrap">'+badge(q)+'<span class="pill '+(res.status==='correct'?'ok':res.status==='incorrect'?'bad':'neu')+'">'+(res.status==='correct'?'Correct (+'+res.marks+')':res.status==='incorrect'?'Incorrect ('+res.marks+')':'Unattempted (0)')+'</span></div></div>'+
          renderQuestionContent(q)+
          (q.options?'<div style="margin-bottom:10;font-size:13px">'+q.options.map(o=>{const cor=o.id===q.correctAnswer, sel=o.id===res.selected;return '<div style="padding:6px 8px;margin-bottom:4px;border-radius:6px;background:'+(cor?'#e9f7ee':sel?'#fdeaea':'#fafbfc')+';border:1px solid '+(cor?'#bfe2c9':sel?'#efcaca':'#eef1f4')+'"><strong>'+o.id+'.</strong> '+esc(o.text)+(cor?' <span style="margin-left:8px;color:#1a7a55;font-weight:700">(Correct)</span>':'')+(sel&&!cor?' <span style="margin-left:8px;color:#c0392b;font-weight:700">(Your answer)</span>':'')+(sel&&cor?' <span style="margin-left:8px;color:#1a7a55;font-weight:700">(Your answer)</span>':'')+'</div>';}).join('')+'</div>':'')+
          '<div class="rq-answers"><span><strong>Your answer:</strong> '+(res.selected??'<span class="muted">Not answered</span>')+'</span><span><strong>Correct answer:</strong> <span style="color:#1a7a55;font-weight:700">'+esc(q.correctAnswer)+'</span></span><span><strong>Time:</strong> '+res.timeSpentSec+'s</span>'+(res.status!=='correct'?'<span><strong>Mistake type:</strong> <span style="color:#a04a1a">'+esc(res.mistakeCategory)+'</span></span>':'')+'</div>'+
          solutionHtml(q)+'</div>';
      }).join(''))+'</div></div>');
    const sf=document.getElementById('subFilter'); if(sf) sf.addEventListener('change',e=>{resultFilter.subject=e.target.value;renderResult(attemptId);});
    const stf=document.getElementById('statusFilter'); if(stf) stf.addEventListener('change',e=>{resultFilter.status=e.target.value;renderResult(attemptId);});
  }
  const resultFilter={subject:'All',status:'all'};

  function renderHistory() {
    stopExamTimer();
    const attempts=getAttempts().filter(a=>a.submittedAt&&a.score);
    const papers=getPapers(); const p=getProfile();
    app.innerHTML=layout('app-shell',topbar('history')+
      '<div class="page"><h1 class="page-title">History & Performance</h1><p class="page-sub">All completed attempts are stored locally and used by the adaptive engine for the next paper.</p>'+
      '<div class="grid grid-3" style="margin-bottom:20">'+card('Total Tests',p.testsAttempted,'','')+card('Overall Accuracy',p.testsAttempted?p.overallAccuracy.toFixed(1)+'%':'—','',p.overallAccuracy>=90?'good':'warn')+card('Questions Attempted',p.totalQuestionsAttempted,'','')+'</div>'+
      '<div class="card" style="margin-bottom:20"><h3>Recent Score Trend</h3>'+(p.recentScores.length===0?'<div class="muted">No scores yet.</div>':'<div class="bar-chart">'+p.recentScores.slice(0,10).map(s=>{const pct=s.max?s.score/s.max*100:0;return '<div class="bar-row"><div class="bar-label">'+new Date(s.date).toLocaleDateString()+'</div><div class="bar-track"><div class="bar-fill" style="width:'+Math.max(pct,2)+'%;background:'+(pct>=70?'#2e9b5a':pct>=45?'#e09a2a':'#d9534f')+'"></div></div><div class="bar-val">'+s.score+'/'+s.max+'</div></div>';}).join('')+'</div>')+'</div>'+
      '<div class="card"><h3>All Attempts</h3>'+(attempts.length===0?'<div class="empty">No attempts yet.</div>':'<table><thead><tr><th>Date</th><th>Mode</th><th>Subjects</th><th>Score</th><th>Accuracy</th><th>Time</th><th></th></tr></thead><tbody>'+attempts.map(a=>{const pp=papers.find(x=>x.id===a.paperId);return '<tr><td>'+new Date(a.submittedAt).toLocaleString()+'</td><td>'+esc(pp?.mode||'-')+'</td><td>'+esc((pp?.config?.subjects || []).join(', ') || '-')
+'</td><td style="font-weight:600">'+a.score.totalScore+'/'+a.score.maxMarks+'</td><td style="color:'+(a.score.accuracy>=75?'#1a7a55':'#b86a00')+';font-weight:600">'+a.score.accuracy.toFixed(1)+'%</td><td>'+Math.round(a.score.totalTimeSec/60)+' min</td><td><a class="btn btn-secondary btn-sm" href="#/result/'+a.id+'">Analysis</a></td></tr>';}).join('')+'</tbody></table>')+'</div></div>');
  }

  const AI_REVIEWS = window.JEE_AI_REVIEWS || {};
  function getAIReview(qid) { return AI_REVIEWS[qid] || null; }
  const verifyState = { subject:'All', status:'Pending' };
  function reviewChecklist(r) { return Object.assign({ statementMatch:false, mathCorrect:false, unitsCorrect:false, optionsMatch:false, diagramPreserved:false, answerKeyCorrect:false, chapterTopicCorrect:false }, (r && r.checklist) || {}); }
  function checklistComplete(c) { return Object.values(c).every(Boolean); }
  function checkItem(id,label,checked){ return '<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #eef2f5"><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+' style="margin-top:3px"><span>'+esc(label)+'</span></label>'; }
  function renderVerify() {
    stopExamTimer(); refreshBank();
    const vs = verificationStats();
    const all = verificationQuestions().filter(q=>q.sourceInstitution==='NTA' && q.examYear===2026 && String(q.sourceDocumentTitle||'').includes('02 Apr 2026 Shift 1'));
    const list = all.filter(q=>(verifyState.subject==='All' || q.subject===verifyState.subject) && (verifyState.status==='All' || (verifyState.status==='Pending' && q.verification_status==='PENDING_MANUAL_REVIEW') || (verifyState.status==='Expert Review' && q.verification_status==='MANUAL_EXPERT_REVIEW') || (verifyState.status==='Verified' && q.verification_status==='VERIFIED_AND_READY') || (verifyState.status==='Rejected' && q.verification_status==='REJECTED'))).sort((a,b)=>a.sourceQuestionNumber-b.sourceQuestionNumber);
    const rows = list.map(q=>{ const st=q.verification_status; const cls=st==='VERIFIED_AND_READY'?'ok':st==='REJECTED'?'bad':'warn'; const r=q.verification_review; const ai=getAIReview(q.id); return '<tr><td><code>'+esc(q.id)+'</code></td><td>Q'+esc(q.sourceQuestionNumber)+'</td><td>'+esc(q.subject)+'</td><td><img src="'+esc(q.question_image_url||q.diagram_image_url||'')+'" alt="Q'+esc(q.sourceQuestionNumber)+'" style="width:120px;height:72px;object-fit:cover;border:1px solid #dbe3ea;border-radius:6px;background:#fff"></td><td><span class="pill '+cls+'">'+esc(st)+'</span>'+(ai?'<div class="muted" style="margin-top:4px">AI: '+esc(ai.status)+'</div>':'')+(r?.verifiedBy?'<div class="muted" style="margin-top:4px">by '+esc(r.verifiedBy)+'</div>':'')+'</td><td style="font-size:12px">'+esc(q.official_answer||q.correctAnswer||'—')+'<div class="muted">'+esc((q.source_reference||q.sourceUrlOrReference||'').slice(0,55))+'…</div></td><td><a href="'+esc(q.original_pdf_url)+'" target="_blank" rel="noopener">PDF</a>'+(q.original_page_number?'<div class="muted">p.'+esc(q.original_page_number)+'</div>':'')+'</td><td><a class="btn btn-secondary btn-sm" href="#/verify/'+encodeURIComponent(q.id)+'">Open</a></td></tr>'; }).join('');
    const done = vs.total>0 && vs.pending===0;
    app.innerHTML = layout('app-shell', topbar('verify')+
      '<div class="page"><h1 class="page-title">Question Verification</h1><p class="page-sub">Administrator review for original NTA question images. No question is auto-approved by OCR/AI. Only VERIFIED_AND_READY questions enter student exams.</p>'+
      (done?'<div class="notice" style="background:#ecf8f1;border-color:#bfe2c9"><strong>All questions reviewed.</strong><div style="margin-top:8px">Total questions: '+vs.total+'<br>Verified questions: '+vs.verified+'<br>Pending questions: '+vs.pending+'<br>Expert review: '+vs.expertReview+'<br>Rejected questions: '+vs.rejected+'</div></div>':'')+
      '<div class="grid grid-4" style="margin-bottom:20">'+card('Total Pending',vs.pending,'Awaiting admin review',vs.pending?'warn':'good')+card('Total Approved',vs.verified,'Eligible for exams',vs.verified?'good':'')+card('Expert Review',vs.expertReview,'Needs subject expert',vs.expertReview?'warn':'')+card('Total Remaining',vs.remaining,'Pending + expert review',vs.remaining?'warn':'good')+'</div>'+
      '<div class="card" style="margin-bottom:16"><div style="display:flex;justify-content:space-between;gap:12;align-items:end;flex-wrap:wrap"><div><div class="section-title" style="margin-top:0"><span class="bar"></span>Subject Filter</div><div class="chips">'+['All','Physics','Chemistry','Mathematics'].map(s=>'<button class="chip '+(verifyState.subject===s?'active':'')+'" data-vsub="'+s+'">'+s+'</button>').join('')+'</div><div class="section-title"><span class="bar"></span>Status Filter</div><div class="chips">'+['Pending','Expert Review','Verified','Rejected','All'].map(s=>'<button class="chip '+(verifyState.status===s?'active green':'')+'" data-vstatus="'+s+'">'+s+'</button>').join('')+'</div></div><div class="muted">Showing '+list.length+' of '+all.length+' NTA Shift-1 questions. Existing verified questions are preserved.</div></div></div>'+
      '<div class="card"><h3>Questions</h3><div style="overflow:auto"><table><thead><tr><th>Question ID</th><th>No.</th><th>Subject</th><th>Original question image</th><th>Verification status</th><th>Official answer key</th><th>Original PDF</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div></div></div>');
    app.querySelectorAll('[data-vsub]').forEach(el=>el.addEventListener('click',()=>{ verifyState.subject=el.dataset.vsub; renderVerify(); }));
    app.querySelectorAll('[data-vstatus]').forEach(el=>el.addEventListener('click',()=>{ verifyState.status=el.dataset.vstatus; renderVerify(); }));
  }

  function renderVerifyQuestion(qid) {
    stopExamTimer(); refreshBank();
    const base = baseQuestionById(qid) || ALL_QUESTIONS.find(x=>x.id===qid);
    if (!base) { app.innerHTML=layout('app-shell',topbar('verify')+'<div class="page"><div class="empty">Question not found. <a href="#/verify">Back</a></div></div>'); return; }
    const q = mergedQuestion(base);
    const r = getReview(q.id) || {};
    const ai = getAIReview(q.id);
    const checklist = reviewChecklist(r);
    const isNumerical = q.type === 'NUMERICAL';
    if (isNumerical) { checklist.optionsMatch = true; checklist.diagramPreserved = checklist.diagramPreserved || !(q.diagram_image_url || q.question_image_url); }
    const vs = verificationStats();
    const opts = q.type==='MCQ' ? (Array.isArray(q.options)&&q.options.length?q.options:[{id:'A',text:''},{id:'B',text:''},{id:'C',text:''},{id:'D',text:''}]) : [];
    const hist = (getVerificationState().history||[]).filter(h=>h.questionId===q.id).slice(0,8);
    const baseLocked = base.verification_status === 'VERIFIED_AND_READY' && base.verifiedAnswerStatus === 'verified';
    app.innerHTML = layout('app-shell', topbar('verify')+
      '<div class="page"><div style="display:flex;justify-content:space-between;gap:12;align-items:flex-start;flex-wrap:wrap"><div><h1 class="page-title">Verify Question '+esc(q.sourceQuestionNumber)+'</h1><p class="page-sub">'+esc(q.id)+' • '+esc(q.subject)+' • '+esc(q.chapter)+' / '+esc(q.topic)+'</p></div><div style="display:flex;gap:8"><a class="btn btn-secondary" href="#/verify">Back to list</a><a class="btn btn-secondary" href="'+esc(q.original_pdf_url)+'" target="_blank" rel="noopener">Open original PDF</a></div></div>'+
      '<div class="notice '+(q.verification_status==='VERIFIED_AND_READY'?'':'warn')+'"><strong>Status:</strong> '+esc(q.verification_status)+' · Official answer (final key): <strong>'+esc(q.official_answer||q.correctAnswer||'—')+'</strong> · <span style="word-break:break-word">'+esc(q.source_reference||q.sourceUrlOrReference||'')+'</span></div>'+
      '<div class="notice warn"><strong>Deterministic assist (not official NTA certification):</strong> OCR/answer-key matching can help compare the original image and official key. No LLM used; no missing content invented. If image/math/answer is unclear or conflicting, use <strong>Send for Expert Review</strong>.</div>'+
      '<div class="grid grid-2" style="align-items:start">'+
        '<div class="card"><div class="section-title"><span class="bar"></span>Left: Original Source</div><div class="q-figure" style="margin-top:0"><img id="verifyImg" src="'+esc(q.question_image_url||q.diagram_image_url||'')+'" alt="Original question" style="max-height:70vh;object-fit:contain;cursor:zoom-in"><figcaption class="muted" style="margin-top:8px">Original cropped question image. Click to open full size. Page '+esc(q.original_page_number||'—')+'.</figcaption></div><div style="display:flex;gap:8;flex-wrap:wrap"><a class="btn btn-secondary btn-sm" href="'+esc(q.question_image_url||q.diagram_image_url||'')+'" target="_blank" rel="noopener">Full-size image</a><a class="btn btn-secondary btn-sm" href="'+esc(q.original_pdf_url)+'" target="_blank" rel="noopener">Open original PDF</a></div><div class="notice" style="margin-top:14px"><strong>Original PDF reference:</strong><div style="font-size:12px;word-break:break-word">'+esc(q.original_pdf_url)+'</div><div class="muted" style="margin-top:6px">Question no: '+esc(q.original_question_number)+' · Page: '+esc(q.original_page_number||'—')+'</div></div><div style="margin-top:14px"><div class="section-title" style="margin-top:0"><span class="bar"></span>Original PDF Page (PDF.js)</div><canvas id="pdfCanvas" style="width:100%;border:1px solid #dbe3ea;border-radius:8px;background:#fff"></canvas><div class="muted" id="pdfStatus" style="margin-top:6px">Loading PDF page…</div></div></div>'+
        '<div class="card"><div class="section-title"><span class="bar"></span>Right: Admin Transcription / Review</div>'+
          (ai?(
            '<div class="notice" style="background:#f7f9fc"><strong>Deterministic extraction/verification assist (no LLM)</strong> <span class="pill '+(ai.status==='AI_VERIFIED'?'ok':ai.status==='AI_VERIFIED_NEEDS_SPOT_CHECK'?'warn':'bad')+'">'+esc(ai.status)+'</span>'+
            '<div class="muted" style="margin-top:6px">Confidence: '+esc(ai.confidence||'unknown')+'. Not official NTA certification.</div>'+
            '<div style="margin-top:10px"><strong>Official answer (NTA key):</strong> '+esc(ai.officialAnswer||q.official_answer||q.correctAnswer||'—')+'</div>'+
            '<div><strong>Independently calculated answer:</strong> '+esc(ai.independentlyCalculatedAnswer||'Not available')+'</div>'+
            '<div><strong>Answer comparison:</strong> '+esc(ai.answerComparison||'—')+'</div>'+
            (ai.issues&&ai.issues.length?'<div style="margin-top:8px"><strong>Identified issues / uncertainty:</strong><ul style="margin:6px 0 0 18px">'+ai.issues.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+
            '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">AI-extracted question (side-by-side assist; verify against image)</summary><div style="margin-top:8px;white-space:pre-wrap;font-size:13px">'+esc(ai.extractedQuestion||'[No safe transcription available — use original image]')+'</div>'+(ai.extractedOptions&&ai.extractedOptions.length?'<div style="margin-top:8px"><strong>Extraction status:</strong> '+esc(ai.extractionStatus||'—')+' · <strong>Answer-key status:</strong> '+esc(ai.answerKeyStatus||'—')+'</div>'+(ai.rawOcrText?'<details style="margin-top:8px"><summary style="cursor:pointer">Raw OCR text (deterministic)</summary><pre style="white-space:pre-wrap;font-size:12px;margin-top:6px">'+esc(ai.rawOcrText)+'</pre></details>':'')+'<div style="margin-top:8px"><strong>Extracted options:</strong><ul style="margin:6px 0 0 18px">'+ai.extractedOptions.map(o=>'<li>'+esc((o.id?o.id+'. ':'')+(o.text||o))+'</li>').join('')+'</ul></div>':'')+(ai.extractedMath&&ai.extractedMath.length?'<div style="margin-top:8px"><strong>Math/values:</strong> '+esc(ai.extractedMath.join(' | '))+'</div>':'')+'<div style="margin-top:8px"><strong>Diagram notes:</strong> '+esc(ai.diagramNotes||'—')+'</div></details>'+
            (ai.explanation?'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">Simple explanation ('+esc(ai.explanation.label||'AI-generated explanation')+')</summary><div style="margin-top:8px;font-size:13px;line-height:1.6"><div><strong>Correct answer:</strong> '+esc(ai.explanation.correctAnswer||'—')+'</div><div style="margin-top:6px"><strong>Step-by-step:</strong><ul style="margin:6px 0 0 18px">'+(ai.explanation.steps||[]).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div><div style="margin-top:6px"><strong>Concept/formula:</strong> '+esc(ai.explanation.concept||'—')+'</div><div style="margin-top:6px"><strong>Why other options are incorrect:</strong> '+esc(ai.explanation.whyOthersIncorrect||'—')+'</div><div style="margin-top:6px"><strong>Common mistakes:</strong> '+esc(ai.explanation.commonMistakes||'—')+'</div><div style="margin-top:6px"><strong>Shortest method:</strong> '+esc(ai.explanation.shortestMethod||'—')+'</div></div></details>':'')+
            '<div style="display:flex;gap:8;flex-wrap:wrap;margin-top:10px"><button class="btn btn-secondary btn-sm" id="loadAiBtn">Load extracted draft into fields</button><button class="btn btn-secondary btn-sm" id="expertBtn" '+(baseLocked?'disabled':'')+'>Send for Expert Review</button></div>'+
            '</div>'
          ):'<div class="notice warn"><strong>No AI review record found.</strong> Use original image + official key and send for expert review if unsure.</div>')+
          '<label class="field"><span>Administrator name (required for approve/reject)</span><input id="adminName" value="'+esc(getVerificationState().adminName||'')+'" placeholder="Your name"></label>'+
          '<label class="field"><span>Question statement transcription</span><textarea id="vStatement" rows="6" style="width:100%">'+esc(q.question_text && q.question_text !== q.statement ? q.question_text : (q.statement||''))+'</textarea></label>'+
          (q.type==='MCQ'?'<div class="field"><span>Answer options</span>'+opts.map(o=>'<div style="display:flex;gap:8;align-items:center;margin-bottom:8px"><label style="width:54px"><input type="radio" name="vCorrect" value="'+esc(o.id)+'" '+(String(q.correctAnswer)===String(o.id)?'checked':'')+'> '+esc(o.id)+'</label><input data-opt="'+esc(o.id)+'" value="'+esc(o.text||'')+'" placeholder="Option '+esc(o.id)+' text" style="flex:1"></div>').join('')+'<div class="muted">Selected correct option must match the official answer key.</div></div>':'<label class="field"><span>Correct numerical answer</span><input id="vCorrectNum" value="'+esc(q.correctAnswer||'')+'"></label>')+
          '<label class="field"><span>Mathematical expressions (LaTeX)</span><textarea id="vLatex" rows="4" style="width:100%">'+esc(q.latex_content||'')+'</textarea></label>'+
          '<label class="field"><span>Diagram/image reference (original preserved)</span><input id="vDiagram" value="'+esc(q.diagram_image_url||q.question_image_url||'')+'"></label>'+
          '<div class="grid grid-2"><label class="field"><span>Chapter</span><input id="vChapter" value="'+esc(q.chapter||'')+'"></label><label class="field"><span>Topic</span><input id="vTopic" value="'+esc(q.topic||'')+'"></label></div>'+
          '<label class="field"><span>Official answer (final key)</span><input id="vOfficial" value="'+esc(q.official_answer||q.correctAnswer||'')+'"></label>'+
          '<label class="field"><span>Solution / verification note</span><textarea id="vSolution" rows="4" style="width:100%">'+esc(typeof q.solution==='string'?q.solution:JSON.stringify(q.solution||''))+'</textarea></label>'+
          '<div class="section-title" style="margin-top:10px"><span class="bar"></span>Verification Checklist</div><div class="checklist">'+
            checkItem('cStatement','Question statement matches original PDF.',checklist.statementMatch)+checkItem('cMath','All mathematical expressions are correct.',checklist.mathCorrect)+checkItem('cUnits','All numerical values and units are correct.',checklist.unitsCorrect)+checkItem('cOptions','All answer options match.',checklist.optionsMatch)+checkItem('cDiagram','Diagram and image are preserved correctly.',checklist.diagramPreserved)+checkItem('cAnswer','Official answer-key reference is correct.',checklist.answerKeyCorrect)+checkItem('cChapter','Chapter and topic classification is correct.',checklist.chapterTopicCorrect)+
          '</div>'+
          '<label class="field" style="margin-top:12px"><span>Rejection reason (required for Reject)</span><textarea id="vRejectReason" rows="3" style="width:100%" placeholder="Why is this question rejected?">'+esc(r.rejectionReason||'')+'</textarea></label>'+
          '<div class="notice"><strong>Rules:</strong> No auto-approval. Original image/PDF/source references are preserved. Existing 52 verified questions are never overwritten by this workflow.'+(baseLocked?'<br><strong>This question is already in the base verified bank (locked).</strong>':'')+'</div>'+
          '<div style="display:flex;gap:8;flex-wrap:wrap"><button class="btn btn-green" id="approveBtn" '+(baseLocked?'disabled':'')+'>Approve</button><button class="btn btn-primary" id="editApproveBtn" '+(baseLocked?'disabled':'')+'>Edit & Approve</button><button class="btn btn-danger" id="rejectBtn" '+(baseLocked?'disabled':'')+'>Reject</button></div>'+
          '<div class="muted" style="margin-top:10px">Remaining pending: <span id="remainingCount">'+vs.remaining+'</span></div>'+
        '</div></div>'+
      '<div class="card" style="margin-top:20"><h3>Verification History</h3>'+(hist.length?'<table><thead><tr><th>Time</th><th>Action</th><th>Admin</th><th>Details</th></tr></thead><tbody>'+hist.map(h=>'<tr><td>'+esc(new Date(h.at).toLocaleString())+'</td><td>'+esc(h.action)+'</td><td>'+esc(h.admin||'—')+'</td><td>'+esc(h.details||'')+(h.rejectionReason?'<div class="muted">Reason: '+esc(h.rejectionReason)+'</div>':'')+'</td></tr>').join('')+'</tbody></table>':'<div class="muted">No verification actions yet for this question.</div>')+'</div>'+
      '</div>');
    document.getElementById('verifyImg').addEventListener('click',e=>window.open(e.target.src,'_blank'));
    (async function renderPdfPage(){
      const status=document.getElementById('pdfStatus'); const canvas=document.getElementById('pdfCanvas');
      try {
        if (!window['pdfjsLib']) { status.textContent='PDF.js not loaded; use Open original PDF link.'; return; }
        window['pdfjsLib'].GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const loadingTask = window['pdfjsLib'].getDocument(q.original_pdf_url);
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(Number(q.original_page_number||1));
        const viewport = page.getViewport({scale:1.2});
        const ctx = canvas.getContext('2d');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({canvasContext:ctx, viewport}).promise;
        status.textContent = 'Rendered original PDF page '+(q.original_page_number||1)+' via PDF.js.';
      } catch (e) {
        status.textContent = 'Could not render PDF page in-browser (CORS/network). Use Open original PDF link. ' + (e && e.message ? e.message : '');
      }
    })();
    function gid(id){ return document.getElementById(id); }
    function collectChecklist(){ return {statementMatch:gid('cStatement').checked,mathCorrect:gid('cMath').checked,unitsCorrect:gid('cUnits').checked,optionsMatch:gid('cOptions').checked,diagramPreserved:gid('cDiagram').checked,answerKeyCorrect:gid('cAnswer').checked,chapterTopicCorrect:gid('cChapter').checked}; }
    function collectPayload(){
      const admin = gid('adminName').value.trim();
      const correct = q.type==='MCQ' ? (app.querySelector('input[name="vCorrect"]:checked')?.value || '') : gid('vCorrectNum').value.trim();
      const options = q.type==='MCQ' ? opts.map(o=>({id:o.id, text:(app.querySelector('[data-opt="'+o.id+'"]')?.value||'').trim()})) : undefined;
      return { admin, overrides:{ question_text:gid('vStatement').value.trim(), statement:gid('vStatement').value.trim()||q.statement, options, correctAnswer:correct||q.correctAnswer, latex_content:gid('vLatex').value.trim(), diagram_image_url:q.diagram_image_url||q.question_image_url||gid('vDiagram').value.trim(), chapter:gid('vChapter').value.trim()||q.chapter, topic:gid('vTopic').value.trim()||q.topic, official_answer:gid('vOfficial').value.trim()||correct||q.official_answer, solution:gid('vSolution').value.trim()||q.solution, extraction_method:'ADMIN_REVIEWED_ORIGINAL_IMAGE' }, checklist:collectChecklist(), rejectionReason:gid('vRejectReason').value.trim() };
    }
    function saveReview(status, action) {
      const payload = collectPayload();
      if (!payload.admin) { alert('Administrator name is required.'); return; }
      if (status === 'REJECTED' && !payload.rejectionReason) { alert('Rejection reason is required.'); return; }
      if (status === 'VERIFIED_AND_READY') {
        if (!checklistComplete(payload.checklist)) { alert('Complete all checklist items before approving.'); return; }
        if (!payload.overrides.statement) { alert('Question statement/transcription is required.'); return; }
        if (!payload.overrides.correctAnswer) { alert('Correct answer is required.'); return; }
        if (q.type==='MCQ' && (!Array.isArray(payload.overrides.options) || payload.overrides.options.some(o=>!o.text))) { alert('All MCQ options are required.'); return; }
        if (String(payload.overrides.correctAnswer) !== String(payload.overrides.official_answer)) { if(!confirm('Selected correct answer differs from official answer field. Continue only if you intentionally corrected transcription metadata.')) return; }
      }
      if (status === 'MANUAL_EXPERT_REVIEW') {
        if (!payload.rejectionReason && !confirm('No expert-review note provided. Continue?')) return;
      }
      const state = getVerificationState(); state.adminName = payload.admin; const prev = state.reviews[q.id] || {}; const now = new Date().toISOString();
      if (baseLocked && status !== 'VERIFIED_AND_READY') { alert('This question is already in the base verified bank. Status changes are blocked to prevent accidental overwrite.'); return; }
      if (prev.status === status && status === 'VERIFIED_AND_READY' && JSON.stringify(prev.overrides||{}) === JSON.stringify(payload.overrides||{}) && JSON.stringify(prev.checklist||{}) === JSON.stringify(payload.checklist||{})) {
        alert('Already approved with the same verification data. No duplicate approval recorded.');
        return;
      }
      state.reviews[q.id] = { status, overrides: payload.overrides, checklist: payload.checklist, rejectionReason: payload.rejectionReason || '', verifiedBy: payload.admin, verifiedAt: now, createdAt: prev.createdAt || now, updatedAt: now, action, aiStatus: ai?.status || '', aiConfidence: ai?.confidence || '' };
      state.history.unshift({ at: now, questionId:q.id, questionNumber:q.sourceQuestionNumber, action, admin:payload.admin, details: action + ' -> ' + status, rejectionReason: payload.rejectionReason || '', aiStatus: ai?.status || '' });
      state.history = state.history.slice(0, 500);
      saveVerificationState(state); refreshBank(); renderVerifyQuestion(q.id);
    }
    const loadAi = gid('loadAiBtn');
    if (loadAi && ai) loadAi.addEventListener('click',()=>{
      if (ai.extractedQuestion) gid('vStatement').value = ai.extractedQuestion;
      if (Array.isArray(ai.extractedOptions) && q.type==='MCQ') {
        ai.extractedOptions.forEach(o=>{ const inp=app.querySelector('[data-opt="'+o.id+'"]'); if(inp && o.text) inp.value=o.text; });
      }
      if (ai.officialAnswer) gid('vOfficial').value = ai.officialAnswer;
      alert('Extracted draft loaded where safe. Still verify against the original image before approving.');
    });
    const expertBtn = gid('expertBtn');
    if (expertBtn) expertBtn.addEventListener('click',()=>saveReview('MANUAL_EXPERT_REVIEW','SEND_FOR_EXPERT_REVIEW'));
    gid('approveBtn').addEventListener('click',()=>saveReview('VERIFIED_AND_READY','APPROVE'));
    gid('editApproveBtn').addEventListener('click',()=>saveReview('VERIFIED_AND_READY','EDIT_AND_APPROVE'));
    gid('rejectBtn').addEventListener('click',()=>saveReview('REJECTED','REJECT'));
  }

  function renderDedup() {
    stopExamTimer(); refreshBank();
    const r = buildDedupReport();
    const sourceRows = r.sources.map(s=>'<tr><td style="font-size:12px">'+esc(s.source)+'</td><td>'+s.totalDocumentsDiscovered+'</td><td>'+s.totalDocumentsProcessed+'</td><td>'+s.totalQuestionsExtracted+'</td><td style="font-weight:700">'+s.totalUniqueQuestionsExtracted+'</td><td>'+s.exactDuplicateQuestions+'</td><td>'+s.potentiallySimilarQuestions+'</td><td>'+s.verifiedUniqueQuestions+'</td><td>'+s.unverifiedQuestions+'</td><td>'+s.rejectedQuestions+'</td><td>'+s.successfullySavedUniqueQuestions+'</td><td>'+s.newlyAddedUniqueQuestionsToExistingDb+'</td><td>'+s.cumulativeGlobalUniqueQuestionCount+'</td></tr>').join('');
    const chapterRows = r.chapterWiseUnique.map(c=>'<tr><td>'+esc(c.subject)+'</td><td>'+esc(c.chapter)+'</td><td>'+c.count+'</td></tr>').join('');
    const pairRows = r.duplicatePairs.length ? r.duplicatePairs.slice(0,200).map(p=>'<tr><td>'+esc(p.type)+'</td><td>'+p.similarity+'</td><td>'+esc(p.a.id)+'</td><td>Q'+esc(p.a.q)+'</td><td>'+esc(p.a.subject)+'</td><td>'+esc(p.b.id)+'</td><td>Q'+esc(p.b.q)+'</td><td>'+esc(p.b.subject)+'</td></tr>').join('') : '<tr><td colspan="8" class="muted">No exact/format/similar duplicate pairs detected.</td></tr>';
    app.innerHTML = layout('app-shell', topbar('dedup')+
      '<div class="page"><h1 class="page-title">Unique Question Tracking & Deduplication</h1><p class="page-sub">Primary metric: authenticated, verified, unique questions available for student practice (not raw PDFs/questions extracted). Dedup is deterministic and non-destructive; source provenance is preserved.</p>'+
      '<div class="notice"><strong>Classification rules:</strong> EXACT_DUPLICATE = same question copy; SAME_QUESTION_DIFFERENT_FORMAT = same question with formatting/OCR differences; POTENTIALLY_SIMILAR = flagged for review only (not auto-deleted); RELATED/unique different-condition questions remain in bank.</div>'+
      '<div class="grid grid-4" style="margin-bottom:20">'+
        card('Extracted Questions',r.totalQuestionsExtracted,'Raw extracted count','')+
        card('Unique Questions',r.totalUniqueQuestionsExtracted,'Global deduped count','good')+
        card('Verified Unique',r.verifiedUniqueQuestions,'Ready for practice/scoring','good')+
        card('Cumulative Global Unique',r.cumulativeGlobalUniqueQuestionCount,'Across all sources','')+
      '</div>'+
      '<div class="grid grid-4" style="margin-bottom:20">'+
        card('Exact Duplicates',r.exactDuplicateQuestions,'Not counted in unique total','warn')+
        card('Format Duplicates',r.sameQuestionDifferentFormat,'Pairs flagged','warn')+
        card('Similar Pending Review',r.potentiallySimilarQuestionsPendingReview,'Flagged, not auto-deleted','warn')+
        card('Saved Unique',r.successfullySavedUniqueQuestions,'Rejected excluded','')+
      '</div>'+
      '<div class="card" style="margin-bottom:20"><h3>Source-wise Report</h3><div style="overflow:auto"><table><thead><tr><th>Source</th><th>Docs discovered</th><th>Docs processed</th><th>Extracted</th><th>Unique</th><th>Exact duplicates</th><th>Similar pending</th><th>Verified unique</th><th>Unverified</th><th>Rejected</th><th>Saved unique</th><th>Newly added unique</th><th>Cumulative global unique</th></tr></thead><tbody>'+sourceRows+'</tbody></table></div></div>'+
      '<div class="grid grid-2" style="margin-bottom:20"><div class="card"><h3>Subject-wise Unique Questions</h3><table><thead><tr><th>Subject</th><th>Unique</th><th>Verified unique</th></tr></thead><tbody>'+['Physics','Chemistry','Mathematics'].map(s=>'<tr><td>'+s+'</td><td style="font-weight:700">'+(r.subjectWiseUnique[s]||0)+'</td><td>'+(r.verifiedSubjectWiseUnique[s]||0)+'</td></tr>').join('')+'<tr><td><strong>Total</strong></td><td style="font-weight:700">'+r.totalUniqueQuestionsExtracted+'</td><td style="font-weight:700">'+r.verifiedUniqueQuestions+'</td></tr></tbody></table></div>'+
      '<div class="card"><h3>Chapter-wise Unique Counts</h3><div style="max-height:320px;overflow:auto"><table><thead><tr><th>Subject</th><th>Chapter</th><th>Unique</th></tr></thead><tbody>'+ (chapterRows||'<tr><td colspan="3" class="muted">No data</td></tr>') +'</tbody></table></div></div></div>'+
      '<div class="card" style="margin-bottom:20"><h3>Duplicate / Similar Review (non-destructive)</h3><div style="overflow:auto"><table><thead><tr><th>Classification</th><th>Similarity</th><th>Question A</th><th>A Q#</th><th>A Subject</th><th>Question B</th><th>B Q#</th><th>B Subject</th></tr></thead><tbody>'+pairRows+'</tbody></table></div></div>'+
      '<div class="card"><h3>Required Final Extraction Report (current source)</h3><table><tbody>'+
      row('1. Total questions extracted', r.totalQuestionsExtracted)+
      row('2. Total unique questions found', r.totalUniqueQuestionsExtracted)+
      row('3. Exact duplicates', r.exactDuplicateQuestions)+
      row('4. Similar questions pending review', r.potentiallySimilarQuestionsPendingReview)+
      row('5. Verified unique questions', r.verifiedUniqueQuestions)+
      row('6. Newly added unique questions to existing database', r.newlyAddedUniqueQuestionsToExistingDb)+
      row('7. Cumulative global unique question count', r.cumulativeGlobalUniqueQuestionCount)+
      '</tbody></table><div class="muted" style="margin-top:10px">Recalculate after every ingestion phase. Unverified/rejected questions are excluded from verified unique count; rejected excluded from saved unique count.</div></div>'+
      '</div>');
    function row(k,v){ return '<tr><td>'+esc(k)+'</td><td style="font-weight:700">'+esc(v)+'</td></tr>'; }
  }

  function router() {
    const h = location.hash.replace(/^#\/?/,'');
    if (h.startsWith('exam/')) renderExam(h.split('/')[1]);
    else if (h.startsWith('result/')) renderResult(h.split('/')[1]);
    else if (h.startsWith('verify/')) renderVerifyQuestion(decodeURIComponent(h.slice('verify/'.length)));
    else if (h==='configure') renderConfigure();
    else if (h==='history') renderHistory();
    else if (h==='verify') renderVerify();
    else if (h==='dedup') renderDedup();
    else renderDashboard();
  }
  window.addEventListener('hashchange', router);
  window.addEventListener('beforeunload', e => { if (examState && !examState.attempt.submittedAt) { e.preventDefault(); e.returnValue=''; } });
  router();
})();
