/**
 * Renders admin-authored plain text safely. Text is never interpreted as HTML;
 * line breaks and simple "-"/"1." lists are converted to semantic markup.
 */
export function RichText({ value, className }: { value: string | null | undefined; className?: string }) {
  if (!value?.trim()) return null;
  const blocks = value.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);

  return (
    <div className={className ?? 'prose-content'}>
      {blocks.map((block, index) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        if (!lines.length) return null;

        if (lines.every((l) => /^[-*•]\s+/.test(l))) {
          return (
            <ul key={index}>
              {lines.map((line, i) => (
                <li key={i}>{line.replace(/^[-*•]\s+/, '')}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+[.)]\s+/.test(l))) {
          return (
            <ol key={index}>
              {lines.map((line, i) => (
                <li key={i}>{line.replace(/^\d+[.)]\s+/, '')}</li>
              ))}
            </ol>
          );
        }
        return <p key={index}>{lines.join(' ')}</p>;
      })}
    </div>
  );
}
