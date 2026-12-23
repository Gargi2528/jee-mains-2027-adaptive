(function () {
  'use strict';

  const ALL_QUESTIONS = (window.JEE_QUESTIONS || []).concat(window.JEE_PYQ_QUESTIONS || [], window.JEE_CHEM_PYQ_QUESTIONS || [], window.JEE_MATH_PYQ_QUESTIONS || []);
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
    { value: 'pyq', label: 'PYQ Practice', desc: 'Chapter-wise official JEE Main PYQs with verified answer key.' },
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
  let verificationCache = null;
  function getVerificationState() {
    if (!verificationCache) verificationCache = normalizeVerificationState(read(VERIFICATION_KEY, defaultVerificationState()));
    return verificationCache;
  }
  function saveVerificationState(v) { verificationCache = normalizeVerificationState(v); write(VERIFICATION_KEY, verificationCache); }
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
  function mcqAnswerParts(v) {
    if (Array.isArray(v)) return v.map(x => String(x).trim().toUpperCase()).filter(Boolean).sort();
    return String(v == null ? '' : v).split(',').map(x => String(x).trim().toUpperCase()).filter(Boolean).sort();
  }
  function mcqCanonicalAnswer(v) { return mcqAnswerParts(v).join(', '); }
  function correctMcqParts(q) {
    if (Array.isArray(q.correctAnswers) && q.correctAnswers.length) {
      return q.correctAnswers.map(x => String(x).trim().toUpperCase()).filter(Boolean).sort();
    }
    return mcqAnswerParts(q.correctAnswer || q.official_answer || '');
  }
  function isMultiAnswer(q) { return q && q.type === 'MCQ' && correctMcqParts(q).length > 1; }
  function isCorrect(q, a) {
    if (a === null || String(a).trim() === '') return false;
    if (q.type === 'MCQ') return mcqCanonicalAnswer(a) === correctMcqParts(q).join(', ');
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
    function addClassification(a, b, type, similarity) {
      const k1 = a.id+'__'+b.id, k2 = b.id+'__'+a.id;
      if (seenPairs.has(k1) || seenPairs.has(k2)) return;
      seenPairs.add(k1);
      classifications.push({a, b, classification:type, similarity, hashA:a._contentHash, hashB:b._contentHash});
    }
    for (const arr of byHash.values()) {
      if (arr.length < 2) continue;
      for (let i=0;i<arr.length;i++) for (let j=i+1;j<arr.length;j++) addClassification(arr[i], arr[j], 'EXACT_DUPLICATE', 1);
    }
    // Same source identity (institution + document + year + question number) is always an exact duplicate pair
    const bySourceKey = new Map();
    for (const q of all) {
      const key = [q.sourceInstitution||'', q.sourceDocumentTitle||'', q.examYear||'', q.sourceQuestionNumber||''].join('||');
      const arr = bySourceKey.get(key) || []; arr.push(q); bySourceKey.set(key, arr);
    }
    for (const arr of bySourceKey.values()) {
      if (arr.length < 2) continue;
      for (let i=0;i<arr.length;i++) for (let j=i+1;j<arr.length;j++) addClassification(arr[i], arr[j], 'EXACT_DUPLICATE', 1);
    }
    // Format/similar comparisons only among transcribed (non-placeholder) questions.
    // Image-only placeholder questions are uniquely keyed per source question and must not be clustered by similarity.
    const textQs = all.filter(q => !isPlaceholderQuestion(q));
    for (let i=0;i<textQs.length;i++) {
      for (let j=i+1;j<textQs.length;j++) {
        const c = classifyPair(textQs[i], textQs[j]);
        if (c) addClassification(textQs[i], textQs[j], c.type, c.similarity);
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
  function resultOptionsHtml(q, selected) {
    if (!Array.isArray(q.options) || q.options.length===0) return '';
    const correctParts = new Set(correctMcqParts(q));
    const selectedParts = new Set(mcqAnswerParts(selected));
    const imageOptions = q.optionsInImage || q.options.every(o => !String(o.text||'').trim());
    if (imageOptions) {
      return '<div class="res-image-options">'+q.options.map(o=>{
        const cor=correctParts.has(o.id), sel=selectedParts.has(o.id);
        const cls = cor ? 'correct' : sel ? 'wrong' : '';
        return '<span class="res-image-option '+cls+'"><strong>'+esc(o.id)+'</strong>'+(cor?' <span>✓ Correct</span>':'')+(sel?' <span class="tag">Your answer</span>':'')+'</span>';
      }).join('')+'</div>';
    }
    return '<div style="margin-bottom:10px;font-size:13px">'+q.options.map(o=>{
      const cor=correctParts.has(o.id), sel=selectedParts.has(o.id);
      return '<div style="padding:6px 8px;margin-bottom:4px;border-radius:6px;background:'+(cor?'#e9f7ee':sel?'#fdeaea':'#fafbfc')+';border:1px solid '+(cor?'#bfe2c9':sel?'#efcaca':'#eef1f4')+'"><strong>'+o.id+'.</strong> '+esc(o.text)+(cor?' <span style="margin-left:8px;color:#1a7a55;font-weight:700">(Correct)</span>':'')+(sel?' <span style="margin-left:8px;color:'+(cor?'#1a7a55':'#c0392b')+';font-weight:700">(Your answer)</span>':'')+'</div>';
    }).join('')+'</div>';
  }
  function renderQuestionContent(q) {
    const img = q.question_image_url || q.diagram_image_url || '';
    const text = (q.question_text || q.statement || '').trim();
    const latex = q.latex_content ? '<div class="q-latex">'+esc(q.latex_content)+'</div>' : '';
    let image = '';
    if (img) {
      const isPyqImage = !!q.pyqId;
      let cap = '';
      if (isPyqImage) {
        cap = 'Original question image (click to zoom).' + (q.examMeta ? ' '+esc(q.examMeta)+'.' : '') + (q.pyqId ? ' '+esc(q.pyqId)+'.' : '');
      } else {
        cap = 'Original NTA question image (click to zoom). ' + (q.original_page_number ? 'Page '+esc(q.original_page_number)+'. ' : '') + (q.original_pdf_url ? '<a href="'+esc(q.original_pdf_url)+'" target="_blank" rel="noopener">Original PDF</a>' : '');
      }
      image = '<figure class="q-figure"><img src="'+esc(img)+'" alt="Original question '+esc(q.pyqId||q.original_question_number||q.sourceQuestionNumber||'')+'" loading="lazy" onclick="window.open(this.src,\'_blank\')" style="cursor:zoom-in"><figcaption class="muted" style="margin-top:8px">'+cap+'</figcaption></figure>';
    }
    const showText = text && !/^\[Original (?:NTA )?question image preserved\]/i.test(text);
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
      '<nav><a href="#/" class="'+(active==='home'?'active':'')+'">Dashboard</a><a href="#/configure" class="'+(active==='configure'?'active':'')+'">New Test</a><a href="#/problems" class="'+(active==='problems'?'active':'')+'">Whole Problems</a><a href="#/history" class="'+(active==='history'?'active':'')+'">History</a><a href="#/dedup" class="'+(active==='dedup'?'active':'')+'">Unique Questions</a></nav></header>';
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
      '<div class="notice '+(QS.length?'':'warn')+'"><strong>Authenticated question bank:</strong> '+(QS.length ? QS.length+' verified questions are loaded from traceable source documents.' : 'No authenticated questions are loaded. Tests are unavailable until verified question papers are added.')+(pendingBankCount() ? ' '+pendingBankCount()+' item(s) pending/rejected and blocked from exams/scoring until verified.' : '')+'</div>'+
      '<div class="grid grid-4" style="margin-bottom:20">'+
        card('Verified Questions', vs.verified, 'Eligible for exams', vs.verified===vs.total?'good':'warn')+
        card('Pending Review', vs.pending, 'Blocked from exams', vs.pending?'warn':'good')+
        card('Rejected', vs.rejected, 'Blocked from exams', vs.rejected?'bad':'')+
        card('Total Source Questions', vs.total, 'All loaded sources', '')+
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
  function needsChapters(mode) { return ['chapter-wise','topic-wise','mixed','pyq'].includes(mode); }
  function configureSubtitle(mode) {
    if (mode === 'full-mock') return 'All three subjects, all chapters and the full JEE pattern are included automatically.';
    if (mode === 'pyq') return 'Chapter-wise PYQ Practice: choose a subject and one or more chapters; only official JEE Main PYQs from the verified bank are included.';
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
    const subjectQs = QS.filter(q=>eff[0]&&q.subject===eff[0] && (cfg.mode!=='pyq'||q.origin==='PYQ'));
    const chapterCounts = {};
    for (const q of subjectQs) chapterCounts[q.chapter] = (chapterCounts[q.chapter]||0)+1;
    const chapters = Object.keys(chapterCounts).sort((a,b)=>a.localeCompare(b));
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
      (needChapters?'<div class="section-title" style="margin-top:20"><span class="bar"></span>Chapters ('+esc(eff[0]||'')+')</div><div class="chips">'+chapters.map(c=>'<div class="chip '+(cfg.chapters.includes(c)?'active green':'')+'" data-chapter="'+esc(c)+'">'+esc(c)+' <span class="muted" style="font-weight:500">('+chapterCounts[c]+')</span></div>').join('')+'</div>':'')+'</div>'+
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
  function toggleMultiAnswer(qid, optionId) {
    const st=examState; if (!st) return;
    const a=JSON.parse(JSON.stringify(st.attempt));
    const r=a.responses[qid]; if (!r) return;
    const marked = r.status==='marked'||r.status==='answered_marked';
    const parts = mcqAnswerParts(r.answer);
    const next = parts.includes(optionId) ? parts.filter(x => x !== optionId) : parts.concat(optionId).sort();
    r.answer = next.length ? next.join(', ') : null;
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
    const multiAnswer = isMultiAnswer(q);
    if (q?.type==='MCQ' && q.options) {
      const imageOptions = q.optionsInImage || q.options.every(o => !String(o.text||'').trim());
      const inputType = multiAnswer ? 'checkbox' : 'radio';
      const inputName = multiAnswer ? '' : 'name="qopt" ';
      const selectedSet = new Set(mcqAnswerParts(resp.answer));
      if (imageOptions) {
        optionsHtml='<div class="image-options-wrap"><div class="image-options-label">'+(multiAnswer?'Select all correct options (options are shown in the question image):':'Select the correct option (options are shown in the question image):')+'</div><div class="image-options">'+q.options.map(o=>{
          const sel=selectedSet.has(o.id);
          return '<label class="image-option '+(sel?'selected':'')+'"><input type="'+inputType+'" '+inputName+(sel?'checked':'')+' data-answer="'+esc(o.id)+'"><span class="opt-id">'+esc(o.id)+'</span></label>';
        }).join('')+'</div></div>';
      } else {
        optionsHtml='<div class="options">'+q.options.map(o=>{
          const sel=selectedSet.has(o.id);
          return '<label class="option '+(sel?'selected':'')+'"><input type="'+inputType+'" '+inputName+(sel?'checked':'')+' data-answer="'+esc(o.id)+'"><span class="opt-id">'+o.id+'.</span><span class="opt-text">'+esc(o.text)+'</span></label>';
        }).join('')+'</div>';
      }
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
      '<div class="q-panel">'+(q?'<div class="q-header"><div><div class="q-num">'+esc(currentSub)+' Question '+localNo+' <span style="color:#6a7a88;font-weight:500">of '+localTotal+'</span></div><div style="font-size:12px;color:#6a7a88;margin-top:4">'+esc(q.chapter)+' • '+esc(q.topic)+'</div></div><div class="q-meta">'+badge(q)+'<span class="badge" style="background:#eef2f5;color:#4a5a68">'+(q.type==='MCQ'?'Section A (MCQ)':'Section B (Numerical)')+'</span>'+(multiAnswer?'<span class="badge" style="background:#fff3cd;color:#8a5a00">Multiple correct</span>':'')+'<span style="font-size:12px;color:#5a6875">+'+paper.config.marksCorrect+' / '+paper.config.marksIncorrect+'</span></div></div>'+renderQuestionContent(q)+optionsHtml+'<div class="exam-actions"><button class="btn btn-secondary" id="markNext">Mark for Review & Next</button><button class="btn btn-secondary" id="clearResp">Clear Response</button><div class="spacer"></div><button class="btn btn-secondary" id="prevQ" '+(a.currentIndex===0?'disabled':'')+'>Previous</button><button class="btn btn-primary" id="saveNext">Save & Next</button></div>':'<div class="empty">Question not found.</div>')+'</div></div>'+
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
    app.querySelectorAll('[data-answer]').forEach(el=>el.addEventListener('change',()=>{
      if (isMultiAnswer(q)) toggleMultiAnswer(qid, el.dataset.answer); else setAnswer(qid, el.dataset.answer);
    }));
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
          resultOptionsHtml(q, res.selected)+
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

  const wpState = { subject:'All', chapterKey:'All', type:'All', year:'All', page:1, pageSize:24 };
  function renderWholeProblems() {
    stopExamTimer(); refreshBank();
    const allPyq = QS.filter(q => q.pyqId);
    const chapterKeyOf = q => q.subject + '||' + q.chapter;
    const pyqSubjects = SUBJECTS.filter(s => allPyq.some(q => q.subject === s));
    if (wpState.subject!=='All' && !pyqSubjects.includes(wpState.subject)) wpState.subject='All';
    const subjectCounts = {};
    for (const q of allPyq) subjectCounts[q.subject] = (subjectCounts[q.subject]||0)+1;
    const subjectScoped = allPyq.filter(q => wpState.subject==='All' || q.subject===wpState.subject);
    const chapterCounts = new Map();
    for (const q of subjectScoped) {
      const k = chapterKeyOf(q);
      chapterCounts.set(k, (chapterCounts.get(k)||0)+1);
    }
    const chapterKeys = Array.from(chapterCounts.keys()).sort((a,b) => {
      const [sa,ca] = a.split('||'), [sb,cb] = b.split('||');
      return sa===sb ? ca.localeCompare(cb) : pyqSubjects.indexOf(sa)-pyqSubjects.indexOf(sb);
    });
    if (wpState.chapterKey!=='All' && !chapterKeys.includes(wpState.chapterKey)) wpState.chapterKey='All';
    const years = Array.from(new Set(subjectScoped.map(q=>q.examYear))).sort((a,b)=>b-a);
    if (wpState.year!=='All' && !years.some(y=>String(y)===String(wpState.year))) wpState.year='All';
    const filtered = subjectScoped.filter(q =>
      (wpState.chapterKey==='All'||chapterKeyOf(q)===wpState.chapterKey) &&
      (wpState.type==='All'||q.type===wpState.type) &&
      (wpState.year==='All'||String(q.examYear)===String(wpState.year)));
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total/wpState.pageSize));
    wpState.page = Math.min(Math.max(1, wpState.page), pages);
    const start = (wpState.page-1)*wpState.pageSize;
    const pageItems = filtered.slice(start, start+wpState.pageSize);
    const numCount = filtered.filter(q=>q.type==='NUMERICAL').length;
    const mcqCount = total - numCount;
    const allYears = Array.from(new Set(allPyq.map(q=>q.examYear))).sort((a,b)=>b-a);
    const yearRange = allYears.length ? allYears[allYears.length-1]+'–'+allYears[0] : '—';
    const chapterOptionHtml = (() => {
      const optionFor = k => {
        const ch = k.split('||').slice(1).join('||');
        return '<option value="'+esc(k)+'" '+(wpState.chapterKey===k?'selected':'')+'>'+esc(ch)+' ('+chapterCounts.get(k)+')</option>';
      };
      if (wpState.subject!=='All') return chapterKeys.map(optionFor).join('');
      return pyqSubjects.map(sub => {
        const keys = chapterKeys.filter(k=>k.startsWith(sub+'||'));
        return keys.length ? '<optgroup label="'+esc(sub)+'">'+keys.map(optionFor).join('')+'</optgroup>' : '';
      }).join('');
    })();
    const subjectOptionHtml = pyqSubjects.map(s=>'<option value="'+esc(s)+'" '+(wpState.subject===s?'selected':'')+'>'+esc(s)+' ('+subjectCounts[s]+')</option>').join('');
    const yearOptionHtml = years.map(y=>'<option value="'+y+'" '+(String(wpState.year)===String(y)?'selected':'')+'>'+y+'</option>').join('');

    let itemsHtml = '';
    let lastChapterKey = null;
    for (const q of pageItems) {
      const ck = chapterKeyOf(q);
      if (ck !== lastChapterKey) {
        lastChapterKey = ck;
        itemsHtml += '<div class="wp-chapter-head"><div><div class="wp-chapter-subject">'+esc(q.subject)+'</div><h2>'+esc(q.chapter)+'</h2><div class="muted">'+chapterCounts.get(ck)+' questions in this chapter</div></div><button class="btn btn-secondary btn-sm" data-practice-subject="'+esc(q.subject)+'" data-practice-chapter="'+esc(q.chapter)+'">Practice this chapter</button></div>';
      }
      let ansHtml = '';
      if (q.type==='MCQ') {
        const correct = correctMcqParts(q);
        const correctSet = new Set(correct);
        ansHtml = '<div class="wp-answer-row"><span class="ans-label">Answer key:</span>'+q.options.map(o=>'<span class="ans-opt '+(correctSet.has(o.id)?'correct':'')+'">'+esc(o.id)+'</span>').join('')+'<span class="ans-value">Correct '+(correct.length>1?'options':'option')+': '+esc(correct.join(', '))+'</span></div>';
      } else {
        ansHtml = '<div class="wp-answer-row"><span class="ans-label">Answer key:</span><span class="ans-value numeric">'+esc(q.correctAnswer)+'</span></div>';
      }
      itemsHtml += '<div class="wp-card" id="wp-'+esc(q.id)+'">'+
        '<div class="wp-head"><div><span class="wp-id">'+esc(q.pyqId||q.id)+'</span> <span class="wp-meta">'+esc(q.examMeta||'')+'</span></div><div class="wp-badges"><span class="badge pyq">PYQ</span><span class="badge" style="background:#eef2f5;color:#4a5a68">'+esc(q.subject)+'</span><span class="badge" style="background:#eef2f5;color:#4a5a68">'+esc(q.type==='MCQ'?'MCQ':'Numerical')+'</span>'+(isMultiAnswer(q)?'<span class="badge" style="background:#fff3cd;color:#8a5a00">Multiple correct</span>':'')+'</div></div>'+
        '<div class="wp-topic muted">'+esc(q.chapter)+' • '+esc(q.topic)+'</div>'+
        renderQuestionContent(q)+
        ansHtml+
        '</div>';
    }

    app.innerHTML = layout('app-shell', topbar('problems')+
      '<div class="page"><h1 class="page-title">Whole Problems — JEE Main PYQs (2020–2026)</h1>'+
      '<p class="page-sub">All '+allPyq.length+' image-based PYQs from the chapter-wise '+esc(pyqSubjects.join(' & '))+' bank. Every question image is shown exactly as in the source, with the official answer key mapped to the correct option/value.</p>'+
      '<div class="grid grid-4" style="margin-bottom:18">'+
        card('Total Problems', allPyq.length, pyqSubjects.join(' + ')+' PYQs ('+yearRange+')', '')+
        card('Filtered', total, mcqCount+' MCQ + '+numCount+' Numerical', '')+
        card('Chapters', new Set(allPyq.map(chapterKeyOf)).size, 'Subject-wise chapter sections', '')+
        card('Years', allYears.length, yearRange, '')+
      '</div>'+
      '<div class="card" style="margin-bottom:18"><div class="wp-filters">'+
        '<div><label class="muted">Subject</label><select id="wpSubject"><option value="All">All subjects ('+allPyq.length+')</option>'+subjectOptionHtml+'</select></div>'+
        '<div><label class="muted">Chapter</label><select id="wpChapter"><option value="All">All chapters ('+subjectScoped.length+')</option>'+chapterOptionHtml+'</select></div>'+
        '<div><label class="muted">Question type</label><select id="wpType"><option value="All">All types</option><option value="MCQ" '+(wpState.type==='MCQ'?'selected':'')+'>MCQ</option><option value="NUMERICAL" '+(wpState.type==='NUMERICAL'?'selected':'')+'>Numerical</option></select></div>'+
        '<div><label class="muted">Year</label><select id="wpYear"><option value="All">All years</option>'+yearOptionHtml+'</select></div>'+
        '<div style="align-self:flex-end"><button class="btn btn-secondary btn-sm" id="wpReset">Reset filters</button></div>'+
      '</div></div>'+
      (pageItems.length? itemsHtml : '<div class="empty">No questions match these filters.</div>')+
      (pages>1?'<div class="wp-pager"><button class="btn btn-secondary btn-sm" id="wpPrev" '+(wpState.page<=1?'disabled':'')+'>← Previous</button><span class="muted">Page '+wpState.page+' of '+pages+' • showing '+(start+1)+'–'+(start+pageItems.length)+' of '+total+'</span><button class="btn btn-secondary btn-sm" id="wpNext" '+(wpState.page>=pages?'disabled':'')+'>Next →</button></div>':'')+
      '</div>');

    const selSub = document.getElementById('wpSubject');
    if (selSub) selSub.addEventListener('change', e=>{ wpState.subject=e.target.value; wpState.page=1; renderWholeProblems(); });
    const selCh = document.getElementById('wpChapter');
    if (selCh) selCh.addEventListener('change', e=>{ wpState.chapterKey=e.target.value; wpState.page=1; renderWholeProblems(); });
    const selTy = document.getElementById('wpType');
    if (selTy) selTy.addEventListener('change', e=>{ wpState.type=e.target.value; wpState.page=1; renderWholeProblems(); });
    const selYr = document.getElementById('wpYear');
    if (selYr) selYr.addEventListener('change', e=>{ wpState.year=e.target.value; wpState.page=1; renderWholeProblems(); });
    const reset = document.getElementById('wpReset');
    if (reset) reset.addEventListener('click', ()=>{ wpState.subject='All'; wpState.chapterKey='All'; wpState.type='All'; wpState.year='All'; wpState.page=1; renderWholeProblems(); });
    const prev = document.getElementById('wpPrev');
    if (prev) prev.addEventListener('click', ()=>{ if (wpState.page>1) { wpState.page--; renderWholeProblems(); window.scrollTo({top:0,behavior:'smooth'}); } });
    const next = document.getElementById('wpNext');
    if (next) next.addEventListener('click', ()=>{ if (wpState.page<pages) { wpState.page++; renderWholeProblems(); window.scrollTo({top:0,behavior:'smooth'}); } });
    app.querySelectorAll('[data-practice-chapter]').forEach(btn=>btn.addEventListener('click', ()=>{
      cfg.mode='pyq'; cfg.subjects=[btn.dataset.practiceSubject]; cfg.chapters=[btn.dataset.practiceChapter];
      location.hash='#/configure';
    }));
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
    else if (h==='configure') renderConfigure();
    else if (h==='history') renderHistory();
    else if (h==='problems') renderWholeProblems();
    else if (h==='dedup') renderDedup();
    else renderDashboard();
  }
  window.addEventListener('hashchange', router);
  window.addEventListener('beforeunload', e => { if (examState && !examState.attempt.submittedAt) { e.preventDefault(); e.returnValue=''; } });
  router();
})();
