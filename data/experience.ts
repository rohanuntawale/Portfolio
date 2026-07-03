export interface Season {
  id: string;
  period: string;
  title: string;
  org: string;
  kind: "internship" | "education" | "school";
  current?: boolean;
  result?: string;
  details: string[];
}

export const seasons: Season[] = [
  {
    id: "gigzs",
    period: "MAR 2026 — PRESENT",
    title: "AI Engineering Intern",
    org: "GIGZS",
    kind: "internship",
    current: true,
    result: "ONGOING",
    details: [
      "Data validation, preprocessing and dataset preparation feeding model training and testing workflows",
      "Model training, testing and evaluation — reading performance metrics to find accuracy gains",
      "Debugging and troubleshooting AI systems through development",
      "Performance optimization: locating bottlenecks, recommending efficiency fixes",
      "Cross-functional collaboration on AI feature usability and reliability",
    ],
  },
  {
    id: "btech",
    period: "2023 — 2027",
    title: "B.Tech, Computer Science Engineering",
    org: "G H Raisoni College of Engineering",
    kind: "education",
    result: "CGPA 7.19",
    details: [
      "Coursework: Data Structures & Algorithms, OOP, DBMS, Artificial Intelligence, Machine Learning, Software Engineering",
      "Winner — Inter-Department Basketball, Antaragini 2025",
      "Runner-up — Inter-Department Football, Antaragini 2025",
    ],
  },
  {
    id: "hsc",
    period: "2023",
    title: "Class XII (HSC)",
    org: "Hemant Jakate Institute of Science and Commerce",
    kind: "school",
    result: "52.33%",
    details: [],
  },
  {
    id: "cbse",
    period: "2020",
    title: "Class X (CBSE)",
    org: "School of Scholars, Wanadongri",
    kind: "school",
    result: "91.4%",
    details: [],
  },
];
