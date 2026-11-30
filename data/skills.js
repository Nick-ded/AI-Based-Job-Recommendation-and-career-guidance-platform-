/**
 * data/skills.js
 * Master skill library fed into the Trie on startup.
 * Also contains the role → required skills map and skill effort weights.
 */

export const SKILL_LIBRARY = [
  // Programming Languages
  'Python','JavaScript','TypeScript','Java','C++','C#','Go','Rust',
  'Bash','PowerShell','Kotlin','Swift','R','Scala','PHP',
  // Cybersecurity
  'Network Security','Penetration Testing','SIEM','Vulnerability Assessment',
  'Incident Response','Threat Intelligence','Malware Analysis','Cryptography',
  'Reverse Engineering','Digital Forensics','Threat Hunting','OSINT',
  'Kali Linux','Burp Suite','Metasploit Framework','Wireshark','Nmap','Shodan',
  'SOC Operations','Log Analysis','SOAR','Active Directory','Zero Trust',
  'Firewall','IDS/IPS','VPN','IAM','PKI','OAuth2','JWT',
  'Risk Management','Compliance','ISO 27001','NIST','GDPR','PCI-DSS',
  // Cloud & DevOps
  'AWS Cloud','Microsoft Azure','Google Cloud',
  'Docker','Kubernetes','Terraform','Ansible','Helm','CI/CD',
  'DevSecOps','Linux','Windows Server','Git',
  // Data & AI
  'Machine Learning','Deep Learning','TensorFlow','PyTorch','Scikit-learn',
  'Pandas','NumPy','Statistics','Data Visualisation','Tableau','Power BI',
  'Apache Spark','Apache Kafka','Elasticsearch',
  // Databases
  'SQL','MongoDB','PostgreSQL','MySQL','Redis','Cassandra','DynamoDB',
  // Web / Backend
  'React','Angular','Vue','Node.js','Django','Flask','FastAPI',
  'Spring Boot','Express','REST APIs','GraphQL','Microservices',
  // Networking
  'Cisco','BGP/OSPF','TCP/IP','DNS','DHCP','SD-WAN',
];

/** Role → list of required skills */
export const ROLE_SKILLS = {
  'Security Analyst'       : ['Network Security','SIEM','Incident Response','Vulnerability Assessment','Threat Intelligence','Wireshark','Python','Linux'],
  'Penetration Tester'     : ['Penetration Testing','Kali Linux','Burp Suite','Metasploit Framework','Python','Bash','Nmap','Cryptography','OSINT'],
  'SOC Analyst'            : ['SOC Operations','SIEM','Log Analysis','Incident Response','Threat Intelligence','Wireshark','Python','Linux'],
  'Cloud Security Engineer': ['AWS Cloud','Microsoft Azure','IAM','Terraform','Docker','Kubernetes','Python','Zero Trust','Compliance'],
  'DevSecOps Engineer'     : ['DevSecOps','CI/CD','Docker','Kubernetes','Terraform','Python','Bash','Linux','AWS Cloud','IAM'],
  'Data Scientist'         : ['Python','Machine Learning','Deep Learning','TensorFlow','Scikit-learn','SQL','Statistics','Pandas'],
  'Backend Developer'      : ['Python','Node.js','Java','SQL','MongoDB','Docker','REST APIs','Git'],
  'Full Stack Developer'   : ['React','Node.js','JavaScript','Python','SQL','MongoDB','Docker','Git'],
  'ML Engineer'            : ['Python','Machine Learning','Deep Learning','PyTorch','TensorFlow','Docker','Kubernetes','SQL'],
  'Network Engineer'       : ['Network Security','Firewall','VPN','IDS/IPS','Linux','Wireshark','Cisco','BGP/OSPF'],
};

/**
 * Skill learning effort weights (1 = easy, 5 = hard).
 * Used as edge weights in the skill graph for Dijkstra.
 */
export const SKILL_EFFORT = {
  'git'                   : 1,
  'linux'                 : 2,
  'bash'                  : 2,
  'sql'                   : 2,
  'docker'                : 2,
  'nmap'                  : 2,
  'osint'                 : 2,
  'wireshark'             : 2,
  'iam'                   : 2,
  'log analysis'          : 2,
  'pandas'                : 2,
  'rest apis'             : 2,
  'compliance'            : 2,
  'gdpr'                  : 2,
  'python'                : 3,
  'javascript'            : 3,
  'java'                  : 3,
  'node.js'               : 3,
  'react'                 : 3,
  'mongodb'               : 2,
  'network security'      : 3,
  'siem'                  : 3,
  'incident response'     : 3,
  'threat intelligence'   : 3,
  'kali linux'            : 2,
  'burp suite'            : 2,
  'soc operations'        : 3,
  'aws cloud'             : 3,
  'microsoft azure'       : 3,
  'terraform'             : 3,
  'ci/cd'                 : 2,
  'devseops'              : 3,
  'vulnerability assessment': 3,
  'zero trust'            : 3,
  'risk management'       : 3,
  'iso 27001'             : 3,
  'nist'                  : 3,
  'scikit-learn'          : 3,
  'statistics'            : 3,
  'penetration testing'   : 4,
  'metasploit framework'  : 3,
  'machine learning'      : 4,
  'tensorflow'            : 4,
  'pytorch'               : 4,
  'kubernetes'            : 4,
  'cryptography'          : 4,
  'malware analysis'      : 4,
  'reverse engineering'   : 4,
  'digital forensics'     : 4,
  'deep learning'         : 5,
  'c++'                   : 4,
};
