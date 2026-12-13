import { Highlight } from 'prism-react-renderer';
import { codeTheme, prismLanguage } from '@/lib/prism-setup';
import type { CodeLanguage } from '@/registry/types';
import { cn } from '@/lib/cn';

interface CodeBlockProps {
  code: string;
  language: CodeLanguage;
  lineNumbers?: boolean;
  className?: string;
  maxHeight?: string;
}

export function CodeBlock({ code, language, lineNumbers = true, className, maxHeight = '560px' }: CodeBlockProps) {
  return (
    <Highlight code={code} language={prismLanguage(language)} theme={codeTheme}>
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre
          tabIndex={0}
          aria-label={`${language} code`}
          style={{ maxHeight }}
          className={cn('focus-ring scrollbar-thin overflow-auto bg-code-bg py-3.5 font-mono text-[12.5px] leading-[1.7]', className)}
        >
          <code className="block min-w-max">
            {tokens.map((line, i) => {
              const lineProps = getLineProps({ line });
              return (
                <div key={i} {...lineProps} className={cn(lineProps.className, 'flex px-4')}>
                  {lineNumbers && (
                    <span aria-hidden className="mr-5 inline-block w-7 shrink-0 select-none text-right tabular-nums text-muted-foreground/60">
                      {i + 1}
                    </span>
                  )}
                  <span className="flex-1 whitespace-pre">
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                    {line.length === 1 && line[0].empty ? '\n' : null}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      )}
    </Highlight>
  );
}
