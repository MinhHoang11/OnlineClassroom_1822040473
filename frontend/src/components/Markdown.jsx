// Hiển thị nội dung Markdown (bài đọc, mô tả khóa học, đề bài) – an toàn vì không render HTML thô
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../utils/cn';

const components = {
  a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
};

export default function Markdown({ children, className, size = 'base' }) {
  return (
    <div
      className={cn(
        'prose max-w-none dark:prose-invert',
        size === 'sm' ? 'prose-sm' : 'prose-slate',
        'prose-headings:font-bold prose-headings:tracking-tight prose-h2:mt-8 prose-h2:text-xl prose-h3:text-lg',
        'prose-a:font-semibold prose-a:text-brand-600 dark:prose-a:text-brand-400',
        'prose-code:rounded-md prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-medium prose-code:text-violet-700 prose-code:before:content-none prose-code:after:content-none dark:prose-code:bg-white/10 dark:prose-code:text-violet-300',
        'prose-pre:rounded-2xl prose-pre:border prose-pre:border-slate-800 prose-pre:bg-slate-900 prose-pre:shadow-lg [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-100',
        'prose-blockquote:border-l-brand-500 prose-blockquote:bg-brand-50/60 prose-blockquote:py-1 prose-blockquote:not-italic dark:prose-blockquote:bg-brand-500/10',
        'prose-table:overflow-hidden prose-th:bg-slate-100 prose-th:px-3 prose-th:py-2 prose-td:px-3 dark:prose-th:bg-white/5',
        'prose-li:marker:text-brand-500',
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children || ''}
      </ReactMarkdown>
    </div>
  );
}
