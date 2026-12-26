import type { CategoryId } from "@/lib/categories";

export type Article = {
  slug: string;
  category: CategoryId;
  tags?: string[];
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  author: string;
  image: string;
  featured?: boolean;
  body: { heading?: string; paragraphs: string[] }[];
};

export const articles: Article[] = [
  {
    slug: "what-is-artificial-intelligence",
    category: "Technology",
    tags: ["Artificial Intelligence", "Machine Learning", "Beginners"],
    title: "What Is Artificial Intelligence? A Beginner's Guide",
    excerpt: "Understand what AI means, how it works, where we use it, and what its limitations really are.",
    readTime: "8 min read",
    date: "Coming soon",
    author: "Spiral World Journal Editorial Team",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=85",
    featured: true,
    body: [
      { heading: "What is artificial intelligence?", paragraphs: ["Artificial intelligence (AI) is a broad field of computing focused on building systems that perform tasks commonly associated with human intelligence, such as recognising patterns, understanding language, making predictions and supporting decisions.", "AI is not a single technology. It includes many approaches, from rule-based systems to machine learning models that learn patterns from data."] },
      { heading: "How does AI work?", paragraphs: ["Different AI systems work in different ways. A rule-based program follows instructions written by people. A machine-learning system is trained using examples and adjusts its internal parameters to recognise patterns or make predictions.", "The quality of an AI system depends on factors such as its training data, design, evaluation and the context in which it is used."] },
      { heading: "Where do we encounter AI?", paragraphs: ["AI appears in recommendation systems, spam filters, translation tools, voice assistants, image recognition and many other applications. Generative AI can also produce text, images, audio and code in response to prompts."] },
      { heading: "What are its limitations?", paragraphs: ["AI systems can make mistakes, reflect biases in their data, struggle with unfamiliar situations and produce convincing but incorrect information. Important decisions should involve suitable human oversight and independent verification."] },
      { heading: "What should you learn next?", paragraphs: ["A useful learning path is to understand basic programming, data, statistics and the difference between artificial intelligence, machine learning and deep learning. From there, you can explore neural networks and generative AI."] },
    ],
  },
  {
    slug: "how-large-language-models-work",
    category: "Technology",
    tags: ["Artificial Intelligence", "Language Models", "Neural Networks"],
    title: "How Do Large Language Models Actually Work?",
    excerpt: "A clear introduction to tokens, training, neural networks and how language models generate responses.",
    readTime: "10 min read",
    date: "Coming soon",
    author: "Spiral World Journal Editorial Team",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=85",
    body: [
      { heading: "What is a language model?", paragraphs: ["A language model is a system trained to model patterns in language. Large language models use neural networks with many learned parameters to process and generate text."] },
      { heading: "From text to tokens", paragraphs: ["Before processing, text is converted into smaller units called tokens. A token may represent a word, part of a word, punctuation or another unit depending on the tokenizer."] },
      { heading: "How responses are generated", paragraphs: ["A model uses the context it receives to calculate likely next tokens, then generates a response step by step. The process is guided by the model's learned parameters and the decoding settings used by the application."] },
    ],
  },
  {
    slug: "how-does-the-internet-work",
    category: "Technology",
    tags: ["Networking", "Internet", "Protocols"],
    title: "How Does the Internet Work?",
    excerpt: "Follow the journey of information through networks, routers, IP addresses and domain names.",
    readTime: "7 min read",
    date: "Coming soon",
    author: "Spiral World Journal Editorial Team",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=85",
    body: [
      { heading: "A network of networks", paragraphs: ["The internet is a global system of interconnected computer networks that communicate using shared protocols. It is not one giant computer or a single physical cable."] },
      { heading: "Packets and routers", paragraphs: ["Information is commonly split into packets. Routers help forward those packets across networks toward their destination, where the data can be reassembled by the receiving system."] },
      { heading: "What happens when you open a website?", paragraphs: ["Your device uses network services such as DNS to find the address associated with a domain name, establishes a connection to the server and requests the resources needed to display the page."] },
    ],
  },
  {
    slug: "computer-science-learning-roadmap",
    category: "Education",
    tags: ["Computer Science", "Programming", "Learning"],
    title: "How to Start Learning Computer Science from Zero",
    excerpt: "A structured beginner's path through programming, mathematics, data structures and computer systems.",
    readTime: "9 min read",
    date: "Coming soon",
    author: "Spiral World Journal Editorial Team",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    body: [
      { heading: "Start with the fundamentals", paragraphs: ["Computer science is broader than learning a programming language. It includes computation, algorithms, data, computer architecture, operating systems, networks and the principles behind software."] },
      { heading: "Learn programming through practice", paragraphs: ["Choose one beginner-friendly language and practise small problems. Focus on variables, conditions, loops, functions, collections and debugging before moving to larger projects."] },
      { heading: "Build a foundation", paragraphs: ["As you progress, study data structures, algorithms, discrete mathematics, computer organisation, operating systems, databases and networking. Build small projects to connect theory with practice."] },
    ],
  },
  {
    slug: "satellites-stay-in-orbit",
    category: "Science",
    tags: ["Space", "Physics", "Orbits"],
    title: "How Do Satellites Stay in Orbit Around Earth?",
    excerpt: "Explore the balance of forward motion and gravity that keeps satellites travelling around our planet.",
    readTime: "6 min read",
    date: "Coming soon",
    author: "Spiral World Journal Editorial Team",
    image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=85",
    body: [
      { heading: "Gravity is always acting", paragraphs: ["A satellite in orbit is continuously falling toward Earth under gravity. Its sideways velocity means it keeps missing the ground as it travels around the planet."] },
      { heading: "Different kinds of orbit", paragraphs: ["Satellites use different orbital heights, shapes and inclinations depending on their purpose. Weather monitoring, communications, navigation and Earth observation can require different orbital designs."] },
      { heading: "Why orbits change", paragraphs: ["Atmospheric drag, gravitational effects from the Moon and Sun, and other perturbations can alter an orbit. Operators may perform manoeuvres to maintain or change a satellite's path."] },
    ],
  },
  {
    slug: "how-to-read-research-paper",
    category: "Education",
    tags: ["Research", "Science Literacy", "Learning"],
    title: "How to Read and Understand a Research Paper",
    excerpt: "A practical method for navigating abstracts, methods, results, limitations and references.",
    readTime: "8 min read",
    date: "Coming soon",
    author: "Spiral World Journal Editorial Team",
    image: "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1200&q=85",
    body: [
      { heading: "Begin with the research question", paragraphs: ["Before reading every detail, identify the problem the researchers are trying to investigate and why it matters."] },
      { heading: "Read the paper strategically", paragraphs: ["A useful first pass is to read the title, abstract, introduction, figures, conclusion and limitations. Then return to the methods and results for a closer examination."] },
      { heading: "Evaluate the evidence", paragraphs: ["Look at the sample, measurement methods, comparison groups, uncertainty and limitations. A paper's conclusion should be judged against the evidence it actually presents."] },
    ],
  },
];

export const featuredArticle = articles.find((article) => article.featured) ?? articles[0];
