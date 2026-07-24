import type { CandidateResource, Subject } from "./types.js";

const CORE_TERMS: Record<Subject, string[]> = {
  psychology: ["memory", "learning", "attention", "cognition", "metacognition", "emotion"],
  economics: ["economics", "decision", "game theory", "inflation", "growth", "market", "labour"],
  "behavioural-science": ["behaviour", "behavior", "bias", "nudge", "choice", "habit", "risk"],
  storytelling: ["narrative", "story", "persuasion", "identity", "comprehension", "transportation"],
  mathematics: ["dynamical", "chaos", "graph", "number theory", "probability", "topology", "algebra"],
  chemistry: ["chemistry", "catalysis", "spectroscopy", "polymer", "kinetics", "materials"],
  biology: ["biology", "genetics", "cell", "ecology", "neuroscience", "immunology", "molecular"],
};

export function scoreCandidate(candidate: CandidateResource): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  const haystack = `${candidate.title} ${candidate.abstract ?? ""}`.toLowerCase();
  for (const term of CORE_TERMS[candidate.subject]) {
    if (haystack.includes(term)) {
      score += 0.08;
      reasons.push(`Matches topic term: ${term}`);
    }
  }
  if (candidate.abstract) {
    score += 0.1;
    reasons.push("Has abstract");
  }
  if (candidate.identifiers?.doi || candidate.identifiers?.pmcid || candidate.identifiers?.arxiv) {
    score += 0.1;
    reasons.push("Has stable scholarly identifier");
  }
  if (candidate.pdfUrl) {
    score += 0.15;
    reasons.push("Provides direct PDF candidate");
  }
  if (candidate.licenseRaw) {
    score += 0.12;
    reasons.push("Includes explicit licence metadata");
  }
  if (candidate.journal || candidate.publisher) {
    score += 0.05;
    reasons.push("Includes publication venue metadata");
  }
  return { score: Math.min(1, score), reasons };
}
