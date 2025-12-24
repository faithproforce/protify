import React, { useState } from 'react';
import { Camera } from 'lucide-react';

const SettingsProfilePage: React.FC = () => {
  const [name, setName] = useState('Adeyera Kenny');
  const [email, setEmail] = useState('adeyerakenny@gmail.com');
  const [userId, setUserId] = useState('User ID');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSaveChanges = () => {
    setShowSuccessModal(true);
  };

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      <h1 className="text-3xl font-bold mb-8">Profile</h1>

      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl">
        <h2 className="text-2xl font-bold text-white mb-8">Makes Changes</h2>

        {/* Avatar Upload */}
        <div className="mb-8">
          <div className="relative w-24 h-24">
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Adeyera"
              alt="Profile"
              className="w-24 h-24 rounded-full border-4 border-[#1e3a5f]"
            />
            <button className="absolute bottom-0 right-0 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
              <Camera size={16} className="text-white" />
            </button>
          </div>
        </div>

        {/* Form Fields */}
        <div className="space-y-6">
          <div>
            <label className="block text-white mb-2 text-sm">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-white mb-2 text-sm">Email</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">✓</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-white mb-2 text-sm">User ID</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="User ID"
              className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            onClick={handleSaveChanges}
            className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-2xl p-8 max-w-sm w-full mx-4 relative">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-cyan-500/10 border-2 border-cyan-500/30 rounded-full flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M5 13l4 4L19 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Profile successfully Updated</h3>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-12 py-3 rounded-lg font-medium transition-colors mt-4"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default SettingsProfilePage;
