export interface PipelineStage {
  id: string;
  step: string;
  label: string;
  tech: string;
  metric: string;
  detail: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  period: string;
  statusTag: string;
  featured?: boolean;
  summary: string;
  highlights: string[];
  stack: string[];
  metrics: ProjectMetric[];
  pipeline?: PipelineStage[];
  github?: string;
  repoComingSoon?: boolean;
  paper?: string;
  liveDemo?: string;
}

export interface ExperienceItem {
  id: string;
  index: string;
  company: string;
  role: string;
  period: string;
  location: string;
  badge: string;
  bullets: string[];
  stack: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  location: string;
  period: string;
  status: string;
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  skills: string[];
}

export interface MetricItem {
  index: string;
  value: string;
  label: string;
  context: string;
}

export const portfolioData = {
  profile: {
    name: 'Shailesh Kumar',
    monogram: 'SK // 26',
    role: 'Full-Stack Web & Generative AI Developer',
    heroTopTag: 'AVAILABLE FOR AI & FULL-STACK ROLES // 2026–2027',
    heroTitlePrimary: 'Edge AI',
    heroTitleSecondary: 'Architect',
    heroTitleTertiary: 'Full-Stack Builder',
    summary:
      'Full-stack web and Generative AI developer experienced in building low-latency edge AI systems, agentic workflows, and Firebase-backed web applications.',
    location: 'Gurugram, India',
    timezone: 'Asia/Kolkata',
    email: 'shaileshkrrish@gmail.com',
    resumePath: '/Shailesh_Kumar_Resume.pdf',
    portraitPath: '/shailesh-portrait.png',
  },
  socials: {
    linkedin: 'https://www.linkedin.com/in/shailesh-kumar-6a43971b5/',
    github: 'https://github.com/Shaileshkumar01',
    ieee: 'https://ieeexplore.ieee.org/abstract/document/11438511',
    email: 'mailto:shaileshkrrish@gmail.com',
  },
  metrics: [
    {
      index: 'M-01',
      value: '~2.85 GB',
      label: 'CONCURRENT VRAM',
      context: 'Full-duplex Vāṇī stack on RTX 4050 (6 GB)',
    },
    {
      index: 'M-02',
      value: '366–485 ms',
      label: 'FAST-PATH LATENCY',
      context: 'OS tool turnaround · 726–911 ms grounded turns',
    },
    {
      index: 'M-03',
      value: '64 / 64',
      label: 'VALIDATION SUITE',
      context: 'End-to-end deterministic voice & tool tests',
    },
    {
      index: 'M-04',
      value: 'ICIPCN 2026',
      label: 'IEEE RESEARCH',
      context: 'CapsNet vs CNN paper · Hotel Himalaya, Lalitpur',
    },
  ] satisfies MetricItem[],
  marqueeItems: [
    'EDGE AI SYSTEMS',
    'VOICE-TO-VOICE AGENTS',
    'REACT + THREE.JS',
    'LANGGRAPH MULTI-AGENT',
    'FIREBASE GENKIT',
    'FASTER-WHISPER CUDA',
    'LLAMA.CPP Q4_K_M',
    'CAPSULE NETWORKS',
    'LOW-LATENCY WEBSOCKETS',
    'TAILWIND + TYPESCRIPT',
  ],
  projects: [
    {
      id: 'vani-local-ai',
      index: '01',
      title: 'Vāṇī: Real-Time Local Edge Voice-to-Voice Agentic AI',
      subtitle: '100% Offline Full-Duplex Voice Pipeline & Multi-Agent System',
      category: 'MAJOR PROJECT // EDGE AI',
      period: '2026 – 2027',
      statusTag: 'FLAGSHIP // <3 GB VRAM',
      featured: true,
      summary:
        'Engineered a 100% offline, full-duplex real-time Voice-to-Voice Agentic AI running concurrently within ~2.85 GB VRAM on an NVIDIA RTX 4050 (6 GB) GPU with sub-second turnaround and autonomous code/OS tool execution.',
      highlights: [
        'Runs FastAPI WebSockets, WebAudio AudioWorklet, Silero VAD v5, Faster-Whisper (small.en CUDA int8_float16), Qwen 2.5-1.5B-Instruct (GGUF Q4_K_M via llama.cpp), and Kokoro-82M Neural TTS concurrently inside ~2.85 GB VRAM.',
        'Designed a 3-thread producer-consumer concurrency pipeline with -42 dBFS RMS noise gating, dual-window (600 ms / 950 ms) semantic endpointing, clause-boundary phrase chunking, and sub-350 ms AEC-protected acoustic barge-in.',
        'Achieved 366–485 ms turnaround on fast-path OS tools and 726–911 ms on grounded conversational turns across a 64-test validation suite.',
        'Built an autonomous Code & Web App Builder, LangGraph StateGraph Multi-Agent Factory, offline BM25 Local Document RAG engine, and Win32 desktop/file automation tools that synthesize, AST-verify, and launch runnable Python scripts, HTML5 apps, and stateful agents directly into VS Code and the browser.',
      ],
      stack: [
        'FastAPI WebSockets',
        'WebAudio AudioWorklet',
        'Silero VAD v5',
        'Faster-Whisper CUDA',
        'Qwen 2.5-1.5B (llama.cpp)',
        'Kokoro-82M TTS',
        'LangGraph StateGraph',
        'BM25 Local RAG',
        'Win32 Automation',
      ],
      metrics: [
        { label: 'Concurrent VRAM', value: '~2.85 GB / 6 GB' },
        { label: 'Fast-Path Turnaround', value: '366–485 ms' },
        { label: 'Grounded Turnaround', value: '726–911 ms' },
        { label: 'AEC Barge-In', value: '<350 ms' },
        { label: 'Noise Gate', value: '-42 dBFS RMS' },
        { label: 'Validation Suite', value: '64 Tests' },
      ],
      pipeline: [
        {
          id: 'capture',
          step: '01',
          label: 'AudioWorklet + AEC',
          tech: 'WebAudio · FastAPI WS',
          metric: '-42 dBFS Gate',
          detail:
            'Low-latency browser PCM capture over FastAPI WebSockets with -42 dBFS RMS noise gating and sub-350 ms AEC-protected acoustic barge-in.',
        },
        {
          id: 'vad',
          step: '02',
          label: 'Silero VAD v5',
          tech: 'Dual-Window Endpointing',
          metric: '600 / 950 ms',
          detail:
            'Dual-window (600 ms / 950 ms) semantic endpointing detects natural speech boundaries without premature cutoffs.',
        },
        {
          id: 'asr',
          step: '03',
          label: 'Faster-Whisper',
          tech: 'small.en · CUDA int8_float16',
          metric: '3-Thread Queue',
          detail:
            'Producer-consumer GPU transcription worker running small.en quantized to int8_float16 on RTX 4050 CUDA.',
        },
        {
          id: 'llm',
          step: '04',
          label: 'Qwen 2.5-1.5B',
          tech: 'llama.cpp · GGUF Q4_K_M',
          metric: 'Clause Chunking',
          detail:
            'Local quantized inference with clause-boundary phrase chunking to stream first tokens straight to speech synthesis.',
        },
        {
          id: 'agents',
          step: '05',
          label: 'LangGraph + Tools',
          tech: 'BM25 RAG · Win32 · AST',
          metric: '366–485 ms OS',
          detail:
            'Autonomous Code & Web App Builder, LangGraph StateGraph Multi-Agent Factory, offline BM25 RAG, AST-verified script launcher into VS Code & browser.',
        },
        {
          id: 'tts',
          step: '06',
          label: 'Kokoro-82M TTS',
          tech: 'Neural Speech Synthesis',
          metric: '726–911 ms Full',
          detail:
            '82M-parameter local neural TTS streaming phrase-chunked audio back to the browser over full-duplex WebSockets.',
        },
      ],
      github: 'https://github.com/Shaileshkumar01/vani-local-ai',
    },
    {
      id: 'rag-knowledge-assistant',
      index: '02',
      title: 'RAG-Based Knowledge Assistant',
      subtitle: 'Enterprise Gen AI Grounded Retrieval & Tier 1 Workflow Automation',
      category: 'ENTERPRISE GEN AI',
      period: '2026',
      statusTag: 'FIREBASE GENKIT // RAG',
      summary:
        'Engineered production-ready AI pipelines using Firebase Genkit to orchestrate LLMs and vector databases over internal PDFs and research papers, automating Tier 1 support with grounded generation.',
      highlights: [
        'Engineered production-ready AI pipelines using Firebase Genkit, enabling seamless orchestration between Large Language Models (LLMs) and vector databases for high-accuracy retrieval.',
        'Developed a dynamic React-based frontend to interface with a retrieval system that parses internal datasets, such as PDFs and research papers, to generate context-aware answers while minimizing model hallucination.',
        'Architected a modular backend capable of automating Tier 1 support workflows by prioritizing specific data-grounded generation over general model knowledge, ensuring reliability in a corporate environment.',
      ],
      stack: [
        'Firebase Genkit',
        'React.js',
        'Vector Databases',
        'LLMs',
        'PDF Parsing',
        'Node.js',
        'Firestore',
      ],
      metrics: [
        { label: 'Orchestration', value: 'Firebase Genkit' },
        { label: 'Target Workflow', value: 'Tier 1 Support' },
        { label: 'Data Sources', value: 'PDFs & Papers' },
      ],
      pipeline: [
        {
          id: 'ingest',
          step: '01',
          label: 'Document Parser',
          tech: 'PDF & Research Ingestion',
          metric: 'Structured Chunks',
          detail: 'Parses internal PDFs and technical research papers into retrieval-ready semantic chunks.',
        },
        {
          id: 'vector',
          step: '02',
          label: 'Vector Indexing',
          tech: 'Semantic Vector DB',
          metric: 'High-Accuracy',
          detail: 'Indexes embeddings for fast similarity retrieval grounded strictly in internal documentation.',
        },
        {
          id: 'genkit',
          step: '03',
          label: 'Firebase Genkit',
          tech: 'LLM + Retrieval Flow',
          metric: 'Low Hallucination',
          detail: 'Modular backend prioritizing data-grounded generation over general parametric model knowledge.',
        },
        {
          id: 'react',
          step: '04',
          label: 'React Interface',
          tech: 'Dynamic Client UI',
          metric: 'Tier 1 Ready',
          detail: 'Interactive frontend delivering cited, context-aware answers for enterprise Tier 1 workflows.',
        },
      ],
      // TODO: Add GitHub repository URL once pushed by user
      repoComingSoon: true,
    },
    {
      id: 'potato-leaf-disease-detection',
      index: '03',
      title: 'Potato Leaf Disease Detection',
      subtitle: 'Comparative Deep Learning Research: Capsule Networks vs. CNNs',
      category: 'IEEE RESEARCH PAPER // ICIPCN 2026',
      period: '2026',
      statusTag: 'PUBLISHED // IEEE XPLORE',
      summary:
        'Authored and presented comparative deep learning research at ICIPCN 2026 (Hotel Himalaya, Lalitpur), engineering a dynamic-routing CapsNet architecture that preserves spatial hierarchies for agricultural plant disease detection.',
      highlights: [
        'Authored and successfully presented the findings, demonstrating a robust deep learning approach for real-world deployment in the agricultural sector at ICIPCN 2026 at Hotel Himalaya in Lalitpur.',
        'Spearheaded comparative research between Capsule Networks (CapsNets) and traditional Convolutional Neural Networks (CNNs) for precise plant disease identification.',
        'Engineered a CapsNet architecture utilizing dynamic routing to better preserve spatial hierarchies, significantly improving the detection accuracy of potato leaf diseases.',
      ],
      stack: [
        'Python',
        'TensorFlow',
        'Capsule Networks (CapsNets)',
        'CNNs',
        'Dynamic Routing',
        'Computer Vision',
        'Image Classification',
      ],
      metrics: [
        { label: 'Venue', value: 'ICIPCN 2026' },
        { label: 'Location', value: 'Lalitpur' },
        { label: 'Architecture', value: 'CapsNet Routing' },
      ],
      paper: 'https://ieeexplore.ieee.org/abstract/document/11438511',
    },
  ] satisfies Project[],
  experience: [
    {
      id: 'bluella',
      index: 'EXP-01',
      company: 'Bluella Private Limited',
      role: 'AI & Web Development Intern',
      period: 'Sep. 4, 2026 – Dec. 4, 2026',
      location: 'Gurugram, India',
      badge: '4/5 RATING',
      bullets: [
        'Delivered AI-driven solutions and web development tasks on schedule, maintaining a 4/5 rating across work quality, task comprehension, and timely execution.',
        'Collaborated across engineering and operations teams to implement project requirements, iteratively refining hand-coding fundamentals and technical workflows based on structured code reviews.',
      ],
      stack: ['AI Solutions', 'Full-Stack Web', 'Code Reviews', 'Operations Sync'],
    },
    {
      id: 'vomyra',
      index: 'EXP-02',
      company: 'Vomyra AI Solutions',
      role: 'Generative AI Intern',
      period: 'May 25, 2026 – Jul. 30, 2026',
      location: 'Remote / India',
      badge: 'GEN AI R&D',
      bullets: [
        'Assisted in the research, development, and evaluation of Generative AI models while strictly adhering to internal guidelines and best practices.',
        'Collaborated with the engineering team to explore advanced machine learning architectures and prepare AI-driven features for future integrations.',
      ],
      stack: ['Generative AI', 'Model Evaluation', 'ML Architectures', 'Feature R&D'],
    },
  ] satisfies ExperienceItem[],
  education: {
    institution: 'IILM University',
    degree: "Bachelor's in Computer Science and Engineering",
    location: 'Gurugram',
    period: 'Expected 2027',
    status: 'B.TECH CSE // IN PROGRESS',
  } satisfies EducationItem,
  skillGroups: [
    {
      id: 'ai-ml',
      index: '01 // AI & MACHINE LEARNING',
      title: 'Edge AI, GenAI & Vision',
      subtitle: 'Local inference, multi-agent orchestration & neural vision',
      skills: [
        'Python',
        'Deep Learning',
        'TensorFlow',
        'Capsule Networks (CapsNets)',
        'Convolutional Neural Networks (CNNs)',
        'Computer Vision',
        'Image Classification & Segmentation',
        'Firebase Genkit',
        'LangGraph',
        'Faster-Whisper',
        'llama.cpp',
      ],
    },
    {
      id: 'frontend',
      index: '02 // FRONTEND & 3D',
      title: 'Interactive Interfaces & WebGL',
      subtitle: 'Reactive UI engineering, state systems & spatial canvases',
      skills: [
        'React.js',
        'JavaScript',
        'HTML5',
        'CSS3',
        'Tailwind CSS',
        'Redux',
        'Three.js',
        'WebAudio AudioWorklet',
      ],
    },
    {
      id: 'backend',
      index: '03 // BACKEND & CLOUD',
      title: 'APIs, Realtime & Databases',
      subtitle: 'Low-latency sockets, Firebase ecosystem & relational stores',
      skills: [
        'Node.js',
        'Express.js',
        'FastAPI WebSockets',
        'REST APIs',
        'Firebase Realtime DB',
        'Cloud Firestore',
        'Firebase Functions',
        'MySQL',
      ],
    },
    {
      id: 'design',
      index: '04 // DESIGN & TOOLS',
      title: 'Product Design & Prototyping',
      subtitle: 'Wireframing, visual systems & developer tooling',
      skills: ['Figma', 'Adobe XD', 'Canva', 'Git & GitHub', 'VS Code'],
    },
  ] satisfies SkillGroup[],
};
