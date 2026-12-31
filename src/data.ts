  // Edit this file to update the site.
export const site = {
  name: 'Prince Owusu',
  title: 'Software Developer & IT Support Technician',
  location: 'Ghana',
  email: 'littleprim81@gmail.com',
  github: 'https://github.com/iamchairmano2',
  linkedin: 'https://www.linkedin.com/in/prince-owusu-b251623a3',
  whatsapp: 'https://wa.me/233543588234',
  cvUrl: '/cv.pdf',
  siteUrl: 'https://iamchairmano.me',
} as const

export type SkillGroup = { name: string; note: string; items: string[] }
export const skillGroups: SkillGroup[] = [
  {
    name: 'Web development',
    note: 'Building responsive interfaces and practical web experiences.',
    items: ['HTML', 'CSS', 'JavaScript', 'Flask'],
  },
  {
    name: 'Programming',
    note: 'Writing clear logic and growing stronger foundations.',
    items: ['Python', 'C++ (growing)'],
  },
  {
    name: 'Data & vision',
    note: 'Working with data and exploring computer-vision basics.',
    items: ['pandas', 'SQLite', 'OpenCV'],
  },
  {
    name: 'Tools & workflow',
    note: 'Version control and day-to-day developer tooling.',
    items: ['Git', 'GitHub'],
  },
]

export type Project = {
  name: string
  summary: string
  tags: string[]
  repo?: string
  demo?: string
  status: 'Live' | 'Public repo' | 'In progress'
}

export const projects: Project[] = [
  {
    name: 'CyberShieldGH',
    summary: 'A cybersecurity awareness platform designed to help people learn safer online habits through practical content.',
    tags: ['Security', 'Web', 'JavaScript'],
    demo: 'https://iamchairmano2.github.io/cybertry/',
    repo: 'https://github.com/iamchairmano2/cybertry',
    status: 'Live',
  },
  {
    name: "Chairmano's Frozen Food",
    summary: 'An e-commerce website concept for a frozen food business, focused on clear product presentation and customer access.',
    tags: ['Web', 'Business'],
    status: 'In progress',
  },
  {
    name: 'Eastside',
    summary: 'A storefront concept for a streetwear brand, built around bold presentation and simple browsing.',
    tags: ['Web', 'Brand'],
    status: 'In progress',
  },
  {
    name: 'Creamy Tastes',
    summary: 'A website for a yogurt brand, presenting products and brand identity in a clean, approachable layout.',
    tags: ['Web', 'Brand', 'CSS'],
    repo: 'https://github.com/iamchairmano2/creamy-tastes',
    status: 'Public repo',
  },
]

export const learning = [
  {
    label: 'Education',
    title: 'Information Technology student (Level 200)',
    place: 'University of Professional Studies, Accra (UPSA)',
    verify: '',
  },
  {
    label: 'Training',
    title: 'Cisco Networking Academy: Operating Systems Support',
    place: 'Certificate',
    verify: '',
  },
  {
    label: 'Training',
    title: 'Cisco Networking Academy: Getting Started with Cisco Packet Tracer',
    place: 'Certificate',
    verify: '',
  },
  {
    label: 'Training',
    title: 'DataCamp: Introduction to Git',
    place: 'Certificate',
    verify: '',
  },
  {
    label: 'Training',
    title: 'DataCamp: Understanding Artificial Intelligence',
    place: 'Certificate',
    verify: '',
  },
  {
    label: 'Training',
    title: 'DataCamp: Cleaning Data with Generative AI',
    place: 'Certificate',
    verify: '',
  },
] as const

export const focusAreas = [
  {
    label: 'Current',
    title: 'Information Technology Student',
    text: 'Studying at the University of Professional Studies, Accra (UPSA), building a strong foundation in IT systems and software.',
  },
  {
    label: 'Software',
    title: 'Software & Web Development',
    text: 'Building practical websites and software solutions with modern tools, with an emphasis on usability and clean implementation.',
  },
  {
    label: 'IT support',
    title: 'IT Support & Troubleshooting',
    text: 'Interested in computer support, operating systems, networking, and methodical technical problem-solving.',
  },
]

export const services = [
  {
    title: 'Websites for small businesses',
    text: 'Clean, responsive websites that help a business present its work clearly and make it easy for customers to reach out.',
  },
  {
    title: 'Computer troubleshooting & IT support',
    text: 'Practical help diagnosing issues, setting up systems, and keeping everyday technology working reliably.',
  },
]


