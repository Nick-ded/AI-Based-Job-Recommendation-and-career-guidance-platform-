/**
 * utils.js
 * Shared utilities — skill normalisation, synonym map, helpers.
 */

/** Synonym / abbreviation map for skill normalisation */
const SYNONYMS = {
  'js'           : 'javascript',
  'ts'           : 'typescript',
  'node'         : 'node.js',
  'nodejs'       : 'node.js',
  'py'           : 'python',
  'ml'           : 'machine learning',
  'dl'           : 'deep learning',
  'ai'           : 'artificial intelligence',
  'kali'         : 'kali linux',
  'burp'         : 'burp suite',
  'msf'          : 'metasploit framework',
  'metasploit'   : 'metasploit framework',
  'aws'          : 'aws cloud',
  'azure'        : 'microsoft azure',
  'gcp'          : 'google cloud',
  'k8s'          : 'kubernetes',
  'tf'           : 'terraform',
  'infosec'      : 'information security',
  'netsec'       : 'network security',
  'appsec'       : 'application security',
  'react.js'     : 'react',
  'vue.js'       : 'vue',
  'angular.js'   : 'angular',
};

/**
 * Normalise a skill string:
 *  - trim whitespace
 *  - lowercase
 *  - resolve synonyms
 */
export function normalise(s) {
  if (!s) return '';
  const l = s.trim().toLowerCase();
  return SYNONYMS[l] || l;
}

/** Capitalise first letter of each word */
export function titleCase(s) {
  return s.replace(/\b\w/g, c => c.toUpperCase());
}

/** Format number to 1 decimal place */
export function pct(n) {
  return (n * 100).toFixed(1);
}

/** Clamp a number between min and max */
export function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

/** Generate a zero-padded job ID string */
export function makeJobId(counter) {
  return 'J' + String(counter).padStart(4, '0');
}
