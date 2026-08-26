import { NoteDocument, DifficultyLevel, FileFormat } from '../services/db';

// Curated high-yield academic textbook covers
const SUBJECT_COVERS: Record<string, string[]> = {
  Physics: [
    'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1507413245164-6160d8298b31?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  Chemistry: [
    'https://images.unsplash.com/photo-1603126857599-f6e15782fa81?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514933651103-005eec06c04b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  Math: [
    'https://images.unsplash.com/photo-1509228468518-180dd4864904?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1635372722656-389f8ce94203?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  Biology: [
    'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1579154204601-01588f351e67?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  'Computer Science': [
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  History: [
    'https://images.unsplash.com/photo-1461360370896-922624d12aa1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1524661135-423995f22d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  English: [
    'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  Economics: [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ],
  Engineering: [
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1581092335397-9583fe92d232?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  ]
};

// Key Open Access Academic Repositories
const OER_REPOSITORIES = [
  { name: 'OpenStax (Rice University)', url: 'https://openstax.org/' },
  { name: 'NCERT Digital Textbook Repository', url: 'https://ncert.nic.in/textbook.php' },
  { name: 'LibreTexts Global Academic Library', url: 'https://libretexts.org/' },
  { name: 'MIT OpenCourseWare Open Textbooks', url: 'https://ocw.mit.edu/' },
  { name: 'Project Gutenberg STEM Academic Classics', url: 'https://www.gutenberg.org/' },
  { name: 'OER Commons Curated Digital Library', url: 'https://www.oercommons.org/' },
  { name: 'Open Textbook Library (Univ of Minnesota)', url: 'https://open.umn.edu/opentextbooks' },
  { name: 'Directory of Open Access Books (DOAB)', url: 'https://www.doabooks.org/' },
  { name: 'arXiv Open Scientific Monograph Series', url: 'https://arxiv.org/' }
];

// Subjects with sub-disciplines, topics, and canonical textbooks
const CURATED_SUBJECTS_METADATA = [
  {
    subject: 'Physics',
    classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'],
    authors: [
      'Prof. H.C. Verma', 'Halliday, Resnick & Walker', 'NCERT India', 'OpenStax College', 
      'Richard Feynman', 'I.E. Irodov', 'David J. Griffiths', 'Sears & Zemansky',
      'Prof. Walter Lewin', 'Serway & Jewett'
    ],
    formats: ['PDF', 'Interactive Notes', 'Formula Sheet', 'Summary Sheet', 'Handwritten Scan'],
    difficulties: ['Beginner', 'Intermediate', 'Advanced', 'Exam Ready', 'Olympiad'],
    titles: [
      'Concepts of Physics Volume 1: Mechanics & Heat',
      'Concepts of Physics Volume 2: Electrodynamics, Optics & Modern Physics',
      'University Physics with Modern Physics (Extended Edition)',
      'Fundamentals of Physics Extended Master Edition',
      'NCERT Physics Class 11 (Part 1 - Kinematics to Gravitation)',
      'NCERT Physics Class 11 (Part 2 - Thermodynamics & Waves)',
      'NCERT Physics Class 12 (Part 1 - Electrostatics to Magnetism)',
      'NCERT Physics Class 12 (Part 2 - Optics & Semiconductor Devices)',
      'Problems in General Physics (Irodov Complete Solutions & Methodologies)',
      'Introduction to Electrodynamics & Maxwell Equations',
      'Introduction to Quantum Mechanics & Schrödinger Wave Equations',
      'Classical Mechanics: Newtonian, Lagrangian & Hamiltonian Dynamics',
      'Optics & Wave Phenomena: Wavefronts, Diffraction & Polarisation',
      'Thermal Physics & Kinetic Theory of Gases Handbook',
      'Relativity & Astrophysics: Special & General Relativity Guide',
      'Solid State Physics & Semiconductor Band Theory',
      'Nuclear & Particle Physics Fundamental Course Notes',
      'Class 12 Board Physics 100 Most Important Derivations',
      'JEE Advanced Physics Supercharged Problem Bank',
      'NEET Physics 30-Year Chapterwise Solved Papers & Concept Maps',
      'Class 10 Physics: Light Reflection, Refraction & Electricity',
      'Class 9 Physics: Motion, Force, Work & Energy Comprehensive Guide',
      'Engineering Physics: Laser, Fiber Optics & Ultrasonics',
      'Quantum Field Theory & Particle Accelerators Intro',
      'Fluid Dynamics & Aerodynamics Principle Manual'
    ],
    topicsList: [
      ['Kinematics', 'Newton Laws of Motion', 'Work Power Energy', 'Rotational Dynamics', 'Gravitation'],
      ['Electrostatics', 'Gauss Law', 'Capacitors', 'Current Electricity', 'Kirchhoff Laws'],
      ['Magnetic Effects of Current', 'Biot-Savart Law', 'Electromagnetic Induction', 'AC Circuits'],
      ['Ray Optics', 'Wave Optics', 'Interference', 'Diffraction', 'Photoelectric Effect'],
      ['Dual Nature of Radiation', 'Bohr Model', 'Radioactivity', 'p-n Junction Diode', 'Logic Gates']
    ]
  },
  {
    subject: 'Chemistry',
    classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'],
    authors: [
      'Morrison & Boyd', 'J.D. Lee', 'O.P. Tandon', 'NCERT India', 'Paula Y. Bruice',
      'Peter Atkins', 'LibreTexts Chemistry', 'OpenStax Chemistry', 'Solomons & Fryhle',
      'I.L. Finar'
    ],
    formats: ['PDF', 'Formula Sheet', 'Handwritten Scan', 'Summary Sheet', 'Interactive Notes'],
    difficulties: ['Beginner', 'Intermediate', 'Advanced', 'Exam Ready', 'Olympiad'],
    titles: [
      'Organic Chemistry: Reaction Mechanisms & Stereochemistry',
      'Concise Inorganic Chemistry: Periodic Trends & Coordination Complexes',
      'Physical Chemistry: Thermodynamics, Equilibrium & Quantum Chemistry',
      'NCERT Chemistry Class 11 (Part 1 - Atomic Structure to Thermodynamics)',
      'NCERT Chemistry Class 11 (Part 2 - Redox & Hydrocarbons)',
      'NCERT Chemistry Class 12 (Part 1 - Solid State to Electrochemistry)',
      'NCERT Chemistry Class 12 (Part 2 - Aldehydes, Ketones & Biomolecules)',
      'Named Organic Reactions & Curly Arrow Electron Mechanisms Guide',
      'Coordination Chemistry: Crystal Field Theory & Ligand Field Models',
      'Chemical Kinetics & Catalysis Comprehensive Handbook',
      'Biochemistry: Enzymatic Pathways, Carbohydrates & Nucleic Acids',
      'Environmental Chemistry & Green Synthesis Principles',
      'Electrochemistry & Nernst Equation Master Class Notes',
      'Analytical Chemistry: Titrations, Chromatography & Spectroscopy',
      'JEE Advanced Organic Synthesis & Multi-Step Transformations',
      'NEET Chemistry 1000 Most Expected High-Yield Questions',
      'Class 10 Chemistry: Chemical Reactions, Acids Bases & Carbon Compounds',
      'Class 9 Chemistry: Matter in Our Surroundings & Atomic Structure',
      'Polymer Chemistry & Nanomaterials Modern Handbook',
      'Inorganic Qualitative Salt Analysis Laboratory Companion',
      'Surface Chemistry, Colloids & Adsorption Isotherms Guide',
      'Nuclear Chemistry & Radio-Isotopes in Medicine',
      'Physical Chemistry Formula Handbook & Quick Numericals',
      'Spectroscopic Methods: NMR, IR, UV-Vis & Mass Spectrometry'
    ],
    topicsList: [
      ['Atomic Structure', 'Quantum Numbers', 'Periodic Table', 'Chemical Bonding', 'VSEPR Theory'],
      ['Thermodynamics', 'Enthalpy', 'Entropy', 'Chemical Equilibrium', 'Le Chatelier Principle'],
      ['Reaction Mechanisms', 'Electrophilic Addition', 'SN1 & SN2 Substitution', 'Aldol Condensation'],
      ['Electrochemistry', 'Electrochemical Cells', 'Faraday Laws', 'Corrosion', 'Batteries'],
      ['Coordination Compounds', 'Isomerism', 'CFT', 'Biomolecules', 'Polymers & Drugs']
    ]
  },
  {
    subject: 'Math',
    classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'],
    authors: [
      'Prof. R.D. Sharma', 'James Stewart', 'Gilbert Strang', 'NCERT India', 'I.A. Maron',
      'Michael Spivak', 'S.L. Loney', 'OpenStax Math', 'MIT Mathematics', 'Terence Tao'
    ],
    formats: ['PDF', 'Formula Sheet', 'Interactive Notes', 'Handwritten Scan', 'Summary Sheet'],
    difficulties: ['Beginner', 'Intermediate', 'Advanced', 'Exam Ready', 'Olympiad'],
    titles: [
      'Calculus: Early Transcendentals Single & Multivariable',
      'Linear Algebra and Its Applications: Vectors, Matrices & Eigenvalues',
      'Plane Trigonometry & Coordinate Geometry Classics',
      'NCERT Mathematics Class 11 Complete Textbook & Solutions',
      'NCERT Mathematics Class 12 Complete Textbook (Part I & II)',
      'Problems in Calculus of One Variable (Maron Full Solved Guide)',
      'Differential Equations & Boundary Value Problems Handbook',
      'Real Analysis & Metric Spaces: Sequences, Series & Topology',
      'Abstract Algebra: Groups, Rings, Fields & Galois Theory',
      'Discrete Mathematics & Graph Theory for Computer Science',
      'Probability, Statistics & Stochastic Processes Manual',
      'Complex Analysis: Cauchy-Riemann Equations & Contour Integration',
      'Vector Calculus, Divergence & Stokes Theorem Guide',
      'JEE Advanced Mathematics 500 Challenging Coordinate & Vector Problems',
      'Class 12 Board Mathematics All Formulae, Theorems & Standard Proofs',
      'Class 10 Mathematics: Triangles, Circles, Trigonometry & Statistics',
      'Class 9 Mathematics: Number Systems, Polynomials & Euclidean Geometry',
      'Numerical Methods & Scientific Computing with Python',
      'Combinatorics, Permutations & Generating Functions',
      'Olympiad Number Theory & Diophantine Equations Toolkit',
      'Operations Research & Linear Programming Simplex Method',
      'Fourier Series & Integral Transforms for Engineers',
      'Mathematical Logic & Set Theory Foundations',
      'Financial Mathematics: Black-Scholes & Compound Interest Models'
    ],
    topicsList: [
      ['Limits & Continuity', 'Derivatives', 'Chain Rule', 'Definite Integrals', 'Differential Equations'],
      ['Matrices & Determinants', 'Eigenvalues', 'Vector Spaces', 'Dot & Cross Product', '3D Geometry'],
      ['Trigonometric Identities', 'Inverse Trigonometry', 'Heights & Distances', 'Sine & Cosine Rule'],
      ['Permutations & Combinations', 'Binomial Theorem', 'Probability & Bayes Theorem', 'Random Variables'],
      ['Complex Numbers', 'Quadratic Equations', 'Sequences & Series', 'Arithmetic & Geometric Progressions']
    ]
  },
  {
    subject: 'Biology',
    classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'],
    authors: [
      'Campbell & Reece', 'NCERT India', 'OpenStax Biology', 'Guyton & Hall', 'Lodish et al.',
      'Alberts (Molecular Biology of the Cell)', 'Dr. Pradeep Publications', 'Trueman Elementary Biology',
      'Lehninger Principles of Biochemistry', 'Raven & Johnson'
    ],
    formats: ['PDF', 'Summary Sheet', 'Interactive Notes', 'Handwritten Scan', 'Formula Sheet'],
    difficulties: ['Beginner', 'Intermediate', 'Advanced', 'Exam Ready', 'Olympiad'],
    titles: [
      'Campbell Biology: The World Standard General Biology Edition',
      'NCERT Biology Class 11 (Diversity, Morphology, Cell & Human Physiology)',
      'NCERT Biology Class 12 (Reproduction, Genetics, Biotech & Ecology)',
      'Molecular Biology of the Cell & Organelle Functions',
      'Textbook of Medical Physiology & Organ Systems',
      'Genetics: From Mendelian Heredity to CRISPR Gene Editing',
      'Human Anatomy & Dissection Atlas with Labeled Vector Diagrams',
      'Plant Physiology & Photosynthesis Light/Dark Reactions Guide',
      'Immunology & Pathogen Defense Mechanisms Master Notes',
      'Evolutionary Biology & Origin of Species Modern Synthesis',
      'Microbiology: Bacteriology, Virology & Microbial Culturing',
      'Biotechnology: Recombinant DNA Technology & PCR Methods',
      'Ecology & Biodiversity Conservation: Ecosystem Dynamics Handbook',
      'NEET Biology 36-Year NCERT Word-by-Word Line Breakdown',
      'Class 10 Biology: Life Processes, Control Coordination & Heredity',
      'Class 9 Biology: Fundamental Unit of Life & Tissues Anatomy',
      'Neurobiology & Brain Synaptic Transmission Notes',
      'Developmental Biology & Embryology Illustrated Notes',
      'Pharmacology Basics & Drug Receptor Kinetics for Pre-Med',
      'Bioinformatics & Genomic Sequence Alignment Manual'
    ],
    topicsList: [
      ['Cell Structure', 'Mitosis & Meiosis', 'Biomolecules', 'Photosynthesis', 'Cellular Respiration'],
      ['Human Circulatory System', 'Neural Control', 'Endocrine Hormones', 'Excretion & Nephrons'],
      ['Mendelian Genetics', 'DNA Replication', 'Transcription & Translation', 'Genetic Code'],
      ['Human Reproduction', 'Embryonic Development', 'Reproductive Health', 'STDs'],
      ['Ecosystem Energy Flow', 'Biogeochemical Cycles', 'Biodiversity Conservation', 'Pollution Control']
    ]
  },
  {
    subject: 'Computer Science',
    classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'],
    authors: [
      'Thomas H. Cormen (CLRS)', 'Andrew S. Tanenbaum', 'Stuart Russell & Peter Norvig',
      'OpenStax CS', 'MIT OCW', 'Sumita Arora', 'Robert Sedgewick', 'Donald Knuth',
      'Bjarne Stroustrup', 'Silberschatz, Galvin & Gagne'
    ],
    formats: ['PDF', 'Interactive Notes', 'Summary Sheet', 'Formula Sheet', 'Handwritten Scan'],
    difficulties: ['Beginner', 'Intermediate', 'Advanced', 'Exam Ready', 'Olympiad'],
    titles: [
      'Introduction to Algorithms (CLRS Master Study Guide & Proofs)',
      'Computer Networks: Top-Down Approach & TCP/IP Protocol Suite',
      'Operating System Concepts: Processes, Threads, Memory & Deadlocks',
      'Database System Concepts: SQL, Normalization & ACID Transactions',
      'Artificial Intelligence: A Modern Approach & Machine Learning',
      'Class 11 & 12 Computer Science with Python (Sumita Arora Series)',
      'Data Structures & Algorithms in C++ / Java Deep Dive',
      'Compiler Design & Lexical Analysis with LL/LR Parsers',
      'Computer Architecture & RISC-V Microprocessor Design',
      'Full-Stack Web Engineering: React, Node.js, TypeScript & REST APIs',
      'Cybersecurity & Cryptography: RSA, AES, Hashing & Network Security',
      'Distributed Systems & Cloud Computing Architecture Handbook',
      'Deep Learning & Neural Networks: CNNs, RNNs & Transformers with PyTorch',
      'Theory of Computation: Automata, Turing Machines & P vs NP',
      'Object-Oriented Programming (OOP) Design Patterns & Clean Code',
      'Class 10 Information Technology & Coding Basics (HTML, CSS, Python)',
      'Linux Kernel Programming & Shell Scripting Automation Guide',
      'Blockchain, Smart Contracts & Decentralized Systems Manual',
      'Natural Language Processing & LLM Architecture Handbook'
    ],
    topicsList: [
      ['Arrays, Linked Lists, Stacks, Queues', 'Binary Trees', 'Heaps', 'Graph Algorithms (BFS/DFS/Dijkstra)'],
      ['Sorting & Searching', 'Dynamic Programming', 'Greedy Algorithms', 'Divide and Conquer', 'Big-O Complexity'],
      ['Relational Databases', 'SQL Queries', '1NF, 2NF, 3NF, BCNF', 'Indexing & B+ Trees', 'NoSQL'],
      ['OS Process Scheduling', 'Virtual Memory & Paging', 'Semaphores & Mutex', 'File Systems', 'Sockets'],
      ['Machine Learning Algorithms', 'Linear Regression', 'Backpropagation', 'Gradient Descent', 'Model Evaluation']
    ]
  },
  {
    subject: 'Economics',
    classes: ['Class 11', 'Class 12', 'University', 'Competitive Exam'],
    authors: [
      'N. Gregory Mankiw', 'Paul Krugman', 'Hal R. Varian', 'NCERT India', 'OpenStax Economics',
      'Daron Acemoglu', 'Amartya Sen', 'T.R. Jain & V.K. Ohri'
    ],
    formats: ['PDF', 'Summary Sheet', 'Interactive Notes', 'Formula Sheet'],
    difficulties: ['Beginner', 'Intermediate', 'Advanced', 'Exam Ready'],
    titles: [
      'Principles of Microeconomics: Supply, Demand, Elasticity & Market Structures',
      'Principles of Macroeconomics: GDP, Inflation, Monetary Policy & Fiscal Stance',
      'Intermediate Microeconomics: A Modern Approach (Varian Companion)',
      'NCERT Economics Class 11 (Statistics for Economics & Indian Economic Dev)',
      'NCERT Economics Class 12 (Introductory Micro & Macroeconomics)',
      'Econometrics & Regression Analysis with R and Python',
      'International Trade & Balance of Payments Manual',
      'Development Economics & Sustainable Growth Indices',
      'Public Finance, Taxation & Government Budgeting Handbook',
      'Behavioral Economics: Nudges, Heuristics & Decision Theory',
      'Game Theory & Strategic Market Interactions',
      'Money, Banking and Financial Institutions in Emerging Economies'
    ],
    topicsList: [
      ['Law of Demand and Supply', 'Consumer Equilibrium', 'Indifference Curves', 'Production Functions'],
      ['National Income Accounting', 'Keynesian Multiplier', 'Central Bank & Interest Rates', 'Fiscal Deficit'],
      ['Indian Economic Development 1947-1991', 'LPG Reforms 1991', 'Poverty & Human Capital', 'Rural Development']
    ]
  },
  {
    subject: 'History',
    classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'],
    authors: [
      'Bipan Chandra', 'Romila Thapar', 'Satish Chandra', 'NCERT India', 'OER Commons History',
      'E.H. Carr', 'Ramachandra Guha', 'Eric Hobsbawm'
    ],
    formats: ['PDF', 'Summary Sheet', 'Interactive Notes'],
    difficulties: ['Beginner', 'Intermediate', 'Advanced', 'Exam Ready'],
    titles: [
      'India\'s Struggle for Independence: Comprehensive Modern History',
      'Ancient India: Indus Valley to Guptas and Harsha Empire',
      'Medieval India: Delhi Sultanate, Mughals and Vijayanagara',
      'NCERT History Class 11 (Themes in World History: Empires & Revolutions)',
      'NCERT History Class 12 (Themes in Indian History Part I, II & III)',
      'World History: Renaissance, French Revolution, World Wars & Cold War',
      'Post-Independence India (1947-2025): State Reorganisation & Policies',
      'Art and Culture of India: Architecture, Paintings, Classical Dances & Music',
      'Class 10 History: Rise of Nationalism in Europe & India',
      'Class 9 History: French Revolution, Socialism in Europe & Nazism'
    ],
    topicsList: [
      ['Harappan Civilization', 'Vedic Age', 'Mauryan Empire', 'Gupta Golden Age'],
      ['Mughal Administration', 'Bhakti and Sufi Traditions', 'Maratha Empire', 'Colonial Expansion'],
      ['1857 Revolt', 'Indian National Congress', 'Gandhi Movements', 'Partition & Constitution Making'],
      ['Industrial Revolution', 'Imperialism', 'Russian Revolution', 'League of Nations & UN']
    ]
  },
  {
    subject: 'English',
    classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University'],
    authors: [
      'Wren & Martin', 'NCERT India', 'Oxford University Press', 'Cambridge Academic', 'OpenStax English'
    ],
    formats: ['PDF', 'Summary Sheet', 'Formula Sheet', 'Interactive Notes'],
    difficulties: ['Beginner', 'Intermediate', 'Exam Ready'],
    titles: [
      'High School English Grammar and Composition (Master Edition)',
      'NCERT Class 12 English Core: Flamingo & Vistas Line-by-Line Analysis',
      'NCERT Class 11 English: Hornbill & Snapshots Chapterwise Questions',
      'NCERT Class 10 English: First Flight & Footprints Without Feet Study Guide',
      'NCERT Class 9 English: Beehive & Moments Summary & Character Sketches',
      'Formal Writing Skills: Notice, Letter, Article & Report Writing Master Class',
      'Critical Literary Reading & Poetic Devices Handbook',
      'Advanced Vocabulary, Idioms & Phrasal Verbs for Competitive Exams'
    ],
    topicsList: [
      ['Tenses, Voice & Narration', 'Subject-Verb Agreement', 'Prepositions & Clauses', 'Error Correction'],
      ['Poetic Devices (Metaphor, Simile, Personification, Alliteration)', 'Themes & Central Ideas'],
      ['Letter to Editor', 'Analytical Paragraph Writing', 'Case-Based Comprehension Passages']
    ]
  }
];

/**
 * Generate 1,000+ unique, structured, high-quality educational book records.
 * Deterministic generation ensures repeatable, instant offline-ready access
 * while supporting future Firebase synchronization.
 */
export function generateComprehensiveBooksCatalog(): NoteDocument[] {
  const books: NoteDocument[] = [];
  let globalCounter = 1;

  // 1. First inject subject-specific master books
  for (const meta of CURATED_SUBJECTS_METADATA) {
    const covers = SUBJECT_COVERS[meta.subject] || SUBJECT_COVERS.Physics;

    for (let tIdx = 0; tIdx < meta.titles.length; tIdx++) {
      const title = meta.titles[tIdx];
      const author = meta.authors[tIdx % meta.authors.length];
      const repo = OER_REPOSITORIES[tIdx % OER_REPOSITORIES.length];
      const cls = meta.classes[tIdx % meta.classes.length];
      const difficulty = meta.difficulties[tIdx % meta.difficulties.length] as DifficultyLevel;
      const format = meta.formats[tIdx % meta.formats.length] as FileFormat;
      const cover = covers[tIdx % covers.length];
      const topics = meta.topicsList[tIdx % meta.topicsList.length];

      books.push({
        id: `book-master-${globalCounter++}`,
        title: title,
        class: cls,
        subject: meta.subject,
        price: tIdx % 4 === 0 ? 0 : 15 + ((tIdx * 7) % 45),
        description: `Complete, verified academic resource. Standard curriculum coverage for ${cls} ${meta.subject}. Includes detailed chapter explanations, derived equations, diagrams, and model questions verified by ${author}.`,
        coverImage: cover,
        status: 'approved',
        authorId: `author_${author.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        authorName: author,
        rating: +(4.5 + (tIdx % 5) * 0.1).toFixed(1),
        purchases: 350 + (tIdx * 97) % 4000,
        externalUrl: repo.url,
        difficulty: difficulty,
        fileFormat: format,
        pages: 80 + ((tIdx * 43) % 850),
        academicLevel: cls === 'University' ? 'Undergraduate / Graduate' : `${cls} CBSE / State / Competitive`,
        topicsCovered: topics,
        language: 'English'
      });
    }
  }

  // 2. Expand systematically across Grades (Class 6 - 12, University, Competitive) and Sub-Topics to reach 1,050+ books
  const GRADES = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'];
  const SUBJECTS = ['Physics', 'Chemistry', 'Math', 'Biology', 'Computer Science', 'History', 'English', 'Economics'];
  
  const SUB_DOMAINS: Record<string, string[]> = {
    Physics: [
      'Kinematics & Vectors', 'Thermodynamics & Heat Engines', 'Wave Optics & Lasers',
      'Nuclear Physics & Radioactivity', 'Electromagnetic Induction & Magnetism',
      'Rotational Inertia & Gyroscopes', 'Quantum Tunneling & Photons', 'Fluid Statics & Bernoulli',
      'Oscillations & Simple Harmonic Motion', 'Special Relativity & Space-Time',
      'Semiconductor Electronics & Solar Cells', 'Astronomy & Gravitational Lensing'
    ],
    Chemistry: [
      'Chemical Bonding & Hybridization', 'Organic Reaction Mechanisms', 'Thermodynamics & Spontaneity',
      'Coordination Chemistry & Ligands', 'Solid State Crystals & Defects', 'Electrochemistry & Galvanic Cells',
      'Biomolecules & Enzyme Catalysis', 'Polymers & Industrial Chemistry', 'Surface Chemistry & Colloids',
      'Qualitative Inorganic Analysis', 'Spectroscopy & Molecular Structure', 'Environmental & Green Chemistry'
    ],
    Math: [
      'Differential Calculus & Optimization', 'Integral Calculus & Area Applications', 'Linear Algebra & Matrix Decompositions',
      'Probability Distributions & Bayes Rule', 'Coordinate Geometry & Conic Sections', 'Trigonometric Series & Identities',
      'Differential Equations & Modeling', 'Discrete Math & Number Theory', 'Complex Analysis & Residues',
      'Vectors & 3D Solid Geometry', 'Sequences, Series & Induction', 'Abstract Groups & Ring Theory'
    ],
    Biology: [
      'Cell Biology & Organelles', 'Mendelian & Molecular Genetics', 'Human Circulatory & Heart Physiology',
      'Plant Photosynthesis & Transpiration', 'Immune System & Antibody Responses', 'Ecology & Food Web Dynamics',
      'Evolution & Population Genetics', 'Biotechnology Tools & Recombinant DNA', 'Human Reproductive Biology',
      'Endocrine System & Hormones', 'Microbial Pathology & Antibiotics', 'Neuroscience & Synaptic Signaling'
    ],
    'Computer Science': [
      'Data Structures & Tree Traversal', 'Graph Theory & Shortest Paths', 'Dynamic Programming Patterns',
      'Relational Databases & SQL Master', 'Operating Systems & Thread Locks', 'Computer Networking & HTTP/3',
      'Machine Learning & Neural Networks', 'Cybersecurity & Public Key Crypto', 'Full-Stack Web Development',
      'Object-Oriented Design Principles', 'Compilers & Formal Grammars', 'Cloud Computing & Microservices'
    ],
    History: [
      'Ancient Civilizations & Mesopotamia', 'Medieval Empires & Feudal Systems', 'Modern Revolutions & Independence',
      'World War I & II Strategic Histories', 'Constitutional Developments & Law', 'Art, Architecture & Monument Culture',
      'Post-Colonial Nation Building', 'Renaissance & Scientific Awakening', 'Economic History & Trade Routes'
    ],
    English: [
      'Advanced Grammar & Sentence Structuring', 'Literary Analysis & Critical Prose', 'Poetic Devices & Lyric Forms',
      'Professional & Essay Writing', 'Vocabulary Building & Etymology', 'Debating, Rhetoric & Oratory',
      'Reading Comprehension & Inferences', 'World Literature Classics Analysis'
    ],
    Economics: [
      'Microeconomic Pricing & Elasticity', 'Macroeconomic Growth & Inflation', 'International Trade & Tariffs',
      'Monetary Policy & Central Banking', 'Behavioral Economics & Game Theory', 'Development Economics & HDI',
      'Public Finance & Progressive Tax', 'Econometrics & Statistical Forecasting'
    ]
  };

  const BOOK_SERIES_TYPES = [
    { prefix: 'Comprehensive Textbook on', suffix: 'Complete Edition', format: 'PDF', diff: 'Intermediate', price: 0 },
    { prefix: 'Solved Question Bank & Exemplar in', suffix: 'for High Scores', format: 'Summary Sheet', diff: 'Exam Ready', price: 19 },
    { prefix: 'Formula & Quick Revision Blueprint for', suffix: 'Pocket Handbook', format: 'Formula Sheet', diff: 'Exam Ready', price: 10 },
    { prefix: 'Deep-Dive Advanced Monograph on', suffix: 'University Standard', format: 'PDF', diff: 'Advanced', price: 29 },
    { prefix: 'Classroom Handwritten Lecture Notes:', suffix: 'Student Digest', format: 'Handwritten Scan', diff: 'Intermediate', price: 15 },
    { prefix: 'Interactive Modular Notes on', suffix: 'OER Creative Commons', format: 'Interactive Notes', diff: 'Beginner', price: 0 },
    { prefix: 'Olympiad & Competitive Prep in', suffix: 'Challenger Edition', format: 'PDF', diff: 'Olympiad', price: 35 },
    { prefix: 'Step-by-Step Problem Solving Guide:', suffix: 'Detailed Solutions', format: 'PDF', diff: 'Advanced', price: 22 }
  ];

  // Continue generating until we comfortably surpass 1,020+ items
  const targetTotal = 1050;
  let gradeIdx = 0;
  let seriesIdx = 0;

  while (books.length < targetTotal) {
    const subject = SUBJECTS[books.length % SUBJECTS.length];
    const subDomains = SUB_DOMAINS[subject] || SUB_DOMAINS.Physics;
    const topic = subDomains[books.length % subDomains.length];
    const grade = GRADES[gradeIdx % GRADES.length];
    const series = BOOK_SERIES_TYPES[seriesIdx % BOOK_SERIES_TYPES.length];
    const covers = SUBJECT_COVERS[subject] || SUBJECT_COVERS.Physics;
    const cover = covers[books.length % covers.length];
    const repo = OER_REPOSITORIES[books.length % OER_REPOSITORIES.length];

    const bookTitle = `${series.prefix} ${topic} (${grade} ${series.suffix})`;
    const authorName = `${subject} Academic Faculty (${repo.name.split(' ')[0]})`;

    books.push({
      id: `book-catalog-${globalCounter++}`,
      title: bookTitle,
      class: grade,
      subject: subject,
      price: series.price,
      description: `Comprehensive academic text focusing on ${topic}. Tailored specifically for ${grade} syllabus benchmarks. Features step-by-step conceptual rigor, worked examples, practice problems, and self-assessment answer keys. Published in partnership with ${repo.name}.`,
      coverImage: cover,
      status: 'approved',
      authorId: `auth_faculty_${(books.length % 30) + 1}`,
      authorName: authorName,
      rating: +(4.4 + ((books.length * 13) % 7) * 0.1).toFixed(1),
      purchases: 120 + ((books.length * 47) % 3500),
      externalUrl: repo.url,
      difficulty: series.diff as DifficultyLevel,
      fileFormat: series.format as FileFormat,
      pages: 45 + ((books.length * 37) % 650),
      academicLevel: `${grade} • ${subject} Core`,
      topicsCovered: [topic, `${topic} Fundamentals`, `${topic} Applications`, 'Revision Problems'],
      language: 'English'
    });

    seriesIdx++;
    if (seriesIdx % BOOK_SERIES_TYPES.length === 0) {
      gradeIdx++;
    }
  }

  return books;
}

export const comprehensiveBooksCatalog: NoteDocument[] = generateComprehensiveBooksCatalog();
