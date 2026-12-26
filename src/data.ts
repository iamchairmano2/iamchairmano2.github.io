// Edit this file to update the site.
export const email = 'littleprim81@gmail.com'
export const github = 'https://github.com/iamchairmano2'
export const linkedin = 'https://www.linkedin.com/in/prince-owusu-b251623a3'
// CV: put your PDF at public/cv.pdf, then set this to '/cv.pdf'.
export const cvUrl: string = ''
export const skills: Record<string, string[]> = {
  'Web development': ['HTML', 'CSS', 'JavaScript', 'Flask'],
  'Programming': ['Python', 'C++ (growing)'],
  'Data and vision': ['pandas', 'SQLite', 'OpenCV'],
  'Tools': ['Git', 'GitHub'],
}
// Add demo: 'https://...' or repo: 'https://...' to a project to show its link.
export const projects: { name: string; text: string; tags: string[]; demo?: string; repo?: string }[] = [
  { name: 'CyberShieldGH', text: 'Cybersecurity awareness platform.', tags: ['Security', 'Web'] },
  { name: 'Smart Attendance System', text: 'Attendance using facial recognition.', tags: ['Python'] },
  { name: "Chairmano's Frozen Food", text: 'E-commerce site for a frozen food business.', tags: ['Web'] },
  { name: 'Eastside', text: 'Storefront for a streetwear brand.', tags: ['Web'] },
  { name: 'Creamy Tastes', text: 'Website for a yogurt brand.', tags: ['Web'] },
]
export const learning = [
  'Information Technology student (Level 200), University of Professional Studies, Accra',
  'Cisco Networking Academy: Operating Systems Support',
  'Cisco Networking Academy: Getting Started with Cisco Packet Tracer',
  'DataCamp: Introduction to Git',
  'DataCamp: Understanding Artificial Intelligence',
  'DataCamp: Cleaning Data with Generative AI',
]
// Paste a certificate's verification link between the quotes, keyed by its exact text above.
export const certificateLinks: Record<string, string> = {
  'Cisco Networking Academy: Operating Systems Support': '',
  'Cisco Networking Academy: Getting Started with Cisco Packet Tracer': '',
  'DataCamp: Introduction to Git': '',
  'DataCamp: Understanding Artificial Intelligence': '',
  'DataCamp: Cleaning Data with Generative AI': '',
}
export const services = ['Websites for small businesses', 'Computer troubleshooting and IT support']
