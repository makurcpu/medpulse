'use client';

import React from 'react';

export interface Hotline {
  id: string;
  number: string;
  name: string;
  icon: string;
  color: 'red' | 'blue' | 'green';
  category: 'emergency' | 'ambulance' | 'police';
}

export interface EmergencyHotlinesProps {
  language?: 'sw' | 'en';
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  collapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
}

export const EmergencyHotlines: React.FC<EmergencyHotlinesProps> = ({
  language = 'sw',
  position = 'bottom-right',
  collapsed: initialCollapsed = false,
  onToggle,
}) => {
  const [collapsed, setCollapsed] = React.useState(initialCollapsed);

  const hotlines: Hotline[] = [
    {
      id: '999',
      number: '999',
      name: language === 'sw' ? 'Dharura ya Kenya' : 'Kenya Emergency',
      icon: '🚨',
      color: 'red',
      category: 'emergency',
    },
    {
      id: '112',
      number: '112',
      name: language === 'sw' ? 'Dharura ya Kimataifa' : 'International Emergency',
      icon: '🌍',
      color: 'red',
      category: 'emergency',
    },
    {
      id: '1192',
      number: '1192',
      name: language === 'sw' ? 'Gari la Wagonjwa' : 'Ambulance',
      icon: '🚑',
      color: 'blue',
      category: 'ambulance',
    },
    {
      id: '1190',
      number: '1190',
      name: language === 'sw' ? 'Dharura ya Polisi' : 'Police Emergency',
      icon: '👮',
      color: 'blue',
      category: 'police',
    },
  ];

  const positionClasses = {
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
  };

  const handleToggle = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    onToggle?.(newState);
  };

  const handleCall = (number: string) => {
    // For web, open tel: link
    // For mobile, this will trigger phone dialer
    window.location.href = `tel:${number}`;
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50 max-w-xs`}>
      {collapsed ? (
        // Collapsed state - floating button
        <button
          onClick={handleToggle}
          className="bg-red-600 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-2xl hover:bg-red-700 transition-all animate-pulse"
          aria-label={language === 'sw' ? 'Fungua Nambari za Dharura' : 'Open Emergency Hotlines'}
        >
          <span className="text-3xl">🚨</span>
        </button>
      ) : (
        // Expanded state - full hotlines list
        <div className="bg-red-600 text-white rounded-lg shadow-2xl p-4 space-y-2 animate-fadeIn">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-lg">
              {language === 'sw' ? 'Nambari za Dharura' : 'Emergency Hotlines'}
            </h3>
            <button
              onClick={handleToggle}
              className="text-white hover:text-gray-200 transition"
              aria-label={language === 'sw' ? 'Funga' : 'Close'}
            >
              ✕
            </button>
          </div>

          {hotlines.map((hotline) => (
            <a
              key={hotline.id}
              href={`tel:${hotline.number}`}
              onClick={(e) => {
                e.preventDefault();
                handleCall(hotline.number);
              }}
              className="flex items-center gap-3 bg-white/10 hover:bg-white/20 rounded-lg p-3 transition cursor-pointer"
            >
              <span className="text-2xl" role="img" aria-label={hotline.name}>
                {hotline.icon}
              </span>
              <div className="flex-1">
                <div className="font-mono text-xl font-bold">{hotline.number}</div>
                <div className="text-xs opacity-90">{hotline.name}</div>
              </div>
              <span className="text-2xl">📞</span>
            </a>
          ))}

          <div className="pt-2 border-t border-white/20 text-xs opacity-75 text-center">
            {language === 'sw' 
              ? 'Piga simu moja kwa msaada wa haraka' 
              : 'One tap for immediate help'}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};
