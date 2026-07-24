import type { Subject } from "../types.js";

export interface SubjectQuery {
  subject: Subject;
  coreTerms: string[];
  relatedTerms: string[];
  exclusions: string[];
  preferredRepositories: string[];
  minimumRelevanceScore: number;
  targetResourceCount: number;
}

export const SUBJECT_QUERIES: Record<Subject, SubjectQuery> = {
  psychology: {
    subject: "psychology",
    coreTerms: ["working memory", "learning", "attention", "metacognition", "cognitive psychology"],
    relatedTerms: ["emotion", "sleep and cognition", "motivation"],
    exclusions: ["stock market", "advertisement-only"],
    preferredRepositories: ["europe-pmc", "pmc", "openalex"],
    minimumRelevanceScore: 0.45,
    targetResourceCount: 20,
  },
  economics: {
    subject: "economics",
    coreTerms: ["behavioural economics", "economic decision making", "game theory", "productivity"],
    relatedTerms: ["inflation", "economic growth", "labour economics", "development economics"],
    exclusions: ["market commentary", "news report"],
    preferredRepositories: ["openalex", "arxiv"],
    minimumRelevanceScore: 0.45,
    targetResourceCount: 20,
  },
  "behavioural-science": {
    subject: "behavioural-science",
    coreTerms: ["decision making", "cognitive bias", "choice architecture", "habit formation"],
    relatedTerms: ["social behaviour", "risk perception", "loss aversion", "nudging"],
    exclusions: ["product marketing"],
    preferredRepositories: ["europe-pmc", "pmc", "openalex"],
    minimumRelevanceScore: 0.45,
    targetResourceCount: 20,
  },
  storytelling: {
    subject: "storytelling",
    coreTerms: ["narrative psychology", "story comprehension", "narrative persuasion", "narrative identity"],
    relatedTerms: ["narrative transportation", "oral storytelling", "narrative structure"],
    exclusions: ["fiction review", "movie promotion"],
    preferredRepositories: ["openalex", "arxiv"],
    minimumRelevanceScore: 0.45,
    targetResourceCount: 20,
  },
  mathematics: {
    subject: "mathematics",
    coreTerms: ["chaos theory", "dynamical systems", "graph theory", "number theory", "probability"],
    relatedTerms: ["statistics", "fractals", "topology", "linear algebra"],
    exclusions: ["high-school worksheet"],
    preferredRepositories: ["arxiv", "openalex"],
    minimumRelevanceScore: 0.45,
    targetResourceCount: 20,
  },
  chemistry: {
    subject: "chemistry",
    coreTerms: ["organic chemistry", "physical chemistry", "catalysis", "spectroscopy", "green chemistry"],
    relatedTerms: ["materials chemistry", "polymer chemistry", "chemical kinetics"],
    exclusions: ["patent summary"],
    preferredRepositories: ["europe-pmc", "pmc", "openalex"],
    minimumRelevanceScore: 0.45,
    targetResourceCount: 20,
  },
  biology: {
    subject: "biology",
    coreTerms: ["evolution", "genetics", "cell biology", "neuroscience", "immunology"],
    relatedTerms: ["microbiology", "molecular biology", "developmental biology", "systems biology"],
    exclusions: ["news update"],
    preferredRepositories: ["europe-pmc", "pmc", "openalex", "arxiv"],
    minimumRelevanceScore: 0.45,
    targetResourceCount: 20,
  },
};
