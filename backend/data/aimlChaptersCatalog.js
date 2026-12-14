const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const makeChapter = ({
  title,
  description,
  difficulty = 'intermediate',
  estimatedMinutes = 35,
  skills = [],
  resources = [],
}) => ({
  title,
  slug: slugify(title),
  description,
  topics: [
    {
      title,
      slug: slugify(title),
      description,
      lessonContent: description,
      learningObjectives: [
        `Understand the core concepts of ${title}`,
        `Apply ${title} in real ML/AI workflows`,
      ],
      importantConcepts: [title],
      prerequisites: ['Python & basic algebra fundamentals'],
      difficulty,
      estimatedMinutes,
      skills,
      resources,
    },
  ],
});

const mlCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Machine Learning'],
    resources: [
      {
        title: `Scikit-Learn Docs: ${title}`,
        provider: 'scikit-learn',
        description: `Official scikit-learn documentation and user guide for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
      ...(extra.resources || []),
    ],
  });

const mathCh = (title, description, url, provider = '3Blue1Brown', isOfficial = false, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Mathematics for ML'],
    resources: [
      {
        title: `${provider}: ${title}`,
        provider,
        description: `Visual and worked mathematical guide covering ${title}.`,
        url,
        resourceType: isOfficial ? 'documentation' : 'article',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial,
      },
    ],
  });

const npCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: ['NumPy'],
    resources: [
      {
        title: `NumPy Official Docs: ${title}`,
        provider: 'NumPy',
        description: `Official NumPy documentation for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
    ],
  });

const pdCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: ['Pandas'],
    resources: [
      {
        title: `Pandas Official Docs: ${title}`,
        provider: 'Pandas',
        description: `Official Pandas documentation covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
    ],
  });

const dlCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Deep Learning'],
    resources: [
      {
        title: `PyTorch Official Docs: ${title}`,
        provider: 'PyTorch',
        description: `Official PyTorch documentation and tutorials for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const nlpCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['NLP'],
    resources: [
      {
        title: `Hugging Face NLP Course: ${title}`,
        provider: 'Hugging Face',
        description: `Official Hugging Face guide and examples for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const cvCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Computer Vision'],
    resources: [
      {
        title: `OpenCV Official Docs: ${title}`,
        provider: 'OpenCV',
        description: `Official OpenCV documentation and tutorials for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

export const AIML_CHAPTERS_CATALOG = {
  'ml-algorithms': [
    mlCh('Introduction to Artificial Intelligence and Machine Learning', 'AI vs ML vs Deep Learning and real-world ML use cases.', 'https://developers.google.com/machine-learning/crash-course', { difficulty: 'beginner' }),
    mlCh('Machine Learning Types: Supervised, Unsupervised and Reinforcement Learning', 'Labelled prediction, clustering/dimensionality reduction, and reward-driven agents.', 'https://scikit-learn.org/stable/getting_started.html', { difficulty: 'beginner' }),
    mlCh('Machine Learning Workflow', 'Problem framing, data splitting, training, validation, and iteration.', 'https://scikit-learn.org/stable/common_pitfalls.html', { difficulty: 'beginner' }),
    mlCh('Data Preprocessing and Feature Engineering', 'Scaling, encoding categoricals, imputation, and scikit-learn Pipelines.', 'https://scikit-learn.org/stable/modules/preprocessing.html'),
    mlCh('Linear and Logistic Regression', 'Ordinary least squares, gradient descent, sigmoid probabilities, and regularization.', 'https://scikit-learn.org/stable/modules/linear_model.html', { difficulty: 'beginner' }),
    mlCh('Decision Trees and Random Forests', 'Gini impurity, entropy, tree pruning, and bagged ensemble forests.', 'https://scikit-learn.org/stable/modules/tree.html'),
    mlCh('Naive Bayes Classification', 'Bayes theorem, conditional independence, and Gaussian/Multinomial Naive Bayes.', 'https://scikit-learn.org/stable/modules/naive_bayes.html'),
    mlCh('K-Nearest Neighbours', 'Distance metrics (Euclidean/Manhattan), choosing K, and feature scaling.', 'https://scikit-learn.org/stable/modules/neighbors.html', { difficulty: 'beginner' }),
    mlCh('Support Vector Machines', 'Maximum-margin hyperplanes, support vectors, and RBF/polynomial kernels.', 'https://scikit-learn.org/stable/modules/svm.html', { difficulty: 'advanced' }),
    mlCh('Ensemble Learning: Bagging and Boosting', 'Random Forests, AdaBoost, Gradient Boosting, and XGBoost.', 'https://scikit-learn.org/stable/modules/ensemble.html', { difficulty: 'advanced' }),
    mlCh('Clustering Algorithms: K-Means and Hierarchical Clustering', 'Centroids, elbow method, silhouette score, and dendrograms.', 'https://scikit-learn.org/stable/modules/clustering.html'),
    mlCh('Dimensionality Reduction: PCA', 'Variance maximization, covariance eigenvectors, and projecting high-D features.', 'https://scikit-learn.org/stable/modules/decomposition.html#pca', { difficulty: 'advanced' }),
    mlCh('Anomaly Detection', 'Isolation Forest, Local Outlier Factor, and statistical outlier detection.', 'https://scikit-learn.org/stable/modules/outlier_detection.html', { difficulty: 'advanced' }),
    mlCh('Model Evaluation Metrics', 'Accuracy, Precision, Recall, F1-Score, ROC-AUC, RMSE, and R^2.', 'https://scikit-learn.org/stable/modules/model_evaluation.html'),
    mlCh('Cross-Validation', 'K-Fold, Stratified K-Fold, and preventing data leakage.', 'https://scikit-learn.org/stable/modules/cross_validation.html'),
    mlCh('Hyperparameter Tuning', 'GridSearchCV, RandomizedSearchCV, and validation curves.', 'https://scikit-learn.org/stable/modules/grid_search.html'),
    mlCh('Model Selection and Deployment', 'Model persistence (joblib), FastAPI serving, and drift monitoring.', 'https://scikit-learn.org/stable/model_persistence.html', { difficulty: 'advanced' }),
  ],

  'math-for-ml': [
    mathCh('Mathematical Foundations for Machine Learning', 'Why linear algebra, calculus, and probability power ML algorithms.', 'https://mml-book.github.io/', 'MML Book (Official Free PDF)', true, { difficulty: 'beginner' }),
    mathCh('Scalars, Vectors and Vector Operations', 'Dot products, norms, projections, and geometric intuition.', 'https://www.3blue1brown.com/topics/linear-algebra', '3Blue1Brown', false, { difficulty: 'beginner' }),
    mathCh('Matrices and Matrix Operations', 'Linear transformations, transpose, symmetric matrices, and trace.', 'https://www.3blue1brown.com/topics/linear-algebra', '3Blue1Brown', false, { difficulty: 'beginner' }),
    mathCh('Matrix Multiplication and Inverse', 'Matrix-vector products, identity matrices, and solving Ax = b.', 'https://www.khanacademy.org/math/linear-algebra/matrix-transformations', 'Khan Academy', false, { difficulty: 'beginner' }),
    mathCh('Determinants and Rank', 'Area/volume scaling, singular matrices, and linear independence.', 'https://www.3blue1brown.com/lessons/determinant', '3Blue1Brown', false),
    mathCh('Eigenvalues and Eigenvectors', 'Characteristic polynomials, spectral decomposition, and PCA intuition.', 'https://www.3blue1brown.com/lessons/eigenvalues', '3Blue1Brown', false, { difficulty: 'advanced' }),
    mathCh('Derivatives and Differentiation', 'Rates of change, slopes, and optimizing single-variable functions.', 'https://www.3blue1brown.com/topics/calculus', '3Blue1Brown', false, { difficulty: 'beginner' }),
    mathCh('Partial Derivatives', 'Multivariable functions and directional rates of change.', 'https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives', 'Khan Academy', false),
    mathCh('Gradients and Gradient Descent', 'Gradient vectors pointing steepest ascent and minimizing loss iteratively.', 'https://www.3blue1brown.com/lessons/gradient-descent', '3Blue1Brown', false),
    mathCh('Chain Rule and Backpropagation Mathematics', 'Composite derivatives and computing weight gradients in neural nets.', 'https://www.3blue1brown.com/lessons/backpropagation-calculus', '3Blue1Brown', false, { difficulty: 'advanced' }),
    mathCh('Optimization Techniques', 'Convexity, local minima, saddle points, Momentum, and Adam.', 'https://mml-book.github.io/', 'MML Book', true, { difficulty: 'advanced' }),
    mathCh('Probability Fundamentals', 'Sample spaces, random variables, expectation, and variance.', 'https://www.khanacademy.org/math/statistics-probability/probability-library', 'Khan Academy', false, { difficulty: 'beginner' }),
    mathCh('Conditional Probability and Bayes’ Theorem', 'Prior, likelihood, posterior updates, and Bayes rule numericals.', 'https://www.3blue1brown.com/lessons/bayes-theorem', '3Blue1Brown', false),
    mathCh('Mathematical Applications in ML', 'Putting linear algebra, gradients, and probability together in ML models.', 'https://mml-book.github.io/', 'MML Book', true, { difficulty: 'advanced' }),
  ],

  statistics: [
    mathCh('Introduction to Statistics', 'Descriptive vs inferential statistics and data-driven reasoning.', 'https://www.khanacademy.org/math/statistics-probability', 'Khan Academy', false, { difficulty: 'beginner' }),
    mathCh('Population and Sample', 'Parameters vs statistics, sampling bias, and generalizability.', 'https://www.khanacademy.org/math/statistics-probability/designing-studies', 'Khan Academy', false, { difficulty: 'beginner' }),
    mathCh('Types of Data and Measurement Scales', 'Nominal, ordinal, interval, and ratio scales.', 'https://www.geeksforgeeks.org/scales-of-measurement-in-statistics/', 'GeeksforGeeks', false, { difficulty: 'beginner' }),
    mathCh('Data Collection and Sampling Techniques', 'Random, stratified, cluster, and systematic sampling.', 'https://www.geeksforgeeks.org/sampling-techniques/', 'GeeksforGeeks', false, { difficulty: 'beginner' }),
    mathCh('Mean, Median and Mode', 'Measures of central tendency and sensitivity to outliers.', 'https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data', 'Khan Academy', false, { difficulty: 'beginner' }),
    mathCh('Variance and Standard Deviation', 'Measuring spread, population vs sample (n-1) variance.', 'https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data/variance-standard-deviation-population/a/calculating-standard-deviation-step-by-step', 'Khan Academy', false, { difficulty: 'beginner' }),
    mathCh('Quartiles, Percentiles and Interquartile Range', 'Box plots, IQR, and outlier detection rules (1.5 × IQR).', 'https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data/box-whisker-plots/a/identifying-outliers-iqr-rule', 'Khan Academy', false, { difficulty: 'beginner' }),
    mathCh('Probability Distributions', 'Discrete PMFs vs continuous PDFs and CDFs.', 'https://docs.scipy.org/doc/scipy/reference/stats.html', 'SciPy Docs', true),
    mathCh('Normal and Binomial Distributions', 'Bell curve, Z-scores, empirical rule (68-95-99.7), and Bernoulli trials.', 'https://www.khanacademy.org/math/statistics-probability/modeling-distributions-of-data', 'Khan Academy', false),
    mathCh('Sampling Distributions', 'Distribution of sample means and standard error.', 'https://www.khanacademy.org/math/statistics-probability/sampling-distributions-library', 'Khan Academy', false),
    mathCh('Central Limit Theorem', 'Why sample means approach normality regardless of population skew.', 'https://www.khanacademy.org/math/statistics-probability/sampling-distributions-library/sample-means/v/central-limit-theorem', 'Khan Academy', false),
    mathCh('Hypothesis Testing', 'Null/alternative hypotheses, p-values, Type I/II errors, and t-tests.', 'https://www.khanacademy.org/math/statistics-probability/significance-tests-one-sample', 'Khan Academy', false),
    mathCh('Confidence Intervals', 'Margin of error and interpreting 95% confidence intervals.', 'https://www.khanacademy.org/math/statistics-probability/confidence-intervals-one-sample', 'Khan Academy', false),
    mathCh('Correlation and Covariance', 'Pearson correlation, Spearman rank, and correlation vs causation.', 'https://www.geeksforgeeks.org/covariance-and-correlation/', 'GeeksforGeeks', false),
    mathCh('Linear Regression', 'Least-squares line fitting, residuals, and R-squared.', 'https://www.khanacademy.org/math/statistics-probability/describing-relationships-quantitative-data', 'Khan Academy', false),
    mathCh('ANOVA and Statistical Tests', 'F-statistic, Chi-square tests, and comparing multiple group means.', 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.f_oneway.html', 'SciPy Docs', true, { difficulty: 'advanced' }),
  ],

  numpy: [
    npCh('Introduction to NumPy', 'Why vectorized C-backed ndarrays outperform Python loops.', 'https://numpy.org/doc/stable/user/whatisnumpy.html'),
    npCh('Installation and Environment Setup', 'Installing NumPy with pip/conda and importing numpy as np.', 'https://numpy.org/install/'),
    npCh('NumPy Arrays and Array Creation', 'np.array, zeros, ones, arange, linspace, and eye.', 'https://numpy.org/doc/stable/user/basics.creation.html'),
    npCh('Array Dimensions, Shapes and Data Types', 'ndim, shape, size, dtype, and memory-efficient casting.', 'https://numpy.org/doc/stable/user/basics.types.html'),
    npCh('Indexing and Slicing', '1D/2D slicing, views vs copies, and fancy indexing.', 'https://numpy.org/doc/stable/user/basics.indexing.html'),
    npCh('Array Reshaping and Joining', 'reshape, flatten, ravel, concatenate, vstack, and hstack.', 'https://numpy.org/doc/stable/reference/routines.array-manipulation.html'),
    npCh('Mathematical and Statistical Operations', 'Element-wise math, sum/mean/std along axes.', 'https://numpy.org/doc/stable/reference/routines.statistics.html'),
    npCh('Broadcasting', 'Broadcasting rules for operations on arrays of different shapes.', 'https://numpy.org/doc/stable/user/basics.broadcasting.html', { difficulty: 'intermediate' }),
    npCh('Universal Functions', 'Fast element-wise ufuncs (np.exp, np.log, np.sqrt, np.where).', 'https://numpy.org/doc/stable/reference/ufuncs.html', { difficulty: 'intermediate' }),
    npCh('Random Number Generation', 'Modern np.random.default_rng(), uniform, normal, and reproducible seeds.', 'https://numpy.org/doc/stable/reference/random/index.html', { difficulty: 'intermediate' }),
    npCh('Linear Algebra Operations', 'Dot products, @ operator, np.linalg.inv, eig, and svd.', 'https://numpy.org/doc/stable/reference/routines.linalg.html', { difficulty: 'intermediate' }),
    npCh('Array Filtering and Sorting', 'Boolean masks, np.where, np.sort, and np.argsort.', 'https://numpy.org/doc/stable/reference/routines.sort.html'),
    npCh('File Input and Output', 'Saving and loading arrays with np.save, np.load, and genfromtxt.', 'https://numpy.org/doc/stable/reference/routines.io.html'),
    npCh('NumPy Performance Optimization', 'Vectorization, contiguous memory layouts, and avoiding Python loops.', 'https://numpy.org/doc/stable/user/quickstart.html', { difficulty: 'advanced' }),
  ],

  pandas: [
    pdCh('Introduction to Pandas', 'Tabular data analysis in Python using Pandas.', 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/01_table_oriented.html'),
    pdCh('Series and DataFrames', '1D Series and 2D labeled DataFrame structures.', 'https://pandas.pydata.org/docs/user_guide/dsintro.html'),
    pdCh('Data Loading and Reading Files', 'read_csv, read_excel, read_json, and inspecting head/info/describe.', 'https://pandas.pydata.org/docs/user_guide/io.html'),
    pdCh('DataFrame Indexing and Selection', 'Label-based .loc[] vs integer-position .iloc[].', 'https://pandas.pydata.org/docs/user_guide/indexing.html'),
    pdCh('Filtering and Sorting', 'Boolean conditions, isin(), query(), and sort_values().', 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/03_subset_data.html'),
    pdCh('Data Cleaning', 'String cleanup, type conversion (astype, to_numeric), and renaming.', 'https://pandas.pydata.org/docs/user_guide/text.html'),
    pdCh('Missing Value Handling', 'isna(), fillna(), dropna(), and imputation strategies.', 'https://pandas.pydata.org/docs/user_guide/missing_data.html', { difficulty: 'intermediate' }),
    pdCh('Duplicate Data Handling', 'Detecting and removing duplicates with duplicated() and drop_duplicates().', 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html'),
    pdCh('Data Transformation', 'apply(), map(), assign(), and creating derived feature columns.', 'https://pandas.pydata.org/docs/user_guide/basics.html#function-application', { difficulty: 'intermediate' }),
    pdCh('GroupBy and Aggregation', 'Split-apply-combine workflows with groupby() and agg().', 'https://pandas.pydata.org/docs/user_guide/groupby.html', { difficulty: 'intermediate' }),
    pdCh('Merge, Join and Concatenation', 'SQL-style merges (inner, left, outer) and concat().', 'https://pandas.pydata.org/docs/user_guide/merging.html', { difficulty: 'intermediate' }),
    pdCh('Pivot Tables and Reshaping', 'pivot_table(), melt(), stack(), and unstack().', 'https://pandas.pydata.org/docs/user_guide/reshaping.html', { difficulty: 'intermediate' }),
    pdCh('Date and Time Series Handling', 'to_datetime(), DatetimeIndex, resampling, and rolling windows.', 'https://pandas.pydata.org/docs/user_guide/timeseries.html', { difficulty: 'advanced' }),
    pdCh('Data Analysis and Statistical Functions', 'Correlation matrices, value_counts(), and summary statistics.', 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/06_calculate_statistics.html'),
    pdCh('Exporting Data and Performance Optimization', 'to_csv, Parquet format, vectorized ops, and categorical dtypes.', 'https://pandas.pydata.org/docs/user_guide/enhancingperf.html', { difficulty: 'advanced' }),
  ],

  'deep-learning': [
    dlCh('Introduction to Deep Learning', 'Hierarchical representation learning and when deep learning shines.', 'https://pytorch.org/tutorials/beginner/basics/intro.html', { difficulty: 'beginner' }),
    dlCh('Artificial Neural Networks', 'Multilayer Perceptrons (MLPs), weights, biases, and layers.', 'https://pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html', { difficulty: 'beginner' }),
    dlCh('Perceptrons and Activation Functions', 'ReLU, Sigmoid, Tanh, GELU, and Softmax non-linearities.', 'https://pytorch.org/docs/stable/nn.html#non-linear-activations-weighted-sum-nonlinearity'),
    dlCh('Neural Network Architecture', 'Input, hidden, output layers, width vs depth, and parameter counts.', 'https://pytorch.org/tutorials/beginner/blitz/neural_networks_tutorial.html'),
    dlCh('Forward Propagation', 'Matrix multiplications and layer activations from input to prediction.', 'https://pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html'),
    dlCh('Backpropagation', 'Computational graphs and automatic differentiation (torch.autograd).', 'https://pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html'),
    dlCh('Loss Functions and Optimizers', 'CrossEntropyLoss, MSELoss, SGD, Adam, and AdamW.', 'https://pytorch.org/tutorials/beginner/basics/optimization_tutorial.html'),
    dlCh('Gradient Descent Variants', 'Batch, Stochastic (SGD), Mini-batch, Momentum, and learning rate schedules.', 'https://pytorch.org/docs/stable/optim.html'),
    dlCh('Regularization and Dropout', 'L2 weight decay, Dropout, BatchNorm, and early stopping.', 'https://pytorch.org/docs/stable/nn.html#dropout-layers'),
    dlCh('Convolutional Neural Networks', 'Conv2d filters, pooling, stride, padding, and spatial feature maps.', 'https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html', { difficulty: 'advanced' }),
    dlCh('Recurrent Neural Networks', 'Sequential hidden states and vanishing/exploding gradients.', 'https://pytorch.org/docs/stable/generated/torch.nn.RNN.html', { difficulty: 'advanced' }),
    dlCh('LSTM and GRU', 'Gated memory cells for long-range sequence dependencies.', 'https://pytorch.org/docs/stable/generated/torch.nn.LSTM.html', { difficulty: 'advanced' }),
    dlCh('Transformers and Attention', 'Self-attention, multi-head attention, and positional encodings.', 'https://pytorch.org/docs/stable/generated/torch.nn.Transformer.html', { difficulty: 'advanced' }),
    dlCh('Transfer Learning', 'Fine-tuning pretrained backbones and freezing feature extractors.', 'https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html'),
    dlCh('Model Training and Evaluation', 'DataLoader loops, validation metrics, and checkpointing.', 'https://pytorch.org/tutorials/beginner/saving_loading_models.html'),
    dlCh('Deep Learning Deployment', 'TorchScript, ONNX export, quantization, and GPU inference.', 'https://pytorch.org/tutorials/intermediate/flask_rest_api_tutorial.html', { difficulty: 'advanced' }),
  ],

  nlp: [
    nlpCh('Introduction to NLP', 'Core NLP tasks: classification, NER, translation, and QA.', 'https://huggingface.co/learn/nlp-course/chapter1/1', { difficulty: 'beginner' }),
    nlpCh('Text Preprocessing and Cleaning', 'Normalization, Unicode handling, regex cleaning, and casing.', 'https://www.nltk.org/book/ch03.html', { difficulty: 'beginner' }),
    nlpCh('Tokenization', 'Word, character, and subword tokenization (BPE, WordPiece).', 'https://huggingface.co/learn/nlp-course/chapter2/4'),
    nlpCh('Stemming and Lemmatization', 'Porter stemmer vs dictionary-based lemmatization.', 'https://spacy.io/usage/linguistic-features#lemmatization', { difficulty: 'beginner' }),
    nlpCh('Stop Word Removal', 'Filtering high-frequency filler words when appropriate.', 'https://spacy.io/usage/linguistic-features', { difficulty: 'beginner' }),
    nlpCh('Bag of Words', 'Document-term frequency vectors and CountVectorizer.', 'https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction', { difficulty: 'beginner' }),
    nlpCh('TF-IDF', 'Term Frequency–Inverse Document Frequency weighting for search and classification.', 'https://scikit-learn.org/stable/modules/feature_extraction.html#tfidf-term-weighting'),
    nlpCh('Word Embeddings', 'Dense semantic vector spaces and cosine similarity.', 'https://huggingface.co/learn/nlp-course/chapter1/4'),
    nlpCh('Word2Vec and GloVe', 'CBOW, Skip-gram, and co-occurrence matrix embeddings.', 'https://radimrehurek.com/gensim/models/word2vec.html'),
    nlpCh('Language Modelling', 'N-gram language models, perplexity, and neural next-token prediction.', 'https://huggingface.co/learn/nlp-course/chapter1/4', { difficulty: 'advanced' }),
    nlpCh('Sequence Models and RNNs', 'Seq2Seq encoder-decoder models for text generation.', 'https://pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html', { difficulty: 'advanced' }),
    nlpCh('Attention Mechanism', 'Scaled dot-product attention and aligning source/target tokens.', 'https://huggingface.co/learn/nlp-course/chapter1/4', { difficulty: 'advanced' }),
    nlpCh('Transformer Architecture', 'Encoder-only (BERT), Decoder-only (GPT), and Encoder-Decoder (T5).', 'https://huggingface.co/learn/nlp-course/chapter1/4', { difficulty: 'advanced' }),
    nlpCh('Sentiment Analysis', 'Fine-tuning classifiers for polarity and emotion detection.', 'https://huggingface.co/learn/nlp-course/chapter3/1'),
    nlpCh('Named Entity Recognition', 'Token classification for persons, organizations, and locations.', 'https://huggingface.co/learn/nlp-course/chapter7/2'),
    nlpCh('Text Classification and Summarization', 'Abstractive vs extractive summarization and multi-label pipelines.', 'https://huggingface.co/learn/nlp-course/chapter7/5'),
    nlpCh('NLP Evaluation and Deployment', 'BLEU, ROUGE, F1 metrics, and serving Hugging Face pipelines.', 'https://huggingface.co/learn/nlp-course/chapter7/5', { difficulty: 'advanced' }),
  ],

  'generative-ai': [
    makeChapter({ title: 'Introduction to Generative AI', description: 'Discriminative vs generative AI and modern foundation models.', difficulty: 'beginner', skills: ['Generative AI'], resources: [{ title: 'Google Cloud: Introduction to Generative AI', provider: 'Google', description: 'Foundational overview of generative models and LLMs.', url: 'https://developers.google.com/machine-learning/resources/intro-llms', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Types of Generative Models', description: 'VAEs, GANs, Diffusion models, and Autoregressive Transformers.', difficulty: 'intermediate', skills: ['Generative AI'], resources: [{ title: 'Hugging Face Diffusers Documentation', provider: 'Hugging Face', description: 'Official guide to diffusion and generative image/audio models.', url: 'https://huggingface.co/docs/diffusers/index', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Neural Network Foundations', description: 'Deep representations, attention blocks, and pretraining at scale.', difficulty: 'intermediate', skills: ['Deep Learning', 'Generative AI'], resources: [{ title: 'PyTorch Transformer Tutorial', provider: 'PyTorch', description: 'Building transformer layers in PyTorch.', url: 'https://pytorch.org/tutorials/beginner/transformer_tutorial.html', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Large Language Models', description: 'Pretraining, instruction tuning, RLHF, and context windows.', difficulty: 'intermediate', skills: ['Generative AI'], resources: [{ title: 'Anthropic / OpenAI LLM Concepts', provider: 'OpenAI Platform Docs', description: 'Core concepts of prompts, completions, and model capabilities.', url: 'https://platform.openai.com/docs/concepts', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Tokens and Tokenization', description: 'Subword token limits, context budgets, and cost estimation.', difficulty: 'beginner', skills: ['Generative AI'], resources: [{ title: 'Hugging Face Tokenizers Docs', provider: 'Hugging Face', description: 'How text is split into BPE/WordPiece tokens.', url: 'https://huggingface.co/docs/tokenizers/index', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Embeddings and Vector Representations', description: 'Dense text embeddings and semantic similarity search.', difficulty: 'intermediate', skills: ['Generative AI'], resources: [{ title: 'OpenAI Embeddings Guide', provider: 'OpenAI Platform Docs', description: 'Generating and comparing vector embeddings.', url: 'https://platform.openai.com/docs/guides/embeddings', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Prompt Engineering', description: 'Zero-shot, few-shot, chain-of-thought, and structured JSON outputs.', difficulty: 'beginner', skills: ['Generative AI'], resources: [{ title: 'OpenAI Prompt Engineering Guide', provider: 'OpenAI Platform Docs', description: 'Official strategies for reliable LLM prompting.', url: 'https://platform.openai.com/docs/guides/prompt-engineering', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'LLM APIs and Integration', description: 'Chat Completions APIs, streaming responses, and backend key security.', difficulty: 'intermediate', skills: ['Generative AI'], resources: [{ title: 'Groq Official Text Chat Docs', provider: 'Groq', description: 'Fast inference Chat Completions API reference.', url: 'https://console.groq.com/docs/text-chat', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Retrieval-Augmented Generation (RAG)', description: 'Chunking documents, retrieving relevant context, and grounding answers.', difficulty: 'intermediate', skills: ['Generative AI'], resources: [{ title: 'LangChain RAG Tutorial', provider: 'LangChain', description: 'End-to-end retrieval-augmented generation architecture.', url: 'https://python.langchain.com/docs/tutorials/rag/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Vector Databases and Semantic Search', description: 'HNSW indexing, cosine similarity, and vector stores (MongoDB Vector / Pinecone / FAISS).', difficulty: 'intermediate', skills: ['Generative AI', 'Databases'], resources: [{ title: 'MongoDB Atlas Vector Search Docs', provider: 'MongoDB', description: 'Storing and querying vector embeddings in MongoDB.', url: 'https://www.mongodb.com/docs/atlas/atlas-vector-search/vector-search-overview/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'AI Agents and Tool Calling', description: 'Function calling schemas, structured tool execution, and multi-step agents.', difficulty: 'advanced', skills: ['Generative AI'], resources: [{ title: 'Groq Tool Use Documentation', provider: 'Groq', description: 'Defining JSON tool schemas for function-calling agents.', url: 'https://console.groq.com/docs/tool-use', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Fine-Tuning and Model Adaptation', description: 'LoRA, QLoRA, parameter-efficient fine-tuning, and dataset curation.', difficulty: 'advanced', skills: ['Generative AI'], resources: [{ title: 'Hugging Face PEFT Documentation', provider: 'Hugging Face', description: 'LoRA and parameter-efficient fine-tuning guide.', url: 'https://huggingface.co/docs/peft/index', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Multimodal AI', description: 'Vision-language models, speech-to-text (Whisper), and text-to-speech.', difficulty: 'intermediate', skills: ['Generative AI'], resources: [{ title: 'Groq Speech-to-Text Docs', provider: 'Groq', description: 'Whisper audio transcription API documentation.', url: 'https://console.groq.com/docs/speech-to-text', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'LLM Evaluation', description: 'Evaluating accuracy, faithfulness, latency, and regression benchmarks.', difficulty: 'advanced', skills: ['Generative AI'], resources: [{ title: 'OpenAI Evals Guide', provider: 'OpenAI Platform Docs', description: 'Building automated evaluation suites for LLM outputs.', url: 'https://platform.openai.com/docs/guides/evals', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Hallucinations and Responsible AI', description: 'Grounding, citations, bias mitigation, and safety guardrails.', difficulty: 'intermediate', skills: ['Generative AI'], resources: [{ title: 'Google Responsible AI Practices', provider: 'Google AI', description: 'Fairness, interpretability, privacy, and safety principles.', url: 'https://ai.google/responsibility/responsible-ai-practices/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'AI Security and Deployment', description: 'Prompt injection defense, rate limiting, PII redaction, and production scaling.', difficulty: 'advanced', skills: ['Generative AI', 'Security'], resources: [{ title: 'OWASP Top 10 for LLM Applications', provider: 'OWASP', description: 'Security risks and mitigations for generative AI systems.', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', resourceType: 'documentation', isOfficial: true }] }),
  ],

  'computer-vision': [
    cvCh('Introduction to Computer Vision', 'Visual perception tasks: classification, detection, segmentation, and OCR.', 'https://docs.opencv.org/4.x/d9/df8/tutorial_root.html', { difficulty: 'beginner' }),
    cvCh('Digital Images and Image Representation', 'Pixels, RGB/BGR channels, grayscale, HSV, and NumPy image arrays.', 'https://docs.opencv.org/4.x/d3/df2/tutorial_py_basic_ops.html', { difficulty: 'beginner' }),
    cvCh('Image Processing Fundamentals', 'Histograms, thresholding, morphological operations, and color spaces.', 'https://docs.opencv.org/4.x/d2/d96/tutorial_py_table_of_contents_imgproc.html', { difficulty: 'beginner' }),
    cvCh('Image Transformations and Filtering', 'Resizing, rotation, affine transforms, Gaussian blur, and median filtering.', 'https://docs.opencv.org/4.x/da/d6e/tutorial_py_geometric_transformations.html'),
    cvCh('Edge Detection and Feature Extraction', 'Sobel gradients, Canny edge detector, ORB, and SIFT keypoints.', 'https://docs.opencv.org/4.x/da/d22/tutorial_py_canny.html'),
    cvCh('Image Classification', 'Training CNN image classifiers and data augmentation.', 'https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html'),
    cvCh('Convolutional Neural Networks', 'ResNet, MobileNet, EfficientNet, and receptive fields.', 'https://pytorch.org/vision/stable/models.html', { difficulty: 'advanced' }),
    cvCh('Object Detection', 'Bounding boxes, IoU, YOLO, Faster R-CNN, and Non-Maximum Suppression.', 'https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html', { difficulty: 'advanced' }),
    cvCh('Image Segmentation', 'Semantic vs instance segmentation, U-Net, and Mask R-CNN.', 'https://pytorch.org/vision/stable/models.html#semantic-segmentation', { difficulty: 'advanced' }),
    cvCh('Transfer Learning', 'Fine-tuning ImageNet pretrained models for custom vision datasets.', 'https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html'),
    cvCh('Optical Character Recognition', 'Text detection and recognition pipelines using Tesseract / EasyOCR.', 'https://docs.opencv.org/4.x/d4/d43/tutorial_dnn_text_spotting.html'),
    cvCh('Video Processing', 'Frame extraction, optical flow, and real-time webcam streams in OpenCV.', 'https://docs.opencv.org/4.x/dd/d43/tutorial_py_video_display.html'),
    cvCh('Computer Vision Evaluation Metrics', 'Top-1/Top-5 accuracy, IoU, mAP, and Dice score.', 'https://scikit-learn.org/stable/modules/model_evaluation.html'),
    cvCh('Model Deployment and Optimization', 'ONNX Runtime, TensorRT, quantization, and edge vision inference.', 'https://pytorch.org/tutorials/advanced/super_resolution_with_onnxruntime.html', { difficulty: 'advanced' }),
  ],
};
