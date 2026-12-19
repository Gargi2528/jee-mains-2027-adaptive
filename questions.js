window.JEE_QUESTIONS = [
  {
    id: 'p_kin_1', subject: 'Physics', chapter: 'Kinematics', topic: 'Relative Motion',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'A particle moves along a straight line with velocity v = (3t² - 6t) m/s, where t is in seconds. The displacement of the particle in the time interval t = 0 to t = 4 s is:',
    options: [{id:'A',text:'0 m'},{id:'B',text:'16 m'},{id:'C',text:'32 m'},{id:'D',text:'8 m'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Integrate velocity over the given interval to get displacement (signed area).',
      steps: [
        'Displacement s = ∫₀⁴ (3t² - 6t) dt',
        '= [t³ - 3t²]₀⁴',
        '= (64 - 48) - (0) = 16 m'
      ],
      shortcut: 'Directly integrate polynomial v(t); no need to split at turning points for displacement (only needed for distance).',
      traps: 'Option A confuses displacement with "returns to start" by mistakenly solving v=0; distance would be different (24 m).',
      keyFormula: 's = ∫ v dt; distance = ∫ |v| dt',
      recognition: 'Whenever v is given as function of t and displacement asked over interval, integrate directly.'
    },
    concept: 'Displacement from velocity-time function by integration',
    commonMistakes: ['Computing distance instead of displacement', 'Forgetting to apply limits correctly'],
    tags: ['kinematics','calculus','jee-main']
  },
  {
    id: 'p_kin_2', subject: 'Physics', chapter: 'Kinematics', topic: 'Projectile Motion',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'A projectile is fired with speed u at angle θ to the horizontal. Its speed when its velocity vector makes angle α with the horizontal is:',
    options: [{id:'A',text:'u cos θ / cos α'},{id:'B',text:'u cos θ / sin α'},{id:'C',text:'u sin θ / cos α'},{id:'D',text:'u cos α / cos θ'}],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Use invariance of horizontal velocity component in projectile motion (no horizontal acceleration).',
      steps: [
        'Horizontal component initially = u cos θ (constant throughout).',
        'At the instant velocity makes angle α with horizontal, let speed be v.',
        'Horizontal component then = v cos α.',
        'Equate: v cos α = u cos θ => v = u cos θ / cos α.'
      ],
      shortcut: 'Horizontal velocity never changes: u cos θ = v cos α.',
      traps: 'Using vertical component gives u sin θ - gt which introduces time unnecessarily.',
      keyFormula: 'v_x = u cos θ = constant',
      recognition: 'If angle of velocity vector at some instant is asked/given, equate horizontal components.'
    },
    concept: 'Horizontal velocity invariance in projectile motion',
    commonMistakes: ['Using energy when angle relation is simpler', 'Mixing up sin/cos components'],
    tags: ['projectile','kinematics']
  },
  {
    id: 'p_kin_3', subject: 'Physics', chapter: 'Kinematics', topic: 'Relative Motion',
    type: 'NUMERICAL', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'A river is 200 m wide and flows at 4 m/s. A boat with speed 5 m/s in still water starts from one bank heading perpendicular to the flow. The drift (in m) of the boat when it reaches the opposite bank is ______.',
    correctAnswer: '160',
    solution: {
      correctApproach: 'Time to cross depends on perpendicular component; drift = river speed × crossing time.',
      steps: [
        'Time to cross = width / (component perpendicular to bank) = 200 / 5 = 40 s.',
        'Drift along river = v_river × t = 4 × 40 = 160 m.'
      ],
      shortcut: 'Drift = (v_river / v_boat) × width = (4/5)*200 = 160 m.',
      traps: 'Do not use resultant speed 6.4 m/s for crossing time; crossing is governed by perpendicular component only.',
      keyFormula: 't = d/v_perp, drift = v_river * t',
      recognition: 'River-boat perpendicular-heading problems: separate perpendicular and parallel motions.'
    },
    concept: 'River-boat relative motion',
    commonMistakes: ['Using resultant velocity for time', 'Arithmetic errors'],
    tags: ['relative-motion']
  },
  {
    id: 'p_nlm_1', subject: 'Physics', chapter: 'Laws of Motion', topic: 'Friction',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'A block of mass 5 kg is placed on a rough horizontal surface (μ_s = 0.4, μ_k = 0.3). A horizontal force of 18 N is applied. (g = 10 m/s²). The frictional force on the block is:',
    options: [{id:'A',text:'20 N'},{id:'B',text:'18 N'},{id:'C',text:'15 N'},{id:'D',text:'0 N'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Compare applied force with limiting static friction before assuming kinetic friction.',
      steps: [
        'Normal N = mg = 50 N.',
        'Limiting static friction f_s,max = μ_s * N = 0.4 * 50 = 20 N.',
        'Applied force 18 N < 20 N, so block does not move.',
        'Static friction self-adjusts to oppose applied force: f = 18 N.'
      ],
      shortcut: 'If F_applied < μ_s*N, friction = F_applied (not μ_k*N).',
      traps: 'Common trap is picking 15 N (=μ_k*N) by blindly using kinetic friction.',
      keyFormula: 'f_s <= μ_s N; f_k = μ_k N (only when sliding)',
      recognition: 'Always check motion condition first: compare F with limiting friction.'
    },
    concept: 'Static vs kinetic friction; self-adjusting nature of static friction',
    commonMistakes: ['Using kinetic friction when block is stationary', 'Confusing μ_s and μ_k'],
    tags: ['friction','nlm']
  },
  {
    id: 'p_nlm_2', subject: 'Physics', chapter: 'Laws of Motion', topic: 'Circular Motion',
    type: 'NUMERICAL', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'A small block of mass m slides on a frictionless circular track of radius R = 5 m. If it starts from rest at the topmost point, its speed (in m/s) at the lowest point is ______. (g = 10 m/s²)',
    correctAnswer: '14.14',
    solution: {
      correctApproach: 'Use mechanical energy conservation (normal force does no work).',
      steps: [
        'Height drop from top to bottom = 2R = 10 m.',
        'm g (2R) = (1/2) m v².',
        'v = sqrt(4 g R) = sqrt(4*10*5) = sqrt(200) = 14.14 m/s.'
      ],
      shortcut: 'v = 2*sqrt(gR) for top-to-bottom on a circle.',
      traps: 'Using R instead of 2R for height drop gives sqrt(100)=10.',
      keyFormula: 'Energy conservation: mgh = (1/2)mv²',
      recognition: 'Frictionless track + speed/height relation => energy conservation.'
    },
    concept: 'Energy conservation in vertical circular motion',
    commonMistakes: ['Using wrong height', 'Forgetting factor 2'],
    tags: ['circular-motion','energy']
  },
  {
    id: 'p_we_1', subject: 'Physics', chapter: 'Work Energy Power', topic: 'Work-Energy Theorem',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'A force F = (2i + 3j) N acts on a body and displaces it by s = (4i - 2j) m. The work done by the force is:',
    options: [{id:'A',text:'14 J'},{id:'B',text:'2 J'},{id:'C',text:'8 J'},{id:'D',text:'-2 J'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Work done by constant force is dot product F·s.',
      steps: [
        'W = F·s = (2)(4) + (3)(-2) = 8 - 6 = 2 J.'
      ],
      shortcut: 'Dot product: multiply corresponding components and add.',
      traps: 'Option A comes from adding magnitudes wrongly (2*4 + 3*2).',
      keyFormula: 'W = F·s = Fx*sx + Fy*sy',
      recognition: 'Vector force and displacement given => dot product.'
    },
    concept: 'Work as dot product of force and displacement',
    commonMistakes: ['Sign error on j component', 'Using cross product logic'],
    tags: ['work','vectors']
  },
  {
    id: 'p_rot_1', subject: 'Physics', chapter: 'Rotational Motion', topic: 'Moment of Inertia',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'The moment of inertia of a uniform thin rod of mass M and length L about an axis perpendicular to it and passing through one end is:',
    options: [{id:'A',text:'ML²/12'},{id:'B',text:'ML²/3'},{id:'C',text:'ML²/6'},{id:'D',text:'ML²/2'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Use parallel axis theorem from center-of-mass axis.',
      steps: [
        'I_cm (about center, perpendicular) = ML²/12.',
        'Distance from center to end = L/2.',
        'Parallel axis theorem: I_end = I_cm + M(L/2)² = ML²/12 + ML²/4 = (1+3)ML²/12 = 4ML²/12 = ML²/3.'
      ],
      shortcut: 'Remember: center = ML²/12, end = ML²/3.',
      traps: 'Option A is the center axis value — a very common trap.',
      keyFormula: 'I = I_cm + Md²',
      recognition: 'Axis shifted from COM => parallel axis theorem.'
    },
    concept: 'Moment of inertia using parallel axis theorem',
    commonMistakes: ['Using ML²/12 for end axis', 'Forgetting to square the distance'],
    tags: ['rotation','moi']
  },
  {
    id: 'p_grav_1', subject: 'Physics', chapter: 'Gravitation', topic: 'Acceleration due to gravity',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'If the radius of Earth shrinks by 1% while its mass remains constant, the value of g at the surface will:',
    options: [{id:'A',text:'decrease by 1%'},{id:'B',text:'increase by 1%'},{id:'C',text:'increase by 2%'},{id:'D',text:'decrease by 2%'}],
    correctAnswer: 'C',
    solution: {
      correctApproach: 'Use g = GM/R² and small-percentage approximation.',
      steps: [
        'g = GM/R², with M constant.',
        'dg/g = -2 dR/R (differentiating or using percentage rule).',
        'dR/R = -1% (shrinks), so dg/g = -2(-1%) = +2%.'
      ],
      shortcut: 'For g ~ 1/R², a 1% decrease in R gives ~2% increase in g.',
      traps: 'Option B ignores the square dependence.',
      keyFormula: 'g = GM/R²; fractional change: Δg/g = -2ΔR/R',
      recognition: 'Small percentage change in R => multiply by power (-2 for denominator R²).'
    },
    concept: 'Dependence of g on radius; small percentage changes',
    commonMistakes: ['Forgetting the square', 'Sign error'],
    tags: ['gravitation']
  },
  {
    id: 'p_elec_1', subject: 'Physics', chapter: 'Electrostatics', topic: 'Coulomb\'s Law',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'Two point charges +q and +4q are placed at distance d apart. A third charge Q is placed on the line joining them so that the system is in equilibrium. The position and sign of Q are:',
    options: [
      {id:'A',text:'d/3 from +q, negative'},
      {id:'B',text:'d/3 from +q, positive'},
      {id:'C',text:'2d/3 from +q, negative'},
      {id:'D',text:'d/2 from +q, negative'}
    ],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'For equilibrium of all three charges, Q must be between them and opposite in sign; find position where net force on Q is zero.',
      steps: [
        'Like charges +q and +4q repel, so equilibrium requires a negative charge between them.',
        'Let Q be at distance x from +q (and d-x from +4q).',
        'Force on Q due to +q = kq|Q|/x² toward +q; due to +4q = k(4q)|Q|/(d-x)² toward +4q.',
        'For equilibrium of Q: q/x² = 4q/(d-x)² => (d-x)/x = 2 => d-x = 2x => x = d/3.',
        'Also check forces on +q: Q attracts it toward middle, +4q repels it away; with x=d/3 and Q negative, magnitudes balance (standard result).'
      ],
      shortcut: 'For charges q and nq, equilibrium point is at d/(1+sqrt(n)) from smaller charge; here d/(1+2)=d/3.',
      traps: 'Option B gives wrong sign (positive Q would be pushed away, not in equilibrium).',
      keyFormula: 'Equilibrium of third charge: kq1/x² = kq2/(d-x)²',
      recognition: 'Three-charge equilibrium on a line: third charge must be opposite sign and between like charges.'
    },
    concept: 'Equilibrium of point charges',
    commonMistakes: ['Wrong sign of Q', 'Placing Q outside the two charges'],
    tags: ['electrostatics','coulomb']
  },
  {
    id: 'p_elec_2', subject: 'Physics', chapter: 'Electrostatics', topic: 'Electric Potential',
    type: 'NUMERICAL', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'The work done (in J) in bringing a charge of 2 C from infinity to a point where electric potential is 15 V is ______.',
    correctAnswer: '30',
    solution: {
      correctApproach: 'Work done = q * ΔV, with V(infinity)=0.',
      steps: ['W = q(V - 0) = 2 × 15 = 30 J.'],
      shortcut: 'W = qV.',
      traps: 'None significant; unit confusion (mC vs C) is the usual error.',
      keyFormula: 'W = qΔV',
      recognition: 'Potential given, charge moved from infinity => W=qV.'
    },
    concept: 'Electric potential and work',
    commonMistakes: ['Unit conversion errors'],
    tags: ['electrostatics','potential']
  },
  {
    id: 'p_current_1', subject: 'Physics', chapter: 'Current Electricity', topic: 'Ohm\'s Law & Circuits',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'A wire of resistance R is stretched to double its length. Assuming uniform cross-section and constant volume, its new resistance is:',
    options: [{id:'A',text:'2R'},{id:'B',text:'4R'},{id:'C',text:'R/2'},{id:'D',text:'R'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Use R = ρL/A and constant volume A*L = constant.',
      steps: [
        'Volume constant: A1*L1 = A2*L2 => A2 = A1*L1/L2 = A1/2.',
        'R2 = ρ*L2/A2 = ρ*(2L1)/(A1/2) = 4*ρ*L1/A1 = 4R.'
      ],
      shortcut: 'R ∝ L² when volume constant; doubling L => 4R.',
      traps: 'Option A assumes only length changes and ignores area reduction.',
      keyFormula: 'R = ρL/A, V = AL = const => R ∝ L²',
      recognition: 'Stretching wire with constant volume => R scales as L².'
    },
    concept: 'Resistance dependence on dimensions',
    commonMistakes: ['Ignoring area change', 'Using R ∝ L only'],
    tags: ['current-electricity']
  },
  {
    id: 'p_mag_1', subject: 'Physics', chapter: 'Magnetism', topic: 'Moving Charges',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'A charged particle moves in a uniform magnetic field with velocity perpendicular to the field. Which quantity remains constant?',
    options: [{id:'A',text:'Velocity'},{id:'B',text:'Momentum'},{id:'C',text:'Kinetic energy'},{id:'D',text:'Acceleration vector'}],
    correctAnswer: 'C',
    solution: {
      correctApproach: 'Magnetic force is always perpendicular to velocity, so it does no work.',
      steps: [
        'F = q(v × B) is perpendicular to v.',
        'Work done by magnetic force = F·ds = 0 (since F ⊥ v).',
        'Therefore kinetic energy remains constant; speed constant but direction changes.',
        'Velocity, momentum, and acceleration vectors change direction continuously (circular motion).'
      ],
      shortcut: 'Magnetic force does no work => KE constant, direction changes.',
      traps: 'Option A/B confuse constant speed with constant velocity/momentum (vectors).',
      keyFormula: 'F_m = q(v×B), W_m = 0',
      recognition: 'Magnetic field only => circular/helix path, speed unchanged.'
    },
    concept: 'Magnetic force does no work',
    commonMistakes: ['Confusing speed with velocity'],
    tags: ['magnetism']
  },
  {
    id: 'p_emi_1', subject: 'Physics', chapter: 'Electromagnetic Induction', topic: 'Faraday\'s Law',
    type: 'NUMERICAL', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'A coil of 100 turns has its magnetic flux changed from 0.02 Wb to 0.01 Wb in 0.1 s. The magnitude of induced EMF (in V) is ______.',
    correctAnswer: '10',
    solution: {
      correctApproach: 'Use Faraday\'s law: |ε| = N |ΔΦ/Δt|.',
      steps: [
        '|ΔΦ| = |0.01 - 0.02| = 0.01 Wb.',
        '|ε| = N * |ΔΦ|/Δt = 100 * 0.01 / 0.1 = 100 * 0.1 = 10 V.'
      ],
      shortcut: '100 * 0.01 / 0.1 = 10.',
      traps: 'Forgetting N (turns) gives 0.1 V.',
      keyFormula: '|ε| = N |dΦ/dt|',
      recognition: 'Flux change + turns + time => Faraday law.'
    },
    concept: 'Faraday\'s law of electromagnetic induction',
    commonMistakes: ['Dropping the N factor', 'Sign confusion (magnitude asked)'],
    tags: ['emi']
  },
  {
    id: 'p_opt_1', subject: 'Physics', chapter: 'Ray Optics', topic: 'Lens Formula',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'A convex lens of focal length 20 cm forms a real image at 60 cm from the lens. The object distance from the lens is:',
    options: [{id:'A',text:'30 cm'},{id:'B',text:'15 cm'},{id:'C',text:'40 cm'},{id:'D',text:'60 cm'}],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Use lens formula 1/f = 1/v - 1/u with sign convention.',
      steps: [
        'f = +20 cm (convex), v = +60 cm (real image on other side).',
        '1/f = 1/v - 1/u => 1/20 = 1/60 - 1/u.',
        '1/u = 1/60 - 1/20 = (1 - 3)/60 = -2/60 = -1/30.',
        'u = -30 cm (object on left). Distance = 30 cm.'
      ],
      shortcut: 'u = vf/(v-f) in magnitude form: 60*20/(60-20)=1200/40=30 cm.',
      traps: 'Sign convention errors; mixing mirror and lens formula.',
      keyFormula: '1/f = 1/v - 1/u',
      recognition: 'Lens image/object distance problem => lens formula with sign convention.'
    },
    concept: 'Lens formula and sign convention',
    commonMistakes: ['Sign errors', 'Using mirror formula'],
    tags: ['optics']
  },
  {
    id: 'p_mod_1', subject: 'Physics', chapter: 'Modern Physics', topic: 'Photoelectric Effect',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'The work function of a metal is 2.5 eV. Light of wavelength 400 nm is incident on it. The maximum kinetic energy of emitted photoelectrons is approximately: (h c = 1240 eV·nm)',
    options: [{id:'A',text:'0.6 eV'},{id:'B',text:'3.1 eV'},{id:'C',text:'1.0 eV'},{id:'D',text:'2.5 eV'}],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Use Einstein photoelectric equation: Kmax = hc/λ - φ.',
      steps: [
        'Photon energy E = hc/λ = 1240/400 = 3.1 eV.',
        'Kmax = E - φ = 3.1 - 2.5 = 0.6 eV.'
      ],
      shortcut: 'Use hc = 1240 eV·nm to avoid SI conversions.',
      traps: 'Option B gives photon energy (forgot work function). Option D gives work function.',
      keyFormula: 'Kmax = hν - φ = hc/λ - φ',
      recognition: 'Photoelectric numericals => use hc=1240 eV·nm shortcut.'
    },
    concept: 'Einstein photoelectric equation',
    commonMistakes: ['Forgetting to subtract work function', 'Unit conversion mistakes'],
    tags: ['modern-physics','photoelectric']
  },
  {
    id: 'c_mole_1', subject: 'Chemistry', chapter: 'Some Basic Concepts of Chemistry', topic: 'Mole Concept',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'The number of moles of electrons in 1 kg of electrons is approximately: (mass of electron = 9.1 × 10⁻³¹ kg, N_A = 6.022 × 10²³)',
    options: [{id:'A',text:'1/(9.1 × 6.022) × 10⁸'},{id:'B',text:'6.022 × 10²³'},{id:'C',text:'1/(9.1 × 10⁻³¹)'},{id:'D',text:'9.1 × 10⁻³¹ × 6.022 × 10²³'}],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Find number of electrons in 1 kg, then divide by Avogadro number.',
      steps: [
        'Number of electrons = 1 / (9.1 × 10⁻³¹) = (1/9.1) × 10³¹.',
        'Moles = number / N_A = (1/9.1) × 10³¹ / (6.022 × 10²³) = 1/(9.1 × 6.022) × 10⁸.'
      ],
      shortcut: 'moles = total mass / (mass of one electron × N_A).',
      traps: 'Option B confuses 1 mole with Avogadro number count directly.',
      keyFormula: 'n = N/N_A = m/(m_e * N_A)',
      recognition: 'Mole of subatomic particles => mass / (particle mass * Avogadro).'
    },
    concept: 'Mole concept applied to electrons',
    commonMistakes: ['Not dividing by Avogadro number', 'Power-of-10 errors'],
    tags: ['mole-concept']
  },
  {
    id: 'c_atom_1', subject: 'Chemistry', chapter: 'Atomic Structure', topic: 'Bohr Model',
    type: 'NUMERICAL', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'The radius of the second Bohr orbit of Li²⁺ ion (in pm) is ______. (Bohr radius a₀ = 53 pm)',
    correctAnswer: '71',
    solution: {
      correctApproach: 'Use Bohr radius formula r_n = a₀ * n² / Z.',
      steps: [
        'For Li²⁺, Z = 3 (hydrogen-like ion).',
        'n = 2.',
        'r = a₀ * n² / Z = 53 * 4 / 3 = 212/3 ≈ 70.67 pm ≈ 71 pm.'
      ],
      shortcut: 'r_n = 53 * n²/Z pm.',
      traps: 'Using Z=1 (hydrogen) gives 212 pm; wrong n gives wrong value.',
      keyFormula: 'r_n = 0.529 * n²/Z Å = 53 * n²/Z pm',
      recognition: 'Hydrogen-like species radius => n²/Z scaling.'
    },
    concept: 'Bohr radius for hydrogen-like ions',
    commonMistakes: ['Wrong Z for Li²⁺', 'Forgetting square on n'],
    tags: ['atomic-structure','bohr']
  },
  {
    id: 'c_bond_1', subject: 'Chemistry', chapter: 'Chemical Bonding', topic: 'VSEPR Theory',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'The shape of SF₄ molecule according to VSEPR theory is:',
    options: [{id:'A',text:'Tetrahedral'},{id:'B',text:'See-saw'},{id:'C',text:'Square planar'},{id:'D',text:'Trigonal bipyramidal'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Count electron domains around S: 4 bond pairs + 1 lone pair = 5 domains => trigonal bipyramidal electron geometry, see-saw molecular shape.',
      steps: [
        'S has 6 valence electrons; 4 used in S-F bonds, 1 lone pair remains.',
        'Total electron domains = 5 => trigonal bipyramidal arrangement.',
        'Lone pair occupies equatorial position (minimizes repulsion).',
        'Molecular shape (atoms only) = see-saw.'
      ],
      shortcut: 'SF4: 5 domains, 1 lone pair => see-saw.',
      traps: 'Option D confuses electron geometry with molecular shape. Option A ignores lone pair.',
      keyFormula: 'Shape = electron geometry minus lone pair positions',
      recognition: 'AX4E type => see-saw.'
    },
    concept: 'VSEPR molecular geometry',
    commonMistakes: ['Confusing electron geometry with molecular shape', 'Placing lone pair axially'],
    tags: ['bonding','vsepr']
  },
  {
    id: 'c_thermo_1', subject: 'Chemistry', chapter: 'Thermodynamics', topic: 'Enthalpy',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'For the reaction N₂(g) + 3H₂(g) → 2NH₃(g), ΔH = -92 kJ. The enthalpy of formation of NH₃(g) is:',
    options: [{id:'A',text:'-92 kJ/mol'},{id:'B',text:'-46 kJ/mol'},{id:'C',text:'+46 kJ/mol'},{id:'D',text:'-184 kJ/mol'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Enthalpy of formation is defined per 1 mole of product formed from elements in standard states.',
      steps: [
        'Reaction as written produces 2 moles of NH₃ with ΔH = -92 kJ.',
        'Formation of 1 mole NH₃ = -92/2 = -46 kJ/mol.'
      ],
      shortcut: 'Divide by stoichiometric coefficient of product.',
      traps: 'Option A forgets to divide by 2.',
      keyFormula: 'ΔH_f = ΔH_reaction / moles of product formed',
      recognition: 'Enthalpy of formation is always per mole of compound.'
    },
    concept: 'Standard enthalpy of formation',
    commonMistakes: ['Not normalizing per mole', 'Sign errors'],
    tags: ['thermodynamics']
  },
  {
    id: 'c_equil_1', subject: 'Chemistry', chapter: 'Chemical Equilibrium', topic: 'Le Chatelier Principle',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'For the exothermic reaction N₂(g) + 3H₂(g) ⇌ 2NH₃(g), which change increases the yield of NH₃?',
    options: [{id:'A',text:'Increase temperature'},{id:'B',text:'Decrease pressure'},{id:'C',text:'Increase pressure and decrease temperature'},{id:'D',text:'Add an inert gas at constant pressure'}],
    correctAnswer: 'C',
    solution: {
      correctApproach: 'Apply Le Chatelier: exothermic favors low T; fewer gas moles on product side (2 vs 4) favors high P.',
      steps: [
        'Forward reaction is exothermic => lower temperature favors products.',
        'Moles of gas: reactants 4, products 2 => higher pressure favors products.',
        'Therefore increase pressure and decrease temperature.'
      ],
      shortcut: 'Haber process conditions: high P, moderate-low T (with catalyst for rate).',
      traps: 'Option A is opposite. Option D at constant pressure increases volume and shifts toward more moles (reactants).',
      keyFormula: 'Le Chatelier principle',
      recognition: 'Exothermic + fewer product moles => low T, high P.'
    },
    concept: 'Le Chatelier principle application',
    commonMistakes: ['Confusing temperature effect on exo/endothermic', 'Inert gas effect confusion'],
    tags: ['equilibrium']
  },
  {
    id: 'c_ion_1', subject: 'Chemistry', chapter: 'Ionic Equilibrium', topic: 'pH',
    type: 'NUMERICAL', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'The pH of a 0.001 M HCl solution at 25°C is ______.',
    correctAnswer: '3',
    solution: {
      correctApproach: 'HCl is a strong acid, fully dissociates: [H⁺] = concentration.',
      steps: [
        '[H⁺] = 0.001 = 10⁻³ M.',
        'pH = -log₁₀[H⁺] = -log₁₀(10⁻³) = 3.'
      ],
      shortcut: 'pH = -log(10^-3) = 3.',
      traps: 'For very dilute acids (<10^-6 M), water autoionization must be considered; not needed here.',
      keyFormula: 'pH = -log[H⁺]',
      recognition: 'Strong acid, normal concentration => direct pH = -log C.'
    },
    concept: 'pH of strong acid',
    commonMistakes: ['Forgetting log rules', 'Overthinking with water contribution'],
    tags: ['ionic-equilibrium','ph']
  },
  {
    id: 'c_redox_1', subject: 'Chemistry', chapter: 'Redox Reactions', topic: 'Oxidation Number',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'The oxidation number of Cr in K₂Cr₂O₇ is:',
    options: [{id:'A',text:'+3'},{id:'B',text:'+6'},{id:'C',text:'+7'},{id:'D',text:'+2'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Set up algebraic equation using known oxidation states of K (+1) and O (-2).',
      steps: [
        '2(+1) + 2(x) + 7(-2) = 0',
        '2 + 2x - 14 = 0',
        '2x = 12 => x = +6.'
      ],
      shortcut: '2x = 14 - 2 = 12 => x=6.',
      traps: 'Option C confuses with KMnO4 where Mn is +7.',
      keyFormula: 'Sum of oxidation numbers = overall charge',
      recognition: 'Dichromate: Cr is +6 (also in CrO4²⁻).'
    },
    concept: 'Oxidation number calculation',
    commonMistakes: ['Arithmetic sign errors'],
    tags: ['redox']
  },
  {
    id: 'c_org_goc_1', subject: 'Chemistry', chapter: 'General Organic Chemistry', topic: 'Acidity/Basicity',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'The correct order of acidic strength is:',
    options: [
      {id:'A',text:'CH₃COOH > ClCH₂COOH > FCH₂COOH'},
      {id:'B',text:'FCH₂COOH > ClCH₂COOH > CH₃COOH'},
      {id:'C',text:'ClCH₂COOH > FCH₂COOH > CH₃COOH'},
      {id:'D',text:'CH₃COOH > FCH₂COOH > ClCH₂COOH'}
    ],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Electron-withdrawing groups (-I effect) stabilize carboxylate anion and increase acidity; F is more electronegative than Cl.',
      steps: [
        'Acidity depends on stability of conjugate base (carboxylate anion).',
        '-I (electron withdrawing) groups stabilize negative charge on COO⁻.',
        'F has stronger -I effect than Cl.',
        'Therefore FCH₂COOH > ClCH₂COOH > CH₃COOH.'
      ],
      shortcut: 'More electronegative halogen closer to COOH => stronger acid.',
      traps: 'Confusing -I strength of F vs Cl; sometimes students think Cl is "stronger" due to size but -I is dominated by electronegativity here.',
      keyFormula: 'Acidity ∝ stability of conjugate base ∝ -I effect',
      recognition: 'Substituted acetic acids: rank by -I strength (F > Cl > Br > I).'
    },
    concept: 'Inductive effect on acidity',
    commonMistakes: ['Reversing F/Cl order', 'Confusing +I and -I'],
    tags: ['goc','acidity']
  },
  {
    id: 'c_org_halo_1', subject: 'Chemistry', chapter: 'Haloalkanes and Haloarenes', topic: 'SN1/SN2',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'Which of the following undergoes SN1 reaction most readily?',
    options: [{id:'A',text:'CH₃CH₂Cl'},{id:'B',text:'(CH₃)₂CHCl'},{id:'C',text:'(CH₃)₃CCl'},{id:'D',text:'CH₃Cl'}],
    correctAnswer: 'C',
    solution: {
      correctApproach: 'SN1 rate depends on carbocation stability: 3° > 2° > 1° > methyl.',
      steps: [
        'SN1 proceeds via carbocation intermediate.',
        '(CH₃)₃CCl forms tertiary carbocation (most stable due to +I and hyperconjugation).',
        'Order: (CH₃)₃CCl > (CH₃)₂CHCl > CH₃CH₂Cl > CH₃Cl.'
      ],
      shortcut: 'SN1 favors tertiary; SN2 favors primary/methyl.',
      traps: 'Confusing SN1 and SN2 preference order.',
      keyFormula: 'SN1 rate ∝ carbocation stability',
      recognition: 'Tertiary alkyl halide => SN1.'
    },
    concept: 'SN1 reaction mechanism and carbocation stability',
    commonMistakes: ['Mixing SN1/SN2 trends'],
    tags: ['haloalkanes','sn1']
  },
  {
    id: 'c_org_alc_1', subject: 'Chemistry', chapter: 'Alcohols Phenols and Ethers', topic: 'Acidity of Phenols',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'Phenol is more acidic than ethanol because:',
    options: [
      {id:'A',text:'Phenoxide ion is stabilized by resonance'},
      {id:'B',text:'Ethoxide ion is stabilized by resonance'},
      {id:'C',text:'Phenol has higher molecular mass'},
      {id:'D',text:'Ethanol is more soluble in water'}
    ],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Compare stability of conjugate bases: phenoxide is resonance-stabilized, ethoxide is not.',
      steps: [
        'Acidity depends on conjugate base stability.',
        'Phenoxide ion (C₆H₅O⁻) delocalizes negative charge into the benzene ring via resonance.',
        'Ethoxide ion (C₂H₅O⁻) has no resonance stabilization; +I of ethyl group destabilizes it.',
        'Hence phenol is more acidic.'
      ],
      shortcut: 'Phenol acidic due to resonance-stabilized phenoxide.',
      traps: 'Option B is the opposite.',
      keyFormula: 'Acidity ∝ conjugate base stability',
      recognition: 'Phenol vs alcohol acidity => resonance of phenoxide.'
    },
    concept: 'Acidity comparison using conjugate base stability',
    commonMistakes: ['Attributing acidity to molecular mass'],
    tags: ['alcohols','phenols']
  },
  {
    id: 'c_coord_1', subject: 'Chemistry', chapter: 'Coordination Compounds', topic: 'IUPAC Nomenclature',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'The IUPAC name of [Co(NH₃)₅Cl]Cl₂ is:',
    options: [
      {id:'A',text:'Pentaamminechloridocobalt(III) chloride'},
      {id:'B',text:'Pentaamminechloridocobalt(II) chloride'},
      {id:'C',text:'Chloridopentaamminecobalt(III) chloride'},
      {id:'D',text:'Pentaamminecobalt(III) chloride'}
    ],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Name ligands alphabetically (ammine before chlorido), then metal with oxidation state, then counter ion.',
      steps: [
        'Complex ion: [Co(NH₃)₅Cl]²⁺ (two Cl⁻ outside).',
        'Oxidation state of Co: x + 5(0) + (-1) = +2? Wait: total complex charge +2, so x - 1 = +2 => x = +3.',
        'Ligands: 5 ammine (NH₃, neutral), 1 chlorido (Cl⁻). Alphabetical: ammine before chlorido.',
        'Name: Pentaamminechloridocobalt(III) chloride.'
      ],
      shortcut: 'Ligands alphabetical, metal oxidation state in Roman numerals.',
      traps: 'Alphabetical order is by ligand name (ammine vs chlorido) — ammine comes before chlorido. Option C reverses order.',
      keyFormula: 'Oxidation state = complex charge - sum of ligand charges',
      recognition: 'Coordination nomenclature: alphabetical ligands + oxidation state.'
    },
    concept: 'IUPAC nomenclature of coordination compounds',
    commonMistakes: ['Wrong oxidation state', 'Wrong alphabetical order'],
    tags: ['coordination','nomenclature']
  },
  {
    id: 'c_solid_1', subject: 'Chemistry', chapter: 'Solid State', topic: 'Unit Cells',
    type: 'NUMERICAL', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'A metal crystallizes in FCC structure. The number of atoms per unit cell is ______.',
    correctAnswer: '4',
    solution: {
      correctApproach: 'Count corner and face-center contributions in FCC.',
      steps: [
        'Corners: 8 corners × 1/8 per unit cell = 1.',
        'Face centers: 6 faces × 1/2 per unit cell = 3.',
        'Total = 1 + 3 = 4.'
      ],
      shortcut: 'FCC = 4, BCC = 2, simple cubic = 1.',
      traps: 'Confusing with BCC (2) or simple cubic (1).',
      keyFormula: 'N = N_corners/8 + N_faces/2 + N_edges/4 + N_body/1',
      recognition: 'FCC lattice => 4 atoms per unit cell.'
    },
    concept: 'Atoms per unit cell in cubic lattices',
    commonMistakes: ['Wrong contribution fractions'],
    tags: ['solid-state']
  },
  {
    id: 'c_kin_1', subject: 'Chemistry', chapter: 'Chemical Kinetics', topic: 'Rate Law',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'For a first-order reaction, the time required for 75% completion is how many times the half-life?',
    options: [{id:'A',text:'1.5'},{id:'B',text:'2'},{id:'C',text:'3'},{id:'D',text:'4'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Use first-order integrated rate law or successive half-life logic.',
      steps: [
        '75% completion means 25% remains = (1/2)² of original.',
        'So it takes 2 half-lives.',
        'Alternatively: t = (2.303/k)log(100/25) = (2.303/k)log(4) = 2*(2.303/k)log(2) = 2*t½.'
      ],
      shortcut: '75% done = 2 half-lives; 87.5% = 3 half-lives.',
      traps: 'Option A assumes linear decay (zero order thinking).',
      keyFormula: 't = (2.303/k)log(a/(a-x)); t½ = 0.693/k',
      recognition: 'First-order percent completion => number of half-lives.'
    },
    concept: 'First-order kinetics and half-life',
    commonMistakes: ['Treating as zero order', 'Using wrong log value'],
    tags: ['kinetics']
  },
  {
    id: 'c_elec_1', subject: 'Chemistry', chapter: 'Electrochemistry', topic: 'Nernst Equation',
    type: 'MCQ', difficulty: 'Hard', origin: 'Pattern-based',
    statement: 'For the cell Zn(s)|Zn²⁺(0.01 M)||Cu²⁺(1.0 M)|Cu(s), E°cell = 1.10 V. The EMF of the cell at 298 K is approximately: (2.303RT/F = 0.059)',
    options: [{id:'A',text:'1.10 V'},{id:'B',text:'1.159 V'},{id:'C',text:'1.041 V'},{id:'D',text:'1.22 V'}],
    correctAnswer: 'B',
    solution: {
      correctApproach: 'Apply Nernst equation: E = E° - (0.059/n)log(Q).',
      steps: [
        'Cell reaction: Zn + Cu²⁺ → Zn²⁺ + Cu, n = 2.',
        'Q = [Zn²⁺]/[Cu²⁺] = 0.01/1.0 = 0.01 = 10⁻².',
        'E = 1.10 - (0.059/2)log(10⁻²) = 1.10 - (0.0295)(-2) = 1.10 + 0.059 = 1.159 V.'
      ],
      shortcut: 'Q<1 => E > E°.',
      traps: 'Sign error in log(Q) gives 1.041 V (option C). Also forgetting n=2.',
      keyFormula: 'E = E° - (0.059/n)log([Zn²⁺]/[Cu²⁺]) at 298 K',
      recognition: 'Non-standard concentrations => Nernst equation; Q<1 means cell is stronger than standard.'
    },
    concept: 'Nernst equation',
    commonMistakes: ['Sign error with log', 'Wrong n value', 'Inverting Q'],
    tags: ['electrochemistry','nernst']
  },
  {
    id: 'm_quad_1', subject: 'Mathematics', chapter: 'Quadratic Equations', topic: 'Roots and Coefficients',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'If α and β are the roots of x² - 5x + 6 = 0, then the value of α² + β² is:',
    options: [{id:'A',text:'13'},{id:'B',text:'25'},{id:'C',text:'10'},{id:'D',text:'37'}],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Use identity α² + β² = (α+β)² - 2αβ.',
      steps: [
        'α + β = 5, αβ = 6 (Vieta\'s formulas).',
        'α² + β² = (α+β)² - 2αβ = 25 - 12 = 13.'
      ],
      shortcut: '(sum)² - 2*product.',
      traps: 'Option B is (α+β)² forgetting to subtract 2αβ.',
      keyFormula: 'α²+β² = (α+β)² - 2αβ',
      recognition: 'Symmetric expression in roots => express via sum and product.'
    },
    concept: 'Vieta\'s formulas and symmetric sums',
    commonMistakes: ['Forgetting the 2αβ term'],
    tags: ['quadratic']
  },
  {
    id: 'm_quad_2', subject: 'Mathematics', chapter: 'Quadratic Equations', topic: 'Nature of Roots',
    type: 'NUMERICAL', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'The value of k for which the equation x² + kx + 9 = 0 has equal real roots (positive value of k) is ______.',
    correctAnswer: '6',
    solution: {
      correctApproach: 'Equal real roots => discriminant D = 0.',
      steps: [
        'D = k² - 4(1)(9) = k² - 36 = 0.',
        'k = ±6. Positive value = 6.'
      ],
      shortcut: 'k² = 4ac => k=6.',
      traps: 'Giving -6 when positive asked; or forgetting ±.',
      keyFormula: 'D = b² - 4ac = 0 for equal roots',
      recognition: 'Equal roots condition => D=0.'
    },
    concept: 'Discriminant and nature of roots',
    commonMistakes: ['Sign/selection error'],
    tags: ['quadratic']
  },
  {
    id: 'm_seq_1', subject: 'Mathematics', chapter: 'Sequences and Series', topic: 'AP/GP',
    type: 'MCQ', difficulty: 'Easy', origin: 'Pattern-based',
    statement: 'The sum of first 20 terms of the AP: 3, 7, 11, ... is:',
    options: [{id:'A',text:'820'},{id:'B',text:'800'},{id:'C',text:'840'},{id:'D',text:'780'}],
    correctAnswer: 'A',
    solution: {
      correctApproach: 'Use S_n = n/2 [2a + (n-1)d].',
      steps: [
        'a = 3, d = 4, n = 20.',
        'S₂₀ = 20/2 [2*3 + 19*4] = 10 [6 + 76] = 10 * 82 = 820.'
      ],
      shortcut: 'S_n = n/2(first + last) also works: last = 3+19*4=79, S=10*(3+79)=820.',
      traps: 'Arithmetic slip in 19*4 or in addition.',
      keyFormula: 'S_n = n/2[2a + (n-1)d]',
      recognition: 'AP sum with given first terms => identify a,d,n.'
    },
    concept: 'Sum of arithmetic progression',
    commonMistakes: ['Off-by-one in (n-1) term'],
    tags: ['sequences']
  },
  {
    id: 'm_bin_1', subject: 'Mathematics', chapter: 'Binomial Theorem', topic: 'General Term',
    type: 'MCQ', difficulty: 'Medium', origin: 'Pattern-based',
    statement: 'The coefficient of x⁵ in the expansion of (x + 3/x²)¹¹ is:',
    options: [{id:'A',text:'4455'},{id:'B',text:'1485'},{id:'C',text:'13365'},{id:'D',text:'495'}],
    correctAnswer: 'D',
    solution: {
      correctApproach: 'Write general term and equate power of x to 5.',
      steps: [
        'T_{r+1} = C(11,r) * x^(11-r) * (3/x²)^r = C(11,r) * 3^r * x^(11-3r).',
        'Set exponent: 11 - 3r = 5 => 3r = 6 => r = 2.',
        'Coefficient = C(11,2) * 3^2 = 55 * 9 = 495.'
      ],
      shortcut: 'Solve 11-3r=5 => r=2, then C(11,2)*9 = 495.',
      traps: 'Forgetting the 3^r factor (gives 55) or computing C(11,2) wrongly.',
      keyFormula: 'T_{r+1} = C(n,r) a^(n-r) b^r',
      recognition: 'Binomial with x in denominator => solve linear exponent equation for r.'
    },
    concept: 'General term of binomial expansion',
    commonMistakes: ['Exponent arithmetic', 'Forgetting 3^r factor'],
    tags: ['binomial']
  },
  {
    id:'p_shm_1', subject:'Physics', chapter:'Oscillations', topic:'Simple Harmonic Motion',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'A particle executes SHM with amplitude A. At what displacement from mean position is its kinetic energy equal to its potential energy?',
    options:[{id:'A',text:'A/2'},{id:'B',text:'A/√2'},{id:'C',text:'A/√3'},{id:'D',text:'A'}],
    correctAnswer:'B',
    solution:{correctApproach:'In SHM, KE = (1/2)mω²(A²-x²), PE = (1/2)mω²x². Set equal.',steps:['(1/2)mω²(A²-x²) = (1/2)mω²x²','A² - x² = x² => A² = 2x²','x = A/√2.'],shortcut:'KE=PE at x = A/√2.',traps:'A/2 is a common wrong guess.',keyFormula:'KE = (1/2)mω²(A²-x²), PE=(1/2)mω²x²',recognition:'KE=PE in SHM => x=A/√2.'},
    concept:'Energy distribution in SHM', commonMistakes:['Using A/2'], tags:['shm']
  },
  {
    id:'p_waves_1', subject:'Physics', chapter:'Waves', topic:'Sound Waves',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The speed of sound in air at 0°C is 330 m/s. Its speed (in m/s) at 273°C is ______.',
    correctAnswer:'466.7',
    solution:{correctApproach:'Speed of sound ∝ √T (absolute temperature).',steps:['T1 = 273 K, T2 = 273+273 = 546 K.','v2 = v1 * sqrt(T2/T1) = 330 * sqrt(2) = 330 * 1.414 = 466.7 m/s.'],shortcut:'Double absolute temp => speed * sqrt(2).',traps:'Using Celsius ratio (infinite) instead of Kelvin.',keyFormula:'v ∝ √T(K)',recognition:'Sound speed with temperature => use Kelvin ratio.'},
    concept:'Speed of sound dependence on temperature', commonMistakes:['Using Celsius instead of Kelvin'], tags:['waves']
  },
  {
    id:'p_thermo_1', subject:'Physics', chapter:'Thermodynamics', topic:'First Law',
    type:'MCQ', difficulty:'Medium', origin:'Pattern-based',
    statement:'In an isothermal expansion of an ideal gas, which of the following is true?',
    options:[{id:'A',text:'ΔU = 0 and Q = W'},{id:'B',text:'Q = 0 and ΔU = -W'},{id:'C',text:'W = 0 and Q = ΔU'},{id:'D',text:'ΔU = 0 and Q = 0'}],
    correctAnswer:'A',
    solution:{correctApproach:'For ideal gas, internal energy depends only on temperature; isothermal means constant T.',steps:['Isothermal => ΔT = 0 => ΔU = nCvΔT = 0.','First law: Q = ΔU + W => Q = W.'],shortcut:'Isothermal ideal gas: ΔU=0, heat supplied = work done.',traps:'Confusing with adiabatic (Q=0).',keyFormula:'ΔU = nCvΔT, Q = ΔU + W',recognition:'Isothermal + ideal gas => ΔU=0.'},
    concept:'First law of thermodynamics in isothermal process', commonMistakes:['Confusing isothermal and adiabatic'], tags:['thermodynamics']
  },
  {
    id:'p_cap_1', subject:'Physics', chapter:'Electrostatics', topic:'Capacitance',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'A parallel plate capacitor has capacitance 10 μF. If the distance between plates is halved, the new capacitance (in μF) is ______.',
    correctAnswer:'20',
    solution:{correctApproach:'C = ε₀A/d, so C ∝ 1/d.',steps:['d becomes d/2.','C_new = ε₀A/(d/2) = 2ε₀A/d = 2C = 20 μF.'],shortcut:'Halve distance => double capacitance.',traps:'Inversely proportional — halving d doubles C.',keyFormula:'C = ε₀A/d',recognition:'Parallel plate capacitor geometry change => C ∝ A/d.'},
    concept:'Parallel plate capacitance', commonMistakes:['Direct instead of inverse proportion'], tags:['capacitance']
  },
  {
    id:'p_semi_1', subject:'Physics', chapter:'Semiconductors', topic:'Diodes',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'In a forward-biased p-n junction diode, the depletion region:',
    options:[{id:'A',text:'Widens'},{id:'B',text:'Narrows'},{id:'C',text:'Remains same'},{id:'D',text:'Disappears completely at any forward voltage'}],
    correctAnswer:'B',
    solution:{correctApproach:'Forward bias pushes majority carriers toward junction, reducing barrier.',steps:['Forward bias: p-side connected to positive, n-side to negative.','Applied field opposes built-in field.','Depletion width decreases; barrier potential reduces.'],shortcut:'Forward bias narrows depletion; reverse bias widens it.',traps:'Option D is wrong because it only fully disappears at high bias conceptually; standard answer is narrows.',keyFormula:'Depletion width ∝ sqrt(V_bi - V)',recognition:'Forward bias => narrower depletion, lower barrier.'},
    concept:'p-n junction biasing', commonMistakes:['Confusing forward and reverse bias effects'], tags:['semiconductors']
  },
  {
    id:'p_nuc_1', subject:'Physics', chapter:'Modern Physics', topic:'Nuclear Physics',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The half-life of a radioactive substance is 10 days. The fraction of the substance remaining after 30 days is 1/n. The value of n is ______.',
    correctAnswer:'8',
    solution:{correctApproach:'After each half-life, remaining halves.',steps:['30 days = 3 half-lives.','Remaining = (1/2)^3 = 1/8.','So n = 8.'],shortcut:'n_half_lives = t/T½; remaining = (1/2)^n.',traps:'Using 30/10=3 as the fraction directly.',keyFormula:'N = N₀(1/2)^(t/T½)',recognition:'Half-life problems => count number of half-lives.'},
    concept:'Radioactive decay and half-life', commonMistakes:['Linear decay assumption'], tags:['nuclear']
  },
  {
    id:'p_ac_1', subject:'Physics', chapter:'Alternating Current', topic:'LCR Circuit',
    type:'MCQ', difficulty:'Medium', origin:'Pattern-based',
    statement:'In a series LCR circuit at resonance, the impedance is:',
    options:[{id:'A',text:'R'},{id:'B',text:'√(R² + (XL-XC)²)'},{id:'C',text:'Zero'},{id:'D',text:'Maximum'}],
    correctAnswer:'A',
    solution:{correctApproach:'At resonance XL = XC, so impedance Z = √(R² + (XL-XC)²) = R.',steps:['Z = √(R² + (X_L - X_C)²).','Resonance condition: X_L = X_C.','Therefore Z = R (minimum).'],shortcut:'Resonance => Z=R (minimum), current maximum.',traps:'Option C confuses impedance with reactance.',keyFormula:'Z = √(R²+(XL-XC)²)',recognition:'Series LCR resonance => impedance minimum = R.'},
    concept:'Resonance in series LCR circuit', commonMistakes:['Saying impedance is zero'], tags:['ac']
  },
  {
    id:'p_fluid_1', subject:'Physics', chapter:'Mechanical Properties of Fluids', topic:'Bernoulli',
    type:'MCQ', difficulty:'Medium', origin:'Pattern-based',
    statement:'Water flows through a horizontal pipe of varying cross-section. At a point where pressure is 2 × 10⁴ Pa, velocity is 2 m/s. At another point where velocity is 4 m/s, pressure is: (ρ = 1000 kg/m³)',
    options:[{id:'A',text:'1.4 × 10⁴ Pa'},{id:'B',text:'2.6 × 10⁴ Pa'},{id:'C',text:'1.0 × 10⁴ Pa'},{id:'D',text:'0.8 × 10⁴ Pa'}],
    correctAnswer:'A',
    solution:{correctApproach:'Apply Bernoulli\'s equation for horizontal pipe (same height).',steps:['P1 + (1/2)ρv1² = P2 + (1/2)ρv2².','20000 + (1/2)*1000*4 = P2 + (1/2)*1000*16.','20000 + 2000 = P2 + 8000.','P2 = 22000 - 8000 = 14000 = 1.4 × 10⁴ Pa.'],shortcut:'Faster flow => lower pressure.',traps:'Sign/arithmetic errors.',keyFormula:'P + (1/2)ρv² + ρgh = constant',recognition:'Horizontal pipe, speed change => Bernoulli.'},
    concept:'Bernoulli\'s principle', commonMistakes:['Arithmetic errors','Forgetting 1/2 factor'], tags:['fluids']
  },
  {
    id:'p_emw_1', subject:'Physics', chapter:'Electromagnetic Waves', topic:'EM Spectrum',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'Which of the following electromagnetic waves has the highest frequency?',
    options:[{id:'A',text:'Microwaves'},{id:'B',text:'X-rays'},{id:'C',text:'Ultraviolet rays'},{id:'D',text:'Radio waves'}],
    correctAnswer:'B',
    solution:{correctApproach:'Recall EM spectrum order by increasing frequency.',steps:['Order by increasing frequency: Radio < Microwave < Infrared < Visible < UV < X-rays < Gamma rays.','Among given options, X-rays have highest frequency.'],shortcut:'R M I V U X G (increasing frequency).',traps:'Confusing UV and X-rays.',keyFormula:'c = fλ',recognition:'EM spectrum ordering question.'},
    concept:'Electromagnetic spectrum ordering', commonMistakes:['Mixing UV and X-ray positions'], tags:['em-waves']
  },
  {
    id:'c_per_1', subject:'Chemistry', chapter:'Classification of Elements and Periodicity', topic:'Periodic Trends',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'Which of the following has the smallest atomic radius?',
    options:[{id:'A',text:'Na'},{id:'B',text:'Mg'},{id:'C',text:'Al'},{id:'D',text:'Si'}],
    correctAnswer:'D',
    solution:{correctApproach:'Across a period (left to right), atomic radius decreases due to increasing effective nuclear charge.',steps:['All are in period 3: Na, Mg, Al, Si.','Nuclear charge increases left to right, same shell.','Radius decreases: Na > Mg > Al > Si.'],shortcut:'Across period => radius decreases.',traps:'Confusing with down-group trend.',keyFormula:'Atomic radius decreases across period',recognition:'Same-period comparison => leftmost is largest.'},
    concept:'Periodic trend of atomic radius', commonMistakes:['Reversing trend'], tags:['periodicity']
  },
  {
    id:'c_hydro_1', subject:'Chemistry', chapter:'Hydrocarbons', topic:'Alkenes',
    type:'MCQ', difficulty:'Medium', origin:'Pattern-based',
    statement:'The major product of reaction of propene with HBr in presence of peroxide is:',
    options:[{id:'A',text:'2-bromopropane'},{id:'B',text:'1-bromopropane'},{id:'C',text:'1,2-dibromopropane'},{id:'D',text:'Propane'}],
    correctAnswer:'B',
    solution:{correctApproach:'Peroxide effect (Kharasch effect) gives anti-Markovnikov addition of HBr to unsymmetrical alkenes.',steps:['Propene: CH3-CH=CH2.','HBr + peroxide => free radical addition (anti-Markovnikov).','Br attaches to less substituted carbon (C1).','Product: CH3-CH2-CH2Br (1-bromopropane).'],shortcut:'HBr + peroxide = anti-Markovnikov (only HBr, not HCl/HI).',traps:'Option A is Markovnikov product (without peroxide). Very common trap.',keyFormula:'Peroxide effect / Kharasch effect (HBr only)',recognition:'Alkene + HBr + peroxide => anti-Markovnikov.'},
    concept:'Anti-Markovnikov addition (peroxide effect)', commonMistakes:['Applying Markovnikov rule when peroxide is present'], tags:['hydrocarbons']
  },
  {
    id:'c_sol_1', subject:'Chemistry', chapter:'Solutions', topic:'Raoult\'s Law',
    type:'NUMERICAL', difficulty:'Medium', origin:'Pattern-based',
    statement:'The vapour pressure of pure water at 25°C is 24 mmHg. When a non-volatile solute is added, vapour pressure becomes 23.76 mmHg. The mole fraction of solute is ______ (give answer as decimal).',
    correctAnswer:'0.01',
    solution:{correctApproach:'Use relative lowering of vapour pressure = mole fraction of solute.',steps:['(P° - P)/P° = x_solute.','(24 - 23.76)/24 = 0.24/24 = 0.01.'],shortcut:'Relative lowering = mole fraction of solute.',traps:'Using mole fraction of solvent by mistake.',keyFormula:'ΔP/P° = x_solute',recognition:'Non-volatile solute vapour pressure lowering => Raoult law.'},
    concept:'Raoult\'s law - relative lowering of vapour pressure', commonMistakes:['Inverting ratio','Confusing solute and solvent mole fraction'], tags:['solutions']
  },
  {
    id:'c_biomol_1', subject:'Chemistry', chapter:'Biomolecules', topic:'Amino Acids',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'Which of the following is an essential amino acid?',
    options:[{id:'A',text:'Glycine'},{id:'B',text:'Alanine'},{id:'C',text:'Valine'},{id:'D',text:'Glutamic acid'}],
    correctAnswer:'C',
    solution:{correctApproach:'Essential amino acids cannot be synthesized by human body and must be obtained from diet.',steps:['Essential amino acids include Valine, Leucine, Isoleucine, Lysine, Methionine, Phenylalanine, Threonine, Tryptophan, Histidine (and Arginine for children).','Glycine, Alanine, Glutamic acid are non-essential.'],shortcut:'PVT TIM HALL is a common mnemonic.',traps:'Confusing essential vs non-essential.',keyFormula:'N/A - classification fact',recognition:'Essential amino acid = must come from diet.'},
    concept:'Essential amino acids', commonMistakes:['Guessing without memorizing key ones'], tags:['biomolecules']
  },
  {
    id:'c_pblock_1', subject:'Chemistry', chapter:'p-Block Elements', topic:'Group 16',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'The most electronegative element in Group 16 is:',
    options:[{id:'A',text:'Sulfur'},{id:'B',text:'Oxygen'},{id:'C',text:'Selenium'},{id:'D',text:'Tellurium'}],
    correctAnswer:'B',
    solution:{correctApproach:'Electronegativity decreases down a group.',steps:['Group 16: O, S, Se, Te, Po.','Electronegativity decreases down the group.','Oxygen is at top => most electronegative.'],shortcut:'O is second most electronegative element overall (after F).',traps:'None major.',keyFormula:'Electronegativity trend: decreases down group',recognition:'Top of group => highest electronegativity.'},
    concept:'Periodic trend in electronegativity', commonMistakes:['Confusing with electron gain enthalpy exception for O/S'], tags:['p-block']
  },
  {
    id:'c_dblock_1', subject:'Chemistry', chapter:'d and f Block Elements', topic:'Transition Metals',
    type:'MCQ', difficulty:'Medium', origin:'Pattern-based',
    statement:'Which of the following ions is colourless in aqueous solution?',
    options:[{id:'A',text:'Cu²⁺'},{id:'B',text:'Fe²⁺'},{id:'C',text:'Zn²⁺'},{id:'D',text:'Ni²⁺'}],
    correctAnswer:'C',
    solution:{correctApproach:'Colour in transition metal ions is due to d-d transitions; requires partially filled d orbitals.',steps:['Zn²⁺: [Ar] 3d¹⁰ — completely filled d-orbital, no d-d transition possible.','Cu²⁺: 3d⁹ (coloured, blue). Fe²⁺: 3d⁶ (pale green). Ni²⁺: 3d⁸ (green).'],shortcut:'d⁰ and d¹⁰ ions are colourless.',traps:'Students sometimes pick Cu²⁺ confusing copper metal color.',keyFormula:'Colour requires partially filled d subshell',recognition:'d10 or d0 => colourless.'},
    concept:'Colour of transition metal ions', commonMistakes:['Not checking d-electron configuration'], tags:['d-block']
  },
  {
    id:'c_ald_1', subject:'Chemistry', chapter:'Aldehydes Ketones and Carboxylic Acids', topic:'Aldol Reaction',
    type:'MCQ', difficulty:'Medium', origin:'Pattern-based',
    statement:'Which compound undergoes aldol condensation?',
    options:[{id:'A',text:'HCHO'},{id:'B',text:'C₆H₅CHO'},{id:'C',text:'CH₃CHO'},{id:'D',text:'(CH₃)₃CCHO'}],
    correctAnswer:'C',
    solution:{correctApproach:'Aldol condensation requires at least one alpha-hydrogen.',steps:['CH₃CHO (acetaldehyde) has 3 alpha-hydrogens => undergoes aldol condensation.','HCHO has no alpha-carbon/hydrogen.','C₆H₅CHO has no alpha-hydrogen.','(CH₃)₃CCHO has no alpha-hydrogen (alpha carbon is quaternary).'],shortcut:'Aldol needs α-H; no α-H => Cannizzaro (for aldehydes without α-H).',traps:'HCHO and benzaldehyde undergo Cannizzaro, not aldol.',keyFormula:'Aldol condensation requires α-hydrogen',recognition:'Check for alpha-hydrogen presence.'},
    concept:'Aldol condensation condition', commonMistakes:['Confusing aldol and Cannizzaro conditions'], tags:['aldehydes']
  },
  {
    id:'c_poly_1', subject:'Chemistry', chapter:'Polymers', topic:'Classification',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'Nylon-6,6 is an example of:',
    options:[{id:'A',text:'Addition polymer'},{id:'B',text:'Condensation polymer'},{id:'C',text:'Natural polymer'},{id:'D',text:'Elastomer'}],
    correctAnswer:'B',
    solution:{correctApproach:'Nylon-6,6 is formed by condensation of hexamethylenediamine and adipic acid with loss of water.',steps:['Monomers: hexamethylenediamine (6C) + adipic acid (6C).','Polymerization releases water molecules.','This is condensation polymerization. Also a polyamide (fiber).'],shortcut:'Nylons, polyesters, bakelite = condensation polymers.',traps:'Confusing with addition polymers like polythene.',keyFormula:'Condensation polymer = polymerization with elimination of small molecule',recognition:'Nylon formed from diamine + diacid => condensation.'},
    concept:'Condensation polymerization', commonMistakes:['Classifying nylon as addition polymer'], tags:['polymers']
  },
  {
    id:'c_env_1', subject:'Chemistry', chapter:'Environmental Chemistry', topic:'Pollution',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'The gas responsible for Bhopal gas tragedy was:',
    options:[{id:'A',text:'Phosgene'},{id:'B',text:'Methyl isocyanate'},{id:'C',text:'Carbon monoxide'},{id:'D',text:'Sulphur dioxide'}],
    correctAnswer:'B',
    solution:{correctApproach:'Factual recall: Bhopal gas tragedy (1984) involved MIC leak from Union Carbide plant.',steps:['Methyl isocyanate (CH₃NCO, MIC) leaked in Bhopal, 1984.'],shortcut:'Bhopal = MIC.',traps:'Phosgene was also used at the plant but MIC was the leaked gas.',keyFormula:'N/A',recognition:'Common JEE fact-based question.'},
    concept:'Environmental chemistry - industrial disasters', commonMistakes:['Confusing MIC with phosgene'], tags:['environmental']
  },
  {
    id:'m_sets_1', subject:'Mathematics', chapter:'Sets Relations and Functions', topic:'Sets',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'If A and B are two sets such that n(A)=20, n(B)=28 and n(A∪B)=36, then n(A∩B) is:',
    options:[{id:'A',text:'12'},{id:'B',text:'8'},{id:'C',text:'10'},{id:'D',text:'16'}],
    correctAnswer:'A',
    solution:{correctApproach:'Use n(A∪B)=n(A)+n(B)-n(A∩B).',steps:['36 = 20 + 28 - n(A∩B).','n(A∩B) = 48 - 36 = 12.'],shortcut:'Intersection = sum - union.',traps:'Arithmetic error.',keyFormula:'n(A∪B)=n(A)+n(B)-n(A∩B)',recognition:'Two-set cardinality => inclusion-exclusion.'},
    concept:'Inclusion-exclusion principle', commonMistakes:['Adding instead of subtracting'], tags:['sets']
  },
  {
    id:'m_complex_1', subject:'Mathematics', chapter:'Complex Numbers', topic:'Modulus',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'If z = 3 + 4i, then |z| is ______.',
    correctAnswer:'5',
    solution:{correctApproach:'|z| = sqrt(a²+b²).',steps:['|z| = sqrt(3² + 4²) = sqrt(9+16) = sqrt(25) = 5.'],shortcut:'3-4-5 triangle.',traps:'None.',keyFormula:'|a+bi| = √(a²+b²)',recognition:'Modulus of complex number.'},
    concept:'Modulus of a complex number', commonMistakes:['Forgetting square root'], tags:['complex-numbers']
  },
  {
    id:'m_mat_1', subject:'Mathematics', chapter:'Matrices and Determinants', topic:'Determinants',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'If A is a 3×3 matrix and |A| = 5, then |2A| is:',
    options:[{id:'A',text:'10'},{id:'B',text:'40'},{id:'C',text:'20'},{id:'D',text:'80'}],
    correctAnswer:'B',
    solution:{correctApproach:'For n×n matrix, |kA| = k^n |A|.',steps:['n=3, k=2.','|2A| = 2³ * |A| = 8 * 5 = 40.'],shortcut:'Multiply by k^n, not k.',traps:'Option A uses 2*5=10 (forgets power n). Very common trap.',keyFormula:'|kA| = k^n |A| for n×n matrix',recognition:'Scalar multiple of determinant => k^n factor.'},
    concept:'Property of determinants', commonMistakes:['Using k instead of k^n'], tags:['matrices']
  },
  {
    id:'m_perm_1', subject:'Mathematics', chapter:'Permutations and Combinations', topic:'Combinations',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The value of C(10,3) is ______.',
    correctAnswer:'120',
    solution:{correctApproach:'C(n,r)=n!/(r!(n-r)!).',steps:['C(10,3)=10*9*8/(3*2*1)=720/6=120.'],shortcut:'10*9*8/6.',traps:'Arithmetic.',keyFormula:'C(n,r)=n!/(r!(n-r)!)',recognition:'Direct combination.'},
    concept:'Combinations', commonMistakes:['Arithmetic errors'], tags:['pnc']
  },
  {
    id:'m_lim_1', subject:'Mathematics', chapter:'Limits Continuity and Differentiability', topic:'Limits',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'lim(x→0) (sin x / x) equals:',
    options:[{id:'A',text:'0'},{id:'B',text:'1'},{id:'C',text:'∞'},{id:'D',text:'Does not exist'}],
    correctAnswer:'B',
    solution:{correctApproach:'Standard limit.',steps:['Standard result: lim(x→0) sin x / x = 1 (x in radians).'],shortcut:'Memorize standard limit.',traps:'Only true when x is in radians.',keyFormula:'lim(x→0) sinx/x = 1',recognition:'Standard trigonometric limit.'},
    concept:'Standard limits', commonMistakes:['Applying when x not in radians (in calculus context usually radians)'], tags:['limits']
  },
  {
    id:'m_int_1', subject:'Mathematics', chapter:'Integrals', topic:'Definite Integration',
    type:'MCQ', difficulty:'Medium', origin:'Pattern-based',
    statement:'∫₀^(π/2) sin²x dx equals:',
    options:[{id:'A',text:'π/2'},{id:'B',text:'π/4'},{id:'C',text:'π'},{id:'D',text:'1'}],
    correctAnswer:'B',
    solution:{correctApproach:'Use identity sin²x = (1-cos2x)/2 or Wallis/formula.',steps:['sin²x = (1-cos2x)/2.','∫₀^(π/2) (1-cos2x)/2 dx = (1/2)[x - sin2x/2]₀^(π/2).','= (1/2)[(π/2 - 0) - (0)] = π/4.'],shortcut:'∫₀^(π/2) sin²x dx = ∫₀^(π/2) cos²x dx = π/4.',traps:'Forgetting the 1/2 factor.',keyFormula:'∫₀^(π/2) sin²x dx = π/4',recognition:'Standard definite integral.'},
    concept:'Definite integration using identities', commonMistakes:['Wrong identity application'], tags:['integration']
  },
  {
    id:'m_diff_1', subject:'Mathematics', chapter:'Differential Equations', topic:'Order and Degree',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'The order and degree of the differential equation (d²y/dx²)³ + (dy/dx)⁵ + y = 0 are:',
    options:[{id:'A',text:'Order 2, Degree 3'},{id:'B',text:'Order 2, Degree 5'},{id:'C',text:'Order 3, Degree 2'},{id:'D',text:'Order 1, Degree 5'}],
    correctAnswer:'A',
    solution:{correctApproach:'Order = highest derivative order; Degree = power of highest order derivative (when polynomial in derivatives).',steps:['Highest derivative is d²y/dx² => order = 2.','Power of d²y/dx² is 3 => degree = 3.'],shortcut:'Order from highest derivative, degree from its power.',traps:'Option B takes power of dy/dx instead of highest order derivative.',keyFormula:'Order = highest derivative; Degree = power of highest derivative',recognition:'Read order first, then degree of that derivative.'},
    concept:'Order and degree of differential equation', commonMistakes:['Using degree of wrong derivative'], tags:['differential-equations']
  },
  {
    id:'m_vec_1', subject:'Mathematics', chapter:'Vector Algebra', topic:'Dot Product',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'If |a|=3, |b|=4 and a·b=6, then the angle between a and b is:',
    options:[{id:'A',text:'30°'},{id:'B',text:'45°'},{id:'C',text:'60°'},{id:'D',text:'90°'}],
    correctAnswer:'C',
    solution:{correctApproach:'Use a·b = |a||b|cosθ.',steps:['cosθ = (a·b)/(|a||b|) = 6/(3*4) = 6/12 = 1/2.','θ = 60°.'],shortcut:'cosθ = 1/2 => 60°.',traps:'None.',keyFormula:'a·b = |a||b|cosθ',recognition:'Angle between vectors => dot product formula.'},
    concept:'Dot product and angle between vectors', commonMistakes:['Arithmetic errors'], tags:['vectors']
  },
  {
    id:'m_prob_1', subject:'Mathematics', chapter:'Probability', topic:'Basic Probability',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'Two dice are thrown. The probability that the sum is 7 is:',
    options:[{id:'A',text:'1/6'},{id:'B',text:'1/12'},{id:'C',text:'7/36'},{id:'D',text:'5/36'}],
    correctAnswer:'A',
    solution:{correctApproach:'Count favourable outcomes over total 36.',steps:['Favourable pairs for sum 7: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6 outcomes.','Total = 36.','P = 6/36 = 1/6.'],shortcut:'Sum 7 has 6 favourable outcomes (most common sum).',traps:'Option C confuses sum value with count.',keyFormula:'P = favourable/total',recognition:'Two dice sum probability.'},
    concept:'Classical probability', commonMistakes:['Miscounting favourable outcomes'], tags:['probability']
  },
  {
    id:'m_coord_1', subject:'Mathematics', chapter:'Coordinate Geometry', topic:'Straight Lines',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The distance between the parallel lines 3x + 4y = 5 and 3x + 4y = 15 is ______.',
    correctAnswer:'2',
    solution:{correctApproach:'Distance between parallel lines ax+by+c1=0 and ax+by+c2=0 is |c1-c2|/sqrt(a²+b²).',steps:['Write as 3x+4y-5=0 and 3x+4y-15=0.','Distance = |(-5) - (-15)|/sqrt(3²+4²) = |10|/5 = 2.'],shortcut:'Difference of constants / 5.',traps:'Forgetting to normalize coefficients (they are same here).',keyFormula:'d = |c1-c2|/√(a²+b²)',recognition:'Parallel lines distance formula.'},
    concept:'Distance between parallel lines', commonMistakes:['Not making coefficients identical first'], tags:['coordinate-geometry']
  },
  {
    id:'m_3d_1', subject:'Mathematics', chapter:'Three Dimensional Geometry', topic:'Direction Cosines',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'If a line makes angles 90°, 60°, 30° with the positive directions of x, y, z axes respectively, its direction cosines are:',
    options:[{id:'A',text:'0, 1/2, √3/2'},{id:'B',text:'1, 1/2, √3/2'},{id:'C',text:'0, √3/2, 1/2'},{id:'D',text:'0, 1/2, 1/2'}],
    correctAnswer:'A',
    solution:{correctApproach:'Direction cosines are cos of angles with axes.',steps:['l = cos90° = 0.','m = cos60° = 1/2.','n = cos30° = √3/2.','Check: 0 + 1/4 + 3/4 = 1. OK.'],shortcut:'Just take cosines.',traps:'Option C swaps y and z cosines.',keyFormula:'l=cosα, m=cosβ, n=cosγ; l²+m²+n²=1',recognition:'Direction cosines = cosines of direction angles.'},
    concept:'Direction cosines', commonMistakes:['Swapping angles'], tags:['3d-geometry']
  },
  {
    id:'m_stat_1', subject:'Mathematics', chapter:'Statistics', topic:'Mean and Variance',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The mean of first 5 natural numbers is ______.',
    correctAnswer:'3',
    solution:{correctApproach:'Mean = sum/n.',steps:['Numbers: 1,2,3,4,5. Sum=15. Mean=15/5=3.'],shortcut:'Mean of first n natural numbers = (n+1)/2.',traps:'None.',keyFormula:'Mean = (n+1)/2 for first n natural numbers',recognition:'Direct formula.'},
    concept:'Mean of natural numbers', commonMistakes:['Including 0'], tags:['statistics']
  },
  {
    id:'c_kin_num2', subject:'Chemistry', chapter:'Chemical Kinetics', topic:'First Order Kinetics',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'A first order reaction has a rate constant k = 0.0693 s⁻¹. Its half-life (in seconds) is ______.',
    correctAnswer:'10',
    solution:{correctApproach:'For first order kinetics, t½ = 0.693/k.',steps:['t½ = 0.693 / 0.0693 = 10 s.'],shortcut:'0.693/k.',traps:'Using 0.693*k or 1/k.',keyFormula:'t½ = 0.693/k',recognition:'First order half-life from rate constant.'},
    concept:'First order half-life', commonMistakes:['Wrong formula'], tags:['kinetics']
  },
  {
    id:'c_thermo_num1', subject:'Chemistry', chapter:'Thermodynamics', topic:'Gibbs Energy',
    type:'NUMERICAL', difficulty:'Medium', origin:'Pattern-based',
    statement:'For a reaction, ΔH = -50 kJ/mol and ΔS = -100 J/(mol·K). At 298 K, ΔG (in kJ/mol) is approximately ______.',
    correctAnswer:'-20.2',
    solution:{correctApproach:'Use ΔG = ΔH - TΔS with consistent units.',steps:['ΔS = -100 J/(mol·K) = -0.1 kJ/(mol·K).','ΔG = -50 - 298*(-0.1) = -50 + 29.8 = -20.2 kJ/mol.'],shortcut:'Convert entropy to kJ before multiplying.',traps:'Using J and kJ together gives wrong answer.',keyFormula:'ΔG = ΔH - TΔS',recognition:'Spontaneity questions => Gibbs equation with unit consistency.'},
    concept:'Gibbs free energy', commonMistakes:['Unit mismatch','Sign error'], tags:['thermodynamics']
  },
  {
    id:'c_redox_num1', subject:'Chemistry', chapter:'Redox Reactions', topic:'Equivalent Weight',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The equivalent weight of KMnO₄ in acidic medium is ______ (molar mass = 158 g/mol).',
    correctAnswer:'31.6',
    solution:{correctApproach:'In acidic medium, Mn changes from +7 to +2 (5 electrons). Equivalent weight = molar mass/n-factor.',steps:['n-factor = 5.','Equivalent weight = 158/5 = 31.6 g/equiv.'],shortcut:'KMnO4 acidic n=5.',traps:'Using n=3 (basic/neutral) gives wrong value.',keyFormula:'Equivalent weight = molar mass / n-factor',recognition:'KMnO4 equivalent weight depends on reaction medium.'},
    concept:'Equivalent weight in redox', commonMistakes:['Wrong n-factor for medium'], tags:['redox']
  },
  {
    id:'c_org_num1', subject:'Chemistry', chapter:'General Organic Chemistry', topic:'Degree of Unsaturation',
    type:'NUMERICAL', difficulty:'Medium', origin:'Pattern-based',
    statement:'The degree of unsaturation (double bond equivalent) for a hydrocarbon with molecular formula C₆H₈ is ______.',
    correctAnswer:'3',
    solution:{correctApproach:'DBE = (2C + 2 - H)/2 for hydrocarbons.',steps:['DBE = (2*6 + 2 - 8)/2 = (12+2-8)/2 = 6/2 = 3.'],shortcut:'(2n+2-H)/2.',traps:'Forgetting +2 in formula.',keyFormula:'DBE = (2C+2+N-H-X)/2',recognition:'Molecular formula to rings/pi bonds => DBE formula.'},
    concept:'Degree of unsaturation', commonMistakes:['Formula error'], tags:['goc']
  },
  {
    id:'m_trig_num1', subject:'Mathematics', chapter:'Trigonometry', topic:'Trigonometric Identities',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'If sin θ = 3/5 and θ is acute, the value of cos θ is ______.',
    correctAnswer:'0.8',
    solution:{correctApproach:'Use sin²θ + cos²θ = 1.',steps:['cos²θ = 1 - (3/5)² = 1 - 9/25 = 16/25.','cos θ = 4/5 = 0.8 (positive since θ is acute).'],shortcut:'3-4-5 triangle.',traps:'Taking negative value for cos θ.',keyFormula:'sin²θ + cos²θ = 1',recognition:'Given one trig ratio and quadrant => find the other.'},
    concept:'Pythagorean trigonometric identity', commonMistakes:['Sign error'], tags:['trigonometry']
  },
  {
    id:'m_log_num1', subject:'Mathematics', chapter:'Logarithms', topic:'Logarithm Rules',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The value of log₂(16) is ______.',
    correctAnswer:'4',
    solution:{correctApproach:'Express 16 as power of 2.',steps:['16 = 2⁴.','log₂(16) = 4.'],shortcut:'log_a(a^n)=n.',traps:'Using log base 10.',keyFormula:'log_a(a^n)=n',recognition:'Base and argument are powers => direct.'},
    concept:'Logarithm definition', commonMistakes:['Base confusion'], tags:['logarithms']
  },
  {
    id:'m_pnc_num1', subject:'Mathematics', chapter:'Permutations and Combinations', topic:'Permutations',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The number of permutations of the letters of the word "STOP" is ______.',
    correctAnswer:'24',
    solution:{correctApproach:'All 4 letters are distinct; permutations = 4!.',steps:['4! = 4×3×2×1 = 24.'],shortcut:'n! for n distinct objects.',traps:'Counting repeated letters incorrectly.',keyFormula:'n!',recognition:'Arrangement of distinct objects => factorial.'},
    concept:'Permutations of distinct objects', commonMistakes:['Arithmetic error'], tags:['pnc']
  },
  {
    id:'m_stat_num1', subject:'Mathematics', chapter:'Statistics', topic:'Variance',
    type:'NUMERICAL', difficulty:'Medium', origin:'Pattern-based',
    statement:'The variance of the numbers 1, 2, 3, 4, 5 is ______ (give answer as a decimal).',
    correctAnswer:'2',
    solution:{correctApproach:'Variance = mean of squared deviations from mean.',steps:['Mean = 3.','Deviations: -2, -1, 0, 1, 2. Squares: 4,1,0,1,4. Sum = 10.','Variance = 10/5 = 2.'],shortcut:'For first n natural numbers, variance = (n²-1)/12 = 24/12=2.',traps:'Using n-1 denominator (sample variance).',keyFormula:'σ² = Σ(x-mean)²/n',recognition:'Population variance of a data set.'},
    concept:'Variance', commonMistakes:['Using sample variance denominator'], tags:['statistics']
  },
  {
    id:'p_energy_1', subject:'Physics', chapter:'Work Energy Power', topic:'Power',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'A body of mass 2 kg is lifted at a constant speed of 1 m/s vertically. The power delivered against gravity is: (g = 10 m/s²)',
    options:[{id:'A',text:'10 W'},{id:'B',text:'20 W'},{id:'C',text:'5 W'},{id:'D',text:'2 W'}],
    correctAnswer:'B',
    solution:{correctApproach:'At constant speed, force applied equals weight; power = force × velocity.',steps:['F = mg = 2×10 = 20 N.','P = Fv = 20×1 = 20 W.'],shortcut:'P = mgv for vertical lifting at constant speed.',traps:'Using m instead of mg.',keyFormula:'P = F·v',recognition:'Constant speed vertical lift => P=mgv.'},
    concept:'Power against gravity', commonMistakes:['Forgetting g'], tags:['work-power']
  },
  {
    id:'p_impulse_1', subject:'Physics', chapter:'Laws of Motion', topic:'Impulse',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'A force of 20 N acts on a body for 0.1 s. The impulse imparted is:',
    options:[{id:'A',text:'2 N s'},{id:'B',text:'200 N s'},{id:'C',text:'0.5 N s'},{id:'D',text:'20 N s'}],
    correctAnswer:'A',
    solution:{correctApproach:'Impulse = force × time = change in momentum.',steps:['J = FΔt = 20×0.1 = 2 N s.'],shortcut:'Multiply F and Δt.',traps:'Unit is N·s, not N/s.',keyFormula:'J = FΔt = Δp',recognition:'Force acting for short time => impulse.'},
    concept:'Impulse-momentum', commonMistakes:['Unit errors'], tags:['nlm']
  },
  {
    id:'p_electric_field_1', subject:'Physics', chapter:'Electrostatics', topic:'Electric Field',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'The electric field at a distance r from a point charge q is:',
    options:[{id:'A',text:'kq/r'},{id:'B',text:'kq/r²'},{id:'C',text:'kq²/r'},{id:'D',text:'k/r²'}],
    correctAnswer:'B',
    solution:{correctApproach:'Use Coulomb\'s law definition of field: E = F/q₀.',steps:['Force on test charge q₀ due to q: F = kqq₀/r².','E = F/q₀ = kq/r².'],shortcut:'Point charge field = kq/r².',traps:'Confusing with potential kq/r.',keyFormula:'E = kq/r²',recognition:'Point charge electric field.'},
    concept:'Electric field of point charge', commonMistakes:['Confusing field and potential'], tags:['electrostatics']
  },
  {
    id:'p_momentum_1', subject:'Physics', chapter:'Laws of Motion', topic:'Conservation of Momentum',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'A 2 kg cart moving at 3 m/s collides and sticks to a stationary 1 kg cart. Their common speed is:',
    options:[{id:'A',text:'1 m/s'},{id:'B',text:'2 m/s'},{id:'C',text:'3 m/s'},{id:'D',text:'4 m/s'}],
    correctAnswer:'B',
    solution:{correctApproach:'Use conservation of linear momentum for perfectly inelastic collision.',steps:['m1v1 + m2v2 = (m1+m2)v.','2×3 + 1×0 = 3v => v = 2 m/s.'],shortcut:'v = m1v1/(m1+m2).',traps:'Assuming equal speeds before collision.',keyFormula:'m1v1+m2v2=(m1+m2)v',recognition:'Sticking together => perfectly inelastic collision.'},
    concept:'Conservation of momentum', commonMistakes:['Arithmetic error'], tags:['momentum']
  },
  {
    id:'c_atom_num2', subject:'Chemistry', chapter:'Atomic Structure', topic:'de Broglie Wavelength',
    type:'NUMERICAL', difficulty:'Medium', origin:'Pattern-based',
    statement:'The de Broglie wavelength of an electron accelerated through 100 V is approximately ______ pm. (Use λ(Å)=12.27/√V)',
    correctAnswer:'122.7',
    solution:{correctApproach:'Use de Broglie wavelength shortcut for electrons accelerated through potential V.',steps:['λ(Å)=12.27/√100 = 12.27/10 = 1.227 Å.','1 Å = 100 pm, so λ = 122.7 pm.'],shortcut:'λ(Å)=12.27/√V.',traps:'Unit conversion Å to pm (×100).',keyFormula:'λ = h/√(2meV)',recognition:'Electron accelerated through voltage => shortcut formula.'},
    concept:'de Broglie wavelength', commonMistakes:['Unit conversion error'], tags:['atomic-structure']
  },
  {
    id:'c_solution_num2', subject:'Chemistry', chapter:'Solutions', topic:'Molality',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The molality of a solution containing 0.5 mol solute in 0.5 kg solvent is ______ mol/kg.',
    correctAnswer:'1',
    solution:{correctApproach:'Molality = moles of solute / mass of solvent in kg.',steps:['m = 0.5/0.5 = 1 mol/kg.'],shortcut:'mol per kg solvent.',traps:'Using volume instead of solvent mass.',keyFormula:'m = n_solute / kg_solvent',recognition:'Molality question => use kg solvent, not solution volume.'},
    concept:'Molality', commonMistakes:['Using total solution mass'], tags:['solutions']
  },
  {
    id:'c_poly_num1', subject:'Chemistry', chapter:'Polymers', topic:'Polymerization',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The number of monomer units in a polymer of degree of polymerization 500 and monomer molar mass 100 g/mol is ______ (molar mass in g/mol).',
    correctAnswer:'50000',
    solution:{correctApproach:'Polymer molar mass = degree of polymerization × monomer molar mass.',steps:['M = 500 × 100 = 50000 g/mol.'],shortcut:'DP × monomer mass.',traps:'Dividing instead of multiplying.',keyFormula:'M = DP × M_monomer',recognition:'Degree of polymerization => multiply by monomer mass.'},
    concept:'Degree of polymerization', commonMistakes:['Arithmetic inversion'], tags:['polymers']
  },
  {
    id:'m_fn_1', subject:'Mathematics', chapter:'Sets Relations and Functions', topic:'Functions',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'If f(x) = 2x + 3, then f(2) is:',
    options:[{id:'A',text:'5'},{id:'B',text:'7'},{id:'C',text:'6'},{id:'D',text:'8'}],
    correctAnswer:'B',
    solution:{correctApproach:'Substitute x=2 into f(x).',steps:['f(2)=2×2+3=7.'],shortcut:'Direct substitution.',traps:'Arithmetic error.',keyFormula:'f(a)=expression evaluated at x=a',recognition:'Function evaluation => substitute.'},
    concept:'Evaluating a function', commonMistakes:['Arithmetic error'], tags:['functions']
  },
  {
    id:'m_invtrig_1', subject:'Mathematics', chapter:'Inverse Trigonometry', topic:'Principal Values',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'The principal value of sin⁻¹(1/2) is:',
    options:[{id:'A',text:'π/6'},{id:'B',text:'5π/6'},{id:'C',text:'π/3'},{id:'D',text:'π/2'}],
    correctAnswer:'A',
    solution:{correctApproach:'Principal branch of sin⁻¹ is [-π/2, π/2].',steps:['sin(π/6)=1/2 and π/6 lies in principal range.','So sin⁻¹(1/2)=π/6.'],shortcut:'Remember sin30°=1/2.',traps:'5π/6 also has sin 1/2 but is outside principal range.',keyFormula:'Range of sin⁻¹: [-π/2,π/2]',recognition:'Inverse trig principal value => check range.'},
    concept:'Principal values of inverse trigonometric functions', commonMistakes:['Using value outside principal range'], tags:['inverse-trigonometry']
  },
  {
    id:'m_conic_1', subject:'Mathematics', chapter:'Conic Sections', topic:'Circle',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'The radius of the circle x² + y² = 16 is:',
    options:[{id:'A',text:'4'},{id:'B',text:'16'},{id:'C',text:'8'},{id:'D',text:'2'}],
    correctAnswer:'A',
    solution:{correctApproach:'Compare with standard circle x²+y²=r².',steps:['r²=16 => r=4.'],shortcut:'r = sqrt(constant).',traps:'Choosing 16 instead of sqrt(16).',keyFormula:'x²+y²=r²',recognition:'Circle centered at origin.'},
    concept:'Equation of circle', commonMistakes:['Forgetting square root'], tags:['conic-sections']
  },
  {
    id:'m_mat_det2', subject:'Mathematics', chapter:'Matrices and Determinants', topic:'Determinants',
    type:'MCQ', difficulty:'Easy', origin:'Pattern-based',
    statement:'The determinant of the matrix [[1,2],[3,4]] is:',
    options:[{id:'A',text:'-2'},{id:'B',text:'2'},{id:'C',text:'10'},{id:'D',text:'-10'}],
    correctAnswer:'A',
    solution:{correctApproach:'For 2×2 matrix, det = ad - bc.',steps:['det = 1×4 - 2×3 = 4 - 6 = -2.'],shortcut:'ad-bc.',traps:'Arithmetic or sign error.',keyFormula:'|[[a,b],[c,d]]|=ad-bc',recognition:'2×2 determinant.'},
    concept:'2×2 determinant', commonMistakes:['Sign error'], tags:['matrices']
  },
  {
    id:'m_int_num2', subject:'Mathematics', chapter:'Integrals', topic:'Definite Integration',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The value of the definite integral ∫₀¹ 3x² dx is ______.',
    correctAnswer:'1',
    solution:{correctApproach:'Integrate using power rule.',steps:['∫3x² dx = x³.','Evaluate 0 to 1: 1³ - 0³ = 1.'],shortcut:'x³|₀¹ = 1.',traps:'Forgetting to evaluate limits.',keyFormula:'∫xⁿ dx = x^(n+1)/(n+1)',recognition:'Polynomial definite integral.'},
    concept:'Definite integration', commonMistakes:['Wrong power'], tags:['integration']
  },
  {
    id:'m_diff_num2', subject:'Mathematics', chapter:'Differential Equations', topic:'Order and Degree',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'The order of the differential equation (d³y/dx³) + y = 0 is ______.',
    correctAnswer:'3',
    solution:{correctApproach:'Order is the highest order derivative present.',steps:['Highest derivative is d³y/dx³.','Order = 3.'],shortcut:'Read the highest derivative.',traps:'Confusing order with degree.',keyFormula:'Order = highest derivative order',recognition:'Differential equation classification.'},
    concept:'Order of differential equation', commonMistakes:['Confusing order and degree'], tags:['differential-equations']
  },
  {
    id:'m_prob_num2', subject:'Mathematics', chapter:'Probability', topic:'Classical Probability',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'A fair coin is tossed once. The probability of getting head is ______ (give answer as decimal).',
    correctAnswer:'0.5',
    solution:{correctApproach:'Two equally likely outcomes, one favourable.',steps:['P(H)=1/2=0.5.'],shortcut:'1/2.',traps:'None.',keyFormula:'P=favourable/total',recognition:'Fair coin probability.'},
    concept:'Classical probability', commonMistakes:['None typical'], tags:['probability']
  },
  {
    id:'m_vec_num2', subject:'Mathematics', chapter:'Vector Algebra', topic:'Magnitude',
    type:'NUMERICAL', difficulty:'Easy', origin:'Pattern-based',
    statement:'If vector a = 3i + 4j, its magnitude is ______.',
    correctAnswer:'5',
    solution:{correctApproach:'Magnitude = sqrt(x²+y²).',steps:['|a|=sqrt(3²+4²)=sqrt(25)=5.'],shortcut:'3-4-5 triangle.',traps:'Adding components directly.',keyFormula:'|a|=√(x²+y²)',recognition:'Vector magnitude.'},
    concept:'Magnitude of a vector', commonMistakes:['Adding components'], tags:['vectors']
  },
];
