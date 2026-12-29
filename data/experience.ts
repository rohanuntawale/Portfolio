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
      "I built agent workflows that run multi-step data lookups. Those lookups used to be done by hand, with the same queries repeated.",
      "I built RAG pipelines for Q&A over verified internal documents. RAG, retrieval-augmented generation, means the model answers from retrieved passages. The pipeline chunks the documents, turns each chunk into an embedding, stores those vectors, then generates an answer grounded in what was retrieved.",
      "I packed the FastAPI AI services into Docker containers and added structured logs and health checks.",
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
