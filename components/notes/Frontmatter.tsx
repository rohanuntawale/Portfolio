interface Props {
  entries: [string, string][];
}

/** YAML-style frontmatter block, like the top of a Markdown note. */
export default function Frontmatter({ entries }: Props) {
  return (
    <div className="frontmatter px-5 py-4 text-[13px] leading-relaxed mb-10 overflow-x-auto">
      <p className="fm-fence">---</p>
      {entries.map(([key, value]) => (
        <p key={key}>
          <span className="fm-key">{key}</span>
          <span className="fm-fence">: </span>
          <span className="fm-val">{value}</span>
        </p>
      ))}
      <p className="fm-fence">---</p>
    </div>
  );
}
