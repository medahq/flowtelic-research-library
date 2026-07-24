import fs from "node:fs/promises";
import path from "node:path";
import type { CatalogueResource, Subject } from "./types.js";

interface CollectionTemplate {
  file: string;
  id: string;
  title: string;
  description: string;
  category: Subject | null;
  difficulty: "introductory" | "intermediate" | "advanced" | "expert";
  estimated_hours: number;
  topicHints: string[];
  featured?: "public-domain" | "commercial" | "beginner";
}

const templates: CollectionTemplate[] = [
  { file: "collections/psychology/foundations-of-memory.json", id: "psychology-foundations-of-memory", title: "Foundations of Memory", description: "Core open papers on memory and cognitive foundations.", category: "psychology", difficulty: "intermediate", estimated_hours: 12, topicHints: ["memory", "cognition"] },
  { file: "collections/psychology/how-we-learn.json", id: "psychology-how-we-learn", title: "How We Learn", description: "Research exploring learning, attention and metacognition.", category: "psychology", difficulty: "introductory", estimated_hours: 12, topicHints: ["learning", "attention"] },
  { file: "collections/economics/behavioural-economics.json", id: "economics-behavioural-economics", title: "Behavioural Economics", description: "Foundational and modern behavioural economics research.", category: "economics", difficulty: "intermediate", estimated_hours: 12, topicHints: ["behavioural economics", "decision"] },
  { file: "collections/economics/markets-and-decision-making.json", id: "economics-markets-and-decision-making", title: "Markets and Decision-Making", description: "Market behaviour and decision science resources.", category: "economics", difficulty: "intermediate", estimated_hours: 12, topicHints: ["market", "decision"] },
  { file: "collections/behavioural-science/cognitive-biases.json", id: "behavioural-science-cognitive-biases", title: "Cognitive Biases", description: "Research on biases, judgement and risk perception.", category: "behavioural-science", difficulty: "intermediate", estimated_hours: 10, topicHints: ["bias", "risk"] },
  { file: "collections/behavioural-science/choice-and-behaviour-change.json", id: "behavioural-science-choice-and-behaviour-change", title: "Choice and Behaviour Change", description: "Choice architecture, nudges and behaviour change studies.", category: "behavioural-science", difficulty: "intermediate", estimated_hours: 10, topicHints: ["choice", "nudge", "habit"] },
  { file: "collections/storytelling/narrative-psychology.json", id: "storytelling-narrative-psychology", title: "Narrative Psychology", description: "Narrative identity and psychology-focused storytelling research.", category: "storytelling", difficulty: "intermediate", estimated_hours: 10, topicHints: ["narrative psychology", "identity"] },
  { file: "collections/storytelling/storytelling-and-persuasion.json", id: "storytelling-storytelling-and-persuasion", title: "Storytelling and Persuasion", description: "Narrative persuasion and story comprehension resources.", category: "storytelling", difficulty: "intermediate", estimated_hours: 10, topicHints: ["persuasion", "story comprehension"] },
  { file: "collections/mathematics/chaos-and-dynamical-systems.json", id: "mathematics-chaos-and-dynamical-systems", title: "Chaos and Dynamical Systems", description: "Classic and current papers on dynamical systems and chaos.", category: "mathematics", difficulty: "advanced", estimated_hours: 14, topicHints: ["chaos", "dynamical"] },
  { file: "collections/mathematics/probability-and-uncertainty.json", id: "mathematics-probability-and-uncertainty", title: "Probability and Uncertainty", description: "Probability, statistics, and uncertainty-focused resources.", category: "mathematics", difficulty: "intermediate", estimated_hours: 12, topicHints: ["probability", "statistics"] },
  { file: "collections/chemistry/foundations-of-chemistry.json", id: "chemistry-foundations-of-chemistry", title: "Foundations of Chemistry", description: "Foundational chemistry open research and reviews.", category: "chemistry", difficulty: "introductory", estimated_hours: 12, topicHints: ["chemistry", "kinetics"] },
  { file: "collections/chemistry/materials-and-catalysis.json", id: "chemistry-materials-and-catalysis", title: "Materials and Catalysis", description: "Catalysis and materials chemistry resources.", category: "chemistry", difficulty: "intermediate", estimated_hours: 12, topicHints: ["catalysis", "materials"] },
  { file: "collections/biology/evolution-and-genetics.json", id: "biology-evolution-and-genetics", title: "Evolution and Genetics", description: "Evolutionary and genetics-focused literature.", category: "biology", difficulty: "intermediate", estimated_hours: 12, topicHints: ["evolution", "genetics"] },
  { file: "collections/biology/cells-brains-and-systems.json", id: "biology-cells-brains-and-systems", title: "Cells, Brains, and Systems", description: "Cell biology, neuroscience and systems biology material.", category: "biology", difficulty: "intermediate", estimated_hours: 12, topicHints: ["cell", "neuroscience", "systems"] },
  { file: "collections/featured/public-domain-and-cc0.json", id: "featured-public-domain-and-cc0", title: "Public Domain and CC0", description: "Resources with public domain or CC0 licences.", category: null, difficulty: "introductory", estimated_hours: 8, topicHints: [], featured: "public-domain" },
  { file: "collections/featured/commercial-reuse-allowed.json", id: "featured-commercial-reuse-allowed", title: "Commercial Reuse Allowed", description: "Resources that permit commercial reuse.", category: null, difficulty: "introductory", estimated_hours: 8, topicHints: [], featured: "commercial" },
  { file: "collections/featured/beginner-friendly.json", id: "featured-beginner-friendly", title: "Beginner-Friendly", description: "Accessible starter papers across subjects.", category: null, difficulty: "introductory", estimated_hours: 10, topicHints: [], featured: "beginner" },
];

function pickResources(template: CollectionTemplate, resources: CatalogueResource[]): CatalogueResource[] {
  let filtered = resources;
  if (template.category) {
    filtered = filtered.filter((resource) => resource.category === template.category);
  }
  if (template.featured === "public-domain") {
    filtered = filtered.filter((resource) => ["PUBLIC-DOMAIN", "CC0-1.0"].includes(resource.license));
  }
  if (template.featured === "commercial") {
    filtered = filtered.filter((resource) => !resource.license.includes("NC"));
  }
  if (template.featured === "beginner") {
    filtered = filtered.filter((resource) => resource.difficulty === "introductory" || resource.difficulty === "intermediate");
  }
  if (template.topicHints.length > 0) {
    filtered = filtered.sort((a, b) => {
      const score = (resource: CatalogueResource) =>
        template.topicHints.reduce(
          (acc, hint) =>
            acc +
            (resource.title.toLowerCase().includes(hint.toLowerCase()) ||
            resource.abstract?.toLowerCase().includes(hint.toLowerCase())
              ? 1
              : 0),
          0,
        );
      return score(b) - score(a);
    });
  }
  return filtered.slice(0, 10);
}

export async function generateCollections(rootDir: string, resources: CatalogueResource[]): Promise<void> {
  for (const template of templates) {
    const picked = pickResources(template, resources);
    if (!picked.length) continue;
    const filePath = path.join(rootDir, template.file);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const collection = {
      id: template.id,
      title: template.title,
      description: template.description,
      category: template.category,
      difficulty: template.difficulty,
      estimated_hours: template.estimated_hours,
      prerequisites: [],
      resources: picked.map((resource, index) => ({
        id: resource.id,
        role: index === 0 ? "primer" : index < 6 ? "core" : "deep-dive",
        notes: null,
      })),
      tags: [],
      language: "en",
      last_updated: new Date().toISOString().slice(0, 10),
      generated: true,
      generated_at: new Date().toISOString(),
    };
    await fs.writeFile(filePath, `${JSON.stringify(collection, null, 2)}\n`, "utf8");
  }
}
