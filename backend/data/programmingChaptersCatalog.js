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
  concepts = [],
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
        `Master the fundamentals of ${title}`,
        `Write clean, idiomatic code applying ${title}`,
      ],
      importantConcepts: concepts.length ? concepts : [title],
      prerequisites: ['Basic computer literacy'],
      difficulty,
      estimatedMinutes,
      skills,
      resources,
    },
  ],
});

const pyChapter = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    estimatedMinutes: extra.estimatedMinutes || 30,
    concepts: extra.concepts || [title],
    skills: ['Python'],
    resources: [
      {
        title: `Python Official Docs: ${title}`,
        provider: 'Python Software Foundation',
        description: `Official Python 3 documentation covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      ...(extra.resources || []),
    ],
  });

const jsChapter = (title, description, mdnUrl, jsInfoUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    estimatedMinutes: extra.estimatedMinutes || 30,
    concepts: extra.concepts || [title],
    skills: ['JavaScript'],
    resources: [
      {
        title: `MDN Web Docs: ${title}`,
        provider: 'MDN Web Docs',
        description: `Official Mozilla Developer Network reference for ${title}.`,
        url: mdnUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      ...(jsInfoUrl
        ? [
            {
              title: `JavaScript.info: ${title}`,
              provider: 'JavaScript.info',
              description: `Detailed modern JavaScript tutorial with interactive examples.`,
              url: jsInfoUrl,
              resourceType: 'article',
              difficulty: extra.difficulty || 'beginner',
            },
          ]
        : []),
    ],
  });

const cChapter = (title, description, refUrl, gfgUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    estimatedMinutes: extra.estimatedMinutes || 30,
    concepts: extra.concepts || [title],
    skills: ['C Programming'],
    resources: [
      {
        title: `C Reference: ${title}`,
        provider: 'cppreference (C)',
        description: `Standard C language reference for ${title}.`,
        url: refUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      {
        title: `GeeksforGeeks: ${title}`,
        provider: 'GeeksforGeeks',
        description: `Step-by-step C programming examples and explanations.`,
        url: gfgUrl,
        resourceType: 'article',
        difficulty: extra.difficulty || 'beginner',
      },
    ],
  });

const cppChapter = (title, description, refUrl, learnCppUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 35,
    concepts: extra.concepts || [title],
    skills: ['C++'],
    resources: [
      {
        title: `C++ Reference: ${title}`,
        provider: 'cppreference',
        description: `Authoritative C++ standard reference for ${title}.`,
        url: refUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
      {
        title: `LearnCpp: ${title}`,
        provider: 'LearnCpp.com',
        description: `Modern C++ tutorial covering ${title} with clear examples.`,
        url: learnCppUrl,
        resourceType: 'article',
        difficulty: extra.difficulty || 'beginner',
      },
    ],
  });

const javaChapter = (title, description, oracleUrl, baeldungUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 35,
    concepts: extra.concepts || [title],
    skills: ['Java'],
    resources: [
      {
        title: `Oracle Java Tutorials: ${title}`,
        provider: 'Oracle Java Docs',
        description: `Official Java language documentation for ${title}.`,
        url: oracleUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      ...(baeldungUrl
        ? [
            {
              title: `Baeldung Java Guide: ${title}`,
              provider: 'Baeldung',
              description: `Practical Java engineering examples and best practices.`,
              url: baeldungUrl,
              resourceType: 'article',
              difficulty: extra.difficulty || 'intermediate',
            },
          ]
        : []),
    ],
  });

const tsChapter = (title, description, tsUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 30,
    concepts: extra.concepts || [title],
    skills: ['TypeScript'],
    resources: [
      {
        title: `TypeScript Handbook: ${title}`,
        provider: 'TypeScript Official Docs',
        description: `Official TypeScript documentation covering ${title}.`,
        url: tsUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const goChapter = (title, description, goUrl, gbeUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 30,
    concepts: extra.concepts || [title],
    skills: ['Go'],
    resources: [
      {
        title: `Go Official Docs: ${title}`,
        provider: 'go.dev',
        description: `Official Go programming language documentation for ${title}.`,
        url: goUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      {
        title: `Go by Example: ${title}`,
        provider: 'Go by Example',
        description: `Concise annotated Go code examples for ${title}.`,
        url: gbeUrl,
        resourceType: 'practice',
        difficulty: extra.difficulty || 'beginner',
      },
    ],
  });

export const PROGRAMMING_CHAPTERS_CATALOG = {
  'programming-languages:python': [
    pyChapter(
      'Python Introduction and Environment Setup',
      'Installing Python 3, using the interactive REPL, and running scripts.',
      'https://docs.python.org/3/tutorial/interpreter.html'
    ),
    pyChapter(
      'Variables, Data Types and Operators',
      'Dynamic typing, integers, floats, booleans, arithmetic, and logical operators.',
      'https://docs.python.org/3/tutorial/introduction.html'
    ),
    pyChapter(
      'Conditional Statements and Loops',
      'if/elif/else branching, for/while loops, range(), break, and continue.',
      'https://docs.python.org/3/tutorial/controlflow.html'
    ),
    pyChapter(
      'Functions and Arguments',
      'Defining functions, default/keyword arguments, *args, **kwargs, and lambda expressions.',
      'https://docs.python.org/3/tutorial/controlflow.html#defining-functions'
    ),
    pyChapter(
      'Lists, Tuples, Sets and Dictionaries',
      'Built-in Python sequence, set, and mapping data structures and time complexities.',
      'https://docs.python.org/3/tutorial/datastructures.html'
    ),
    pyChapter(
      'String Manipulation',
      'Slicing, f-strings, formatting, and common built-in string methods.',
      'https://docs.python.org/3/library/stdtypes.html#text-sequence-type-str'
    ),
    pyChapter(
      'Modules and Packages',
      'Organizing reusable code with imports, __init__.py, and the Python Standard Library.',
      'https://docs.python.org/3/tutorial/modules.html'
    ),
    pyChapter(
      'File Handling',
      'Reading and writing text/JSON files safely using context managers (with open).',
      'https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files'
    ),
    pyChapter(
      'Exception Handling',
      'try/except/else/finally blocks, raising exceptions, and custom exception classes.',
      'https://docs.python.org/3/tutorial/errors.html',
      { difficulty: 'intermediate' }
    ),
    pyChapter(
      'Object-Oriented Programming in Python',
      'Classes, __init__, inheritance, dunder methods, and dataclasses.',
      'https://docs.python.org/3/tutorial/classes.html',
      { difficulty: 'intermediate' }
    ),
    pyChapter(
      'Iterators and Generators',
      'Iterator protocol (__iter__, __next__), yield keyword, and lazy memory-efficient streams.',
      'https://docs.python.org/3/tutorial/classes.html#generators',
      { difficulty: 'intermediate' }
    ),
    pyChapter(
      'Decorators',
      'Higher-order functions, closures, @functools.wraps, and custom function wrappers.',
      'https://docs.python.org/3/library/functools.html#functools.wraps',
      { difficulty: 'intermediate' }
    ),
    pyChapter(
      'List and Dictionary Comprehensions',
      'Concise Pythonic list, set, and dictionary comprehensions with filtering.',
      'https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions'
    ),
    pyChapter(
      'Regular Expressions',
      'Pattern matching, groups, and text extraction using Python’s re module.',
      'https://docs.python.org/3/library/re.html',
      { difficulty: 'intermediate' }
    ),
    pyChapter(
      'Multithreading and Asynchronous Programming',
      'GIL implications, threading, multiprocessing, and asyncio coroutines.',
      'https://docs.python.org/3/library/asyncio.html',
      { difficulty: 'advanced' }
    ),
    pyChapter(
      'Testing, Debugging and Virtual Environments',
      'venv, pip dependency management, unittest/pytest, and pdb debugging.',
      'https://docs.python.org/3/tutorial/venv.html',
      { difficulty: 'intermediate' }
    ),
  ],

  'programming-languages:javascript': [
    jsChapter(
      'JavaScript Fundamentals',
      'Execution environments (browser & Node.js), scripts, and basic syntax.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Introduction',
      'https://javascript.info/intro'
    ),
    jsChapter(
      'Variables, Data Types and Operators',
      'let, const, var, primitives vs objects, and arithmetic/logical operators.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types',
      'https://javascript.info/types'
    ),
    jsChapter(
      'Type Coercion and Comparisons',
      'Implicit vs explicit coercion, truthy/falsy values, == vs === strict equality.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness',
      'https://javascript.info/comparison'
    ),
    jsChapter(
      'Control Flow and Loops',
      'if/else, switch, for, while, for...of, and for...in iteration.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling',
      'https://javascript.info/while-for'
    ),
    jsChapter(
      'Functions and Arrow Functions',
      'Function declarations, expressions, arrow syntax, default/rest parameters.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions',
      'https://javascript.info/arrow-functions-basics'
    ),
    jsChapter(
      'Scope, Closures and Hoisting',
      'Lexical scope, temporal dead zone, closures, and variable/function hoisting.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures',
      'https://javascript.info/closure',
      { difficulty: 'intermediate' }
    ),
    jsChapter(
      'Arrays and Array Methods',
      'map, filter, reduce, find, some, every, slice vs splice, and immutability.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array',
      'https://javascript.info/array-methods'
    ),
    jsChapter(
      'Objects and Object Manipulation',
      'Object literals, destructuring, spread/rest, Object.keys/values/entries.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects',
      'https://javascript.info/object'
    ),
    jsChapter(
      'this, Prototypes and Inheritance',
      'this binding rules, call/apply/bind, prototype chain, and ES6 classes.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain',
      'https://javascript.info/prototype-inheritance',
      { difficulty: 'intermediate' }
    ),
    jsChapter(
      'DOM Manipulation',
      'Querying elements, updating attributes/styles, and creating dynamic DOM nodes.',
      'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction',
      'https://javascript.info/dom-nodes'
    ),
    jsChapter(
      'Events and Event Handling',
      'addEventListener, event bubbling, capturing, and event delegation.',
      'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events',
      'https://javascript.info/bubbling-and-capturing'
    ),
    jsChapter(
      'Promises and Async/Await',
      'Creating and chaining Promises, Promise.all/race, and clean async/await flows.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises',
      'https://javascript.info/async-await',
      { difficulty: 'intermediate' }
    ),
    jsChapter(
      'Event Loop and Asynchronous JavaScript',
      'Call stack, Web APIs, microtask queue vs macrotask queue.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop',
      'https://javascript.info/event-loop',
      { difficulty: 'advanced' }
    ),
    jsChapter(
      'ES Modules',
      'Named and default exports, static imports, and dynamic import().',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules',
      'https://javascript.info/modules-intro',
      { difficulty: 'intermediate' }
    ),
    jsChapter(
      'Error Handling',
      'try/catch/finally, Error subclasses, and rejecting/catching async errors.',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch',
      'https://javascript.info/try-catch'
    ),
    jsChapter(
      'Browser Storage and Fetch API',
      'localStorage, sessionStorage, cookies, and making HTTP requests with fetch().',
      'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch',
      'https://javascript.info/fetch',
      { difficulty: 'intermediate' }
    ),
    jsChapter(
      'Testing and Debugging',
      'Browser DevTools breakpoints, console inspection, and unit testing with Vitest/Jest.',
      'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Cross_browser_testing/Automated_testing',
      'https://javascript.info/debugging-chrome',
      { difficulty: 'intermediate' }
    ),
  ],

  'programming-languages:c': [
    cChapter(
      'Introduction to C and Program Structure',
      'History of C, main() entry point, headers, and compiling with GCC.',
      'https://en.cppreference.com/w/c/language/main_function',
      'https://www.geeksforgeeks.org/c-language-introduction/'
    ),
    cChapter(
      'Variables, Data Types and Operators',
      'int, char, float, double, sizeof, arithmetic, bitwise, and relational operators.',
      'https://en.cppreference.com/w/c/language/types',
      'https://www.geeksforgeeks.org/data-types-in-c/'
    ),
    cChapter(
      'Input and Output',
      'Formatted I/O using printf(), scanf(), format specifiers, and getchar/putchar.',
      'https://en.cppreference.com/w/c/io/fprintf',
      'https://www.geeksforgeeks.org/basic-input-and-output-in-c/'
    ),
    cChapter(
      'Conditional Statements and Loops',
      'if/else, switch-case, for, while, and do-while control structures.',
      'https://en.cppreference.com/w/c/language/statements',
      'https://www.geeksforgeeks.org/c-loops/'
    ),
    cChapter(
      'Functions and Recursion',
      'Function prototypes, call by value vs call by reference, and recursive stack frames.',
      'https://en.cppreference.com/w/c/language/functions',
      'https://www.geeksforgeeks.org/c-functions/'
    ),
    cChapter(
      'Arrays and Multidimensional Arrays',
      '1D/2D contiguous memory layout, array indexing, and passing arrays to functions.',
      'https://en.cppreference.com/w/c/language/array',
      'https://www.geeksforgeeks.org/c-arrays/'
    ),
    cChapter(
      'Strings and String Functions',
      'Null-terminated char arrays, strlen, strcpy, strcmp, and buffer safety.',
      'https://en.cppreference.com/w/c/string/byte',
      'https://www.geeksforgeeks.org/strings-in-c/'
    ),
    cChapter(
      'Pointers and Pointer Arithmetic',
      'Memory addresses, dereferencing, pointer arithmetic, and function pointers.',
      'https://en.cppreference.com/w/c/language/pointer',
      'https://www.geeksforgeeks.org/c-pointers/',
      { difficulty: 'intermediate' }
    ),
    cChapter(
      'Dynamic Memory Allocation',
      'Heap allocation with malloc, calloc, realloc, free, and avoiding memory leaks.',
      'https://en.cppreference.com/w/c/memory/malloc',
      'https://www.geeksforgeeks.org/dynamic-memory-allocation-in-c-using-malloc-calloc-free-and-realloc/',
      { difficulty: 'intermediate' }
    ),
    cChapter(
      'Structures, Unions and Enumerations',
      'struct padding/alignment, union shared memory, typedef, and enum constants.',
      'https://en.cppreference.com/w/c/language/struct',
      'https://www.geeksforgeeks.org/structures-c/',
      { difficulty: 'intermediate' }
    ),
    cChapter(
      'File Handling',
      'fopen, fclose, fread, fwrite, fprintf, and binary vs text file streams.',
      'https://en.cppreference.com/w/c/io',
      'https://www.geeksforgeeks.org/basics-file-handling-c/',
      { difficulty: 'intermediate' }
    ),
    cChapter(
      'Preprocessor Directives',
      '#include, #define macros, conditional compilation (#ifdef), and header guards.',
      'https://en.cppreference.com/w/c/preprocessor',
      'https://www.geeksforgeeks.org/c-preprocessor-directives/',
      { difficulty: 'intermediate' }
    ),
    cChapter(
      'Compilation and Debugging',
      'Preprocessing, compiling, assembling, linking, and debugging with GDB/Valgrind.',
      'https://en.cppreference.com/w/c/language/translation_phases',
      'https://www.geeksforgeeks.org/compiling-a-c-program-behind-the-scenes/',
      { difficulty: 'intermediate' }
    ),
  ],

  'programming-languages:cpp': [
    cppChapter(
      'C++ Fundamentals',
      'C++ compilation model, namespaces, std::cout/cin, and basic program structure.',
      'https://en.cppreference.com/w/cpp/language/main_function',
      'https://www.learncpp.com/cpp-tutorial/introduction-to-cplusplus/',
      { difficulty: 'beginner' }
    ),
    cppChapter(
      'Data Types, Variables and Operators',
      'Fundamental types, const/constexpr, auto type deduction, and operators.',
      'https://en.cppreference.com/w/cpp/language/types',
      'https://www.learncpp.com/cpp-tutorial/fundamental-data-types/',
      { difficulty: 'beginner' }
    ),
    cppChapter(
      'Control Statements and Loops',
      'Branching, switch statements, range-based for loops, and loop control.',
      'https://en.cppreference.com/w/cpp/language/range-for',
      'https://www.learncpp.com/cpp-tutorial/for-statements/',
      { difficulty: 'beginner' }
    ),
    cppChapter(
      'Functions, References and Pointers',
      'Pass-by-value, pass-by-reference (&), pointers (*), and function overloading.',
      'https://en.cppreference.com/w/cpp/language/reference',
      'https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/'
    ),
    cppChapter(
      'Classes and Objects',
      'Class definitions, member functions, this pointer, and object instantiation.',
      'https://en.cppreference.com/w/cpp/language/classes',
      'https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/'
    ),
    cppChapter(
      'Constructors and Destructors',
      'Member initializer lists, copy/move constructors, and RAII destructors.',
      'https://en.cppreference.com/w/cpp/language/constructor',
      'https://www.learncpp.com/cpp-tutorial/introduction-to-constructors/'
    ),
    cppChapter(
      'Encapsulation and Data Hiding',
      'public, private, protected access specifiers and friend functions.',
      'https://en.cppreference.com/w/cpp/language/access',
      'https://www.learncpp.com/cpp-tutorial/public-and-private-members-and-access-specifiers/'
    ),
    cppChapter(
      'Inheritance',
      'Base/derived classes, public/protected inheritance, and virtual base classes.',
      'https://en.cppreference.com/w/cpp/language/derived_class',
      'https://www.learncpp.com/cpp-tutorial/introduction-to-inheritance/'
    ),
    cppChapter(
      'Polymorphism and Virtual Functions',
      'virtual keyword, vtable/vptr dispatch, pure virtual functions, and override.',
      'https://en.cppreference.com/w/cpp/language/virtual',
      'https://www.learncpp.com/cpp-tutorial/virtual-functions/'
    ),
    cppChapter(
      'Operator Overloading',
      'Overloading +, ==, <<, and assignment operators cleanly.',
      'https://en.cppreference.com/w/cpp/language/operators',
      'https://www.learncpp.com/cpp-tutorial/introduction-to-operator-overloading/'
    ),
    cppChapter(
      'Templates',
      'Function templates, class templates, and generic compile-time programming.',
      'https://en.cppreference.com/w/cpp/language/templates',
      'https://www.learncpp.com/cpp-tutorial/function-templates/',
      { difficulty: 'advanced' }
    ),
    cppChapter(
      'Exception Handling',
      'try/catch/throw, std::exception hierarchy, and exception safety guarantees.',
      'https://en.cppreference.com/w/cpp/language/exceptions',
      'https://www.learncpp.com/cpp-tutorial/basic-exception-handling/'
    ),
    cppChapter(
      'STL: Vectors, Lists, Maps, Sets and Algorithms',
      'Containers, iterators, std::sort, lower_bound, and unordered_map.',
      'https://en.cppreference.com/w/cpp/container',
      'https://www.learncpp.com/cpp-tutorial/stl-containers-overview/'
    ),
    cppChapter(
      'Smart Pointers and Memory Management',
      'std::unique_ptr, std::shared_ptr, std::weak_ptr, and RAII ownership.',
      'https://en.cppreference.com/w/cpp/memory',
      'https://www.learncpp.com/cpp-tutorial/introduction-to-smart-pointers-move-semantics/',
      { difficulty: 'advanced' }
    ),
    cppChapter(
      'Modern C++ Features',
      'Move semantics, rvalue references, lambdas, structured bindings, and std::optional.',
      'https://en.cppreference.com/w/cpp/language/lambda',
      'https://www.learncpp.com/cpp-tutorial/introduction-to-lambdas-anonymous-functions/',
      { difficulty: 'advanced' }
    ),
    cppChapter(
      'File Handling and Debugging',
      'std::ifstream, std::ofstream, stringstreams, and debugging memory issues.',
      'https://en.cppreference.com/w/cpp/io/basic_fstream',
      'https://www.learncpp.com/cpp-tutorial/basic-file-io/'
    ),
  ],

  'programming-languages:java': [
    javaChapter(
      'Java Fundamentals and JDK Setup',
      'JDK vs JRE vs JVM, bytecode compilation, and running Java programs.',
      'https://docs.oracle.com/javase/tutorial/getStarted/index.html',
      'https://www.baeldung.com/jvm-vs-jre-vs-jdk',
      { difficulty: 'beginner' }
    ),
    javaChapter(
      'Variables, Data Types and Operators',
      'Primitive types, reference types, type casting, and Java operators.',
      'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html',
      null,
      { difficulty: 'beginner' }
    ),
    javaChapter(
      'Conditional Statements and Loops',
      'if/else, switch expressions, for, enhanced for-each, and while loops.',
      'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/flow.html',
      null,
      { difficulty: 'beginner' }
    ),
    javaChapter(
      'Methods and Arrays',
      'Method overloading, varargs, 1D/2D arrays, and java.util.Arrays.',
      'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/arrays.html',
      null,
      { difficulty: 'beginner' }
    ),
    javaChapter(
      'Classes and Objects',
      'Constructors, static vs instance members, packages, and access modifiers.',
      'https://docs.oracle.com/javase/tutorial/java/javaOO/classes.html',
      null,
      { difficulty: 'beginner' }
    ),
    javaChapter(
      'Inheritance and Polymorphism',
      'extends, super, method overriding, dynamic dispatch, and final classes.',
      'https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html',
      null
    ),
    javaChapter(
      'Interfaces and Abstract Classes',
      'Functional interfaces, default/static interface methods, and abstract classes.',
      'https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html',
      null
    ),
    javaChapter(
      'Strings and String Handling',
      'String immutability, String Pool, StringBuilder, and StringBuffer.',
      'https://docs.oracle.com/javase/tutorial/java/data/strings.html',
      'https://www.baeldung.com/java-string-pool'
    ),
    javaChapter(
      'Exception Handling',
      'Checked vs unchecked exceptions, try-with-resources, and custom exceptions.',
      'https://docs.oracle.com/javase/tutorial/essential/exceptions/',
      'https://www.baeldung.com/java-exceptions'
    ),
    javaChapter(
      'Collections Framework',
      'List, Set, Queue, Map, ArrayList vs LinkedList, and HashMap internals.',
      'https://docs.oracle.com/javase/tutorial/collections/',
      'https://www.baeldung.com/java-collections'
    ),
    javaChapter(
      'Generics',
      'Generic classes/methods, bounded type parameters, and wildcards (? extends / ? super).',
      'https://docs.oracle.com/javase/tutorial/java/generics/',
      'https://www.baeldung.com/java-generics'
    ),
    javaChapter(
      'Lambda Expressions and Streams',
      'Functional interfaces, method references, Stream API (map, filter, collect).',
      'https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html',
      'https://www.baeldung.com/java-8-streams',
      { difficulty: 'advanced' }
    ),
    javaChapter(
      'File Handling and Java I/O',
      'java.io streams vs java.nio.file (Path, Files) for modern file operations.',
      'https://docs.oracle.com/javase/tutorial/essential/io/',
      'https://www.baeldung.com/java-nio-2-file-api'
    ),
    javaChapter(
      'Multithreading and Concurrency',
      'Thread lifecycle, Runnable/Callable, synchronized, ExecutorService, and CompletableFuture.',
      'https://docs.oracle.com/javase/tutorial/essential/concurrency/',
      'https://www.baeldung.com/java-concurrency',
      { difficulty: 'advanced' }
    ),
    javaChapter(
      'JVM, Memory Management and Garbage Collection',
      'Heap/Stack/Metaspace, class loaders, and G1/ZGC garbage collectors.',
      'https://docs.oracle.com/en/java/javase/21/gctuning/introduction-to-garbage-collection-tuning.html',
      'https://www.baeldung.com/jvm-garbage-collectors',
      { difficulty: 'advanced' }
    ),
    javaChapter(
      'JDBC Fundamentals',
      'Connecting Java to relational databases with DriverManager, PreparedStatement, and ResultSet.',
      'https://docs.oracle.com/javase/tutorial/jdbc/basics/',
      'https://www.baeldung.com/java-jdbc'
    ),
    javaChapter(
      'Unit Testing and Debugging',
      'Writing automated tests with JUnit 5, assertions, mocking, and IDE debugging.',
      'https://junit.org/junit5/docs/current/user-guide/',
      'https://www.baeldung.com/junit-5'
    ),
  ],

  'programming-languages:typescript': [
    tsChapter(
      'TypeScript Introduction and Setup',
      'Why static typing matters, installing TypeScript, and compiling with tsc.',
      'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html',
      { difficulty: 'beginner' }
    ),
    tsChapter(
      'Basic Types and Type Inference',
      'string, number, boolean, arrays, tuples, unknown, any, never, and inference.',
      'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
      { difficulty: 'beginner' }
    ),
    tsChapter(
      'Variables and Functions',
      'Parameter/return type annotations, optional parameters, and function overloads.',
      'https://www.typescriptlang.org/docs/handbook/2/functions.html',
      { difficulty: 'beginner' }
    ),
    tsChapter(
      'Interfaces and Type Aliases',
      'Defining object shapes, optional/readonly properties, and interface vs type.',
      'https://www.typescriptlang.org/docs/handbook/2/objects.html',
      { difficulty: 'beginner' }
    ),
    tsChapter(
      'Union and Intersection Types',
      'Combining types with | and & and discriminated unions.',
      'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types'
    ),
    tsChapter(
      'Type Narrowing and Guards',
      'typeof, instanceof, in operator, truthiness narrowing, and custom type predicates.',
      'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'
    ),
    tsChapter(
      'Generics',
      'Generic functions, interfaces, constraints (extends), and keyof.',
      'https://www.typescriptlang.org/docs/handbook/2/generics.html',
      { difficulty: 'advanced' }
    ),
    tsChapter(
      'Classes and Access Modifiers',
      'public, private, protected, readonly, abstract classes, and implements.',
      'https://www.typescriptlang.org/docs/handbook/2/classes.html'
    ),
    tsChapter(
      'Enums and Advanced Types',
      'Enums, const assertions, Utility Types (Partial, Pick, Omit, Record), mapped types.',
      'https://www.typescriptlang.org/docs/handbook/utility-types.html',
      { difficulty: 'advanced' }
    ),
    tsChapter(
      'Modules and Namespaces',
      'ES module syntax in TypeScript, type-only imports, and declaration files (.d.ts).',
      'https://www.typescriptlang.org/docs/handbook/2/modules.html'
    ),
    tsChapter(
      'Asynchronous TypeScript',
      'Typing Promises, async/await functions, and API response payloads safely.',
      'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-1-7.html#asyncawait-support-in-es6-targets-node-v4'
    ),
    tsChapter(
      'TypeScript with React',
      'Typing props, hooks (useState, useRef), and DOM event handlers in React.',
      'https://react.dev/learn/typescript'
    ),
    tsChapter(
      'TypeScript with Node.js',
      'Configuring Express/Node backends with TypeScript and @types packages.',
      'https://nodejs.org/en/learn/typescript/introduction'
    ),
    tsChapter(
      'Configuration and Compiler Options',
      'Understanding tsconfig.json, strict mode, target, moduleResolution, and outDir.',
      'https://www.typescriptlang.org/tsconfig/'
    ),
  ],

  'programming-languages:go': [
    goChapter(
      'Introduction to Go and Installation',
      'Installing Go, workspace setup, and running your first Hello World.',
      'https://go.dev/doc/tutorial/getting-started',
      'https://gobyexample.com/hello-world',
      { difficulty: 'beginner' }
    ),
    goChapter(
      'Variables, Constants and Data Types',
      'var vs := short declarations, basic types, zero values, and typed constants.',
      'https://go.dev/tour/basics/1',
      'https://gobyexample.com/variables',
      { difficulty: 'beginner' }
    ),
    goChapter(
      'Operators and Control Structures',
      'if with short statements, switch without fallthrough, and Go’s unified for loop.',
      'https://go.dev/tour/flowcontrol/1',
      'https://gobyexample.com/for',
      { difficulty: 'beginner' }
    ),
    goChapter(
      'Functions and Multiple Return Values',
      'Multiple return values, named returns, variadic functions, and defer.',
      'https://go.dev/tour/basics/4',
      'https://gobyexample.com/multiple-return-values',
      { difficulty: 'beginner' }
    ),
    goChapter(
      'Arrays, Slices and Maps',
      'Fixed arrays vs dynamic slices (len/cap/append) and hash maps.',
      'https://go.dev/blog/slices-intro',
      'https://gobyexample.com/slices'
    ),
    goChapter(
      'Structs and Methods',
      'Custom struct types, value vs pointer receivers, and struct embedding.',
      'https://go.dev/tour/methods/1',
      'https://gobyexample.com/structs'
    ),
    goChapter(
      'Interfaces',
      'Implicit interface satisfaction, empty interface / any, and type assertions.',
      'https://go.dev/tour/methods/9',
      'https://gobyexample.com/interfaces'
    ),
    goChapter(
      'Pointers and Memory Management',
      'Address-of (&), dereference (*), escape analysis, and Go garbage collection.',
      'https://go.dev/tour/moretypes/1',
      'https://gobyexample.com/pointers'
    ),
    goChapter(
      'Packages and Go Modules',
      'go.mod, exported identifiers, and organizing clean Go packages.',
      'https://go.dev/doc/tutorial/create-module',
      'https://gobyexample.com/command-line-arguments'
    ),
    goChapter(
      'Error Handling',
      'Explicit error return values, errors.Is/As, wrapping with %w, and panic/recover.',
      'https://go.dev/blog/error-handling-and-go',
      'https://gobyexample.com/errors'
    ),
    goChapter(
      'Goroutines and Concurrency',
      'Lightweight goroutines, WaitGroups, and avoiding data races.',
      'https://go.dev/tour/concurrency/1',
      'https://gobyexample.com/goroutines',
      { difficulty: 'advanced' }
    ),
    goChapter(
      'Channels and Select',
      'Unbuffered vs buffered channels, closing channels, and select multiplexing.',
      'https://go.dev/tour/concurrency/2',
      'https://gobyexample.com/channels',
      { difficulty: 'advanced' }
    ),
    goChapter(
      'Context and Cancellation',
      'Propagating timeouts, deadlines, and cancellation signals with context.Context.',
      'https://pkg.go.dev/context',
      'https://gobyexample.com/context',
      { difficulty: 'advanced' }
    ),
    goChapter(
      'File Handling and HTTP Programming',
      'os/io file operations and building REST servers with net/http.',
      'https://go.dev/doc/articles/wiki/',
      'https://gobyexample.com/http-servers'
    ),
    goChapter(
      'Testing and Benchmarking',
      'Table-driven tests with testing.T, benchmarks with testing.B, and go test.',
      'https://go.dev/doc/tutorial/add-a-test',
      'https://gobyexample.com/testing-and-benchmarking'
    ),
  ],
};
