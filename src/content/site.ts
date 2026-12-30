/**
 * Static portfolio content. Edit this file to change personal details, skills and education.
 * Curated projects live in src/content/projects.ts. If the admin backend (Supabase) is
 * connected, projects, resume, email and GitHub link come from there instead.
 */
export const person = {
  name: "Sushma Karki",
  shortName: "Sushma",
  identity: "Computer Engineering Graduate · Aspiring AI/ML Engineer",
  shortIdentity: "Aspiring AI/ML Engineer",
  headline: "Building intelligent systems through AI, machine learning and engineering.",
  intro:
    "I'm a Computer Engineering graduate from Kathmandu, Nepal, curious about how intelligent systems work. I learn from the fundamentals, experiment with models, and turn ideas into practical applications.",
  location: "Kathmandu, Nepal",
  phone: "+9779862139696",
  phoneDisplay: "+977 986-2139696",
  email: "sushmakarki961@gmail.com",
  github: "https://github.com/sushma343",
  linkedin: "https://linkedin.com/in/sushma-karki-359429320",
  educationLine: "B.E. Computer Engineering, Kantipur City College (2022–2026)",
} as const;

export const about = {
  paragraphs: [
    "I'm a Computer Engineering graduate from Kantipur City College in Kathmandu, Nepal. My main interest is Artificial Intelligence and Machine Learning.",
    "I learn by doing. I started with Python and data analysis, then moved to neural networks, natural language processing, transformers and Retrieval-Augmented Generation. Each project teaches me one new layer of the stack.",
    "I am particularly interested in NLP, Large Language Models, RAG systems and Computer Vision. I want to build simple, useful tools that solve real problems.",
  ],
  interests: [
    "Natural Language Processing",
    "Large Language Models",
    "Retrieval-Augmented Generation",
    "Computer Vision",
    "Deep Learning",
    "Generative AI",
    "AI Application Development",
  ],
} as const;

/**
 * Skills are grouped by area. Every item listed here appears in the code, notebooks
 * or repositories audited for this portfolio. Items still being learned are in a
 * separate group so the status stays clear.
 */
export const skillGroups = [
  {
    title: "Programming Languages",
    items: ["Python", "C", "C++", "JavaScript", "TypeScript", "SQL"],
  },
  {
    title: "AI & Machine Learning",
    items: [
      "PyTorch",
      "TensorFlow",
      "Scikit-learn",
      "NLTK",
      "Transformers",
      "RNN / LSTM",
      "CNNs",
      "Transfer Learning",
    ],
  },
  {
    title: "Data & NLP",
    items: [
      "pandas",
      "NumPy",
      "Matplotlib",
      "Seaborn",
      "Tokenization",
      "TF-IDF",
      "Feature Engineering",
    ],
  },
  {
    title: "Backend Development",
    items: ["Django", "Django REST Framework", "FastAPI", "JWT authentication"],
  },
  {
    title: "Frontend Development",
    items: ["React", "HTML", "CSS", "Tailwind CSS"],
  },
  {
    title: "Databases & Vector Search",
    items: ["SQLite", "PostgreSQL", "MongoDB", "ChromaDB", "Pinecone"],
  },
  {
    title: "Generative AI",
    items: [
      "Large Language Models",
      "Retrieval-Augmented Generation",
      "Hugging Face",
      "LangChain",
      "Prompt Engineering",
    ],
  },
  {
    title: "Developer Tools",
    items: ["Git", "GitHub", "Linux", "VS Code", "Jupyter Notebook", "Vercel"],
  },
] as const;

/** Technologies she is exploring right now, not yet claimed as experience. */
export const learningNow = {
  title: "Currently exploring",
  items: [
    "Fine-tuning transformer models",
    "RAG evaluation",
    "Computer Vision",
    "Model deployment",
  ],
} as const;

export const learning = {
  intro:
    "Learning is the core of what I do. I read, take courses, rebuild things from first principles and then write my own version.",
  items: [
    {
      title: "Neural networks from basics",
      body: "Built a SimpleRNN in PyTorch for sentiment classification and a full Transformer encoder-decoder for English to Nepali translation: embeddings, positional encoding, multi-head attention and masking written by hand.",
    },
    {
      title: "Retrieval-Augmented Generation",
      body: "Built MamaMate's assistant: trusted maternal-health sources from WHO, NHS and other public pages, retrieval, visible source links, safety rules, and an LLM layer with a graceful fallback when no API key is available.",
    },
    {
      title: "Collaborative and content-based recommendation",
      body: "Built item-item collaborative filtering with cosine similarity on MovieLens data, and a content-based genre matcher that compares recommendations against a baseline.",
    },
    {
      title: "Data analysis and feature engineering",
      body: "Cleaning, encoding, scaling, outlier checks, exploratory analysis and cross-validated feature importance. I measure each model against a baseline before drawing conclusions.",
    },
  ],
} as const;

export const personalInterests = [
  {
    title: "Hiking and nature",
    body: "I love the mountains and quiet views. A walk in the hills around Kathmandu is my favourite way to reset.",
  },
  {
    title: "Walking and exploring",
    body: "I like long walks, finding new places and taking time to explore. New corners of the valley always interest me.",
  },
  {
    title: "Staying active",
    body: "I enjoy outdoor sports and a regular badminton game. It keeps me active and clears my head.",
  },
  {
    title: "Tea and coffee",
    body: "A cup of tea or coffee is part of my day. It gives me a quiet moment to think.",
  },
  {
    title: "Books and movies",
    body: "I enjoy reading books and watching movies. They help me relax and give me new ideas.",
  },
  {
    title: "Music",
    body: "I love listening to music. Music helps me focus while I study and build projects.",
  },
] as const;

export const education = [
  {
    degree: "Bachelor's in Computer Engineering",
    institution: "Kantipur City College",
    location: "Putalisadak, Kathmandu, Nepal",
    period: "2022–2026",
    status: "Completed",
    summary:
      "Undergraduate studies in Computer Engineering. This degree gave me the foundation for my interest in Artificial Intelligence and Machine Learning.",
    coursework: [] as string[],
  },
];

/** Home page sections, in order. Add future sections here. */
export const navSections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "learning", label: "Learning" },
  { id: "education", label: "Education" },
  { id: "resume", label: "Resume" },
  { id: "interests", label: "Interests" },
  { id: "contact", label: "Contact" },
] as const;
