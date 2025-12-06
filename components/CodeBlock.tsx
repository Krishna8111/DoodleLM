
import React from 'react';
import { Copy, Check } from 'lucide-react';

interface Props {
  code: string;
  language?: string;
}

const CodeBlock: React.FC<Props> = ({ code, language = 'javascript' }) => {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-lg overflow-hidden bg-[#1E1F20] border border-[#444746]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#28292A] border-b border-[#444746]">
        <span className="text-xs text-gray-400 font-mono uppercase">{language}</span>
        <button onClick={handleCopy} className="text-gray-400 hover:text-white flex items-center gap-1">
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span className="text-[10px] uppercase">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-sm font-mono text-[#E3E3E3]">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
