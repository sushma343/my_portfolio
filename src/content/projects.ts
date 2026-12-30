import type { Project } from "@/lib/portfolio";

/**
 * Curated project list used when the admin backend (Supabase) is not configured.
 * Every fact here comes from the audited source repositories and notebooks.
 * Dates are fixed so server and client render the same HTML.
 */
const STAMP = "2026-12-30T00:00:00.000Z";

type ProjectSeed = Omit<Project, "created_at" | "updated_at" | "thumbnail_url" | "demo_url"> & {
  demo_url?: string;
};

function project(p: ProjectSeed): Project {
  return {
    thumbnail_url: "",
    created_at: STAMP,
    updated_at: STAMP,
    ...p,
    demo_url: p.demo_url ?? "",
  };
}

export const curatedProjects: Project[] = [
  project({
    id: "mamamate-pregnancy-companion",
    title: "MamaMate — Pregnancy Companion",
    slug: "mamamate-pregnancy-companion",
    category: "RAG · Full-Stack",
    short_description:
      "A full-stack maternal-care platform for pregnant women and hospital staff: pregnancy tracking, daily wellness plans, mood check-ins, visit records, doctor chat, a community forum and a source-backed AI assistant.",
    full_description:
      "MamaMate is a maternal care web application for pregnant women and hospital staff. It brings pregnancy tracking, daily wellness plans, mood check-ins, hospital visit records, report insights, doctor chat, a community forum and an AI assistant together in one Django project.\n\nThe assistant uses Retrieval-Augmented Generation over a curated knowledge base of trusted public health pages from WHO, NHS, UNICEF and other organisations. It shows the real source links, applies safety rules before any model call, and falls back to a built-in guide when no model API key is available.",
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
    demo_url: "https://mamamate-delta.vercel.app",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 1,
    notice:
      "MamaMate gives general health information only. It does not diagnose, prescribe or replace a doctor.",
    workflow_steps: [
      "User question",
      "Retrieve matching health passages",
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
        body: "Django 4.2 with server-rendered templates and session login, plus Django REST Framework with JWT for API access. SQLite locally, PostgreSQL through DATABASE_URL in production. The AI assistant lives in the wellness_rag app: knowledge_base.py loads the health passages, vector_store.py does the retrieval, safety.py checks urgent symptoms, and llm_client.py calls an OpenAI-compatible API. Groq is an optional fallback provider.",
      },
      {
        title: "Trusted Knowledge Base",
        body: "The assistant searches a curated set of maternal-health passages. Each passage keeps the real page title, organisation and URL. Sources include WHO, WHO Nepal, UNICEF Nepal, NHS, MedlinePlus, CDC, NIH, ACOG, RCOG, FDA and March of Dimes pages.",
      },
      {
        title: "How Retrieval Works",
        body: "The app uses a lightweight local TF-IDF style search over the knowledge base, so it needs no external vector database to run. Optional embeddings with Chroma are supported for PDF report questions. Only links from retrieved source pages are shown, so the assistant does not invent references.",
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
      { label: "Django apps", value: "15" },
      { label: "Trusted source organisations", value: "12+" },
      { label: "Live demo", value: "Vercel" },
    ],
    screenshots: [],
  }),

  project({
    id: "sentiment-analysis-rnn",
    title: "Twitter Sentiment Analysis with an RNN",
    slug: "sentiment-analysis-rnn",
    category: "NLP · Deep Learning",
    short_description:
      "A PyTorch tweet sentiment classifier with a complete NLP pipeline: cleaning, tokenization, stemming, vocabulary building, embeddings and a SimpleRNN baseline for four sentiment classes.",
    full_description:
      "This project classifies English tweets into four sentiment classes with a SimpleRNN in PyTorch: Positive, Negative, Neutral and Irrelevant. It covers the full text pipeline from raw tweets to evaluation: regex cleaning, tokenization, Porter stemming, vocabulary building, padding, an embedding layer, RNN training and test scoring.\n\nThe SimpleRNN is a deliberately simple baseline. It reaches 29.58% test accuracy after 5 epochs, close to random guessing for four balanced classes. The project shows why longer training and stronger sequence models such as LSTM, GRU and transformers are needed for text classification.",
    technologies: ["Python", "PyTorch", "NLTK", "pandas", "scikit-learn", "Jupyter Notebook"],
    cover_style: "tokens",
    github_url: "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma",
    project_status: "completed",
    is_published: true,
    is_featured: false,
    display_order: 7,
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
      "An item-based collaborative filtering recommender on 100,836 MovieLens ratings. It predicts the top 10 unseen movies for a user and finds the closest movies to any title with cosine similarity.",
    full_description:
      "This project builds an item-based collaborative filtering recommender on the MovieLens dataset: 100,836 ratings from 610 users across 9,724 movies. Ratings are arranged in a sparse user-item matrix, each movie is mean-centred, and item-to-item cosine similarity is computed with scikit-learn.\n\nRatings for unseen movies are predicted from the most similar movies a user has already rated. The main function is predict_for_user(user_id, k=50, min_neighbors=3), which returns the top 10 unseen movies with a predicted rating. A second lookup returns the most similar movies to any title. You can try both lookups in the demo on this page.",
    technologies: ["Python", "pandas", "NumPy", "scikit-learn", "Jupyter Notebook"],
    cover_style: "grid",
    github_url: "https://github.com/sushma343/NLP",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 4,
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
        body: "- Add a precision@k / recall@k evaluation on a held-out split\n- Combine collaborative and content-based signals\n- Compare item-based and user-based filtering on the same split",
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
      "A complete encoder-decoder Transformer written from scratch in PyTorch, with multi-head attention, positional encoding and greedy decoding, trained to translate English sentences into Nepali.",
    full_description:
      'A full implementation of the Transformer architecture from the paper "Attention Is All You Need", written in PyTorch without a translation library. The notebook contains every building block: scaled dot-product attention, multi-head attention, a feed-forward network, positional encoding, an encoder stack, a decoder stack and a final output layer.\n\nThe model is trained on a small English-Nepali sentence dataset and translates short sentences with greedy decoding. For example, "he is a teacher" becomes "उनी शिक्षक हुन्". Every module is written by hand, so the notebook shows how attention, masking and positional encoding work together.',
    technologies: ["Python", "PyTorch", "Jupyter Notebook"],
    cover_style: "grid",
    github_url: "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 5,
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
      "A complete data workflow: cleaning, encoding, scaling, cross-validated feature importance and a content-based movie matcher, with every model measured against a baseline.",
    full_description:
      "This notebook studies user profile data and MovieLens titles. It cleans and checks the data, encodes categorical and multi-label fields, scales numbers, tests whether any feature can be predicted from the others with cross-validated Random Forest models against a Dummy baseline, and builds a simple content-based movie matcher that links user interests to movie genres.\n\nThe main finding is that the dataset has no strong internal relationships, so the notebook reports that plainly instead of overstating the results.",
    technologies: ["Python", "pandas", "NumPy", "scikit-learn", "Matplotlib", "Seaborn", "SciPy"],
    cover_style: "grid",
    github_url: "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma",
    project_status: "completed",
    is_published: true,
    is_featured: false,
    display_order: 6,
    notice: "",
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
    display_order: 10,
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
    display_order: 11,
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
    display_order: 12,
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

  project({
    id: "nepali-sentiment-analysis",
    title: "Nepali Sentiment Analysis — RNN, LSTM, Bi-LSTM, GRU & XLM-RoBERTa",
    slug: "nepali-sentiment-analysis",
    category: "NLP · Deep Learning",
    short_description:
      "A Nepali text sentiment classifier that compares RNN, LSTM, Bi-LSTM and GRU models with a fine-tuned XLM-RoBERTa transformer on a cleaned Nepali dataset. The best model reaches 80.21% test accuracy.",
    full_description:
      "This project classifies Nepali text into Negative, Neutral and Positive sentiment. The first notebook loads, explores and cleans the Nepali data, then splits it into train, validation and test files. The second notebook trains and compares five models on the same split: RNN, LSTM, Bi-LSTM, GRU and a fine-tuned XLM-RoBERTa transformer.\n\nEach model saves its scores, training history and test predictions in the results folder. XLM-RoBERTa, trained on Google Colab, gives the best test accuracy at 80.21% and the best macro F1 at 0.701. LSTM is the strongest recurrent model at 75.26%. You can try the trained recurrent models in the demo on this page.",
    technologies: [
      "Python",
      "PyTorch",
      "Hugging Face Transformers",
      "XLM-RoBERTa",
      "pandas",
      "Jupyter Notebook",
      "Google Colab",
    ],
    cover_style: "tokens",
    github_url:
      "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma/Nepali%20Sentiment%20Analysis",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 2,
    notice:
      "Scores are from the saved result files in the repository. The test set has 384 rows, so small changes can move accuracy by about 0.3%. XLM-RoBERTa was trained on Google Colab.",
    workflow_steps: [
      "Load Nepali text",
      "Clean and label data",
      "Split train, validation and test",
      "Train RNN, LSTM, Bi-LSTM and GRU",
      "Fine-tune XLM-RoBERTa",
      "Compare accuracy and F1 scores",
    ],
    sections: [
      {
        title: "Dataset",
        body: "A Nepali text dataset with 2,558 cleaned rows and three class labels (0, 1, 2). The data is split into 1,790 training rows, 384 validation rows and 384 test rows. Text is in Devanagari script, for example news and social media sentences about the stock market and daily life.",
      },
      {
        title: "Preprocessing",
        body: "- Load and inspect the raw text\n- Drop missing values and duplicates\n- Clean text and keep Nepali characters\n- Encode the three class labels\n- Save clean_data.csv and the train, validation and test splits",
      },
      {
        title: "Models Trained",
        body: "- RNN, LSTM, Bi-LSTM and GRU built in PyTorch\n- XLM-RoBERTa fine-tuned on Google Colab for the transformer comparison\n- All models use the same train, validation and test files",
      },
      {
        title: "Results",
        body: "Test set: 384 rows.\n\n| Model | Accuracy | Macro F1 | Weighted F1 |\n|---|---:|---:|---:|\n| RNN | 72.40% | 0.586 | 0.700 |\n| LSTM | 75.26% | 0.652 | 0.745 |\n| Bi-LSTM | 73.18% | 0.645 | 0.730 |\n| GRU | 72.14% | 0.635 | 0.725 |\n| XLM-RoBERTa | 80.21% | 0.701 | 0.790 |\n\nXLM-RoBERTa has the best accuracy and F1 on this test set. LSTM is the best of the recurrent models.",
      },
      {
        title: "Limitations",
        body: "- The dataset is small (2,558 rows), so the test split has only 384 rows\n- Labels are numeric in the data files; the notebooks map them to sentiment names\n- XLM-RoBERTa needs a GPU or Colab to train in good time",
      },
      {
        title: "Future Improvements",
        body: "- Add more Nepali data from news and social media\n- Try Nepali BERT models and data augmentation\n- Add error analysis for each class and expand the browser demo",
      },
    ],
    metrics: [
      { label: "Cleaned rows", value: "2,558" },
      { label: "Models compared", value: "5" },
      { label: "Best accuracy (XLM-RoBERTa)", value: "80.21%" },
      { label: "Macro F1 (XLM-RoBERTa)", value: "0.701" },
    ],
    screenshots: [],
  }),

  project({
    id: "asl-hand-detection-classification",
    title: "ASL Hand Detection & Alphabet Classification",
    slug: "asl-hand-detection-classification",
    category: "Computer Vision · Deep Learning",
    short_description:
      "A two-stage computer vision system: YOLOv8n finds the hand in a frame, then a custom CNN classifies the crop as one of the 26 ASL letters, with live webcam inference.",
    full_description:
      "This project recognises American Sign Language alphabet signs from images and webcam frames. It uses two models in sequence. First, a YOLOv8n hand detector locates the hand in the frame. Then a CNN classifier predicts the letter A–Z from the cropped hand image.\n\nThe classification notebook compares pretrained VGG-16, ResNet-18 and AlexNet models with a custom CNN and runs five-fold cross-validation. The detection notebook prepares CVAT annotations, trains the YOLO hand detector and includes live webcam inference.",
    technologies: [
      "Python",
      "PyTorch",
      "YOLOv8",
      "OpenCV",
      "scikit-learn",
      "Jupyter Notebook",
      "CVAT",
    ],
    cover_style: "retrieval",
    github_url:
      "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma/ASL%20project",
    project_status: "completed",
    is_published: true,
    is_featured: true,
    display_order: 3,
    notice:
      "Detection metrics (mAP, precision, recall) measure hand-box detection, not letter classification. Classification scores come from the recorded Colab run; rerunning with the local images may give different numbers.",
    workflow_steps: [
      "Webcam or image frame",
      "YOLOv8n hand detector",
      "Crop the most confident hand",
      "Resize and normalise crop",
      "Custom CNN classifies A–Z",
      "Show letter on frame",
    ],
    sections: [
      {
        title: "Problem Statement",
        body: "People who use sign language often need an interpreter. A model that reads ASL alphabet signs from a camera can support simple communication and learning tools.",
      },
      {
        title: "Dataset",
        body: "- Classification: 1,820 images across 26 letters, split into 1,274 training, 273 validation and 273 test images (up to 70 images per class, resized to 128×128)\n- Hand detection: CVAT hand boxes, prepared into 206 training images and 52 validation images",
      },
      {
        title: "Models and Architecture",
        body: "- Classifier comparison: VGG-16, ResNet-18, AlexNet and a custom CNN\n- Custom CNN: 425,626 trainable parameters, saved to models/mycnn_best.pth with class_names.json\n- Hand detector: YOLOv8n trained for 20 epochs on CPU at 640×640 images\n- The detector picks the most confident hand, crops it and sends the crop to the custom CNN",
      },
      {
        title: "Results",
        body: "Classification test accuracy (recorded run):\n\n| Model | Accuracy | Loss |\n|---|---:|---:|\n| ResNet-18 | 100.00% | 0.0040 |\n| VGG-16 | 99.27% | 0.0335 |\n| AlexNet | 98.90% | 0.0299 |\n| Custom CNN | 96.34% | 0.1373 |\n\nFive-fold cross-validation for the custom CNN gave a mean accuracy of 91.02% (standard deviation 3.25%).\n\nYOLOv8n hand detection on 52 validation images: precision 0.998, recall 1.000, mAP@0.50 0.995, mAP@0.50:0.95 0.718.",
      },
      {
        title: "Limitations",
        body: "- The test images are close to the training images (clean dataset photos), so webcam performance can be lower\n- Only still alphabet letters are classified, not words or motion signs\n- Webcam inference needs a local camera",
      },
      {
        title: "Future Improvements",
        body: "- Test on more webcam images with different lighting and backgrounds\n- Add two-hand signs and full words\n- Add the YOLO hand detector to the browser demo for real-time detection",
      },
    ],
    metrics: [
      { label: "Letters classified", value: "26" },
      { label: "Custom CNN test accuracy", value: "96.34%" },
      { label: "5-fold mean accuracy", value: "91.02%" },
      { label: "Hand detector mAP@0.50", value: "0.995" },
    ],
    screenshots: [],
  }),

  project({
    id: "library-management-system",
    title: "Library Management System (Python OOP)",
    slug: "library-management-system",
    category: "Python · OOP",
    short_description:
      "A Python OOP library manager with classes, inheritance and CSV storage. Add books, register students and faculty, issue and return books, and search by title or author. A working browser version is available in the demo on this page.",
    full_description:
      "A console library management program written to practise object-oriented programming in Python. The code uses classes, inheritance, polymorphism and encapsulation. Students and faculty inherit from a shared Member class and have different borrowing limits: 3 books for students and 5 for faculty.\n\nData is saved to three CSV files (books, members and borrowed records), so the library keeps its state after the program closes. Custom exceptions handle invalid input and common errors without stopping the program.\n\nA browser demo on this page follows the same rules and includes the books, members and borrowed records from the CSV files.",
    technologies: ["Python", "OOP", "CSV files"],
    cover_style: "grid",
    github_url:
      "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma/Library%20Management%20System",
    project_status: "completed",
    is_published: true,
    is_featured: false,
    display_order: 8,
    notice: "",
    workflow_steps: [
      "Start menu",
      "Add book or register member",
      "Issue or return book",
      "Save to CSV",
      "Search or view books",
    ],
    sections: [
      {
        title: "Features",
        body: "- Add new books (ISBN, title, author, total copies)\n- Register student and faculty members\n- Issue and return books\n- Search books by title or author (case-insensitive, partial words allowed)\n- View all books and available copies\n- Save and load data from CSV files\n- Handle invalid input with custom exceptions",
      },
      {
        title: "OOP Design",
        body: "- Book: stores ISBN, title, author, total copies and available copies\n- Member: base class for member ID, name and borrowed books\n- Student and Faculty: inherit from Member\n- Library: handles books, members, issuing, returning and CSV files\n- Polymorphism: get_borrowing_limit() returns 3 books for a student and 5 books for a faculty member\n- Encapsulation: all library operations live inside the Library class",
      },
      {
        title: "How to Run",
        body: "Run `python src/main.py` inside the Library Management System folder. The program shows a numbered menu and keeps running until the user selects Exit.",
      },
      {
        title: "Data and Error Handling",
        body: "CSV files: books.csv, members.csv and borrowed.csv. Custom errors cover: book not found, member not found, no copies available, borrowing limit reached, duplicate book, duplicate member, duplicate borrow, returning a book not borrowed, and invalid input. Names are normalised and member IDs are converted to uppercase.",
      },
      {
        title: "Future Improvements",
        body: "- Add a database such as SQLite instead of CSV files\n- Add due dates and late fees\n- Add a staff login screen for the browser demo",
      },
    ],
    metrics: [{ label: "Borrowing limit (student / faculty)", value: "3 / 5 books" }],
    screenshots: [],
  }),

  project({
    id: "car-dataset-feature-engineering",
    title: "Car Dataset — EDA & Feature Engineering",
    slug: "car-dataset-feature-engineering",
    category: "Data Analysis · ML",
    short_description:
      "EDA and feature engineering on a 205-row car dataset, done twice: once with manual pandas steps and once with a reusable scikit-learn Pipeline.",
    full_description:
      "This project explores and prepares a car dataset for price prediction. It covers data checks, cleaning, charts of price and categories, and feature engineering such as brand extraction, word-to-number mapping, engine power ratio and power-to-weight ratio.\n\nThe work is done in two notebooks. The manual notebook shows every step in clear pandas code. The pipeline notebook wraps the same logic in a custom transformer and a scikit-learn ColumnTransformer, then fits it only on training data to avoid data leakage.",
    technologies: [
      "Python",
      "pandas",
      "NumPy",
      "scikit-learn",
      "Matplotlib",
      "Seaborn",
      "Jupyter Notebook",
    ],
    cover_style: "grid",
    github_url:
      "https://github.com/WomenInAnimation2026/PythonwithAIMLBatch1/tree/sushma/feature%20engineering%20projects",
    project_status: "completed",
    is_published: true,
    is_featured: false,
    display_order: 9,
    notice:
      "No price prediction model is trained in these notebooks. They prepare and check the features for a future model.",
    workflow_steps: [
      "Load car_dataset.csv",
      "Check missing values and duplicates",
      "Plot price and categories",
      "Clean and engineer features",
      "Split train and test",
      "Encode and scale with a pipeline",
    ],
    sections: [
      {
        title: "Dataset",
        body: "car_dataset.csv with 205 rows and 26 columns, including symboling, CarName, fueltype, aspiration, doornumber, carbody, drivewheel, enginelocation, engine and size fields, horsepower, fuel economy and price.",
      },
      {
        title: "EDA and Cleaning",
        body: "- Check shape, summary statistics, missing values and duplicates\n- Histogram and box plot of price to see the spread and outliers\n- Correlation heatmap of numeric columns\n- Bar charts of categorical columns such as fueltype, aspiration, carbody, drivewheel and enginetype\n- Fill missing numeric values with the median and drop car_ID",
      },
      {
        title: "Feature Engineering",
        body: "- Extract brand from CarName, for example alfa-romero\n- Map word numbers (two, four, six and so on) to numbers\n- Add engine_power_ratio = horsepower / enginesize\n- Add power_to_weight = horsepower / curbweight\n- Drop the original text columns\n- Split features and target (price), then one-hot encode categories and scale numeric columns with StandardScaler",
      },
      {
        title: "Pipeline Notebook",
        body: "The second notebook rebuilds the work as a scikit-learn Pipeline: a custom CarFeatureEngineer transformer creates the new columns, then a ColumnTransformer handles missing values, one-hot encoding and scaling. The pipeline is fitted on the training split only and then used to transform the test split.",
      },
      {
        title: "Future Improvements",
        body: "- Train and evaluate a regression model to predict price\n- Compare models with cross-validation\n- Add a small dashboard for exploring the data",
      },
    ],
    metrics: [
      { label: "Rows", value: "205" },
      { label: "Columns", value: "26" },
      { label: "Notebooks (manual and pipeline)", value: "2" },
    ],
    screenshots: [],
  }),
];
