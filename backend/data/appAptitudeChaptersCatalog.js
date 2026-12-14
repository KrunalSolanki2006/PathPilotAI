const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const makeChapter = ({
  title,
  description,
  difficulty = 'beginner',
  estimatedMinutes = 30,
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
        `Understand the concepts of ${title}`,
        `Apply ${title} in practical exercises and real projects`,
      ],
      importantConcepts: [title],
      prerequisites: ['Basic programming or analytical reasoning'],
      difficulty,
      estimatedMinutes,
      skills,
      resources,
    },
  ],
});

const rnCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: ['React Native'],
    resources: [
      {
        title: `React Native Official Docs: ${title}`,
        provider: 'React Native',
        description: `Official React Native documentation covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
    ],
  });

const androidCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Android', 'Kotlin'],
    resources: [
      {
        title: `Android Developers Docs: ${title}`,
        provider: 'Android Developers',
        description: `Official Google Android Developers guide for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const flutterCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: ['Flutter', 'Dart'],
    resources: [
      {
        title: `Flutter Official Docs: ${title}`,
        provider: extra.provider || 'Flutter.dev',
        description: `Official Flutter & Dart documentation for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
    ],
  });

const aptCh = (title, description, indUrl, gfgUrl, skill = 'Quantitative Aptitude', extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: [skill],
    resources: [
      {
        title: `IndiaBIX Practice: ${title}`,
        provider: 'IndiaBIX',
        description: `Formulas, solved examples, and timed practice sets for ${title}.`,
        url: indUrl,
        resourceType: 'practice',
        difficulty: extra.difficulty || 'beginner',
      },
      ...(gfgUrl
        ? [
            {
              title: `GeeksforGeeks Concepts: ${title}`,
              provider: 'GeeksforGeeks',
              description: `Step-by-step concept notes, shortcuts, and worked examples for ${title}.`,
              url: gfgUrl,
              resourceType: 'article',
              difficulty: extra.difficulty || 'beginner',
            },
          ]
        : []),
    ],
  });

export const APP_APTITUDE_CHAPTERS_CATALOG = {
  'app-development-and-aptitude:react-native': [
    rnCh('Introduction to React Native', 'Cross-platform native mobile apps with React and JavaScript.', 'https://reactnative.dev/docs/getting-started'),
    rnCh('Development Environment Setup', 'Expo CLI vs React Native CLI, emulators, and physical device testing.', 'https://reactnative.dev/docs/environment-setup'),
    rnCh('React Native Project Structure', 'App.tsx/jsx, Metro bundler, package.json, and native folders.', 'https://reactnative.dev/docs/getting-started'),
    rnCh('Core Components and JSX', 'View, Text, Image, ScrollView, FlatList, and Pressable.', 'https://reactnative.dev/docs/components-and-apis'),
    rnCh('Styling and Flexbox Layout', 'StyleSheet.create, Flexbox column defaults, and responsive dimensions.', 'https://reactnative.dev/docs/flexbox'),
    rnCh('Props and State Management', 'Passing props cleanly and managing screen/app state.', 'https://reactnative.dev/docs/intro-react'),
    rnCh('React Hooks in React Native', 'useState, useEffect, useCallback, and custom hooks on mobile.', 'https://reactnative.dev/docs/intro-react#state', { difficulty: 'intermediate' }),
    rnCh('Navigation and Routing', 'Stack, Tab, and Drawer navigation with React Navigation / Expo Router.', 'https://reactnative.dev/docs/navigation', { difficulty: 'intermediate' }),
    rnCh('User Input and Form Handling', 'TextInput, KeyboardAvoidingView, and form validation.', 'https://reactnative.dev/docs/handling-text-input'),
    rnCh('API Integration and Networking', 'Fetching REST APIs, loading states, and offline error handling.', 'https://reactnative.dev/docs/network', { difficulty: 'intermediate' }),
    rnCh('Local Storage and Persistent Data', 'AsyncStorage, SecureStore, and lightweight mobile persistence.', 'https://reactnative.dev/docs/security#storing-sensitive-info', { difficulty: 'intermediate' }),
    rnCh('Native Modules and Device Features', 'Camera, geolocation, permissions, and Expo/Native APIs.', 'https://reactnative.dev/docs/native-modules-intro', { difficulty: 'advanced' }),
    rnCh('Platform-Specific Development', 'Platform.OS checks and .ios.js / .android.js extensions.', 'https://reactnative.dev/docs/platform-specific-code', { difficulty: 'intermediate' }),
    rnCh('Performance Optimization', 'FlatList optimization, Hermes engine, and avoiding bridge bottlenecks.', 'https://reactnative.dev/docs/performance', { difficulty: 'advanced' }),
    rnCh('Mobile Application Testing', 'Unit and component testing with Jest and React Native Testing Library.', 'https://reactnative.dev/docs/testing-overview', { difficulty: 'intermediate' }),
    rnCh('Application Building and Deployment', 'EAS Build, signed APK/AAB, and App Store / Play Store release.', 'https://reactnative.dev/docs/signed-apk-android', { difficulty: 'intermediate' }),
  ],

  'app-development-and-aptitude:quantitative-aptitude': [
    aptCh('Number Systems', 'Divisibility rules, remainders, unit digits, and prime factorization.', 'https://www.indiabix.com/aptitude/numbers/', 'https://www.geeksforgeeks.org/number-system-aptitude/'),
    aptCh('Simplification and BODMAS', 'Fast arithmetic approximations, fractions, and surds/indices.', 'https://www.indiabix.com/aptitude/simplification/', 'https://www.geeksforgeeks.org/simplification-aptitude/'),
    aptCh('HCF and LCM', 'Prime factorization, Euclidean method, and word problems.', 'https://www.indiabix.com/aptitude/problems-on-hcf-and-lcm/', 'https://www.geeksforgeeks.org/hcf-and-lcm-aptitude/'),
    aptCh('Ratio and Proportion', 'Direct/inverse ratios, compound ratios, and proportional sharing.', 'https://www.indiabix.com/aptitude/ratio-and-proportion/', 'https://www.geeksforgeeks.org/ratio-and-proportion-aptitude/'),
    aptCh('Percentages', 'Fraction-to-percent conversions, successive changes, and population growth.', 'https://www.indiabix.com/aptitude/percentage/', 'https://www.geeksforgeeks.org/percentages-aptitude/'),
    aptCh('Average', 'Weighted averages, age problems, and replacement shortcuts.', 'https://www.indiabix.com/aptitude/average/', 'https://www.geeksforgeeks.org/averages-aptitude/'),
    aptCh('Profit, Loss and Discount', 'Cost price, selling price, marked price, and successive discounts.', 'https://www.indiabix.com/aptitude/profit-and-loss/', 'https://www.geeksforgeeks.org/profit-and-loss-aptitude/'),
    aptCh('Simple and Compound Interest', 'SI vs CI formulas, compounding frequency, and 2-year/3-year difference.', 'https://www.indiabix.com/aptitude/compound-interest/', 'https://www.geeksforgeeks.org/compound-interest-aptitude/'),
    aptCh('Time and Work', 'LCM work-rate method, efficiency ratios, and wages.', 'https://www.indiabix.com/aptitude/time-and-work/', 'https://www.geeksforgeeks.org/time-and-work-aptitude/'),
    aptCh('Pipes and Cisterns', 'Inlet/outlet flow rates and combined tank filling time.', 'https://www.indiabix.com/aptitude/pipes-and-cistern/', 'https://www.geeksforgeeks.org/pipes-and-cisterns-aptitude/'),
    aptCh('Time, Speed and Distance', 'Relative speed, average speed, and unit conversions (km/h to m/s).', 'https://www.indiabix.com/aptitude/time-and-distance/', 'https://www.geeksforgeeks.org/time-speed-distance-aptitude/'),
    aptCh('Trains and Boats', 'Crossing poles/platforms, upstream vs downstream speeds.', 'https://www.indiabix.com/aptitude/problems-on-trains/', 'https://www.geeksforgeeks.org/problems-on-trains-aptitude/'),
    aptCh('Mixtures and Alligation', 'Rule of alligation and repeated replacement formulas.', 'https://www.indiabix.com/aptitude/alligation-or-mixture/', 'https://www.geeksforgeeks.org/alligation-or-mixture-aptitude/', { difficulty: 'intermediate' }),
    aptCh('Partnership', 'Profit sharing proportional to capital × time.', 'https://www.indiabix.com/aptitude/partnership/', 'https://www.geeksforgeeks.org/partnership-aptitude/'),
    aptCh('Permutation and Combination', 'nPr, nCr, circular arrangements, and constrained counting.', 'https://www.indiabix.com/aptitude/permutation-and-combination/', 'https://www.geeksforgeeks.org/permutation-and-combination-aptitude/', { difficulty: 'intermediate' }),
    aptCh('Probability', 'Coins, dice, cards, independent events, and Bayes word problems.', 'https://www.indiabix.com/aptitude/probability/', 'https://www.geeksforgeeks.org/probability-aptitude/', { difficulty: 'intermediate' }),
    aptCh('Mensuration', 'Area, perimeter, surface area, and volume of 2D/3D shapes.', 'https://www.indiabix.com/aptitude/area/', 'https://www.geeksforgeeks.org/mensuration-aptitude/', { difficulty: 'intermediate' }),
    aptCh('Data Interpretation', 'Tables, bar graphs, pie charts, and line charts percentage analysis.', 'https://www.indiabix.com/data-interpretation/table-charts/', 'https://www.geeksforgeeks.org/data-interpretation-aptitude/', { difficulty: 'intermediate' }),
  ],

  'app-development-and-aptitude:android': [
    androidCh('Introduction to Android Development', 'Android ecosystem, APK/AAB packaging, and modern Jetpack libraries.', 'https://developer.android.com/guide', { difficulty: 'beginner' }),
    androidCh('Android Architecture', 'Linux kernel, HAL, ART runtime, Framework APIs, and System Apps.', 'https://developer.android.com/guide/platform', { difficulty: 'beginner' }),
    androidCh('Android Studio and Environment Setup', 'Installing Android Studio, SDK Manager, and AVD Emulator.', 'https://developer.android.com/studio/intro', { difficulty: 'beginner' }),
    androidCh('Kotlin Fundamentals for Android', 'Null safety, data classes, lambdas, extension functions, and coroutines.', 'https://developer.android.com/kotlin/learn', { difficulty: 'beginner' }),
    androidCh('Android Project Structure', 'AndroidManifest.xml, Gradle build scripts, res/, and Kotlin source sets.', 'https://developer.android.com/studio/projects', { difficulty: 'beginner' }),
    androidCh('Activities and Activity Lifecycle', 'onCreate, onStart, onResume, onPause, onStop, onDestroy, and state saving.', 'https://developer.android.com/guide/components/activities/activity-lifecycle'),
    androidCh('UI Development with Views and Jetpack Compose', 'Declarative @Composable UI vs traditional XML View hierarchies.', 'https://developer.android.com/develop/ui/compose/documentation'),
    androidCh('Layouts and UI Components', 'Row, Column, Box, LazyColumn, Material 3 components, and ConstraintLayout.', 'https://developer.android.com/develop/ui/compose/layouts/basics'),
    androidCh('Navigation and Intents', 'Explicit/implicit Intents and Jetpack Navigation Compose.', 'https://developer.android.com/guide/navigation'),
    androidCh('State Management', 'remember, StateFlow, unidirectional data flow, and state hoisting.', 'https://developer.android.com/develop/ui/compose/state'),
    androidCh('Data Persistence and Room Database', 'DataStore preferences and SQLite abstraction using Room DAOs.', 'https://developer.android.com/training/data-storage/room'),
    androidCh('API Integration and Networking', 'Retrofit, OkHttp, Kotlin serialization, and async coroutines.', 'https://developer.android.com/training/basics/network-ops'),
    androidCh('Permissions and Device Features', 'Runtime permission requests, camera, location, and notifications.', 'https://developer.android.com/training/permissions/requesting'),
    androidCh('Background Tasks and WorkManager', 'Deferrable guaranteed background sync with WorkManager.', 'https://developer.android.com/topic/libraries/architecture/workmanager', { difficulty: 'advanced' }),
    androidCh('Application Architecture and ViewModel', 'MVVM, ViewModel survival across rotation, and Repository pattern.', 'https://developer.android.com/topic/architecture'),
    androidCh('Testing and Debugging', 'Logcat, Compose UI tests, JUnit unit tests, and Layout Inspector.', 'https://developer.android.com/training/testing'),
    androidCh('Performance Optimization', 'Memory leak detection, baseline profiles, and recomposition minimization.', 'https://developer.android.com/topic/performance/overview', { difficulty: 'advanced' }),
    androidCh('App Signing and Play Store Deployment', 'Keystore signing, ProGuard/R8 shrinking, AAB upload, and Play Console.', 'https://developer.android.com/studio/publish'),
  ],

  'app-development-and-aptitude:flutter': [
    flutterCh('Introduction to Flutter', 'Cross-platform Skia/Impeller rendering engine and single codebase.', 'https://docs.flutter.dev/get-started/learn-more'),
    flutterCh('Dart Programming Fundamentals', 'Sound null safety, classes, collections, mixins, and Futures.', 'https://dart.dev/language', { provider: 'Dart.dev' }),
    flutterCh('Flutter Installation and Environment Setup', 'Flutter SDK, flutter doctor, VS Code / Android Studio, and emulators.', 'https://docs.flutter.dev/get-started/install'),
    flutterCh('Flutter Project Structure', 'lib/main.dart, pubspec.yaml dependencies, assets, and platform folders.', 'https://docs.flutter.dev/get-started/test-drive'),
    flutterCh('Widgets and Widget Tree', 'Everything is a widget: MaterialApp, Scaffold, and element/render trees.', 'https://docs.flutter.dev/ui'),
    flutterCh('Stateless and Stateful Widgets', 'Immutable StatelessWidget vs mutable State with setState().', 'https://docs.flutter.dev/ui/interactivity'),
    flutterCh('Layouts and UI Design', 'Row, Column, Stack, Expanded, ListView, and Material 3 theming.', 'https://docs.flutter.dev/ui/layout'),
    flutterCh('Navigation and Routing', 'Navigator 1.0 push/pop, named routes, and GoRouter.', 'https://docs.flutter.dev/ui/navigation', { difficulty: 'intermediate' }),
    flutterCh('State Management', 'Provider, Riverpod, ChangeNotifier, and InheritedWidget.', 'https://docs.flutter.dev/data-and-backend/state-mgmt/intro', { difficulty: 'intermediate' }),
    flutterCh('Forms and User Input', 'TextFormField, GlobalKey<FormState>, and input validators.', 'https://docs.flutter.dev/cookbook/forms/validation'),
    flutterCh('Asynchronous Programming', 'Future, async/await, FutureBuilder, Stream, and StreamBuilder.', 'https://dart.dev/libraries/async/async-await', { provider: 'Dart.dev', difficulty: 'intermediate' }),
    flutterCh('API Integration', 'HTTP requests with http/dio, JSON serialization, and error states.', 'https://docs.flutter.dev/cookbook/networking/fetch-data', { difficulty: 'intermediate' }),
    flutterCh('Local Storage and Persistence', 'shared_preferences, SQLite (sqflite), and local file storage.', 'https://docs.flutter.dev/cookbook/persistence', { difficulty: 'intermediate' }),
    flutterCh('Platform Integration', 'MethodChannels and accessing native Android/iOS capabilities.', 'https://docs.flutter.dev/platform-integration/platform-channels', { difficulty: 'advanced' }),
    flutterCh('Testing and Debugging', 'Unit tests, widget tests, integration tests, and Flutter DevTools.', 'https://docs.flutter.dev/testing/overview', { difficulty: 'intermediate' }),
    flutterCh('Performance Optimization', 'const constructors, ListView.builder, and profiling frame jank.', 'https://docs.flutter.dev/perf/best-practices', { difficulty: 'advanced' }),
    flutterCh('Building and Deploying Flutter Applications', 'Release builds for Android Play Store, iOS App Store, and Web.', 'https://docs.flutter.dev/deployment/android', { difficulty: 'intermediate' }),
  ],

  'app-development-and-aptitude:mobile-architecture': [
    androidCh('Introduction to Mobile Application Architecture', 'Why separation of concerns prevents spaghetti mobile codebases.', 'https://developer.android.com/topic/architecture', { difficulty: 'beginner' }),
    androidCh('Mobile Application Design Principles', 'SOLID, single source of truth, and unidirectional data flow.', 'https://developer.android.com/topic/architecture#common-principles', { difficulty: 'beginner' }),
    makeChapter({ title: 'MVC Architecture', description: 'Model-View-Controller pattern and its limitations in complex mobile screens.', difficulty: 'beginner', skills: ['Mobile Architecture'], resources: [{ title: 'GeeksforGeeks: MVC Design Pattern', provider: 'GeeksforGeeks', description: 'Understanding Model, View, and Controller responsibilities.', url: 'https://www.geeksforgeeks.org/mvc-design-pattern/', resourceType: 'article' }] }),
    makeChapter({ title: 'MVP Architecture', description: 'Model-View-Presenter decoupling UI contracts for unit testability.', skills: ['Mobile Architecture'], resources: [{ title: 'GeeksforGeeks: MVP Architecture Pattern', provider: 'GeeksforGeeks', description: 'Comparing Presenter contracts against MVC controllers.', url: 'https://www.geeksforgeeks.org/mvp-model-view-presenter-architecture-pattern-in-android-with-example/', resourceType: 'article' }] }),
    androidCh('MVVM Architecture', 'Model-View-ViewModel with observable state streams.', 'https://developer.android.com/topic/libraries/architecture/viewmodel'),
    makeChapter({ title: 'Clean Architecture', description: 'Domain-centric concentric layers: Presentation, Domain, and Data.', difficulty: 'advanced', skills: ['Mobile Architecture'], resources: [{ title: 'Flutter Official App Architecture Guide', provider: 'Flutter.dev', description: 'Layered mobile architecture separating UI, domain logic, and repositories.', url: 'https://docs.flutter.dev/app-architecture', resourceType: 'documentation', isOfficial: true }] }),
    androidCh('MVI and Unidirectional Data Flow', 'Immutable UI state, user intents/events, and predictable state reducers.', 'https://developer.android.com/topic/architecture/ui-layer', { difficulty: 'advanced' }),
    androidCh('UI and Presentation Layer', 'Managing UI state holders, loading/error states, and one-off events.', 'https://developer.android.com/topic/architecture/ui-layer'),
    androidCh('Domain and Business Logic Layer', 'Use Cases / Interactors encapsulating reusable business rules.', 'https://developer.android.com/topic/architecture/domain-layer'),
    androidCh('Data and Repository Layer', 'Abstracting remote APIs and local databases behind Repositories.', 'https://developer.android.com/topic/architecture/data-layer'),
    flutterCh('State Management', 'Choosing local vs global state across Android, Flutter, and React Native.', 'https://docs.flutter.dev/data-and-backend/state-mgmt/intro', { difficulty: 'intermediate' }),
    androidCh('Dependency Injection', 'Constructor injection, Hilt/Dagger, and testable dependency graphs.', 'https://developer.android.com/training/dependency-injection', { difficulty: 'advanced' }),
    androidCh('API and Network Architecture', 'Auth interceptors, token refresh, retries, and DTO mapping.', 'https://developer.android.com/topic/architecture/data-layer'),
    androidCh('Offline-First Application Design', 'Local-first caching, optimistic updates, and conflict resolution.', 'https://developer.android.com/topic/architecture/data-layer/offline-first', { difficulty: 'advanced' }),
    androidCh('Local Storage and Synchronization', 'Background sync with WorkManager and Room/SQLite caches.', 'https://developer.android.com/topic/architecture/data-layer/offline-first'),
    androidCh('Navigation and Modularization', 'Feature-based multi-module apps and deep-linking.', 'https://developer.android.com/topic/modularization', { difficulty: 'advanced' }),
    androidCh('Mobile Security Architecture', 'Secure token storage (Keystore/Keychain), TLS pinning, and obfuscation.', 'https://owasp.org/www-project-mobile-top-10/', { difficulty: 'advanced' }),
    androidCh('Performance and Scalability', 'Startup time, memory footprint, frame rate, and battery efficiency.', 'https://developer.android.com/topic/performance/overview', { difficulty: 'advanced' }),
    androidCh('Testing Strategies and Architecture', 'Testing repositories, ViewModels, and UI flows in isolation.', 'https://developer.android.com/training/testing/fundamentals'),
  ],

  'app-development-and-aptitude:logical-reasoning': [
    aptCh('Introduction to Logical Reasoning', 'Inductive vs deductive reasoning in placement aptitude tests.', 'https://www.indiabix.com/logical-reasoning/questions-and-answers/', 'https://www.geeksforgeeks.org/logical-reasoning/', 'Logical Reasoning'),
    aptCh('Number Series', 'Arithmetic, geometric, difference-of-differences, and alternating series.', 'https://www.indiabix.com/logical-reasoning/number-series/', 'https://www.geeksforgeeks.org/number-series-aptitude/', 'Logical Reasoning'),
    aptCh('Alphabet Series', 'Letter positions, cyclic shifts, and mixed alphanumeric patterns.', 'https://www.indiabix.com/logical-reasoning/letter-and-symbol-series/', null, 'Logical Reasoning'),
    aptCh('Analogy', 'Identifying semantic, functional, and numerical relationships.', 'https://www.indiabix.com/logical-reasoning/analogies/', null, 'Logical Reasoning'),
    aptCh('Classification and Odd One Out', 'Spotting the element that breaks a shared property.', 'https://www.indiabix.com/logical-reasoning/classification/', null, 'Logical Reasoning'),
    aptCh('Coding and Decoding', 'Letter shifting, reverse alphabet, and substitution ciphers.', 'https://www.indiabix.com/logical-reasoning/coding-and-decoding/', 'https://www.geeksforgeeks.org/coding-decoding-reasoning-questions/', 'Logical Reasoning'),
    aptCh('Blood Relations', 'Family-tree diagrams for multi-generational relationship puzzles.', 'https://www.indiabix.com/logical-reasoning/blood-relation-test/', 'https://www.geeksforgeeks.org/blood-relations-reasoning/', 'Logical Reasoning'),
    aptCh('Direction Sense', 'Cardinal/intercardinal turns, shadows, and Pythagoras shortest distance.', 'https://www.indiabix.com/logical-reasoning/direction-sense-test/', 'https://www.geeksforgeeks.org/direction-sense-test-reasoning/', 'Logical Reasoning'),
    aptCh('Ranking and Ordering', 'Finding total count or position from left/right/top/bottom.', 'https://www.indiabix.com/logical-reasoning/number-ranking-and-time-sequence-test/', null, 'Logical Reasoning'),
    aptCh('Syllogisms', 'Venn diagram method for All, Some, No, and Some-Not conclusions.', 'https://www.indiabix.com/logical-reasoning/logical-deduction/', 'https://www.geeksforgeeks.org/syllogism-reasoning/', 'Logical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Statement and Conclusion', 'Evaluating whether conclusions strictly follow from given premises.', 'https://www.indiabix.com/logical-reasoning/statement-and-conclusion/', null, 'Logical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Statement and Assumptions', 'Identifying implicit unstated assumptions behind arguments.', 'https://www.indiabix.com/logical-reasoning/statement-and-assumption/', null, 'Logical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Seating Arrangements', 'Linear, circular, and facing-center/outside arrangement constraints.', 'https://www.indiabix.com/logical-reasoning/seating-arrangement/', null, 'Logical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Puzzles and Arrangements', 'Tabular floor/day/profession constraint puzzles.', 'https://www.geeksforgeeks.org/puzzles/', null, 'Logical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Clocks and Calendars', 'Angle between hands, odd days, and leap year day-of-week calculations.', 'https://www.indiabix.com/aptitude/clock/', 'https://www.geeksforgeeks.org/clock-and-calendar-aptitude/', 'Logical Reasoning', { difficulty: 'intermediate' }),
  ],

  'app-development-and-aptitude:verbal-ability': [
    aptCh('Introduction to Verbal Ability', 'Core verbal skills tested in technical interviews and placement exams.', 'https://www.indiabix.com/verbal-ability/questions-and-answers/', null, 'Verbal Ability'),
    aptCh('English Grammar Fundamentals', 'Sentence structure, clauses, modifiers, and standard usage.', 'https://owl.purdue.edu/owl/general_writing/grammar/index.html', null, 'Verbal Ability'),
    aptCh('Parts of Speech', 'Nouns, pronouns, verbs, adjectives, adverbs, conjunctions, and prepositions.', 'https://owl.purdue.edu/owl/general_writing/grammar/parts_of_speech_overview/index.html', null, 'Verbal Ability'),
    aptCh('Tenses', 'Present, past, future, and perfect/continuous tense consistency.', 'https://owl.purdue.edu/owl/general_writing/grammar/verb_tenses/index.html', null, 'Verbal Ability'),
    aptCh('Subject-Verb Agreement', 'Matching singular/plural subjects with verbs in complex sentences.', 'https://owl.purdue.edu/owl/general_writing/grammar/subject_verb_agreement.html', null, 'Verbal Ability'),
    aptCh('Articles and Prepositions', 'Definite/indefinite articles (a, an, the) and prepositional idioms.', 'https://owl.purdue.edu/owl/general_writing/grammar/using_articles.html', null, 'Verbal Ability'),
    aptCh('Vocabulary Building', 'Root words, prefixes, suffixes, and contextual word meanings.', 'https://www.indiabix.com/verbal-ability/one-word-substitutes/', null, 'Verbal Ability'),
    aptCh('Synonyms and Antonyms', 'Word relationships and elimination strategies for placement MCQs.', 'https://www.indiabix.com/verbal-ability/synonyms/', null, 'Verbal Ability'),
    aptCh('Idioms and Phrases', 'Common English idioms used in comprehension and corporate communication.', 'https://www.indiabix.com/verbal-ability/idioms-and-phrases/', null, 'Verbal Ability'),
    aptCh('Sentence Correction', 'Fixing parallelism, modifiers, redundancy, and tense errors.', 'https://www.indiabix.com/verbal-ability/sentence-correction/', null, 'Verbal Ability', { difficulty: 'intermediate' }),
    aptCh('Error Detection', 'Spotting grammatical errors across segmented sentence clauses.', 'https://www.indiabix.com/verbal-ability/spotting-errors/', null, 'Verbal Ability', { difficulty: 'intermediate' }),
    aptCh('Fill in the Blanks', 'Cloze tests using grammar cues and contextual tone.', 'https://www.indiabix.com/verbal-ability/completing-statements/', null, 'Verbal Ability'),
    aptCh('Sentence Completion', 'Choosing logical connectors and contrast/cause words.', 'https://www.indiabix.com/verbal-ability/completing-statements/', null, 'Verbal Ability'),
    aptCh('Para Jumbles', 'Finding opening/closing sentences and pronoun-antecedent links.', 'https://www.indiabix.com/verbal-ability/ordering-of-sentences/', null, 'Verbal Ability', { difficulty: 'intermediate' }),
    aptCh('Reading Comprehension', 'Main idea, inference, tone, and detail questions under time pressure.', 'https://www.indiabix.com/verbal-ability/comprehension/', null, 'Verbal Ability', { difficulty: 'intermediate' }),
    aptCh('Verbal Analogies', 'Word-pair relationship patterns (cause-effect, part-whole, degree).', 'https://www.indiabix.com/verbal-ability/verbal-analogies/', null, 'Verbal Ability'),
    aptCh('Professional Communication', 'Clear technical emails, structured interview answers, and active listening.', 'https://owl.purdue.edu/owl/subject_specific_writing/professional_technical_writing/index.html', null, 'Verbal Ability'),
  ],

  'app-development-and-aptitude:analytical-reasoning': [
    aptCh('Introduction to Analytical Reasoning', 'Structured problem decomposition and constraint satisfaction.', 'https://www.indiabix.com/logical-reasoning/questions-and-answers/', 'https://www.geeksforgeeks.org/logical-reasoning/', 'Analytical Reasoning'),
    aptCh('Logical Deduction', 'Deriving guaranteed truths from conditional if-then statements.', 'https://www.indiabix.com/logical-reasoning/logical-deduction/', null, 'Analytical Reasoning'),
    aptCh('Data Sufficiency', 'Determining whether Statement I, Statement II, or both suffice to answer.', 'https://www.indiabix.com/aptitude/data-sufficiency/', 'https://www.geeksforgeeks.org/data-sufficiency-aptitude/', 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Critical Reasoning', 'Strengthening, weakening, and evaluating argument validity.', 'https://www.indiabix.com/logical-reasoning/logical-problems/', null, 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Cause and Effect', 'Distinguishing root causes from correlated effects.', 'https://www.indiabix.com/logical-reasoning/cause-and-effect/', null, 'Analytical Reasoning'),
    aptCh('Assumptions and Inferences', 'Separating implied assumptions from directly supported inferences.', 'https://www.indiabix.com/logical-reasoning/statement-and-assumption/', null, 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Arguments and Conclusions', 'Identifying strong vs weak arguments and valid conclusions.', 'https://www.indiabix.com/logical-reasoning/statement-and-argument/', null, 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Complex Puzzles', 'Multi-variable grid puzzles (scheduling, teams, attributes).', 'https://www.geeksforgeeks.org/puzzles/', null, 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Seating and Arrangement Problems', '2-row facing, circular, and blood-relation + seating hybrids.', 'https://www.indiabix.com/logical-reasoning/seating-arrangement/', null, 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Constraint-Based Problems', 'Elimination matrices and conditional selection rules.', 'https://www.indiabix.com/logical-reasoning/logical-games/', null, 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Data Interpretation', 'Multi-chart numerical reasoning and comparative growth rates.', 'https://www.indiabix.com/data-interpretation/bar-charts/', 'https://www.geeksforgeeks.org/data-interpretation-aptitude/', 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Tables and Charts', 'Extracting ratios and percentages quickly from tabular/pie datasets.', 'https://www.indiabix.com/data-interpretation/pie-charts/', null, 'Analytical Reasoning'),
    aptCh('Analytical Series', 'Pattern matrices, missing numbers in grids, and symbol sequences.', 'https://www.indiabix.com/non-verbal-reasoning/series/', null, 'Analytical Reasoning'),
    aptCh('Multi-step Decision Problems', 'Course-of-action and eligibility criteria flowchart problems.', 'https://www.indiabix.com/logical-reasoning/course-of-action/', null, 'Analytical Reasoning', { difficulty: 'intermediate' }),
    aptCh('Problem-Solving Strategies', 'Time-boxed elimination, back-substitution, and diagramming techniques.', 'https://www.geeksforgeeks.org/puzzles/', null, 'Analytical Reasoning'),
  ],
};
