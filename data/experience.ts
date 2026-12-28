export interface Season {
  id: string;
  period: string;
  /** Start and end as fractional years, used to draw the timeline to scale. */
  start: number;
  end: number;
  title: string;
  org: string;
  kind: "internship" | "education" | "school";
  result?: string;
  details: string[];
}

export const seasons: Season[] = [
  {
    id: "gigzs",
    period: "Mar 2026 – Apr 2026",
    start: 2026 + 2 / 12,
    end: 2026 + 4 / 12,
    title: "AI Engineering Intern",
    org: "GIGZS, remote",
    kind: "internship",
    details: [
      "Built autonomous agent workflows that automate multi-step data-retrieval tasks previously done by hand with repeated queries.",
      "Implemented RAG pipelines, from chunking and embeddings to a vector store and grounded generation, for domain-specific Q&A over verified internal documents.",
      "Containerized FastAPI AI services with Docker and added structured logging and health checks.",
    ],
  },
  {
    id: "btech",
    period: "2023 – 2027",
    start: 2023.6,
    end: 2027.4,
    title: "B.Tech, Computer Science Engineering",
    org: "G H Raisoni College of Engineering, Nagpur",
    kind: "education",
    result: "CGPA 7.19",
    details: [
      "Coursework: Data Structures & Algorithms, OOP, DBMS, Artificial Intelligence, Machine Learning, Software Engineering.",
    ],
  },
  {
    id: "hsc",
    period: "2023",
    start: 2023.2,
    end: 2023.2,
    title: "Class XII (HSC)",
    org: "Hemant Jakate Institute of Science and Commerce",
    kind: "school",
    result: "52.33%",
    details: [],
  },
  {
    id: "cbse",
    period: "2020",
    start: 2020.2,
    end: 2020.2,
    title: "Class X (CBSE)",
    org: "School of Scholars, Wanadongri",
    kind: "school",
    result: "91.4%",
    details: [],
  },
];
