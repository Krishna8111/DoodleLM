import React, { useState } from 'react';
import { RESTRICTED_PIN } from '../constants';
import { Lock } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const RestrictedModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleVerify = () => {
    if (pin === RESTRICTED_PIN) {
      onSuccess();
      setPin('');
      setError(false);
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1E1F20] rounded-3xl w-full max-w-sm p-6 shadow-xl border border-[#444746]/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-500/10 rounded-full text-red-400">
             <Lock size={24} />
          </div>
          <h2 className="text-xl font-sans font-medium text-gemini-primary">
            Restricted Mode
          </h2>
        </div>
        
        <p className="text-sm text-gemini-secondary mb-6 leading-relaxed">
          This mode enables reasoning for sensitive or mature topics. Please verify your authorization to proceed.
        </p>

        <div className="space-y-4">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter PIN"
            className="w-full bg-[#131314] border border-[#444746] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gemini-accent transition-colors"
            autoFocus
          />

          {error && (
            <p className="text-red-400 text-xs px-1">
              Incorrect PIN. Please try again.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-8">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full text-gemini-accent hover:bg-[#28292A] transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleVerify}
            disabled={!pin}
            className="px-4 py-2 rounded-full bg-gemini-accent/10 text-gemini-accent hover:bg-gemini-accent/20 transition-colors text-sm font-medium disabled:opacity-50"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestrictedModal;