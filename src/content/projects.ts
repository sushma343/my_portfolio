import type { Project } from "@/lib/portfolio";

/**
 * Curated project list used when the admin backend (Supabase) is not configured.
 * Every fact here comes from the audited source repositories and notebooks.
 * Dates are fixed so server and client render the same HTML.
 */
const STAMP = "2026-12-30T00:00:00.000Z";

function project(
  p: Omit<Project, "created_at" | "updated_at" | "thumbnail_url" | "demo_url">,
): Project {
  return { thumbnail_url: "", demo_url: "", created_at: STAMP, updated_at: STAMP, ...p };
}

export const curatedProjects: Project[] = [
  project({
    id: "mamamate-pregnancy-companion",
    title: "MamaMate — Pregnancy Companion",
    slug: "mamamate-pregnancy-companion",
    category: "RAG · Full-Stack",
    short_description:
      "A Django maternal-care platform with pregnancy tracking, wellness tools, and an assistant that answers from 600 trusted health text chunks.",
    full_description:
      "MamaMate is a maternal care web application for pregnant women and hospital staff. It combines pregnancy tracking, daily wellness plans, mood check-ins, hospital visit records, report insights, doctor chat, a community forum and an AI assistant in one Django project.\n\nThe assistant uses Retrieval-Augmented Generation. It retrieves matching passages from a knowledge base of 600 text chunks collected from public health pages, shows the real source links, applies safety rules before any model call, and falls back to a built-in guide when no model API key is available.",
    technologies: [
      "Python",
      "Django",
      "Django REST Framework",
      "SQLite",
      "PostgreSQL",
      "RAG",
      "xAI Grok",
      "Groq",
      "ChromaDB",
    ],
    cover_style: "retrieval",
    github_url: "https://github.com/sushma343/MamaMate-Pregnancy-Companion",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 1,
    notice:
      "MamaMate gives general health information only. It does not diagnose, prescribe or replace a doctor.",
    workflow_steps: [
      "User question",
      "Retrieve matching chunks",
      "Safety rules check",
      "Build prompt with sources",
      "LLM answer or built-in fallback",
      "Show answer with source links",
    ],
    sections: [
      {
        title: "Problem Statement",
        body: "Pregnant women and families often search for health advice in many scattered places, and it is hard to tell which advice is trustworthy. Hospital follow-up records are also mostly on paper.",
      },
      {
        title: "Objectives",
        body: "- Give simple, trustworthy pregnancy information with visible sources\n- Support daily wellness, mood, hospital visits and doctor communication in one place\n- Never give a diagnosis, medicine dose or unsafe advice\n- Keep working even when no LLM API key is available",
      },
      {
        title: "Features",
        body: "- Pregnancy tracker, health profile, daily wellness plan and mood check-in\n- Clinical modules: ANC visit schedule rules, lab and ultrasound records\n- Hospital portal for staff to view mothers and visits\n- Doctor chat and community forum\n- AI assistant for guests on the landing page and for logged-in mothers\n- PDF report insight and trimester analysis modules",
      },
      {
        title: "Architecture",
        body: "Django 4.2 with server-rendered templates and session login, plus Django REST Framework with JWT for API access. SQLite locally, PostgreSQL through DATABASE_URL in production. The AI assistant lives in the wellness_rag app: knowledge_base.py loads the chunks, vector_store.py does the retrieval, safety.py checks urgent symptoms, and llm_client.py calls an OpenAI-compatible API. Groq is an optional fallback provider.",
      },
      {
        title: "Dataset and Knowledge Base",
        body: "data/sample_knowledge_chunks.json holds 600 deduplicated text chunks. Each chunk keeps the real page title, organisation and URL. Sources include WHO, WHO Nepal, UNICEF Nepal, NHS, MedlinePlus, CDC, NIH, ACOG, RCOG, FDA and March of Dimes pages.",
      },
      {
        title: "How Retrieval Works",
        body: "The app uses a lightweight local TF-IDF style search over the 600 chunks, so it needs no external vector database to run. Optional embeddings with Chroma are supported for PDF report questions. Only links from retrieved source pages are shown, so the assistant does not invent references.",
      },
      {
        title: "Safety Rules",
        body: "- Self-harm messages get immediate support advice\n- Urgent symptoms such as bleeding, severe pain, bad headache, vision changes, fluid leak, reduced baby movement, chest pain, trouble breathing or fever get a clear go-to-hospital reply\n- The assistant never diagnoses and never gives medicine doses",
      },
      {
        title: "Limitations",
        body: "- The knowledge base covers maternal health only, in English\n- The quality of AI answers depends on the configured LLM provider\n- The assistant is an information tool, not a medical device",
      },
      {
        title: "Future Improvements",
        body: "- Nepali language support\n- Evaluation set to measure retrieval accuracy\n- Email or SMS reminders for ANC visits",
      },
    ],
    metrics: [
      { label: "Knowledge chunks", value: "600" },
      { label: "Django apps", value: "15" },
      { label: "Trusted source organisations", value: "12+" },
    ],
    screenshots: [],
  }),

  project({
    id: "sentiment-analysis-rnn",
    title: "Twitter Sentiment Analysis with an RNN",
    slug: "sentiment-analysis-rnn",
    category: "NLP · Deep Learning",
    short_description:
      "A PyTorch text classifier that predicts the sentiment of a tweet as Positive, Negative, Neutral or Irrelevant, built as a baseline for deeper NLP models.",
    full_description:
      "This project classifies tweets into four sentiment classes with a SimpleRNN in PyTorch. It covers the full text pipeline: cleaning, tokenization, stemming, vocabulary building, padding, an embedding layer, RNN training and evaluation.\n\nThe notebook is written as a baseline study. The model reaches 29.58% test accuracy after 5 epochs, close to random guessing for four classes. The notebook and results are reported as they are, and the next step is to compare stronger sequence models on the same split.",
    technologies: ["Python", "PyTorch", "NLTK", "pandas", "scikit-learn", "Jupyter Notebook"],
    cover_style: "tokens",
    github_url: "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 2,
    notice:
      "This is a baseline model. The reported 29.58% test accuracy is close to chance for four classes. LSTM, Bi-LSTM, GRU and fine-tuned transformer runs are not in the inspected notebook and are listed as future work, not results.",
    workflow_steps: [
      "Load tweets",
      "Clean text",
      "Tokenize and stem",
      "Build vocabulary",
      "Pad sequences",
      "Train RNN",
      "Evaluate on test split",
    ],
    sections: [
      {
        title: "Problem Statement",
        body: "Companies and people want to know how the public feels about a product or event. Reading thousands of tweets by hand is not practical, so automatic sentiment classification is useful.",
      },
      {
        title: "Dataset",
        body: "twitter_training.csv from a public Kaggle Twitter sentiment dataset. The file has 74,682 rows and four columns: tweet_id, entity, sentiment and text. 686 rows have no text, so 73,996 rows remain after dropping them.\n\nClass balance: Negative 22,542, Positive 20,832, Neutral 18,318, Irrelevant 12,990.",
      },
      {
        title: "Preprocessing",
        body: "- Lowercasing\n- Regex cleaning: remove URLs, @mentions, hashtag symbols, HTML entities and extra whitespace\n- NLTK word_tokenize\n- Porter stemming\n- Vocabulary of 22,370 tokens with padding index 0\n- Sequence padding to a fixed length\n- Labels encoded with LabelEncoder\n- Stratified 80/20 train/test split",
      },
      {
        title: "Model Architecture",
        body: "SimpleRNN in PyTorch:\n\n- Embedding layer: 22,370 tokens, 100 dimensions, padding index 0\n- nn.RNN: 100 input features, 128 hidden units\n- Linear output layer: 128 to 4 classes\n- Loss: CrossEntropyLoss; optimiser: Adam with learning rate 0.001\n- Batch size 64, 5 epochs, CPU training",
      },
      {
        title: "Results",
        body: "Training accuracy stayed around 28–30% across 5 epochs and final test accuracy was 29.58%. For four balanced classes, chance is about 25%. A plain RNN struggles with long tweet sequences and the model did not learn a strong signal in 5 epochs.\n\nThat result is the main lesson of the project: it shows why stronger architectures and longer training are needed for text.",
      },
      {
        title: "Limitations",
        body: "- Only the SimpleRNN baseline is in the notebook\n- No class weights or early stopping\n- CPU training with 5 epochs was not enough to converge\n- The dataset is English tweets, not Nepali text",
      },
      {
        title: "Future Improvements",
        body: "- Train LSTM, Bi-LSTM and GRU on the same split and compare accuracy and macro F1\n- Fine-tune a transformer such as DistilBERT or a Nepali BERT model\n- Add class weights, validation loss tracking and more epochs\n- Try a Nepali sentiment dataset and report per-class metrics",
      },
    ],
    metrics: [
      { label: "Rows after cleaning", value: "73,996" },
      { label: "Sentiment classes", value: "4" },
      { label: "Vocabulary size", value: "22,370" },
      { label: "Test accuracy (SimpleRNN baseline)", value: "29.58%" },
    ],
    screenshots: [],
  }),

  project({
    id: "movie-recommendation-system",
    title: "Movie Recommendation System (Collaborative Filtering)",
    slug: "movie-recommendation-system",
    category: "Recommendation · Data",
    short_description:
      "An item-based collaborative filtering recommender on MovieLens ratings that suggests similar movies and predicts the top 10 movies for a user.",
    full_description:
      "This project builds an item-based collaborative filtering recommender on MovieLens data. Ratings from many users are arranged in a user-item matrix. Each movie is mean-centred, item-to-item cosine similarity is computed, and ratings for unseen movies are predicted from the most similar movies a user has rated.\n\nThe main functions are predict_for_user(user_id, k=50, min_neighbors=3) for unseen movies and a similar-movie lookup for any movie.",
    technologies: ["Python", "pandas", "NumPy", "scikit-learn", "Jupyter Notebook"],
    cover_style: "grid",
    github_url: "https://github.com/sushma343/NLP",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 3,
    notice: "",
    workflow_steps: [
      "Load movies and ratings",
      "Build user-item matrix",
      "Measure sparsity",
      "Mean-centre ratings",
      "Cosine similarity between items",
      "Predict unseen ratings",
      "Return top 10",
    ],
    sections: [
      {
        title: "Problem Statement",
        body: "Movie catalogues are very large. Users do not know which of thousands of movies they would enjoy, and new movies need a way to reach the right people.",
      },
      {
        title: "Dataset",
        body: "MovieLens files: movies.csv (movieId, title, genres) and ratings.csv (userId, movieId, rating, timestamp). The notebook checks missing and duplicate rows, counts unique users, movies and genres, and inspects the rating distribution.",
      },
      {
        title: "Method",
        body: "- Merge movies and ratings\n- Build a user-item pivot table (users as rows, movies as columns)\n- Calculate density and sparsity of the matrix\n- Subtract each movie's average rating to centre the data\n- Compute item-item cosine similarity with sklearn cosine_similarity\n- Set the diagonal to zero so a movie is not its own neighbour\n- predict_for_user uses k=50 neighbours and min_neighbors=3 to predict ratings for unseen movies, then returns the top 10",
      },
      {
        title: "Results",
        body: "The notebook shows similar movie lookups and top-10 recommendations for selected user IDs, plus the most similar movies for a target movie. The outputs are produced by the real similarity matrix, not hand-written lists.",
      },
      {
        title: "Limitations",
        body: "- The user-item matrix is very sparse, so many users have few neighbours\n- Item-based similarity only uses ratings, not genres or text\n- There is no offline evaluation such as precision@k yet",
      },
      {
        title: "Future Improvements",
        body: "- Add a precision@k / recall@k evaluation on a held-out split\n- Combine collaborative and content-based signals\n- Add a small search interface to look up similar movies",
      },
    ],
    metrics: [],
    screenshots: [],
  }),

  project({
    id: "transformer-text-translation",
    title: "Transformer from Scratch — English to Nepali Translation",
    slug: "transformer-text-translation",
    category: "NLP · Deep Learning",
    short_description:
      "A full encoder-decoder Transformer written in PyTorch, with custom attention, positional encoding and greedy decoding, trained to translate English sentences into Nepali.",
    full_description:
      'In this project I implemented the Transformer architecture from the paper "Attention Is All You Need" without a translation library. The notebook contains the building blocks: scaled dot-product attention, multi-head attention, a feed-forward network, positional encoding, an encoder stack, a decoder stack and a final output layer.\n\nThe model is trained on a small English-Nepali sentence dataset and translates short sentences with greedy decoding. For example, "he is a teacher" becomes "उनी शिक्षक हुन्".',
    technologies: ["Python", "PyTorch", "Jupyter Notebook"],
    cover_style: "grid",
    github_url: "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 4,
    notice:
      "Trained on a very small dataset for learning purposes. It translates short simple sentences only.",
    workflow_steps: [
      "Sentence pairs",
      "Vocabulary and special tokens",
      "Encoder stack",
      "Decoder stack with masking",
      "Train with cross-entropy loss",
      "Greedy decoding",
    ],
    sections: [
      {
        title: "Objectives",
        body: "Understand the Transformer by building every part of it, and train it on a real translation task between English and Nepali.",
      },
      {
        title: "Architecture",
        body: "- d_model = 128, 4 attention heads, d_ff = 512\n- PositionalEncoding with sine and cosine functions\n- ScaledDotProductAttention and MultiHeadAttention with separate Q, K, V and output projections\n- EncoderLayer: self-attention, LayerNorm, FeedForwardNetwork, residual connections\n- DecoderLayer: masked self-attention, cross-attention, LayerNorm, feed-forward network\n- Final linear layer to the target vocabulary\n- Adam optimiser with learning rate 0.0003, beta2 0.98, eps 1e-9 and gradient clipping at 1.0\n- 300 epochs",
      },
      {
        title: "Decoding and Example",
        body: 'generate_text encodes the source sentence, masks padding, then generates one token at a time. Padding and start tokens are blocked from being chosen. Output for "he is a teacher" was "उनी शिक्षक हुन्" (step 1: उनी, step 2: शिक्षक, step 3: हुन्, step 4: EOS).',
      },
      {
        title: "Limitations",
        body: "- The training set is a small toy dataset, so vocabulary and generalisation are limited\n- It does not use a BLEU score evaluation yet\n- Training for 300 epochs takes time on CPU",
      },
      {
        title: "Future Improvements",
        body: "- Use a larger English-Nepali parallel corpus\n- Tune with learning-rate warm-up and label smoothing\n- Add BLEU evaluation and beam search decoding\n- Save the model weights for reuse in a simple web demo",
      },
    ],
    metrics: [
      { label: "Model dimensions", value: "128" },
      { label: "Attention heads", value: "4" },
      { label: "Training epochs", value: "300" },
    ],
    screenshots: [],
  }),

  project({
    id: "user-data-analysis-feature-engineering",
    title: "Feature Engineering & User Data Analysis",
    slug: "user-data-analysis-feature-engineering",
    category: "Data Analysis · ML",
    short_description:
      "A careful data study: cleaning, encoding, cross-validated feature importance and a content-based movie matcher, with honest results against a baseline.",
    full_description:
      "This notebook studies user profile data and MovieLens titles. It cleans and checks the data, encodes categorical and multi-label fields, scales numbers, tests whether any feature can be predicted from the others with cross-validated Random Forest models against a Dummy baseline, and builds a simple content-based movie matcher that links user interests to movie genres.\n\nThe main finding is that the dataset has no strong internal relationships, so the notebook reports that plainly instead of overstating the results.",
    technologies: ["Python", "pandas", "NumPy", "scikit-learn", "Matplotlib", "Seaborn", "SciPy"],
    cover_style: "grid",
    github_url: "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 5,
    workflow_steps: [
      "Load data",
      "Clean and check outliers",
      "Encode and scale features",
      "Explore relationships",
      "Cross-validate models vs baseline",
      "Recommend by interest and genre",
    ],
    sections: [
      {
        title: "Dataset",
        body: "product.csv: 1000 user profiles with Age, Gender, Location, Income, Interests, Last_Login_Days_Ago, Purchase_Frequency and Average_Order_Value.\n\nmovies.csv: 9742 MovieLens titles with title and genres.",
      },
      {
        title: "Cleaning and Preprocessing",
        body: "- Drop the unnamed index column and duplicate rows\n- Strip and title-case text columns, fill missing values with mode or median\n- IQR outlier check on the numeric columns (0 outliers found)\n- LabelEncoder for single-value categories\n- MultiLabelBinarizer for movie genres\n- StandardScaler for numeric features",
      },
      {
        title: "Relationships and Feature Importance",
        body: "A Random Forest predicts each target from the other features and is compared with a baseline that ignores the features, using 5-fold cross-validation. Correlations were close to zero and the models did not beat the baseline. The notebook states that tall bars in a built-in importance chart are not evidence of a real relationship.",
      },
      {
        title: "Recommendation",
        body: "The recommender matches a user's interest to movie genres with cosine similarity, with an optional liked movie to blend in. For example, user #1 was matched with Action and Drama titles such as Marked for Death (1990). 86 different movies were recommended across all 1000 users.\n\nAccuracy cannot be measured because there are no viewing or rating records. A high score means a close genre match only.",
      },
      {
        title: "Limitations",
        body: "- The user file is synthetic, so no real behaviour can be learned\n- The recommender has no feedback data for evaluation",
      },
      {
        title: "Future Improvements",
        body: "- Join a ratings file (userId, movieId, rating) and add collaborative filtering\n- Evaluate with precision@k once real feedback exists",
      },
    ],
    metrics: [
      { label: "User profiles", value: "1,000" },
      { label: "Movie titles", value: "9,742" },
      { label: "Unique recommended movies", value: "86" },
    ],
    screenshots: [],
  }),

  project({
    id: "weather-data-analysis",
    title: "Weather Data Analysis",
    slug: "weather-data-analysis",
    category: "Data · Python",
    short_description:
      "A small Python project that fetches a week of Kathmandu temperature data from the free Open-Meteo API, saves it to CSV and plots the trend.",
    full_description:
      "This project fetches daily maximum and minimum temperature for Kathmandu from the Open-Meteo public API for the last seven days. It stores the result in a CSV file and draws a Matplotlib chart of maximum, minimum and average temperature.\n\nIt is a simple end-to-end example of API data, pandas processing and visualisation.",
    technologies: ["Python", "requests", "pandas", "Matplotlib", "Open-Meteo API"],
    cover_style: "grid",
    github_url: "https://github.com/sushma343/weather-project",
    project_status: "completed",
    is_published: true,
    is_featured: false,
    display_order: 6,
    notice:
      "Uses the free Open-Meteo API and needs no API key. Forecast accuracy depends on Open-Meteo.",
    workflow_steps: [
      "Set Kathmandu coordinates",
      "Request last 7 days",
      "Parse daily data",
      "Save data.csv",
      "Plot temperatures",
    ],
    sections: [
      {
        title: "Features",
        body: "- Fetches daily temperature_2m_max and temperature_2m_min from api.open-meteo.com\n- Location set in config.py (Kathmandu: 27.7172, 85.3240)\n- Saves to data.csv and plots Max, Min and Avg temperature to weather_plot.png",
      },
      {
        title: "Future Improvements",
        body: "- Add city search and current conditions such as humidity and wind speed\n- Build a responsive web dashboard\n- Add loading and error states for the API",
      },
    ],
    metrics: [],
    screenshots: [],
  }),

  project({
    id: "titanic-survival-eda",
    title: "Titanic Survival Analysis",
    slug: "titanic-survival-eda",
    category: "Data Analysis",
    short_description:
      "Exploratory data analysis of the Titanic passenger data: missing values, feature creation and survival patterns by sex, age group and family size.",
    full_description:
      "A practice data analysis notebook on the Titanic dataset. It handles missing values, encodes categories, creates FamilySize, IsAlone and AgeGroup features, and explores survival patterns with pandas and Seaborn charts.",
    technologies: ["Python", "pandas", "NumPy", "Seaborn", "Matplotlib", "Jupyter Notebook"],
    cover_style: "grid",
    github_url: "https://github.com/sushma343/Titanic_Survival_Predication",
    project_status: "completed",
    is_published: true,
    is_featured: false,
    display_order: 7,
    notice: "",
    workflow_steps: [
      "Load data",
      "Handle missing values",
      "Create features",
      "Group and plot",
      "Read patterns",
    ],
    sections: [
      {
        title: "What I Did",
        body: "- Filled missing Age with the mean and Embarked with the mode\n- Encoded Sex and Embarked\n- Created FamilySize, IsAlone and AgeGroup features\n- Checked duplicates, summary statistics and survival rate by group",
      },
      {
        title: "Future Improvements",
        body: "- Add a baseline classification model with cross-validation\n- Compare a logistic regression model with a tree model",
      },
    ],
    metrics: [],
    screenshots: [],
  }),

  project({
    id: "python-eda-assignments",
    title: "Python & Data Analysis Assignments",
    slug: "python-eda-assignments",
    category: "Learning · Python",
    short_description:
      "A set of 18 graded notebooks covering Python fundamentals, OOP, file handling, NumPy, pandas and EDA, from my Women in Animation AI/ML course.",
    full_description:
      "These are the assignments from the first stage of the Women in Animation AI/ML course: Python plus EDA. They cover string methods, lists and dictionaries, conditionals, loops, functions, asyncio, map and lambda, exception handling, classes, inheritance, composition, dunder methods, CSV reading with DictReader, NumPy arrays and slicing, and skewness.",
    technologies: ["Python", "NumPy", "pandas", "Jupyter Notebook"],
    cover_style: "grid",
    github_url: "https://github.com/sushma343/wia-ai-ml-assignments",
    project_status: "completed",
    is_published: true,
    is_featured: false,
    display_order: 8,
    notice: "",
    workflow_steps: ["Read the task", "Write the code", "Run and check output"],
    sections: [
      {
        title: "Topics Covered",
        body: "- Python basics: strings, lists, tuples, sets, dictionaries\n- Control flow, loops, functions, lambda, map, asyncio\n- OOP: classes, inheritance, composition, dunder methods\n- CSV files and NumPy arrays\n- Array slicing and skewness",
      },
    ],
    metrics: [{ label: "Notebooks", value: "18" }],
    screenshots: [],
  }),
];
